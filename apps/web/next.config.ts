import type { NextConfig } from "next";

const API = process.env.API_INTERNA ?? "http://localhost:4000";

const config: NextConfig = {
  async rewrites() {
    return [{ source: "/api/:ruta*", destination: `${API}/api/:ruta*` }];
  },
};

export default config;
