// Común a la sonda y a la caravana (ESP32-C3 en la placa, ESP32 en Velxio; Arduino): WiFi + hora, firma ECDSA P-256, base64, uplink.
// En la placa: firmar() pasa a ser atcab_sign() del ATECC608B y enviar() un uplink LoRaWAN AU915;
// el frame (../payload.md) y la firma no cambian.
#pragma once
#include <WiFi.h>
#include <WiFiClientSecure.h>
#include <HTTPClient.h>
#include <time.h>
#include "esp_random.h"
#if __has_include("mbedtls/ecdsa.h")  // core 2.x/3.x: mbedTLS 2/3
#include "mbedtls/ecdsa.h"
#include "mbedtls/sha256.h"
#else                                  // core 4.x: mbedTLS 4, solo PSA
#include "psa/crypto.h"
#endif
#include "device_key.h"  // DEV_EUI + DEV_KEY: lo genera el servidor al descargar el proyecto

// Pines: ESP32-C3 (placa de la sonda/caravana) o ESP32 DevKit (Velxio, cuyo WiFi del C3 falla).
#if CONFIG_IDF_TARGET_ESP32C3
#define PIN_SDA 8
#define PIN_SCL 9
#define PIN_GNSS_RX 18
#define PIN_GNSS_TX 19
#else
#define PIN_SDA 21
#define PIN_SCL 22
#define PIN_GNSS_RX 16
#define PIN_GNSS_TX 17
#endif

// WiFi del simulador y hora por NTP. seq = hora unix: no se repite aunque el equipo se reinicie
// (en la placa: DeviceTimeReq de LoRaWAN).
inline void conectar(const char *ssid, const char *pass = "") {
  WiFi.begin(ssid, pass, 6);
  Serial.print("WiFi");
  while (WiFi.status() != WL_CONNECTED) { delay(250); Serial.print("."); }
  configTime(0, 0, "pool.ntp.org", "time.google.com");
  Serial.print(" hora");
  while (time(nullptr) < 1700000000) { delay(250); Serial.print("."); }
  Serial.printf(" ok. equipo %s\n", DEV_EUI);
}

inline void put16(uint8_t *p, uint16_t v) { p[0] = v; p[1] = v >> 8; }
inline void put32(uint8_t *p, uint32_t v) { put16(p, v); put16(p + 2, v >> 16); }

// ECDSA P-256 sobre SHA-256, r||s crudo.
#if __has_include("mbedtls/ecdsa.h")
inline int rng_hw(void *, unsigned char *buf, size_t n) {
  esp_fill_random(buf, n);  // RNG por hardware (con la radio prendida)
  return 0;
}

inline bool firmar(const uint8_t *msg, size_t n, uint8_t sig[64]) {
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
  if (!err) err = mbedtls_ecdsa_sign(&grp, &r, &s, &d, hash, sizeof hash, rng_hw, NULL);
  if (!err) err = mbedtls_mpi_write_binary(&r, sig, 32);
  if (!err) err = mbedtls_mpi_write_binary(&s, sig + 32, 32);
  mbedtls_mpi_free(&s);
  mbedtls_mpi_free(&r);
  mbedtls_mpi_free(&d);
  mbedtls_ecp_group_free(&grp);
  return err == 0;
}
#else
inline bool firmar(const uint8_t *msg, size_t n, uint8_t sig[64]) {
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
inline size_t base64(const uint8_t *in, size_t n, char *out) {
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

// "Radio": en la placa, uplink LoRaWAN con los mismos bytes. Devuelve el código HTTP.
inline int enviar(const char *url, const uint8_t *frame, size_t n) {
  char b64[4 * ((128 + 2) / 3) + 1];
  if (n > 128) return -1;
  base64(frame, n, b64);
  char json[300];
  snprintf(json, sizeof json, "{\"deviceInfo\":{\"devEui\":\"%s\"},\"fPort\":1,\"data\":\"%s\"}", DEV_EUI, b64);
  // La confianza está en la firma del frame, no en el canal: HTTP plano sirve igual.
  // (El TLS desde el QEMU de Velxio se corta en el handshake; en el simulador se usa la red interna.)
  WiFiClient plano;
  WiFiClientSecure tls;
  tls.setInsecure();  // ponytail: sin validar el certificado, por lo mismo
  HTTPClient http;
  if (strncmp(url, "https://", 8) == 0) http.begin(tls, url); else http.begin(plano, url);
  http.addHeader("Content-Type", "application/json");
  int code = http.POST((uint8_t *)json, strlen(json));
  http.end();
  return code;
}

// Arma el frame v1 (cabecera + cuerpo), lo firma y lo manda. Devuelve el código HTTP (o -1).
inline int publicar(const char *url, uint8_t tipo, uint32_t seq, const uint8_t *cuerpo, size_t n) {
  uint8_t f[6 + 32 + 64];
  if (n > 32) return -1;
  f[0] = 1;  // versión
  f[1] = tipo;
  put32(f + 2, seq);
  memcpy(f + 6, cuerpo, n);
  if (!firmar(f, 6 + n, f + 6 + n)) return -1;
  return enviar(url, f, 6 + n + 64);
}
