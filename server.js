'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const { URL } = require('url');

const PORT = Number(process.env.PORT) || 8765;
const isProd = process.env.NODE_ENV === 'production';
const HOST = process.env.HOST || (isProd ? '0.0.0.0' : '127.0.0.1');
const PUBLIC = path.join(__dirname, 'public');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.ico': 'image/x-icon',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
};

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'SAMEORIGIN',
  'Permissions-Policy': 'accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=()',
};

function cacheControlFor(ext, pathname) {
  if (ext === '.html' || pathname === '/index.html') {
    return 'public, max-age=0, must-revalidate';
  }
  if (['.jpg', '.jpeg', '.png', '.webp', '.woff', '.woff2'].includes(ext)) {
    return 'public, max-age=86400, stale-while-revalidate=604800';
  }
  if (ext === '.svg' || ext === '.ico') {
    return 'public, max-age=86400, stale-while-revalidate=604800';
  }
  if (ext === '.json' || ext === '.webmanifest' || ext === '.xml' || ext === '.txt') {
    return 'public, max-age=3600';
  }
  return isProd ? 'public, max-age=300' : 'no-cache';
}

function safeFilePath(root, urlPath) {
  const decoded = decodeURIComponent(urlPath.split('?')[0]);
  const resolved = path.resolve(path.join(root, decoded));
  const rootResolved = path.resolve(root);
  const rel = path.relative(rootResolved, resolved);
  if (rel.startsWith('..') || path.isAbsolute(rel)) {
    return null;
  }
  return resolved;
}

const server = http.createServer((req, res) => {
  const host = req.headers.host || `localhost:${PORT}`;

  try {
    const url = new URL(req.url || '/', `http://${host}`);
    let pathname = url.pathname;

    if (pathname === '/health' || pathname === '/healthz') {
      res.writeHead(200, {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-store',
        ...SECURITY_HEADERS,
      });
      res.end('ok');
      return;
    }

    if (pathname === '/') pathname = '/index.html';

    const filePath = safeFilePath(PUBLIC, pathname);
    if (!filePath) {
      res.writeHead(403, {
        'Content-Type': 'text/plain; charset=utf-8',
        ...SECURITY_HEADERS,
      });
      res.end('Forbidden');
      return;
    }

    fs.stat(filePath, (err, stat) => {
      if (err || !stat.isFile()) {
        res.writeHead(404, {
          'Content-Type': 'text/plain; charset=utf-8',
          ...SECURITY_HEADERS,
        });
        res.end('Not Found');
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      const type = MIME[ext] || 'application/octet-stream';
      const headers = {
        'Content-Type': type,
        'Cache-Control': cacheControlFor(ext, pathname),
        ...SECURITY_HEADERS,
      };
      res.writeHead(200, headers);
      fs.createReadStream(filePath).pipe(res);
    });
  } catch {
    res.writeHead(500, {
      'Content-Type': 'text/plain; charset=utf-8',
      ...SECURITY_HEADERS,
    });
    res.end('Server Error');
  }
});

server.listen(PORT, HOST, () => {
  console.log(`IPCARE site running at http://${HOST}:${PORT}/ (${isProd ? 'production' : 'development'})`);
});
