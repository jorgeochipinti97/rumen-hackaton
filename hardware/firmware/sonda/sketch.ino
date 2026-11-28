/*
  Sonda de silobolsa: ESP32-C3 (en Velxio, ESP32 DevKit) + STC31-C (CO2) + SHT45 (humedad/temperatura) por I2C.

  Cada lectura: frame binario (../payload.md, tipo 1) firmado con ECDSA P-256 -> servidor,
  que verifica la firma antes de mostrarla a quien presta (firma.h).

  Velxio: los dos sensores son chips a medida (stc31c.chip.c, sht45.chip.c). Con la simulación
  corriendo, clic en el chip y mover CO2 / humedad.

  Conexiones: SDA/SCL -> GPIO8/9 en el C3, GPIO21/22 en el ESP32 (los dos sensores en el mismo bus).
*/
#include <Wire.h>
#include "firma.h"

const char *WIFI_SSID = "Velxio-GUEST";  // en la placa: LoRaWAN, sin WiFi
const char *UPLINK = "http://server:4269/uplink";  // red interna del simulador; afuera: https://silobolsa.rodriguezgramajo.com.ar/uplink
const uint32_t ENVIO_MS = 10000;  // demo: 10 s. Campo: 15 min con deep sleep.

// Calibración: los sensores reales leen corrido. Ajustar contra un patrón.
const int CO2_OFFSET = 0;   // 0,01 % vol
const int TEMP_OFFSET = 0;  // 0,01 °C

const uint8_t STC31 = 0x29, SHT45 = 0x44;

uint8_t crc8(const uint8_t *d, int n) {
  uint8_t c = 0xFF;
  for (int i = 0; i < n; i++) {
    c ^= d[i];
    for (int b = 0; b < 8; b++) c = c & 0x80 ? (c << 1) ^ 0x31 : c << 1;
  }
  return c;
}

// Sensirion: comando de 16 bits, con argumento opcional de 16 bits + CRC
bool cmd(uint8_t addr, uint16_t c, bool conArg = false, uint16_t arg = 0) {
  uint8_t a[2] = {(uint8_t)(arg >> 8), (uint8_t)arg};
  Wire.beginTransmission(addr);
  Wire.write(c >> 8);
  Wire.write(c & 0xFF);
  if (conArg) {
    Wire.write(a, 2);
    Wire.write(crc8(a, 2));
  }
  return Wire.endTransmission() == 0;
}

// lee n palabras de 16 bits, verificando el CRC de cada una
bool palabras(uint8_t addr, uint16_t *out, int n) {
  uint8_t b[6];
  if (Wire.requestFrom(addr, (uint8_t)(n * 3)) != n * 3) return false;
  for (int i = 0; i < n * 3; i++) b[i] = Wire.read();
  for (int i = 0; i < n; i++) {
    if (crc8(b + 3 * i, 2) != b[3 * i + 2]) return false;
    out[i] = b[3 * i] << 8 | b[3 * i + 1];
  }
  return true;
}

// co2 en 0,01 % vol, temp en 0,01 °C, rh en 0,01 %
bool medir(uint16_t &co2, int16_t &temp, uint16_t &rh) {
  uint16_t w[2];
  Wire.beginTransmission(SHT45);
  Wire.write(0xFD);  // medición, alta precisión
  if (Wire.endTransmission() != 0) return false;
  delay(10);
  if (!palabras(SHT45, w, 2)) return false;
  float t = -45.0f + 175.0f * w[0] / 65535.0f + TEMP_OFFSET / 100.0f;
  float h = constrain(-6.0f + 125.0f * w[1] / 65535.0f, 0.0f, 100.0f);

  // compensación del STC31-C con lo que midió el SHT45, después medir (66 ms)
  if (!cmd(STC31, 0x3624, true, (uint16_t)(h * 65535.0f / 100.0f))) return false;
  if (!cmd(STC31, 0x361E, true, (uint16_t)(int16_t)(t * 200.0f))) return false;
  if (!cmd(STC31, 0x3639)) return false;
  delay(70);
  if (!palabras(STC31, w, 1)) return false;
  int c = (int)lroundf(10000.0f * ((int)w[0] - 16384) / 32768.0f) + CO2_OFFSET;

  co2 = constrain(c, 0, 10000);
  temp = (int16_t)lroundf(t * 100.0f);
  rh = (uint16_t)lroundf(h * 100.0f);
  return true;
}

uint32_t ultimoSeq = 0;

void setup() {
  Serial.begin(115200);
  Wire.begin(PIN_SDA, PIN_SCL);
  cmd(STC31, 0x3615, true, 0x0011);  // gas binario: CO2 en aire, 0-100 % vol
  conectar(WIFI_SSID);
}

void loop() {
  uint16_t co2, rh;
  int16_t temp;
  if (!medir(co2, temp, rh)) {
    Serial.println("xx error leyendo sensores");
    delay(2000);
    return;
  }
  uint32_t seq = max((uint32_t)time(nullptr), ultimoSeq + 1);
  ultimoSeq = seq;

  uint8_t cuerpo[6];
  put16(cuerpo, co2);
  put16(cuerpo + 2, (uint16_t)temp);
  put16(cuerpo + 4, rh);
  int code = publicar(UPLINK, 1, seq, cuerpo, sizeof cuerpo);
  Serial.printf("%s seq=%lu co2=%.2f%% rh=%.2f%% t=%.2fC (HTTP %d)\n", code == 200 ? "->" : "xx",
                (unsigned long)seq, co2 / 100.0, rh / 100.0, temp / 100.0, code);
  delay(ENVIO_MS);
}
