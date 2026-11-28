# Firmware real · sonda y caravana

Las dos piezas de la lámina 05, con cada lectura **firmada (ECDSA P-256)** y verificada por el servidor antes de mostrarla a quien presta.

- **En vivo:** [silobolsa](https://silobolsa.rodriguezgramajo.com.ar) · [caravana](https://caravana.rodriguezgramajo.com.ar) · [Velxio](https://velxio.rodriguezgramajo.com.ar)
- **Formato del frame:** [`payload.md`](payload.md) · **Servidor y despliegue:** [`../server`](../server)

| Carpeta | Qué es | Dónde corre |
|---|---|---|
| `caravana/` | nRF52840 + Zephyr 3.7: LIS2DW12, TMP117, GNSS. El `zephyr.elf` que va a la placa. | Renode 1.17, siempre prendida en el servidor |
| `sonda/` | Sonda de silobolsa en Arduino: STC31-C (CO₂) y SHT45 (humedad) como chips a medida. | Velxio, cada visitante con su equipo |
| `caravana-velxio/` | La misma caravana en Arduino: LIS2DW12, TMP117 y GNSS (UART, NMEA) como chips a medida. | Velxio |
| `firma.h` | Común a los dos sketches: firma, base64, WiFi/hora y envío. | — |

## Probar en Velxio
1. En la página de la sonda o de la caravana: **Descargar proyecto**. Cada descarga es un equipo nuevo: clave propia, registrada en el servidor.
2. En Velxio: **Import** del .zip y **Run** (la primera compilación tarda; después sale del caché).
3. Girar las **perillas** (potenciómetros) conectadas a los chips: CO₂ 0–20 %, humedad 0–100 %, movimiento 0–2 g, temperatura 36–42 °C. Cambia en vivo, sin parar la simulación.

Por qué perillas: la edición OSS de Velxio toma los atributos del chip solo al arrancar; las perillas son la forma de mover un sensor en vivo.

## Simulación vs. placa: qué cambia
- **MCU en Velxio:** ESP32 DevKit. El WiFi del ESP32-C3 de Velxio se cuelga en `WiFi.begin` (pasa también con su propio ejemplo); el mismo sketch compila para el C3 (CI lo compila para los dos, los pines salen de `firma.h`).
- **Envío:** en el simulador, HTTP a `server:4269|4270` por la red interna (el TLS desde el QEMU de Velxio se corta en el handshake). La firma no depende del canal. En la placa: LoRaWAN AU915 (SX1276 / SX1262), mismo frame, 76 y 83 bytes → **DR3** o más.
- **ATECC608B:** no se simula. La firma es por software con la misma interfaz; en la placa la clave se genera dentro del chip y no sale.
- **Energía y sueño:** batería, panel y cosecha (CN3791, BQ25570) no están modelados; en sim el equipo no duerme.
