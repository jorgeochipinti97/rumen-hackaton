#pragma once
#include <stddef.h>
#include <stdint.h>

extern char dev_eui[17];
int prov_init(void);
int sign(const uint8_t *msg, size_t n, uint8_t sig[64]);

int radio_send(const uint8_t *frame, size_t n);
