/*
  Caravana inteligente sobre ESP32 (versión Velxio de la caravana nRF52840 en ../caravana).

  LIS2DW12 (movimiento) y TMP117 (temperatura) por I2C, GNSS MAX-M10S por UART (NMEA).
  Manda una lectura firmada cada 60 s, o antes si el animal se mueve (frame tipo 2, ../payload.md).

  Velxio: clic en el LIS2DW12 y subir "ax" = la vaca se mueve. Clic en el TMP117 y subir "temp" = fiebre.

  Conexiones (ESP32 DevKit): SDA -> GPIO21, SCL -> GPIO22; GNSS TX -> GPIO16, GNSS RX -> GPIO17.
*/
#include <Wire.h>
#include "firma.h"

const char *WIFI_SSID = "Velxio-GUEST";  // en la placa: LoRaWAN, sin WiFi
const char *UPLINK = "http://server:4270/uplink";  // red interna del simulador; afuera: https://caravana.rodriguezgramajo.com.ar/uplink
const uint32_t INTERVALO_S = 60;   // campo: 1800
const uint16_t MOVIMIENTO_MG = 500;  // desvío de 1 g que cuenta como evento
const uint32_t ENTRE_EVENTOS_S = 30;
const int TEMP_OFFSET = 0;  // calibración, 0,01 °C

const uint8_t LIS2DW12 = 0x19, TMP117 = 0x48;

void escribir(uint8_t addr, uint8_t reg, uint8_t v) {
  Wire.beginTransmission(addr);
  Wire.write(reg);
  Wire.write(v);
  Wire.endTransmission();
}

bool leer(uint8_t addr, uint8_t reg, uint8_t *buf, uint8_t n) {
  Wire.beginTransmission(addr);
  Wire.write(reg);
  if (Wire.endTransmission(false) != 0) return false;
  if (Wire.requestFrom(addr, n) != n) return false;
  for (int i = 0; i < n; i++) buf[i] = Wire.read();
  return true;
}

// |a| menos 1 g, en mg. -1 si falla.
int movimiento() {
  uint8_t b[6];
  if (!leer(LIS2DW12, 0x28, b, 6)) return -1;  // OUT_X_L..OUT_Z_H, auto-incremento por CTRL2
  float g2 = 0;
  for (int i = 0; i < 3; i++) {
    float g = (int16_t)(b[2 * i] | b[2 * i + 1] << 8) / 16384.0f;  // ±2 g
    g2 += g * g;
  }
  return (int)(fabsf(sqrtf(g2) - 1.0f) * 1000.0f);
}

// temperatura en 0,01 °C; INT16_MIN si falla (el servidor la marca como falla de sensor)
int16_t temperatura() {
  uint8_t b[2];
  if (!leer(TMP117, 0x00, b, 2)) return INT16_MIN;
  return (int16_t)lroundf((int16_t)(b[0] << 8 | b[1]) * 0.78125f) + TEMP_OFFSET;
}

// GNSS: $GxGGA con fix -> lat/lon en 1e-7 grados
int32_t lat7 = 0, lon7 = 0;
bool fix = false;
String linea;

int32_t grados7(const String &v, const String &hemi, int anchoGrados) {
  if (v.length() < (unsigned)anchoGrados + 2) return 0;
  double g = v.substring(0, anchoGrados).toDouble() + v.substring(anchoGrados).toDouble() / 60.0;
  if (hemi == "S" || hemi == "W") g = -g;
  return (int32_t)llround(g * 1e7);
}

void leerGnss() {
  while (Serial1.available()) {
    char ch = Serial1.read();
    if (ch != '\n') { if (linea.length() < 100) linea += ch; continue; }
    if (linea.startsWith("$GPGGA") || linea.startsWith("$GNGGA")) {
      String f[10];
      int k = 0, desde = 0;
      for (int i = 0; i <= (int)linea.length() && k < 10; i++) {
        if (i == (int)linea.length() || linea[i] == ',') { f[k++] = linea.substring(desde, i); desde = i + 1; }
      }
      if (f[6].toInt() > 0) {  // calidad de fix
        lat7 = grados7(f[2], f[3], 2);
        lon7 = grados7(f[4], f[5], 3);
        fix = true;
      }
    }
    linea = "";
  }
}

uint32_t ultimoSeq = 0, ultimoEnvio = 0;
uint16_t pico = 0;

void setup() {
  Serial.begin(115200);
  Serial1.begin(9600, SERIAL_8N1, PIN_GNSS_RX, PIN_GNSS_TX);
  Wire.begin(PIN_SDA, PIN_SCL);
  escribir(LIS2DW12, 0x20, 0x54);  // CTRL1: 100 Hz, alto rendimiento
  escribir(LIS2DW12, 0x21, 0x0C);  // CTRL2: BDU + auto-incremento
  escribir(LIS2DW12, 0x25, 0x00);  // CTRL6: ±2 g
  conectar(WIFI_SSID);
}

void loop() {
  leerGnss();
  int m = movimiento();
  if (m > pico) pico = m > 65535 ? 65535 : m;

  uint32_t ahora = time(nullptr);
  bool evento = pico > MOVIMIENTO_MG && ahora - ultimoEnvio >= ENTRE_EVENTOS_S;
  if (!evento && ahora - ultimoEnvio < INTERVALO_S) { delay(200); return; }
  if (!fix) { Serial.println("-- sin fix de GNSS, espero"); delay(1000); return; }

  uint32_t seq = max(ahora, ultimoSeq + 1);
  int16_t t = temperatura();
  uint8_t cuerpo[13];
  put32(cuerpo, (uint32_t)lat7);
  put32(cuerpo + 4, (uint32_t)lon7);
  put16(cuerpo + 8, (uint16_t)t);
  put16(cuerpo + 10, pico);
  cuerpo[12] = evento ? 1 : 0;
  int code = publicar(UPLINK, 2, seq, cuerpo, sizeof cuerpo);
  Serial.printf("%s seq=%lu %.5f,%.5f t=%.2fC mov=%umg%s (HTTP %d)\n", code == 200 ? "->" : "xx", (unsigned long)seq,
                lat7 / 1e7, lon7 / 1e7, t / 100.0, pico, evento ? " EVENTO" : "", code);
  ultimoSeq = seq;
  ultimoEnvio = ahora;
  pico = 0;
}
