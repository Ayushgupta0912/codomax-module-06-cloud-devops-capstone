'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = __dirname;
const PUBLIC = path.join(ROOT, 'public');
const STATIC = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/styles.css', ['styles.css', 'text/css; charset=utf-8']],
  ['/app.js', ['app.js', 'text/javascript; charset=utf-8']],
  ['/favicon.svg', ['favicon.svg', 'image/svg+xml']]
]);

function json(res, status, value) {
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff'
  });
  res.end(JSON.stringify(value));
}

function createServer(options = {}) {
  const logger = typeof options.logger === 'function' ? options.logger : (line) => console.log(line);
  const env = options.env || process.env;

  return http.createServer((req, res) => {
    const started = process.hrtime.bigint();
    const url = new URL(req.url || '/', 'http://localhost');
    const finish = () => {
      const durationMs = Number(process.hrtime.bigint() - started) / 1e6;
      logger(JSON.stringify({
        timestamp: new Date().toISOString(),
        level: res.statusCode >= 500 ? 'error' : 'info',
        method: req.method,
        path: url.pathname,
        status: res.statusCode,
        durationMs: Number(durationMs.toFixed(2))
      }));
    };
    res.on('finish', finish);

    res.setHeader('x-content-type-options', 'nosniff');
    res.setHeader('referrer-policy', 'strict-origin-when-cross-origin');
    res.setHeader('x-frame-options', 'DENY');
    res.setHeader('content-security-policy', "default-src 'self'; script-src 'self' https://esm.sh; connect-src 'self' https://*.supabase.co wss://*.supabase.co; style-src 'self'; img-src 'self' data:; base-uri 'none'; frame-ancestors 'none'");

    if (req.method !== 'GET' && req.method !== 'HEAD') {
      return json(res, 405, { error: 'Method not allowed' });
    }

    if (url.pathname === '/health' || url.pathname === '/ready') {
      return json(res, 200, {
        status: 'ok',
        service: 'codomax-cloudops-task-manager',
        uptimeSeconds: Math.floor(process.uptime()),
        timestamp: new Date().toISOString(),
        managedAuthConfigured: Boolean(env.SUPABASE_URL && env.SUPABASE_ANON_KEY)
      });
    }

    if (url.pathname === '/api/info') {
      return json(res, 200, {
        name: 'CloudOps Task Manager',
        version: '1.0.0',
        runtime: `Node.js ${process.versions.node}`,
        workflow: ['Git', 'GitHub', 'CI tests', 'Docker image', 'Deploy', 'Monitor'],
        managedServices: ['Supabase Auth', 'Supabase Postgres with Row Level Security']
      });
    }

    if (url.pathname === '/config.json') {
      // Only the Supabase publishable/anon client key is exposed to the browser.
      // Never place a Supabase service_role or secret key in these variables.
      return json(res, 200, {
        supabaseUrl: env.SUPABASE_URL || '',
        supabaseAnonKey: env.SUPABASE_ANON_KEY || ''
      });
    }

    const asset = STATIC.get(url.pathname);
    if (!asset) return json(res, 404, { error: 'Not found' });

    const file = path.join(PUBLIC, asset[0]);
    fs.readFile(file, (err, data) => {
      if (err) return json(res, 500, { error: 'Unable to load application file' });
      res.writeHead(200, {
        'content-type': asset[1],
        'cache-control': url.pathname === '/' ? 'no-cache' : 'public, max-age=300'
      });
      if (req.method === 'HEAD') return res.end();
      res.end(data);
    });
  });
}

if (require.main === module) {
  const port = Number.parseInt(process.env.PORT || '3000', 10);
  const server = createServer();
  server.listen(port, '0.0.0.0', () => {
    console.log(JSON.stringify({
      timestamp: new Date().toISOString(),
      level: 'info',
      message: 'server_started',
      port,
      environment: process.env.NODE_ENV || 'development'
    }));
  });
  const shutdown = (signal) => {
    console.log(JSON.stringify({ timestamp: new Date().toISOString(), level: 'info', message: 'shutdown_started', signal }));
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(1), 10000).unref();
  };
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

module.exports = { createServer };
