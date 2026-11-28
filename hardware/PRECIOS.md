# Precios del hardware

Precios en USD al 28/11/2026. Lo que tiene link es precio publicado; lo que dice **estimado** es un cálculo propio por orden de magnitud, no una cotización.

## En una línea

Con la compra del kit, el software es gratis. Sin abono mensual.

## Prototipo y producción no cuestan lo mismo

- **Prototipo:** una sola unidad para probar. Cada chip se compra ya soldado en su plaquita lista para enchufar, y la carcasa se imprime en 3D. Es caro por unidad.
- **Producción:** miles de unidades iguales. Se compran los chips sueltos, se sueldan en una placa propia y la carcasa se hace por inyección con un molde. Es barato por unidad.

| Equipo | Prototipo (1 unidad) | Producción (1.000 unidades) | Precio de venta |
|---|---|---|---|
| Caravana | USD 150 a 160 | USD 50 a 60 | USD 130 a 150 |
| Sonda de silobolsa | USD 195 a 215 | USD 105 a 120 | USD 260 a 300 |
| Medidor de metano | USD 20 a 35 | USD 30 a 40 | USD 80 a 100 |

- El precio de venta es 2,5 veces el costo de fábrica (**estimado**): cubre importación, envío, garantía, soporte y servidores.
- Aparte, una sola vez: molde de inyección, USD 3.000 a 10.000 (**estimado**).

## Kits

| Kit | Qué trae | Costo de fábrica | Precio de venta |
|---|---|---|---|
| Grano | 1 antena + 3 sondas | USD 465 a 660 | USD 1.180 a 1.400 |
| Hacienda | 1 antena + 10 caravanas | USD 650 a 900 | USD 1.700 a 2.000 |
| Hacienda con metano | Kit hacienda + 5 medidores de metano | USD 800 a 1.100 | USD 2.100 a 2.500 |

- La antena LoRaWAN del campo se paga una sola vez: USD 150 a 300 de costo, USD 400 a 500 de venta (**estimado**).
- Las cantidades de cada kit son de ejemplo.
- El productor puede pagar el kit en cuotas dentro del crédito.

## Contra la competencia, a 3 años

