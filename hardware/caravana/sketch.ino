
#include <WiFi.h>
#include <PubSubClient.h>
#include <Wire.h>

const char* WIFI_SSID = "Wokwi-GUEST";
const char* WIFI_PASS = "";
const char* BROKER    = "broker.hivemq.com";
const char* TEMA      = "ritmo-del-campo/demo-7f3k/caravana";
const char* EQUIPO    = "caravana-01";

const double LAT = -29.2360, LON = -56.9380;

const bool SIMULADOR = true;
const int PIN_LED = 4;
const uint8_t MPU = 0x68;

const float UMBRAL_ALTO = 1.25;
const float UMBRAL_BAJO = 1.05;
const unsigned long ENTRE_PASOS_MS = 250;
const unsigned long ENVIO_MS = 5000;
const int ESCALA = 100;
const int ACTIVIDAD_ALTA = 8;

WiFiClient red;
PubSubClient mqtt(red);
int pasosVentana = 0;
bool arriba = false;
unsigned long ultimoPaso = 0, ultimoEnvio = 0, secuencia = 0;

void escribirMPU(uint8_t reg, uint8_t valor) {
  Wire.beginTransmission(MPU);
  Wire.write(reg);
  Wire.write(valor);
  Wire.endTransmission();
}

float leerAceleracion() {
  Wire.beginTransmission(MPU);
  Wire.write(0x3B);
  Wire.endTransmission(false);
  Wire.requestFrom(MPU, (uint8_t)6);
  int16_t ax = (Wire.read() << 8) | Wire.read();
  int16_t ay = (Wire.read() << 8) | Wire.read();
  int16_t az = (Wire.read() << 8) | Wire.read();
  const float LSB_POR_G = 16384.0;
  float x = ax / LSB_POR_G, y = ay / LSB_POR_G, z = az / LSB_POR_G;
  return sqrt(x * x + y * y + z * z);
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
  Wire.begin(21, 22);
  escribirMPU(0x6B, 0x00);
  escribirMPU(0x1C, 0x00);
  mqtt.setServer(BROKER, 1883);
  conectar();
}

void loop() {
  mqtt.loop();
  float g = leerAceleracion();
  unsigned long ahora = millis();

  if (g > UMBRAL_ALTO && ahora - ultimoPaso > ENTRE_PASOS_MS && (!arriba || SIMULADOR)) {
    arriba = true;
    ultimoPaso = ahora;
    pasosVentana++;
  } else if (arriba && g < UMBRAL_BAJO) {
    arriba = false;
  }

  bool parpadeo = ahora - ultimoPaso < 80;
  bool actividadAlta = pasosVentana >= ACTIVIDAD_ALTA;
  digitalWrite(PIN_LED, (parpadeo || actividadAlta) ? HIGH : LOW);

  if (ahora - ultimoEnvio >= ENVIO_MS) {
    ultimoEnvio = ahora;
    conectar();

    int pasos = random(250, 450) + pasosVentana * ESCALA;
    char json[220];
    snprintf(json, sizeof(json),
             "{\"equipo\":\"%s\",\"n\":%lu,\"pasos\":%d,\"lat\":%.5f,\"lon\":%.5f,\"bateria\":%d,\"estado\":\"%s\"}",
             EQUIPO, ++secuencia, pasos, LAT + random(-30, 30) / 1e5, LON + random(-30, 30) / 1e5, 90,
             actividadAlta ? "posible celo" : "pastoreo");
    bool enviado = mqtt.publish(TEMA, json);
    Serial.printf("%s  %s\n", enviado ? "->" : "xx", json);
    pasosVentana = 0;
  }
  delay(20);
}
