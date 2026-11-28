// ST LIS2DW12 (acelerómetro 3 ejes), chip a medida para Velxio. I2C 0x19.
// Registros con puntero y auto-incremento: WHO_AM_I (0x0F) = 0x44, CTRL1..CTRL7 (0x20..0x26) se guardan,
// OUT_X_L..OUT_Z_H (0x28..0x2D) salen de los controles ax/ay/az en g (±2 g: 1 g = 16384, alineado a la izquierda).
// Vaca quieta: az = 1. Moverla: subir ax.
#include "velxio-chip.h"
#include <stdint.h>
#include <stdlib.h>

typedef struct {
  vx_attr ax, ay, az;
  vx_pin ain;
  uint8_t reg[0x40];
  uint8_t ptr;
  bool first;  // primer byte escrito = puntero de registro
} chip_t;

// Perilla: un potenciómetro en AIN (0-3,3 V) mueve el valor en vivo; sin cable, vale el atributo.
static double perilla(vx_pin ain, vx_attr a, double lo, double hi) {
  if (!vx_pin_wired(ain)) return vx_attr_read(a);
  double v = vx_pin_read_analog(ain) / 3.3;
  return lo + (v < 0 ? 0 : v > 1 ? 1 : v) * (hi - lo);
}

static void sample(chip_t *c) {
  vx_attr a[3] = {c->ax, c->ay, c->az};
  for (int i = 0; i < 3; i++) {
    double g = i == 0 ? perilla(c->ain, c->ax, 0, 2) : vx_attr_read(a[i]);  // perilla mueve ax
    g = g > 1.99 ? 1.99 : g < -2 ? -2 : g;
    int16_t raw = (int16_t)(g * 16384.0);
    c->reg[0x28 + 2 * i] = raw & 0xFF;
    c->reg[0x29 + 2 * i] = (uint16_t)raw >> 8;
  }
  c->reg[0x27] = 0x01;  // STATUS: DRDY
}


static bool on_connect(void *u, uint8_t addr, bool read) {
  chip_t *c = u;
  if (read) sample(c); else c->first = true;
  return true;
}

static uint8_t on_read(void *u) {
  chip_t *c = u;
  uint8_t v = c->ptr == 0x0F ? 0x44 : c->reg[c->ptr & 0x3F];
  c->ptr++;
  return v;
}

static bool on_write(void *u, uint8_t b) {
  chip_t *c = u;
  if (c->first) { c->ptr = b; c->first = false; }
  else { if (c->ptr >= 0x20 && c->ptr <= 0x26) c->reg[c->ptr] = b; c->ptr++; }
  return true;
}

static void on_stop(void *u) { (void)u; }

void chip_setup(void) {
  chip_t *c = calloc(1, sizeof *c);
  c->ax = vx_attr_register("ax", 0);
  c->ay = vx_attr_register("ay", 0);
  c->az = vx_attr_register("az", 1);
  c->ain = vx_pin_register("AIN", VX_ANALOG);
  vx_i2c_config cfg = {0};
  cfg.address = 0x19;
  cfg.scl = vx_pin_register("SCL", VX_INPUT);
  cfg.sda = vx_pin_register("SDA", VX_INPUT);
  cfg.on_connect = on_connect;
  cfg.on_read = on_read;
  cfg.on_write = on_write;
  cfg.on_stop = on_stop;
  cfg.user_data = c;
  vx_i2c_attach(&cfg);
}
