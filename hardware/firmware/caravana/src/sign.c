/* ECDSA P-256 over SHA-256, raw r||s.
 * Identity (DevEUI + private key) lives in the last flash page, written at provisioning
 * (Renode: sysbus LoadBinary; real board: nrfjprog). One public ELF, a secret per animal.
 * Real build: key generated inside ATECC608B and never leaves it; this file becomes atcab_sign(). */
#include <stdio.h>
#include <string.h>
#include <tinycrypt/constants.h>
#include <tinycrypt/ecc.h>
#include <tinycrypt/ecc_dsa.h>
#include <tinycrypt/sha256.h>
#include <zephyr/random/random.h>
#include "caravana.h"

#define PROV_ADDR 0xFF000 /* inside storage_partition, unused by this app */

static const struct {
	uint8_t eui[8];
	uint8_t key[32];
} *const prov = (const void *)PROV_ADDR;

char dev_eui[17];

int prov_init(void)
{
	static const uint8_t blank[8] = {0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF};

	if (memcmp(prov->eui, blank, sizeof blank) == 0) {
		return -1; /* erased flash: not provisioned */
	}
	for (int i = 0; i < 8; i++) {
		snprintf(dev_eui + 2 * i, 3, "%02x", prov->eui[i]);
	}
	return 0;
}

/* tinycrypt's RNG hook (ECDSA nonce); the platform must provide it. 1 = ok. */
int default_CSPRNG(uint8_t *dst, unsigned int n)
{
	return sys_csrand_get(dst, n) == 0;
}

int sign(const uint8_t *msg, size_t n, uint8_t sig[64])
{
	struct tc_sha256_state_struct s;
	uint8_t hash[32];

	tc_sha256_init(&s);
	tc_sha256_update(&s, msg, n);
	tc_sha256_final(hash, &s);
	return uECC_sign(prov->key, hash, sizeof hash, sig, uECC_secp256r1()) == TC_CRYPTO_SUCCESS ? 0 : -1;
}
