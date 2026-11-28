#!/bin/sh
# Optional safety net: restart Renode if the always-on caravana stopped sending
# (server /api/health -> 503 after 4 min without a Renode uplink).
# Install by hand:  crontab -e  ->  */2 * * * * ~/aleph-demo/watchdog.sh
cd "$(dirname "$0")" || exit 1
curl -sf -m 5 -o /dev/null http://127.0.0.1:4270/api/health && exit 0
echo "$(date -Is) health failed, restarting renode" >> watchdog.log
docker compose restart renode >> watchdog.log 2>&1
