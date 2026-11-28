import type { NextConfig } from "next";
import { join } from "node:path";

const API = process.env.API_INTERNA ?? "http://localhost:4000";
const produccion = !!process.env.SALIDA;

const config: NextConfig = {
  basePath: process.env.NEXT_PUBLIC_BASE || undefined,
  distDir: process.env.SALIDA ?? ".next",
  output: produccion ? "standalone" : undefined,
  outputFileTracingRoot: produccion ? join(__dirname, "../..") : undefined,
  async rewrites() {
    return [{ source: "/api/:ruta*", destination: `${API}/api/:ruta*` }];
  },
};

export default config;
