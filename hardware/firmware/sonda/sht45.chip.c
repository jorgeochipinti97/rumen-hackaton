// Sensirion SHT45 (humedad y temperatura), chip a medida para Velxio. I2C 0x44.
// 0xFD = medir con alta precisión: 6 bytes, T(2)+CRC y RH(2)+CRC. Valores desde los controles del chip.
#include "velxio-chip.h"
#include <stdint.h>
#include <stdlib.h>

typedef struct {
  vx_attr temp, rh;
  vx_pin ain;
  uint8_t cmd;
  uint8_t out[6]; int pos;
} chip_t;


// Perilla: un potenciómetro en AIN (0-3,3 V) mueve el valor en vivo; sin cable, vale el atributo.
static double perilla(vx_pin ain, vx_attr a, double lo, double hi) {
  if (!vx_pin_wired(ain)) return vx_attr_read(a);
  double v = vx_pin_read_analog(ain) / 3.3;
  return lo + (v < 0 ? 0 : v > 1 ? 1 : v) * (hi - lo);
}

static uint8_t crc8(const uint8_t *d, int n) {
  uint8_t c = 0xFF;
  for (int i = 0; i < n; i++) {
    c ^= d[i];
    for (int b = 0; b < 8; b++) c = c & 0x80 ? (uint8_t)((c << 1) ^ 0x31) : (uint8_t)(c << 1);
  }
  return c;
}

static void word(uint8_t *o, double v) {
  uint16_t w = v < 0 ? 0 : v > 65535 ? 65535 : (uint16_t)(v + 0.5);
  o[0] = w >> 8; o[1] = w & 0xFF; o[2] = crc8(o, 2);
}

static bool on_connect(void *u, uint8_t addr, bool read) {
  chip_t *c = u;
  if (!read) return true;
  c->pos = 0;
  if (c->cmd == 0xFD) {
    word(c->out, (vx_attr_read(c->temp) + 45.0) * 65535.0 / 175.0);  // T = -45 + 175*raw/65535
    word(c->out + 3, (perilla(c->ain, c->rh, 0, 100) + 6.0) * 65535.0 / 125.0);  // RH = -6 + 125*raw/65535
  }
  return true;
}

static uint8_t on_read(void *u) { chip_t *c = u; return c->pos < 6 ? c->out[c->pos++] : 0xFF; }
static bool on_write(void *u, uint8_t b) { ((chip_t *)u)->cmd = b; return true; }
static void on_stop(void *u) { (void)u; }

void chip_setup(void) {
  chip_t *c = calloc(1, sizeof *c);
  c->temp = vx_attr_register("temp", 18);
  c->rh = vx_attr_register("rh", 65);
  c->ain = vx_pin_register("AIN", VX_ANALOG);
  vx_i2c_config cfg = {0};
  cfg.address = 0x44;
  cfg.scl = vx_pin_register("SCL", VX_INPUT);
  cfg.sda = vx_pin_register("SDA", VX_INPUT);
  cfg.on_connect = on_connect;
  cfg.on_read = on_read;
  cfg.on_write = on_write;
  cfg.on_stop = on_stop;
  cfg.user_data = c;
  vx_i2c_attach(&cfg);
}
