// Sensirion STC31-C CO2 sensor, Wokwi custom chip (I2C 0x29).
// Implements what the firmware uses: 0x3639 measure (+ any arg-carrying set cmd is ACKed and ignored).
// CO2 comes from the chip control slider -> tweak live during the demo.
#include "wokwi-api.h"
#include <stdint.h>
#include <stdlib.h>

typedef struct {
  uint32_t co2;         // attr: %vol
  uint8_t in[5]; int n; // last write: cmd(2) [+ arg(2) + crc]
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

static void word(uint8_t *o, uint16_t v) { o[0] = v >> 8; o[1] = v & 0xFF; o[2] = crc8(o, 2); }

static bool on_connect(void *u, uint32_t addr, bool read) {
  chip_t *c = u;
  if (!read) { c->n = 0; return true; }
  c->pos = 0;
  if (c->n >= 2 && c->in[0] == 0x36 && c->in[1] == 0x39) {
    float co2 = attr_read_float(c->co2);
    word(c->out, (uint16_t)(co2 * 32768.0f / 100.0f + 16384.5f)); // datasheet: %vol = 100*(raw-2^14)/2^15
    word(c->out + 3, 20 * 200);                                    // own temp: fixed 20 C, FW uses SHT45
  }
  return true;
}

static uint8_t on_read(void *u) { chip_t *c = u; return c->pos < 6 ? c->out[c->pos++] : 0xFF; }

static bool on_write(void *u, uint8_t b) {
  chip_t *c = u;
  if (c->n < 5) c->in[c->n++] = b;
  return true;
}

void chip_init(void) {
  chip_t *c = calloc(1, sizeof *c);
  c->co2 = attr_init_float("co2", 1.5);
  i2c_init(&(i2c_config_t){
    .user_data = c, .address = 0x29,
    .scl = pin_init("SCL", INPUT), .sda = pin_init("SDA", INPUT),
    .connect = on_connect, .read = on_read, .write = on_write,
  });
}