| Rubro | Nosotros | Competencia |
|---|---|---|
| Caravana | USD 130 a 150, pago único | [Ceres Tag](https://4tags.com/shop/ceres-rancher-gen6-tag/): USD 40 más USD 4,99 por mes, unos USD 220 |
| | | [mOOvement](https://www.moovement.com/pricing): AUD 79 más AUD 15 por año, unos USD 80, más antena de AUD 2.575 |
| | | [SenseHub](https://www.dtnpf.com/agriculture/web/ag/news/article/2026/08/01/tag): USD 56 por vaca por año, unos USD 168 |
| Sonda | USD 260 a 300 por bolsa | [Wiagro](https://www.wiagro.com/es/smart-silobag/): no publica precio. En 2020 hablaban de [USD 1 por tonelada](https://www.a24.com/agro/actualidad-agro/como-smart-silobag-herramienta-permite-monitorear-silobolsas-alertas-tiempo-real-14072020_lSZPEHD3v), unos USD 200 en una bolsa de 200 t |
| Metano | USD 80 a 100 | [ZELP Sense](https://www.einpresswire.com/article/936908206/zelp-launches-zelp-sense-a-breakthrough-wearable-device-for-real-world-livestock-emissions-measurement-at-scale): no publica precio |
| | | [Collar universitario de Tailandia](https://www.researchgate.net/publication/388217067_Low-Cost_LoRa-Based_System_for_Continuous_GHGs_Monitoring_in_Cattle_Enhancing_Agricultural_Sustainability): 3.838 baht, unos USD 110 |

- **50 animales a 3 años:** Ceres Tag, USD 11.000; una antena nuestra con 50 caravanas, USD 6.900 a 8.000.
- **Caravana:** más barata que Ceres Tag en el total, más cara de entrada. mOOvement queda por debajo.

## Detalle: caravana

| Pieza | Prototipo | Producción |
|---|---|---|
| nRF52840 | [46,58](https://www.newark.com/nordic-semiconductor/nrf52840-dk/dev-kit-bluetooth-low-energy-soc/dp/50AC6445) | [5,55](https://www.digikey.com/en/products/detail/nordic-semiconductor-asa/NRF52840-QIAA-R/7725407) |
| Radio SX1262 | [4,39](https://www.seeedstudio.com/Wio-SX1262-Wireless-Module-without-IPEX-Tape-Reel-p-6417.html) | 4,39 |
| GNSS MAX-M10S | [45,95](https://www.sparkfun.com/sparkfun-gnss-receiver-breakout-max-m10s-qwiic.html) | [9,19](https://www.digikey.com/en/products/detail/u-blox/MAX-M10S-00B/15712906) |
| Acelerómetro LIS2DW12 | [3,90](https://www.dfrobot.com/product-2337.html) | [2,12](https://www.digikey.com/en/products/detail/stmicroelectronics/LIS2DW12TR/7348326) |
| Temperatura TMP117 | [11,50](https://www.adafruit.com/product/4821) | [4,36](https://www.digikey.com/en/products/detail/texas-instruments/TMP117AIDRVR/9685284) |
| Firma ATECC608B | [4,95](https://www.digikey.com/en/products/detail/microchip-technology/ATECC608B-SSHDA-B/13415061) | 0,90 |
| Cosecha BQ25570 | [13,99](https://www.ebay.com/itm/393398257156) | [5,14](https://www.digikey.com/en/products/detail/texas-instruments-va/BQ25570RGRR/5177811) |
| Celda solar 0,5 W | [2,50](https://www.seeedstudio.com/0-5W-Solar-Panel-55x70.html) | 2,50 |
| LiPo 500 mAh | [7,95](https://www.adafruit.com/product/1578?q=2500mah) | 7,95 |
| **Electrónica** | **142** | **42** |
| Placa, armado y componentes chicos (**estimado**) | — | 6 a 10 |
| Carcasa (**estimado**) | 5 a 20 | 2 a 4 |
| Prueba y embalaje (**estimado**) | — | 1 a 2 |

## Detalle: sonda de silobolsa

| Pieza | Prototipo | Producción |
|---|---|---|
| ESP32-C3 | [9,95](https://www.adafruit.com/product/5337) | [3,26](https://www.digikey.com/en/products/detail/espressif-systems/ESP32-C3-MINI-1-N4/13877574) |
| Radio LoRa | [19,95](https://www.adafruit.com/product/3072) | 4,39 (SX1262 equivalente) |
| CO2 STC31-C | [89,95](https://www.sparkfun.com/sparkfun-co2-sensor-stc31-qwiic.html) | [35,08](https://www.digikey.com/en/products/detail/sensirion-ag/STC31-C-R3/24394079) |
| Humedad SHT45 | [12,50](https://www.adafruit.com/product/6174) | [5,76](https://www.mouser.com/c/sensors/environmental-sensors/?m=Sensirion&series=SHT45) |
| Firma ATECC608B | [4,95](https://www.digikey.com/en/products/detail/microchip-technology/ATECC608B-SSHDA-B/13415061) | 0,90 |
| Batería 18650 | [9,83](https://www.sparkfun.com/lithium-ion-battery-18650-cell-2600mah.html) | 9,83 |
| Panel 2 W | [20,95](https://www.adafruit.com/product/5366) | 20,95 |
| Cargador CN3791 | [5,80](https://www.makerfabs.com/solar-panel-lipo-charger-mppt-cn3791.html) | 5,80 |
| **Electrónica** | **174** | **86** |
| Placa, armado y componentes chicos (**estimado**) | — | 6 a 10 |
| Carcasa y lanza de acero (**estimado**) | 20 a 40 | 10 a 20 |
| Prueba y embalaje (**estimado**) | — | 1 a 2 |

## Detalle: medidor de metano

| Pieza | Prototipo | Producción |
|---|---|---|
| ESP32 DevKitC | [9,99](https://www.pibot.com/esp32-typec-devkitc-v4-development-board) | |
| Sensor MQ-4 | [2,95](https://protosupplies.com/product/natural-gas-methane-sensor-module/) | |
| **Electrónica** | **13** | **20 a 25** (suma batería, radio y cargador, **estimado**) |
| Placa, armado, carcasa y prueba (**estimado**) | 5 a 20 | 10 a 15 |

## A confirmar antes de usar un número

- Varios precios publicados salen de páginas viejas: conviene abrir el link.
- Los precios de producción de los chips son por 1.000 o 3.000 unidades; panel y baterías están a precio minorista.
- Los costos de fábrica no incluyen envío ni importación.
