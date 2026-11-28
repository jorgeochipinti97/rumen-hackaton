// Sensirion SHT45 humidity/temperature, Wokwi custom chip (I2C 0x44).
// Implements 0xFD (measure, high precision): 6 bytes T(2)+crc RH(2)+crc. Values from chip controls.
#include "wokwi-api.h"
#include <stdint.h>
#include <stdlib.h>

typedef struct {
  uint32_t temp, rh;
  uint8_t cmd;
  uint8_t out[6]; int pos;
} chip_t;

static uint8_t crc8(const uint8_t *d, int n) {
  uint8_t c = 0xFF;
  for (int i = 0; i < n; i++) {
    c ^= d[i];
    for (int b = 0; b < 8; b++) c = c & 0x80 ? (uint8_t)((c << 1) ^ 0x31) : (uint8_t)(c << 1);
  }
  return c;
}

static void word(uint8_t *o, float v) {
  uint16_t w = v < 0 ? 0 : v > 65535 ? 65535 : (uint16_t)v;
  o[0] = w >> 8; o[1] = w & 0xFF; o[2] = crc8(o, 2);
}

static bool on_connect(void *u, uint32_t addr, bool read) {
  chip_t *c = u;
  if (!read) return true;
  c->pos = 0;
  if (c->cmd == 0xFD) {
    word(c->out, (attr_read_float(c->temp) + 45.0f) * 65535.0f / 175.0f); // T = -45 + 175*raw/65535
    word(c->out + 3, (attr_read_float(c->rh) + 6.0f) * 65535.0f / 125.0f); // RH = -6 + 125*raw/65535
  }
  return true;
}

static uint8_t on_read(void *u) { chip_t *c = u; return c->pos < 6 ? c->out[c->pos++] : 0xFF; }

static bool on_write(void *u, uint8_t b) { ((chip_t *)u)->cmd = b; return true; }

void chip_init(void) {
  chip_t *c = calloc(1, sizeof *c);
  c->temp = attr_init_float("temp", 18);
  c->rh = attr_init_float("rh", 65);
  i2c_init(&(i2c_config_t){
    .user_data = c, .address = 0x44,
    .scl = pin_init("SCL", INPUT), .sda = pin_init("SDA", INPUT),
    .connect = on_connect, .read = on_read, .write = on_write,
  });
}
