import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const DEFAULT_PORT = 5174;
const DEFAULT_API_PORT = 5001;

const parsePort = (value: string | undefined, fallback: number) => {
  const port = Number.parseInt(value ?? '', 10);
  return Number.isInteger(port) && port > 0 && port <= 65535 ? port : fallback;
};

const host = '0.0.0.0';
const port = parsePort(process.env.PORT, DEFAULT_PORT);
const apiHost = process.env.API_HOST || 'localhost';
const apiPort = parsePort(process.env.API_PORT, DEFAULT_API_PORT);

const apiProxy = {
  '/api': {
    target: `http://${apiHost}:${apiPort}`,
    changeOrigin: true,
  },
};

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host,
    port,
    proxy: apiProxy,
  },
  preview: {
    host,
    port,
    proxy: apiProxy,
  },
});
