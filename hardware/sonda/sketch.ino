/*
  Sonda de silobolsa — prototipo de demo sobre ESP32.

  Mide humedad y temperatura (DHT22) y CO2 entre los granos, y publica una
  lectura por MQTT cada 5 s con la condición de la bolsa según INTA:
  "segura", "riesgosa" o "insegura". Con las dos últimas se prende el LED.

  En Wokwi: clic en el DHT22 o en el sensor de gas para mover los valores con
  la simulación corriendo. El sensor de gas analógico hace de sensor de CO2:
  el valor con el que arranca cuenta como 0 % y el tope de su escala como
  25 % de CO2. En la sonda real, el STC31-C entrega el % de CO2 directo.

  Conexiones:
    DHT22 VCC -> 3V3    DHT22 SDA -> GPIO15    DHT22 GND -> GND
    MQ    VCC -> 5V     MQ    AOUT -> GPIO34   MQ    GND -> GND
    GPIO4 -> resistencia 220 Ω -> LED (+) ; LED (-) -> GND
*/
#include <WiFi.h>
#include <PubSubClient.h>
#include <DHTesp.h>

const char* WIFI_SSID = "Wokwi-GUEST";   // en una placa real, el WiFi del lugar
const char* WIFI_PASS = "";
const char* BROKER    = "broker.hivemq.com";
const char* TEMA      = "ritmo-del-campo/demo-7f3k/sonda";
const char* EQUIPO    = "sonda-01";

const int PIN_DHT = 15, PIN_GAS = 34, PIN_LED = 4;
const unsigned long ENVIO_MS = 5000;

// Umbrales de INTA.
// Humedad: los hongos se activan cuando el grano está en equilibrio con 70 % de
// humedad relativa (Guía para el manejo de maíz húmedo en postcosecha, INTA Balcarce).
const float HUMEDAD_RIESGO = 70.0;
// CO2 en soja: menos de 4 % "segura", de 4 a 12 % "riesgosa", cerca o arriba de
// 11,5-14 % "insegura" (Bartosik y otros, INTA PRECOP II, 2009).
const float CO2_RIESGOSA = 4.0;
const float CO2_INSEGURA = 12.0;
const float CO2_TOPE     = 25.0;     // % de CO2 que representa el tope del sensor simulado

DHTesp dht;
WiFiClient red;
PubSubClient mqtt(red);
unsigned long ultimoEnvio = 0;
unsigned long secuencia = 0;
int gasBase = 0;                     // lectura del sensor al arrancar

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

// Lectura cruda del sensor de gas, 0 a 4095 (promedio de 16 muestras).
int leerGas() {
  long suma = 0;
  for (int i = 0; i < 16; i++) suma += analogRead(PIN_GAS);
  return suma / 16;
}

// % de CO2: de la lectura de arranque (0 %) al tope de la escala (CO2_TOPE).
float leerCO2() {
  int crudo = leerGas();
  if (crudo <= gasBase || gasBase >= 4095) return 0;
  return (crudo - gasBase) * CO2_TOPE / (4095 - gasBase);
}

void setup() {
  Serial.begin(115200);
  pinMode(PIN_LED, OUTPUT);
  dht.setup(PIN_DHT, DHTesp::DHT22);
  gasBase = leerGas();
  mqtt.setServer(BROKER, 1883);
  conectar();
}

void loop() {
  mqtt.loop();
  if (millis() - ultimoEnvio < ENVIO_MS) return;
  ultimoEnvio = millis();
  conectar();

  TempAndHumidity th = dht.getTempAndHumidity();
  float co2 = leerCO2();
  const char* estado = "segura";
  if (co2 >= CO2_RIESGOSA || th.humidity >= HUMEDAD_RIESGO) estado = "riesgosa";
  if (co2 >= CO2_INSEGURA) estado = "insegura";
  digitalWrite(PIN_LED, strcmp(estado, "segura") ? HIGH : LOW);

  char json[200];
  snprintf(json, sizeof(json),
           "{\"equipo\":\"%s\",\"n\":%lu,\"humedad\":%.1f,\"temp\":%.1f,\"co2\":%.1f,\"estado\":\"%s\"}",
           EQUIPO, ++secuencia, th.humidity, th.temperature, co2, estado);
  bool enviado = mqtt.publish(TEMA, json);
  Serial.printf("%s  %s\n", enviado ? "->" : "xx", json);
}
