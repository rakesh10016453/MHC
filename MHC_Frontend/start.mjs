import fs from 'fs';
import http from 'http';
import net from 'net';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(__dirname, 'dist');
const DEFAULT_PORT = 5174;
const DEFAULT_API_PORT = 5000;
const PORT_SEARCH_LIMIT = 100;

const API_HOST = process.env.API_HOST || 'localhost';

const MIME = {
  '.html': 'text/html',
  '.js': 'application/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.json': 'application/json',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
};

function parsePort(name, fallback) {
  const value = Number.parseInt(process.env[name] ?? '', 10);
  return Number.isInteger(value) && value > 0 && value <= 65535 ? value : fallback;
}

function isPortAvailable(port) {
  return new Promise((resolve) => {
    const tester = net.createServer();

    tester.once('error', () => resolve(false));
    tester.once('listening', () => {
      tester.close(() => resolve(true));
    });

    tester.listen(port, '0.0.0.0');
  });
}

async function findAvailablePort(preferredPort) {
  const lastPort = Math.min(65535, preferredPort + PORT_SEARCH_LIMIT);

  for (let port = preferredPort; port <= lastPort; port += 1) {
    if (await isPortAvailable(port)) {
      return port;
    }
  }

  throw new Error(`No available port found from ${preferredPort} to ${lastPort}`);
}

function resolveStaticPath(requestUrl) {
  const { pathname } = new URL(requestUrl, 'http://localhost');
  const relativePath = pathname === '/' ? 'index.html' : `.${decodeURIComponent(pathname)}`;
  const resolvedPath = path.resolve(DIST, relativePath);

  if (resolvedPath !== DIST && !resolvedPath.startsWith(`${DIST}${path.sep}`)) {
    return null;
  }

  return resolvedPath;
}

const API_PORT = parsePort('API_PORT', DEFAULT_API_PORT);
const preferredPort = parsePort('PORT', DEFAULT_PORT);
const PORT = await findAvailablePort(preferredPort);

const server = http.createServer((req, res) => {
  const requestUrl = req.url || '/';

  if (requestUrl.startsWith('/api')) {
    const options = {
      hostname: API_HOST,
      port: API_PORT,
      path: requestUrl,
      method: req.method,
      headers: { ...req.headers, host: `${API_HOST}:${API_PORT}` },
    };

    const proxy = http.request(options, (proxyResponse) => {
      res.writeHead(proxyResponse.statusCode || 502, proxyResponse.headers);
      proxyResponse.pipe(res);
    });

    proxy.on('error', () => {
      res.writeHead(502);
      res.end('API unavailable');
    });

    req.pipe(proxy);
    return;
  }

  let filePath = resolveStaticPath(requestUrl);

  if (!filePath) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(DIST, 'index.html');
  }

  const ext = path.extname(filePath);
  const contentType = MIME[ext] || 'application/octet-stream';

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }

    res.writeHead(200, { 'Content-Type': contentType });
    res.end(data);
  });
});

server.listen(PORT, '0.0.0.0', () => {
  if (PORT !== preferredPort) {
    console.log(`Port ${preferredPort} is busy, using ${PORT} instead.`);
  }

  console.log('\n  MHC Dashboard running at:');
  console.log(`  -> Local: http://localhost:${PORT}/`);
  console.log(`  -> API:   http://${API_HOST}:${API_PORT}/api`);
  console.log('  -> Press Ctrl+C to stop\n');
});
