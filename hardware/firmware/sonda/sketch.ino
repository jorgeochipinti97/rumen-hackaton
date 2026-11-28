/*
  Sonda de silobolsa: ESP32-C3 + STC31-C (CO2) + SHT45 (humedad/temperatura) por I2C.

  Cada lectura: frame binario (../payload.md, kind 1) firmado con ECDSA P-256 -> POST al servidor.
  El servidor verifica la firma antes de mostrarla a quien presta.

  Wokwi: los dos sensores son chips a medida (stc31c.chip.c, sht45.chip.c). Con la simulación
  corriendo, clic en el chip y mover CO2 / humedad.
  Radio: en el simulador viaja por WiFi + HTTPS. En la placa: LoRaWAN AU915 con el RFM95W (SX1276),
  mismo frame, misma firma (enviar() es lo único que cambia).
  Firma: clave en device_key.h (hardware/server/provision.py). En la placa: ATECC608B, la clave no sale del chip.

  Conexiones: SDA -> GPIO8, SCL -> GPIO9 (los dos sensores en el mismo bus).
*/
#include <WiFi.h>
#include <WiFiClientSecure.h>
#include <HTTPClient.h>
#include <Wire.h>
#include <time.h>
#include "esp_random.h"
#if __has_include("mbedtls/ecdsa.h")  // core 2.x/3.x (mbedTLS 2/3, la que usa Wokwi)
#include "mbedtls/ecdsa.h"
#include "mbedtls/sha256.h"
#else                                  // core 4.x (mbedTLS 4: solo PSA)
#include "psa/crypto.h"
#endif
#include "device_key.h"

const char *WIFI_SSID = "Wokwi-GUEST";
const char *WIFI_PASS = "";
const char *UPLINK = "https://silobolsa.rodriguezgramajo.com.ar/uplink";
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

// ECDSA P-256 sobre SHA-256, r||s crudo. En la placa: atcab_sign() del ATECC608B.
#if __has_include("mbedtls/ecdsa.h")
int rng(void *, unsigned char *buf, size_t n) {
  esp_fill_random(buf, n);  // RNG por hardware (con la radio prendida)
  return 0;
}

bool firmar(const uint8_t *msg, size_t n, uint8_t sig[64]) {
  uint8_t hash[32];
  mbedtls_ecp_group grp;
  mbedtls_mpi d, r, s;
  mbedtls_ecp_group_init(&grp);
  mbedtls_mpi_init(&d);
  mbedtls_mpi_init(&r);
  mbedtls_mpi_init(&s);
  int err = mbedtls_sha256(msg, n, hash, 0);
  if (!err) err = mbedtls_ecp_group_load(&grp, MBEDTLS_ECP_DP_SECP256R1);
  if (!err) err = mbedtls_mpi_read_binary(&d, DEV_KEY, sizeof DEV_KEY);
  if (!err) err = mbedtls_ecdsa_sign(&grp, &r, &s, &d, hash, sizeof hash, rng, NULL);
  if (!err) err = mbedtls_mpi_write_binary(&r, sig, 32);
  if (!err) err = mbedtls_mpi_write_binary(&s, sig + 32, 32);
  mbedtls_mpi_free(&s);
  mbedtls_mpi_free(&r);
  mbedtls_mpi_free(&d);
  mbedtls_ecp_group_free(&grp);
  return err == 0;
}
#else
bool firmar(const uint8_t *msg, size_t n, uint8_t sig[64]) {
  static psa_key_id_t key = 0;
  if (!key) {
    psa_key_attributes_t a = PSA_KEY_ATTRIBUTES_INIT;
    psa_set_key_type(&a, PSA_KEY_TYPE_ECC_KEY_PAIR(PSA_ECC_FAMILY_SECP_R1));
    psa_set_key_bits(&a, 256);
    psa_set_key_usage_flags(&a, PSA_KEY_USAGE_SIGN_MESSAGE);
    psa_set_key_algorithm(&a, PSA_ALG_ECDSA(PSA_ALG_SHA_256));
    if (psa_crypto_init() != PSA_SUCCESS || psa_import_key(&a, DEV_KEY, sizeof DEV_KEY, &key) != PSA_SUCCESS) return false;
  }
  size_t len = 0;
  return psa_sign_message(key, PSA_ALG_ECDSA(PSA_ALG_SHA_256), msg, n, sig, 64, &len) == PSA_SUCCESS && len == 64;
}
#endif

// base64 propio: no depende de la versión de mbedTLS
size_t base64(const uint8_t *in, size_t n, char *out) {
  static const char T[] = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  size_t o = 0;
  for (size_t i = 0; i < n; i += 3) {
    uint32_t v = in[i] << 16 | (i + 1 < n ? in[i + 1] << 8 : 0) | (i + 2 < n ? in[i + 2] : 0);
    out[o++] = T[v >> 18 & 63];
    out[o++] = T[v >> 12 & 63];
    out[o++] = i + 1 < n ? T[v >> 6 & 63] : '=';
    out[o++] = i + 2 < n ? T[v & 63] : '=';
  }
  out[o] = 0;
  return o;
}

// "Radio": en la placa esto es un uplink LoRaWAN con los mismos bytes.
int enviar(const uint8_t *frame, size_t n) {
  char b64[4 * ((6 + 6 + 64 + 2) / 3) + 1];
  if (n > 6 + 6 + 64) return -1;
  base64(frame, n, b64);
  char json[256];
  snprintf(json, sizeof json, "{\"deviceInfo\":{\"devEui\":\"%s\"},\"fPort\":1,\"data\":\"%s\"}", DEV_EUI, b64);
  WiFiClientSecure tls;
  tls.setInsecure();  // ponytail: sin validar el certificado; la confianza está en la firma del frame, no en el canal
  HTTPClient http;
  http.begin(tls, UPLINK);
  http.addHeader("Content-Type", "application/json");
  int code = http.POST((uint8_t *)json, strlen(json));
  http.end();
  return code;
}

void put16(uint8_t *p, uint16_t v) { p[0] = v; p[1] = v >> 8; }

uint32_t ultimoSeq = 0;

void setup() {
  Serial.begin(115200);
  Wire.begin(8, 9);
  cmd(STC31, 0x3615, true, 0x0011);  // gas binario: CO2 en aire, 0-100 % vol

  WiFi.begin(WIFI_SSID, WIFI_PASS, 6);
  Serial.print("WiFi");
  while (WiFi.status() != WL_CONNECTED) { delay(250); Serial.print("."); }
  // seq = hora unix: no repite aunque el equipo se reinicie (en la placa: DeviceTimeReq de LoRaWAN)
  configTime(0, 0, "pool.ntp.org", "time.google.com");
  Serial.print(" hora");
  while (time(nullptr) < 1700000000) { delay(250); Serial.print("."); }
  Serial.printf(" ok. equipo %s\n", DEV_EUI);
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

  uint8_t f[6 + 6 + 64];
  f[0] = 1;  // versión
  f[1] = 1;  // tipo: sonda
  put16(f + 2, seq);
  put16(f + 4, seq >> 16);
  put16(f + 6, co2);
  put16(f + 8, (uint16_t)temp);
  put16(f + 10, rh);
  if (!firmar(f, 12, f + 12)) {
    Serial.println("xx error firmando");
    return;
  }
  int code = enviar(f, sizeof f);
  Serial.printf("%s seq=%lu co2=%.2f%% rh=%.2f%% t=%.2fC (HTTP %d)\n", code == 200 ? "->" : "xx",
                (unsigned long)seq, co2 / 100.0, rh / 100.0, temp / 100.0, code);
  delay(ENVIO_MS);
}
