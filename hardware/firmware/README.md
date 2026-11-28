# Firmware real · sonda y caravana

Las dos piezas de la lámina 05 con el firmware que va a la placa, corriendo en simulación. Cada lectura sale **firmada (ECDSA P-256)** y el servidor la verifica antes de mostrarla a quien presta.

- **En vivo:** [silobolsa.rodriguezgramajo.com.ar](https://silobolsa.rodriguezgramajo.com.ar) · [caravana.rodriguezgramajo.com.ar](https://caravana.rodriguezgramajo.com.ar)
- **Formato del frame:** [`payload.md`](payload.md)
- **Servidor:** [`../server`](../server)

| | Sonda de silobolsa | Caravana |
|---|---|---|
| MCU | ESP32-C3 (Arduino-ESP32) | nRF52840 (Zephyr 3.7) |
| Sensores | STC31-C (CO₂), SHT45 (humedad/temp.) | LIS2DW12 (acelerómetro), TMP117 (temp.), MAX-M10S (GNSS, NMEA) |
| Simulación | Wokwi: chips a medida `stc31c.chip.c`, `sht45.chip.c` | Renode ≥ 1.17: el mismo `zephyr.elf` que se graba en la placa; modelo propio `tmp117.cs` |
| Identidad | `device_key.h` (provision.py) | DevEUI + clave en la última página de flash (0xFF000), cargada al provisionar |
| Enlace en sim | WiFi → `POST /uplink` por HTTPS | UART → servidor (`UP <eui> <hex>`) |
| Enlace en campo | LoRaWAN AU915 (RFM95W) | LoRaWAN AU915 (SX1262) |

## Probar la sonda (Wokwi)
1. Crear un proyecto ESP32-C3 en wokwi.com y subir `sketch.ino`, `diagram.json`, `stc31c.chip.c/.json`, `sht45.chip.c/.json`.
2. Sumar el archivo `device_key.h` (lo genera `../server/provision.py sonda <EUI> device_key.h`; **no va al repo**).
3. Play. Clic en el STC31-C y subir el CO₂ a 8 % → la página pasa a «riesgosa»; a 13 % → «insegura».

## Compilar la caravana
CI (`.github/workflows/firmware.yml`) compila y publica `zephyr.elf` en el release `caravana-fw`. A mano:
```sh
west init -l caravana && west update -o=--depth=1 -n
west build -b nrf52840dk/nrf52840 caravana
```
Correr: ver `../server/deploy/compose.yml` (Renode + servidor, `docker compose up -d`).

## Simulación vs. placa: qué cambia
- **Radio:** ningún simulador modela el SX1276/SX1262. Se cambia una función (`enviar()` / `radio_uart.c`) por el uplink LoRaWAN; el frame y la firma son los mismos. 76 y 83 bytes → AU915 **DR3** o más.
- **ATECC608B:** no se simula. La firma es por software con la misma interfaz; en la placa la clave se genera dentro del chip y no sale.
- **Energía y sueño:** batería, panel y cosecha (CN3791, BQ25570) no están modelados; en sim el equipo no duerme.
- **Clave de la sonda en Wokwi:** queda visible en el proyecto. Sirve para la demo, no para producción.
