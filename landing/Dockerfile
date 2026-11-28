# Landing Rumen TAC. Los NEXT_PUBLIC_* se meten en el código al compilar: van como build args.
FROM node:22-alpine AS build
WORKDIR /app
RUN corepack enable
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
ARG NEXT_PUBLIC_MAPBOX_TOKEN
ARG NEXT_PUBLIC_WHATSAPP_DUDAS
ENV NEXT_PUBLIC_MAPBOX_TOKEN=$NEXT_PUBLIC_MAPBOX_TOKEN NEXT_PUBLIC_WHATSAPP_DUDAS=$NEXT_PUBLIC_WHATSAPP_DUDAS NEXT_TELEMETRY_DISABLED=1
RUN pnpm build

FROM node:22-alpine
WORKDIR /app
RUN corepack enable
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1
COPY --from=build /app ./
EXPOSE 6969
# 0.0.0.0 y no 127.0.0.1: si no, el proxy del servidor no la alcanza.
CMD ["pnpm", "next", "start", "-H", "0.0.0.0", "-p", "6969"]
