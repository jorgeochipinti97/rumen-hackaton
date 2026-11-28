# Rumen TAC · Crédito al ritmo del campo

**TAC: Trazabilidad Apta Crédito.** Un producto de [Rumen360](https://rumen360.com).

Proyecto para el **Aleph Hackathon Rosario** (28/11/2026), track Finanzas.

> El crédito para crecer existe. Casi nadie lo consigue.

Le llevamos a quien presta, banco o privado, un productor ya calificado, y le mostramos su garantía (hacienda y grano) todos los días.

## Verlo andando

| Qué | Dónde |
|---|---|
| La app (productor, Rumen TAC, prestamista) | https://tac.rumen360.com/app |
| La presentación animada | https://tac.rumen360.com/deck |
| El sitio público | https://tac.rumen360.com |
| El simulador de crédito | https://tac.rumen360.com/simulador |

La presentación se maneja con las flechas o con clic en los bordes; la tecla `F` la pone a pantalla completa. Una de sus láminas es la app real, embebida.

## El problema

- **16 de cada 100 productores** tienen crédito en un banco (39.000 de 250.000 explotaciones; Bichos de Campo, 14/08/2026).
- Quien presta **no puede ver** el grano ni los animales. Para cubrirse pide avales, antigüedad y bienes fijos, y la mayoría de los productores no los tiene.
- El ganadero recría sus hembras en vez de comprar vientres: el rodeo no escala. El agricultor vende el grano en cosecha para hacerse de plata, cuando menos vale.

## Qué hacemos

1. **Calificamos al productor.** Quién es (ARCA), qué debe (central de deudores del Banco Central) y qué tiene declarado (SENASA).
2. **Medimos su garantía.** Una caravana inteligente en cada animal y una sonda en cada silobolsa, más imagen satelital (Copernicus) y clima (NASA POWER).
3. **Lo llevamos a quien presta.** Con la cotización sellada en Blockchain Federal Argentina y el seguimiento por WhatsApp.

El crédito se pide, se cotiza en kilos de novillo, se aprueba y se sigue desde la app. Quien presta ve la garantía en vivo: cada animal en su potrero, con su número oficial, su temperatura y su última lectura firmada.

## Los dos equipos

| Equipo | Qué mide | Cómo |
|---|---|---|
| **Caravana inteligente** (hacienda) | Posición, actividad y temperatura de cada animal | nRF52840, LoRaWAN 915 MHz, GNSS, acelerómetro, TMP117, celda solar |
| **Sonda de silobolsa** (grano) | CO2 y humedad dentro de la bolsa | ESP32-C3, LoRaWAN 915 MHz, STC31-C, SHT45, panel solar |

Cada lectura sale **firmada** por el equipo (ECDSA P-256) y la plataforma vuelve a verificar la firma. El hardware está simulado: corre el firmware real sobre Renode (caravana) y Wokwi (sonda). Detalle de piezas y precios en [`hardware/`](hardware/README.md).

## Qué hay en el repositorio

| Carpeta | Qué es | Con qué |
|---|---|---|
| `apps/api` | La plataforma: pedidos, cotización, garantía, verificación de firmas, agente y servidor MCP | NestJS, Prisma, Postgres |
| `apps/web` | Las tres pantallas: productor, Rumen TAC y prestamista | Next.js, React, Tailwind |
| `landing` | Sitio público, simulador de crédito y presentación animada | Next.js, three.js, Framer Motion |
| `hardware` | Firmware de la caravana y de la sonda, servidor de equipos y precios | Zephyr, Arduino, Python |

## El equipo

Santiago Martínez Burgos · Jorge Ochipinti · Santiago Rodríguez Gramajo

## Correr la aplicación

```bash
pnpm install
docker compose up -d db
cp apps/api/.env.example apps/api/.env
pnpm --filter api db:push
pnpm dev:api   # API interna, puerto 4000
pnpm dev:web   # la app: http://localhost:6969
```

La app expone un solo puerto, el **6969**: la web reenvía `/api` a la API interna (`API_INTERNA`).

Tres roles, cada uno con su entrada (`/productor`, `/tac`, `/presta`):

1. **Productor:** pide el crédito para comprar vientres, con su CUIT.
2. **Rumen TAC:** consulta la central de deudores del Banco Central, arma la cotización en kilos de novillo y la sella en Blockchain Federal Argentina.
3. **Prestamista:** aprueba con tasa y plazo, y ve la garantía: cada animal con su caravana, sobre el mapa, con avisos.

En la garantía, la primera caravana lee el firmware simulado (lecturas firmadas); las demás son lecturas de muestra y salen marcadas así.

## Qué venía de antes

El hackathon evalúa solo lo hecho el día del evento. Lo que se reutiliza se declara acá:

- Acceso a ARCA (padrón A13) ya en producción en otro proyecto del equipo.
- Conexión a Copernicus, NASA POWER y Open-Meteo, y carga por WhatsApp, de Rumen360.
- `caravana-sim`: simulador de caravana armado antes del evento.

## Landing, simulador y presentación (`landing/`)

El sitio público: cuenta el problema del crédito, muestra los dos equipos en 3D (three.js) y toma los pedidos de información. En el mismo proyecto viven el simulador de crédito (`/simulador`) y la presentación animada (`/deck`).

```bash
cd landing && pnpm install && pnpm dev   # http://localhost:3000/reservas · /simulador · /deck
```

Las reservas se guardan en Postgres con `DATABASE_URL` (la tabla `reservas` se crea sola). Sin esa variable el formulario responde que falta configurar la base.

## Cómo se relacionan las partes

- **`hardware/`**: firmware de la caravana y de la sonda. Cada lectura sale firmada con la clave privada del equipo (ECDSA P-256). El servidor de equipos guarda la lectura cruda, su firma y la clave pública de cada equipo, y los publica en `/api/latest` y `/api/devices`.
- **`apps/api`**: la plataforma. Registra cada equipo que ve (tabla `equipos`), lo ata a un préstamo vigente y, si es una caravana, al número oficial del animal. Vuelve a verificar la firma de cada lectura con la clave pública del equipo: no se fía del servidor de equipos. Si la firma no coincide, la lectura se rechaza y genera un aviso.
- **Reglas de negocio**: categoría del préstamo, especie en que se paga y precios de los equipos viven en `apps/api/src/mercado.ts` y `apps/api/src/destinos.ts`, y se publican en `GET /api/reglas`. La web, el agente y el servidor MCP leen de ahí.
- **`apps/web`**: las tres pantallas (productor, Rumen TAC, prestamista). No guarda precios ni reglas.
- **`landing/`**: el sitio público, el simulador y la presentación. Es independiente de la app; la presentación embebe la app en una lámina.

El campo 3D con los datos reales del productor no está en el repositorio. Se indica con `CAMPO3D_DIR` en `apps/api/.env`; si falta, la app usa una escena 3D propia más simple.
