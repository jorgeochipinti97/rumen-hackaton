/* Caravana inteligente: LIS2DW12 motion + TMP117 temp + GNSS position -> signed frame (payload.md kind 2) -> radio.
 * Uplink every CONFIG_CARAVANA_INTERVAL_S, or early on a motion event. */
#include <math.h>
#include <zephyr/device.h>
#include <zephyr/drivers/gnss.h>
#include <zephyr/drivers/sensor.h>
#include <zephyr/kernel.h>
#include <zephyr/logging/log.h>
#include <zephyr/sys/byteorder.h>
#include <zephyr/sys/timeutil.h>
#include "caravana.h"

LOG_MODULE_REGISTER(caravana, LOG_LEVEL_INF);

static const struct device *const accel = DEVICE_DT_GET(DT_NODELABEL(accel));
static const struct device *const temp = DEVICE_DT_GET(DT_NODELABEL(body_temp));

static K_MUTEX_DEFINE(fix_lock);
struct gnss_fix {
	int32_t lat, lon; /* 1e-7 deg */
	int64_t unix;
	bool valid;
};
static struct gnss_fix fix;

static void on_gnss(const struct device *dev, const struct gnss_data *d)
{
	if (d->info.fix_status == GNSS_FIX_STATUS_NO_FIX) {
		return;
	}
	struct tm t = {
		.tm_year = d->utc.century_year + 100, /* 20xx */
		.tm_mon = d->utc.month - 1,
		.tm_mday = d->utc.month_day,
		.tm_hour = d->utc.hour,
		.tm_min = d->utc.minute,
		.tm_sec = d->utc.millisecond / 1000,
	};

	k_mutex_lock(&fix_lock, K_FOREVER);
	fix.lat = (int32_t)(d->nav_data.latitude / 100); /* nano-deg -> 1e-7 */
	fix.lon = (int32_t)(d->nav_data.longitude / 100);
	fix.unix = timeutil_timegm64(&t);
	fix.valid = true;
	k_mutex_unlock(&fix_lock);
}
GNSS_DATA_CALLBACK_DEFINE(DEVICE_DT_GET(DT_NODELABEL(gnss)), on_gnss);

/* |a| deviation from 1 g, in mg. <0 on read error. */
static int motion_mg(void)
{
	struct sensor_value v[3];

	if (sensor_sample_fetch(accel) || sensor_channel_get(accel, SENSOR_CHAN_ACCEL_XYZ, v)) {
		return -1;
	}
	double x = sensor_value_to_double(&v[0]), y = sensor_value_to_double(&v[1]),
	       z = sensor_value_to_double(&v[2]);
	return (int)(fabs(sqrt(x * x + y * y + z * z) / 9.80665 - 1.0) * 1000.0);
}

static int16_t temp_centi(void)
{
	struct sensor_value v;

	if (sensor_sample_fetch(temp) || sensor_channel_get(temp, SENSOR_CHAN_AMBIENT_TEMP, &v)) {
		return INT16_MIN; /* sentinel: sensor fault, visible server-side as -327.68 C */
	}
	return (int16_t)(sensor_value_to_double(&v) * 100.0) + CONFIG_CARAVANA_TEMP_OFFSET;
}

int main(void)
{
	if (prov_init()) {
		LOG_ERR("not provisioned: no identity at 0xFF000");
		return 0;
	}
	if (!device_is_ready(accel) || !device_is_ready(temp)) {
		LOG_ERR("sensors not ready");
		return 0;
	}
	LOG_INF("dev %s", dev_eui);

	int64_t last_up = -CONFIG_CARAVANA_INTERVAL_S;
	uint32_t last_seq = 0;
	uint16_t peak = 0;

	/* ponytail: 1 Hz accel poll; field build = LIS2DW12 wake-up IRQ + sleep (uA vs mA) */
	for (;; k_sleep(K_SECONDS(1))) {
		int m = motion_mg();

		if (m > peak) {
			peak = m > UINT16_MAX ? UINT16_MAX : m;
		}

		int64_t now = k_uptime_get() / 1000;
		bool event = peak > CONFIG_CARAVANA_MOTION_MG && now - last_up >= CONFIG_CARAVANA_EVENT_GAP_S;

		if (!event && now - last_up < CONFIG_CARAVANA_INTERVAL_S) {
			continue;
		}

		k_mutex_lock(&fix_lock, K_FOREVER);
		struct gnss_fix f = fix;
		k_mutex_unlock(&fix_lock);
		if (!f.valid) {
			LOG_WRN("no GNSS fix yet, holding uplink"); /* seq is GNSS time: no fix, no seq */
			continue;
		}

		uint32_t seq = MAX((uint32_t)f.unix, last_seq + 1);
		uint8_t fr[6 + 13 + 64];

		fr[0] = 1; /* ver */
		fr[1] = 2; /* kind caravana */
		sys_put_le32(seq, fr + 2);
		sys_put_le32((uint32_t)f.lat, fr + 6);
		sys_put_le32((uint32_t)f.lon, fr + 10);
		sys_put_le16((uint16_t)temp_centi(), fr + 14);
		sys_put_le16(peak, fr + 16);
		fr[18] = event ? 1 : 0;

		if (sign(fr, 19, fr + 19)) {
			LOG_ERR("sign failed");
			continue;
		}
		radio_send(fr, sizeof fr);
		LOG_INF("seq=%u motion=%umg%s", (unsigned int)seq, peak, event ? " EVENT" : "");
		last_up = now;
		last_seq = seq;
		peak = 0;
	}
}
