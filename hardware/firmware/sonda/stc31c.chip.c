// Sensirion STC31-C (CO2), chip a medida para Velxio. I2C 0x29.
// 0x3639 = medir: devuelve gas (+CRC) y temperatura (+CRC). Los comandos con argumento se aceptan y se ignoran.
// El CO2 sale del control "co2" del chip: se mueve en vivo durante la demo.
#include "velxio-chip.h"
#include <stdint.h>
#include <stdlib.h>

typedef struct {
  vx_attr co2;           // % vol
  vx_pin ain;
  uint8_t in[5]; int n;  // última escritura: cmd(2) [+ arg(2) + crc]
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

static void word(uint8_t *o, uint16_t v) { o[0] = v >> 8; o[1] = v & 0xFF; o[2] = crc8(o, 2); }

static bool on_connect(void *u, uint8_t addr, bool read) {
  chip_t *c = u;
  if (!read) { c->n = 0; return true; }
  c->pos = 0;
  if (c->n >= 2 && c->in[0] == 0x36 && c->in[1] == 0x39) {
    double co2 = perilla(c->ain, c->co2, 0, 20);  // perilla: 0-20 % vol
    word(c->out, (uint16_t)(co2 * 32768.0 / 100.0 + 16384.5));  // hoja de datos: %vol = 100*(raw-2^14)/2^15
    word(c->out + 3, 20 * 200);                                  // temperatura propia: 20 °C fijos, el FW usa el SHT45
  }
  return true;
}

static uint8_t on_read(void *u) { chip_t *c = u; return c->pos < 6 ? c->out[c->pos++] : 0xFF; }

static bool on_write(void *u, uint8_t b) {
  chip_t *c = u;
  if (c->n < 5) c->in[c->n++] = b;
  return true;
}

static void on_stop(void *u) { (void)u; }

void chip_setup(void) {
  chip_t *c = calloc(1, sizeof *c);
  c->co2 = vx_attr_register("co2", 1.5);
  c->ain = vx_pin_register("AIN", VX_ANALOG);
  vx_i2c_config cfg = {0};
  cfg.address = 0x29;
  cfg.scl = vx_pin_register("SCL", VX_INPUT);
  cfg.sda = vx_pin_register("SDA", VX_INPUT);
  cfg.on_connect = on_connect;
  cfg.on_read = on_read;
  cfg.on_write = on_write;
  cfg.on_stop = on_stop;
  cfg.user_data = c;
  vx_i2c_attach(&cfg);
}
