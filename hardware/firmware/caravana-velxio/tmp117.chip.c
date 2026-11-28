// TI TMP117 (temperatura ±0,1 °C), chip a medida para Velxio. I2C 0x48.
// 0x00 temperatura (7,8125 m°C/LSB), 0x01 configuración (DATA_READY siempre en 1), 0x0F ID = 0x0117.
#include "velxio-chip.h"
#include <stdint.h>
#include <stdlib.h>

typedef struct {
  vx_attr temp;
  vx_pin ain;
  uint16_t config;
  uint8_t ptr, out[2], pos;
  int nw;  // bytes escritos en esta transacción
  uint8_t w[3];
} chip_t;


// Perilla: un potenciómetro en AIN (0-3,3 V) mueve el valor en vivo; sin cable, vale el atributo.
static double perilla(vx_pin ain, vx_attr a, double lo, double hi) {
  if (!vx_pin_wired(ain)) return vx_attr_read(a);
  double v = vx_pin_read_analog(ain) / 3.3;
  return lo + (v < 0 ? 0 : v > 1 ? 1 : v) * (hi - lo);
}

static bool on_connect(void *u, uint8_t addr, bool read) {
  chip_t *c = u;
  if (!read) { c->nw = 0; return true; }
  uint16_t v = 0;
  double t = perilla(c->ain, c->temp, 36, 42);  // perilla: 36-42 °C
  if (c->ptr == 0x00) v = (uint16_t)(int16_t)(t / 0.0078125 + (t >= 0 ? 0.5 : -0.5));
  else if (c->ptr == 0x01) v = c->config | 0x2000;
  else if (c->ptr == 0x0F) v = 0x0117;
  c->out[0] = v >> 8; c->out[1] = v & 0xFF; c->pos = 0;
  return true;
}

static uint8_t on_read(void *u) { chip_t *c = u; return c->pos < 2 ? c->out[c->pos++] : 0xFF; }

static bool on_write(void *u, uint8_t b) {
  chip_t *c = u;
  if (c->nw < 3) c->w[c->nw] = b;
  if (++c->nw == 1) c->ptr = b;
  if (c->nw == 3 && c->ptr == 0x01) c->config = (uint16_t)(c->w[1] << 8 | c->w[2]);
  return true;
}

static void on_stop(void *u) { (void)u; }

void chip_setup(void) {
  chip_t *c = calloc(1, sizeof *c);
  c->temp = vx_attr_register("temp", 38.5);
  c->ain = vx_pin_register("AIN", VX_ANALOG);
  c->config = 0x0220;
  vx_i2c_config cfg = {0};
  cfg.address = 0x48;
  cfg.scl = vx_pin_register("SCL", VX_INPUT);
  cfg.sda = vx_pin_register("SDA", VX_INPUT);
  cfg.on_connect = on_connect;
  cfg.on_read = on_read;
  cfg.on_write = on_write;
  cfg.on_stop = on_stop;
  cfg.user_data = c;
  vx_i2c_attach(&cfg);
}
