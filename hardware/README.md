# Crédito al ritmo del campo · Hardware

El hardware está **100 % simulado**. Se puede salir a producir apenas existan las piezas físicas: el firmware y el circuito son los mismos.

Acá está el detalle de cada pieza, para qué sirve y dónde se consigue.

## Sonda de silobolsa (grano)

Va clavada dentro de la bolsa. Mide humedad y CO2, que son las dos variables que el INTA recomienda seguir en silobolsa, y avisa antes de que el grano se deteriore.

| Función | Pieza | Para qué | Comprar |
|---|---|---|---|
| Microcontrolador | Espressif ESP32-C3 (módulo ESP32-C3-MINI-1) | Lee los sensores, firma cada lectura y transmite. | [Amazon](https://www.amazon.com/s?k=ESP32-C3+development+board) |
| Radio | HopeRF RFM95W (Semtech SX1276), 915 MHz | Enlace LoRaWAN AU915 hasta el gateway del campo. | [Amazon](https://www.amazon.com/s?k=RFM95W+915MHz+LoRa+module) |
| CO2 | Sensirion STC31-C, 0 a 100 % vol., I2C | Mide el CO2 entre los granos: sube cuando el grano empieza a deteriorarse. | [Amazon](https://www.amazon.com/s?k=Sensirion+STC31+CO2+sensor) |
| Humedad y temperatura | Sensirion SHT45, I2C | Humedad relativa y temperatura dentro de la bolsa. | [Amazon](https://www.amazon.com/s?k=SHT45+sensor+breakout) |
| Firma | Microchip ATECC608B | Guarda la clave del equipo y firma cada lectura (ECDSA P-256). | [Amazon](https://www.amazon.com/s?k=ATECC608+breakout) |
| Batería | Celda Li-ion 18650 | Autonomía entre días sin sol. | [Amazon](https://www.amazon.com/s?k=18650+lithium+battery+with+holder) |
| Panel | Panel solar de 2 W | Recarga la celda. | [Amazon](https://www.amazon.com/s?k=2W+6V+solar+panel) |
| Cargador | CN3791 (MPPT) | Carga la celda desde el panel. | [Amazon](https://www.amazon.com/s?k=CN3791+MPPT+solar+charger+module) |

**Simulación:** Wokwi, con el ESP32-C3 corriendo el firmware real y los sensores STC31-C y SHT45 como chips a medida por I2C (Chips API).

## Caravana inteligente (hacienda)

Va en la oreja del animal. Informa dónde está, cuánto se mueve y su temperatura, para saber que sigue vivo y en el campo.

| Función | Pieza | Para qué | Comprar |
|---|---|---|---|
| Microcontrolador | Nordic nRF52840 | Bajo consumo; corre el firmware sobre Zephyr RTOS. | [Amazon](https://www.amazon.com/s?k=nRF52840+development+board) |
| Radio | Semtech SX1262, 915 MHz | Enlace LoRaWAN AU915. | [Amazon](https://www.amazon.com/s?k=SX1262+915MHz+LoRa+module) |
| GNSS | u-blox MAX-M10S | Posición del animal por intervalos y ante evento. | [Amazon](https://www.amazon.com/s?k=u-blox+MAX-M10S+GPS+module) |
| Movimiento | ST LIS2DW12 (acelerómetro de 3 ejes) | Pasos y actividad: detecta celo, quietud o fuga. | [Amazon](https://www.amazon.com/s?k=LIS2DW12+accelerometer+breakout) |
| Temperatura | TI TMP117 (±0,1 °C) | Temperatura del animal. | [Amazon](https://www.amazon.com/s?k=TMP117+temperature+sensor+breakout) |
| Firma | Microchip ATECC608B | Un animal, una clave. | [Amazon](https://www.amazon.com/s?k=ATECC608+breakout) |
| Batería | Celda LiPo | Alimentación de la caravana. | [Amazon](https://www.amazon.com/s?k=3.7V+LiPo+battery+small) |
| Celda solar | Celda solar chica en la cara externa | Recarga durante el día. | [Amazon](https://www.amazon.com/s?k=mini+solar+cell+5V) |
| Cosecha de energía | TI BQ25570 | Carga la celda desde la solar con muy poca luz. | [Amazon](https://www.amazon.com/s?k=BQ25570+energy+harvester+module) |

**Simulación:** Renode, con la plataforma nRF52840 corriendo el mismo binario de Zephyr.

## Prototipo que ya corre

Una primera versión de la caravana, sobre ESP32, cuenta pasos con un acelerómetro y manda cada lectura al servidor. Corre en Wokwi y también en una placa real.

| Función | Pieza | Para qué | Comprar |
|---|---|---|---|
| Placa | ESP32 DevKit C v4 | La que usa el prototipo que ya corre en Wokwi. | [Amazon](https://www.amazon.com/s?k=ESP32+DevKitC+V4) |
| Movimiento | MPU6050 (I2C) | Cuenta pasos en el prototipo. | [Amazon](https://www.amazon.com/s?k=MPU6050+module) |
| Indicador | LED + resistencia de 220 Ω | Muestra la actividad. | [Amazon](https://www.amazon.com/s?k=LED+resistor+kit+220+ohm) |

## Medidor de metano

Va cerca del morro del animal. El metano sale en eructos: el equipo cuenta cada pico y cuánto gas hubo.

| Función | Pieza | Para qué | Comprar |
|---|---|---|---|
| Placa | ESP32 DevKit C v4 | La misma del prototipo de la caravana. | [Amazon](https://www.amazon.com/s?k=ESP32+DevKitC+V4) |
| Metano | MQ-4 (salida analógica) | Sensor de metano de bajo costo. | [Amazon](https://www.amazon.com/s?k=MQ-4+methane+sensor+module) |
| Indicador | LED + resistencia de 220 Ω | Se prende con cada eructo. | [Amazon](https://www.amazon.com/s?k=LED+resistor+kit+220+ohm) |

La lectura se pasa a ppm con la curva del MQ-4 de la librería abierta [MQUnifiedsensor](https://github.com/miguel5612/MQSensorsLib) (licencia MIT). El antecedente más cercano con MQ-4 es el equipo de la Universidad de Antioquia que mide el metano de vacas lecheras en el comedero, con el código publicado en el artículo ([Ramirez-Agudelo y otros, 2025](https://revistas.udea.edu.co/index.php/rccp/article/view/358533)).

## Correr la demo

Tres prototipos sobre ESP32, cada uno en su carpeta (`sonda/`, `caravana/`, `metano/`), y un tablero que muestra las lecturas en vivo.

1. Abrir `tablero/index.html` en el navegador.
2. En [wokwi.com/projects/new/esp32](https://wokwi.com/projects/new/esp32), pegar `sketch.ino` y `diagram.json` de la carpeta, y sumar en el Library Manager las librerías de `libraries.txt`.
3. Darle play. Cada 5 s sale una lectura y aparece en el tablero.
4. Con la simulación corriendo, hacer clic en el sensor y mover el valor: humedad o gas en la sonda, aceleración en X a 1 g en la caravana, gas en el medidor de metano.

La sonda clasifica la bolsa con los valores de INTA:

| Condición | CO2 (soja) | Humedad relativa entre los granos |
|---|---|---|
| Segura | menos de 4 % | menos de 70 % |
| Riesgosa | de 4 a 12 % | 70 % o más |
| Insegura | cerca o arriba de 11,5 a 14 % | |

Fuentes: [Bartosik y otros, INTA PRECOP II, 2009](https://plasticoscarmen.com/wp-content/uploads/2018/10/esp_almacenamiento_bolsasplasticas.pdf) para el CO2 y la [Guía para el manejo de maíz húmedo en postcosecha, INTA Balcarce](https://intainforma.inta.gob.ar/wp-content/uploads/Guia-para-el-manejo-de-maiz-humedo-en-postcosecha.pdf) para la humedad.

Las lecturas viajan por MQTT a un broker público (`broker.hivemq.com`), tema `ritmo-del-campo/demo-7f3k/<equipo>`. Los mismos tres `sketch.ino` corren en una placa real cambiando el nombre y la clave del WiFi.

## Del sensor al productor

Sensor → Firmware → LoRaWAN AU915 → ChirpStack → MQTT (Mosquitto) → API → Sello en Blockchain Federal Argentina → Plataforma y agente (web y WhatsApp)

En el simulador, el enlace LoRa se reemplaza por WiFi simulado.

## Herramientas

- **Wokwi** y **Renode**: simulación de las placas.
- **PlatformIO**: compilación del firmware.
- **wokwi-cli**: pruebas automáticas.
- **KiCad**: esquemático y placa.
- **Docker**: todo el sistema se levanta con `docker compose up`.

Los links de compra abren la búsqueda de cada pieza en Amazon.
