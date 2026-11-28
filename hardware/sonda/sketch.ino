
#include <WiFi.h>
#include <PubSubClient.h>
#include <DHTesp.h>

const char* WIFI_SSID = "Wokwi-GUEST";
const char* WIFI_PASS = "";
const char* BROKER    = "broker.hivemq.com";
const char* TEMA      = "ritmo-del-campo/demo-7f3k/sonda";
const char* EQUIPO    = "sonda-01";

const int PIN_DHT = 15, PIN_GAS = 34, PIN_LED = 4;
const unsigned long ENVIO_MS = 5000;

const float HUMEDAD_RIESGO = 70.0;

const float CO2_RIESGOSA = 4.0;
const float CO2_INSEGURA = 12.0;
const float CO2_TOPE     = 25.0;

DHTesp dht;
WiFiClient red;
PubSubClient mqtt(red);
unsigned long ultimoEnvio = 0;
unsigned long secuencia = 0;
int gasBase = 0;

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

int leerGas() {
  long suma = 0;
  for (int i = 0; i < 16; i++) suma += analogRead(PIN_GAS);
  return suma / 16;
}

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
