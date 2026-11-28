# Uplink payload v1

One binary frame per reading. Little-endian. Same bytes over LoRaWAN (real) or MQTT (sim).

```
off  size  field
0    1     ver      = 1
1    1     kind     1 = sonda, 2 = caravana
2    4     seq      u32 = device unix time (s), strictly increasing; replay guard (unique per device among verified rows)
6    N     body     per kind, below
6+N  64    sig      ECDSA P-256 over SHA-256(bytes[0 .. 6+N)), raw r||s (32+32, big-endian)
```

## kind 1 — sonda (N = 6, frame = 76 B)
| off | type | field     | unit      |
|-----|------|-----------|-----------|
| 6   | u16  | co2       | 0.01 %vol |
| 8   | i16  | temp      | 0.01 °C   |
| 10  | u16  | rh        | 0.01 %RH  |

seq = NTP time (sim) / LoRaWAN DeviceTimeReq (field).

## kind 2 — caravana (N = 13, frame = 83 B)
| off | type | field     | unit                              |
|-----|------|-----------|-----------------------------------|
| 6   | i32  | lat       | 1e-7 deg                          |
| 10  | i32  | lon       | 1e-7 deg                          |
| 14  | i16  | temp      | 0.01 °C                           |
| 16  | u16  | motion    | peak \|a\| deviation from 1 g, mg since last uplink |
| 18  | u8   | flags     | bit0 = sent because of motion event |

seq = GNSS time, bumped +1 if not greater than last.

## Transport
- Sim: `POST /uplink` JSON `{"deviceInfo":{"devEui":".."},"fPort":1,"data":"<base64 frame>"}` (sonda over HTTPS from Wokwi; caravana via Renode UART line `UP <eui> <hex>` read by the server). Same shape as a ChirpStack v4 uplink, so a ChirpStack HTTP integration drops in later.
- LoRaWAN AU915: 76/83 B needs **DR3+** (SF9, max 115 B). At SF10–12 (51 B max) it won't fit. ponytail: fixed DR3; if range needs SF12, split frame and sig over 2 uplinks.

## Verify
`pubkey` (64 B X||Y) in `device` table. `hardware/server/server.py` decodes, verifies, stores; bad sig stored with `verified = false` and never blocks a genuine seq.
