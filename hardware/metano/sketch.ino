/*
  Medidor de metano — prototipo de demo sobre ESP32.

  Un sensor MQ-4 (metano, 200 a 10.000 ppm) cerca del morro del animal. El
  metano sale en eructos: el firmware cuenta cada pico y publica por MQTT,
  cada 5 s, las ppm medias, el pico y cuántos eructos hubo.

  La lectura se pasa a ppm como en la librería abierta MQUnifiedsensor
  (https://github.com/miguel5612/MQSensorsLib, licencia MIT):
    Rs  = RL * (Vc - Vsalida) / Vsalida
    R0  = Rs en aire limpio / 4,4        (se mide al arrancar)
    ppm = 1012,7 * (Rs / R0) ^ -2,786

  En Wokwi: clic en el sensor de gas y subir el valor un momento = un eructo.
  Wokwi simula un MQ-2, con otra curva: las ppm del control y las que informa
  el equipo no coinciden.

  En una placa real: el MQ-4 necesita 24 h de precalentado antes de calibrar,
  y su salida llega a 5 V: va al GPIO34 por un divisor (10 kΩ arriba, 20 kΩ
  abajo) y DIVISOR pasa a 1.5.

  Conexiones:
    MQ VCC -> 5V    MQ AOUT -> GPIO34    MQ GND -> GND
    GPIO4 -> resistencia 220 Ω -> LED (+) ; LED (-) -> GND
*/
#include <WiFi.h>
#include <PubSubClient.h>

const char* WIFI_SSID = "Wokwi-GUEST";   // en una placa real, el WiFi del lugar
const char* WIFI_PASS = "";
const char* BROKER    = "broker.hivemq.com";
const char* TEMA      = "ritmo-del-campo/demo-7f3k/metano";
const char* EQUIPO    = "metano-01";

const int PIN_GAS = 34, PIN_LED = 4;
const unsigned long ENVIO_MS = 5000;
const unsigned long MUESTRA_MS = 100;

const float VC = 5.0;                // alimentación del MQ-4
const float RL = 20.0;               // kΩ, resistencia de carga de la hoja de datos
const float DIVISOR = 1.0;           // 1.5 con el divisor de la placa real
const float AIRE_LIMPIO = 4.4;       // Rs/R0 del MQ-4 en aire limpio
const float A = 1012.7, B = -2.786;  // curva de metano del MQ-4

// Un eructo empieza cuando las ppm pasan SUBE y termina cuando bajan de BAJA.
// 400 ppm es la concentración media por visita que miden los "sniffers" en
// vacas lecheras (401,8 ppm sobre 7.110 vacas, JDS Communications 2026).
const float ERUCTO_SUBE = 400;
const float ERUCTO_BAJA = 300;

WiFiClient red;
PubSubClient mqtt(red);
unsigned long ultimoEnvio = 0, ultimaMuestra = 0, secuencia = 0;
float r0 = 1, suma = 0, pico = 0;
int muestras = 0, eructos = 0;
bool enEructo = false;

// Resistencia del sensor en kΩ (promedio de 16 muestras).
float leerRs() {
  long crudo = 0;
  for (int i = 0; i < 16; i++) crudo += analogRead(PIN_GAS);
  float v = (crudo / 16.0) * 3.3 / 4095.0 * DIVISOR;
  v = constrain(v, 0.01, VC - 0.01);
  return RL * (VC - v) / v;
}

float leerPpm() {
  float ppm = A * pow(leerRs() / r0, B);
  return ppm > 10000 ? 10000 : ppm;
}

void conectar() {
  if (WiFi.status() != WL_CONNECTED) {
    WiFi.begin(WIFI_SSID, WIFI_PASS, 6);
    Serial.print("WiFi");
    for (int i = 0; i < 40 && WiFi.status() != WL_CONNECTED; i++) {
      delay(250);
      Serial.print(".");
    }
    Serial.println(WiFi.status() == WL_CONNECTED ? " conectado" : " sin conexión");
  }
  if (WiFi.status() == WL_CONNECTED && !mqtt.connected()) {
    String id = String(EQUIPO) + "-" + String((uint32_t)ESP.getEfuseMac(), HEX);
    Serial.println(mqtt.connect(id.c_str()) ? "MQTT conectado" : "MQTT sin conexión");
  }
}

void setup() {
  Serial.begin(115200);
  pinMode(PIN_LED, OUTPUT);
  // Calibración en aire limpio: 20 lecturas en 2 s
  float rs = 0;
  for (int i = 0; i < 20; i++) {
    rs += leerRs();
    delay(100);
  }
  r0 = rs / 20 / AIRE_LIMPIO;
  Serial.printf("R0 = %.2f kOhm\n", r0);
  mqtt.setServer(BROKER, 1883);
  conectar();
}

void loop() {
  mqtt.loop();
  unsigned long ahora = millis();

  if (ahora - ultimaMuestra >= MUESTRA_MS) {
    ultimaMuestra = ahora;
    float ppm = leerPpm();
    suma += ppm;
    muestras++;
    if (ppm > pico) pico = ppm;
    if (!enEructo && ppm >= ERUCTO_SUBE) {
      enEructo = true;
      eructos++;
    } else if (enEructo && ppm < ERUCTO_BAJA) {
      enEructo = false;
    }
    digitalWrite(PIN_LED, enEructo ? HIGH : LOW);
  }

  if (ahora - ultimoEnvio < ENVIO_MS) return;
  ultimoEnvio = ahora;
  conectar();

  char json[200];
  snprintf(json, sizeof(json),
           "{\"equipo\":\"%s\",\"n\":%lu,\"ppm\":%.0f,\"pico\":%.0f,\"eructos\":%d}",
           EQUIPO, ++secuencia, muestras ? suma / muestras : 0, pico, eructos);
  bool enviado = mqtt.publish(TEMA, json);
  Serial.printf("%s  %s\n", enviado ? "->" : "xx", json);
  suma = 0;
  muestras = 0;
  pico = 0;
  eructos = 0;
}
