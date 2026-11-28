// u-blox MAX-M10S (GNSS), chip a medida para Velxio: manda $GPGGA y $GPRMC por UART a 9600 baudios, 1 vez por segundo.
// La posición sale de los controles lat/lon y da una vuelta lenta (~200 m), como una vaca pastando.
// La hora NMEA cuenta desde el arranque: el firmware toma la hora real de la red.
#include "velxio-chip.h"
#include <math.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

typedef struct {
  vx_uart uart;
  vx_attr lat, lon;
  vx_timer tick;
  uint32_t n;  // segundos desde el arranque (un tick por segundo)
} chip_t;

static void dm(char *o, double v, int width) {  // grados decimales -> (d)ddmm.mmmm
  v = fabs(v);
  int d = (int)v;
  sprintf(o, width == 2 ? "%02d%07.4f" : "%03d%07.4f", d, (v - d) * 60.0);
}

static void sentence(chip_t *c, const char *body) {
  uint8_t cs = 0;
  for (const char *p = body; *p; p++) cs ^= (uint8_t)*p;
  char line[120];
  int n = snprintf(line, sizeof line, "$%s*%02X\r\n", body, cs);
  vx_uart_write(c->uart, (const uint8_t *)line, (uint32_t)n);
}

static void on_tick(void *u) {
  chip_t *c = u;
  double t = (double)c->n++;  // ponytail: contador propio; el reloj del simulador no avanza en el runtime del ESP32
  double lat = vx_attr_read(c->lat) + 0.0009 * sin(t / 600.0);
  double lon = vx_attr_read(c->lon) + 0.0009 * cos(t / 600.0);
  int s = (int)t;
  char hms[16], la[16], lo[16], body[100];
  snprintf(hms, sizeof hms, "%02d%02d%02d.00", (s / 3600) % 24, (s / 60) % 60, s % 60);
  dm(la, lat, 2);
  dm(lo, lon, 3);
  snprintf(body, sizeof body, "GPGGA,%s,%s,%c,%s,%c,1,08,0.9,40.0,M,14.0,M,,", hms, la, lat >= 0 ? 'N' : 'S', lo, lon >= 0 ? 'E' : 'W');
  sentence(c, body);
  snprintf(body, sizeof body, "GPRMC,%s,A,%s,%c,%s,%c,0.0,0.0,010126,,,A", hms, la, lat >= 0 ? 'N' : 'S', lo, lon >= 0 ? 'E' : 'W');
  sentence(c, body);
}

static void on_rx(void *u, uint8_t b) { (void)u; (void)b; }  // comandos UBX: ignorados
static void on_tx_done(void *u) { (void)u; }

void chip_setup(void) {
  chip_t *c = calloc(1, sizeof *c);
  c->lat = vx_attr_register("lat", -29.236);
  c->lon = vx_attr_register("lon", -56.938);
  vx_uart_config cfg = {0};
  cfg.rx = vx_pin_register("RX", VX_INPUT);
  cfg.tx = vx_pin_register("TX", VX_INPUT_PULLUP);
  cfg.baud_rate = 9600;
  cfg.on_rx_byte = on_rx;
  cfg.on_tx_done = on_tx_done;
  cfg.user_data = c;
  c->uart = vx_uart_attach(&cfg);
  c->tick = vx_timer_create(on_tick, c);
  vx_timer_start(c->tick, 1000000000ULL, true);
}
