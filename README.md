# Rumen TAC · Crédito al ritmo del campo

TAC: Trazabilidad Apta Crédito.

Proyecto para el Aleph Hackathon Rosario (28/11/2026), track Finanzas.

Le llevamos a quien presta, banco o privado, un productor ya calificado, y le mostramos su garantía (hacienda y grano) todos los días.

- Aplicación: `apps/api` (NestJS + Prisma + Postgres) y `apps/web` (Next.js)
- Hardware: `hardware/`
- Pitch: `pitch/pitch.pdf`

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

## Landing de reservas (`landing/`)

Rumen TAC (trazabilidad apta crédito): lista de espera del kit hardware + software, con un campo 3D simulado (three.js) para probar los equipos antes de reservar.

```bash
cd landing && pnpm install && pnpm dev   # http://localhost:3000/reservas
```

Las reservas se guardan en Postgres con `DATABASE_URL` (la tabla `reservas` se crea sola). Sin esa variable el formulario responde que falta configurar la base.

## Cómo se relacionan las partes

- **`hardware/`**: firmware de la caravana y de la sonda. Cada lectura sale firmada con la clave privada del equipo (ECDSA P-256). El servidor de equipos guarda la lectura cruda, su firma y la clave pública de cada equipo, y los publica en `/api/latest` y `/api/devices`.
- **`apps/api`**: la plataforma. Registra cada equipo que ve (tabla `equipos`), lo ata a un préstamo vigente y, si es una caravana, al número oficial del animal. Vuelve a verificar la firma de cada lectura con la clave pública del equipo: no se fía del servidor de equipos. Si la firma no coincide, la lectura se rechaza y genera un aviso.
- **Reglas de negocio**: categoría del préstamo, especie en que se paga y precios de los equipos viven en `apps/api/src/mercado.ts` y `apps/api/src/destinos.ts`, y se publican en `GET /api/reglas`. La web, el agente y el servidor MCP leen de ahí.
- **`apps/web`**: las tres pantallas (productor, Rumen TAC, prestamista). No guarda precios ni reglas.
- **`landing/`**: el sitio público de preventa. Es independiente de la app y no muestra precios.

El campo 3D con los datos reales del productor no está en el repositorio. Se indica con `CAMPO3D_DIR` en `apps/api/.env`; si falta, la app usa una escena 3D propia más simple.
