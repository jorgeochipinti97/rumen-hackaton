#pragma once
#include <stddef.h>
#include <stdint.h>

/* sign.c — identity from provisioned flash page; sim: software P-256. Real: ATECC608B, same signature. */
extern char dev_eui[17];
int prov_init(void);
int sign(const uint8_t *msg, size_t n, uint8_t sig[64]);

/* radio_uart.c — sim: hex line on console UART, server.py picks it up. Real: Zephyr LoRaWAN on SX1262. */
int radio_send(const uint8_t *frame, size_t n);
