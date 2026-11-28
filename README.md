# Crédito al ritmo del campo

Proyecto para el Aleph Hackathon Rosario (28/11/2026), track Finanzas.

Le llevamos a quien presta, banco o privado, un productor ya calificado, y le mostramos su garantía (hacienda y grano) todos los días.

- Hardware: `hardware/`
- Pitch: `pitch/pitch.pdf`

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
