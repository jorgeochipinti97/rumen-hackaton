
#include <zephyr/sys/printk.h>
#include "caravana.h"

int radio_send(const uint8_t *frame, size_t n)
{
	char hex[2 * 128 + 1];

	if (n > 128) {
		return -1;
	}
	for (size_t i = 0; i < n; i++) {
		hex[2 * i] = "0123456789abcdef"[frame[i] >> 4];
		hex[2 * i + 1] = "0123456789abcdef"[frame[i] & 0xF];
	}
	hex[2 * n] = '\0';
	printk("UP %s %s\n", dev_eui, hex);
	return 0;
}
