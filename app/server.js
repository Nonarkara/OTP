// Local demo server: eligibility API + static briefing/demo pages. Zero dependencies.
import http from 'node:http';
import { readFile, readdir } from 'node:fs/promises';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildWorld } from './synthetic.js';
import { REASONS } from './engine.js';

const HERE = dirname(fileURLToPath(import.meta.url));
const PKG = join(HERE, '..');
const PORT = Number(process.env.PORT || 4517);
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.md': 'text/plain; charset=utf-8', '.svg': 'image/svg+xml' };

let world = buildWorld();
// PUBLIC_HOST (e.g. otp.nonarkara.org) admits the tunnel's hostname; nothing else gets through.
const ALLOWED_HOSTS = new Set([`localhost:${PORT}`, `127.0.0.1:${PORT}`, ...String(process.env.PUBLIC_HOST || '').split(',').filter(Boolean)]);
// ponytail: one shared world for every visitor; a world is rebuilt (255 ms) at most every 5 s,
// and once its audit log passes 5,000 entries. Per-visitor worlds if the demo gets real traffic.
let lastReset = 0;
const rebuild = () => { if (Date.now() - lastReset > 5000) { world = buildWorld(); lastReset = Date.now(); } };

const send = (res, code, body, type = TYPES['.json']) => {
  res.writeHead(code, { 'content-type': type, 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' });
  res.end(typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body));
};

function readJson(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (c) => { raw += c; if (raw.length > 10_000) { reject(new Error('body too large')); req.destroy(); } });
    req.on('end', () => {
      let v;
      try { v = raw ? JSON.parse(raw) : {}; } catch { return reject(new Error('invalid JSON')); }
      if (!v || typeof v !== 'object' || Array.isArray(v)) return reject(new Error('body must be a JSON object'));
      resolve(v);
    });
  });
}

async function api(req, res, path) {
  const { engine, scenarios } = world;
  if (req.method === 'GET' && path === '/api/scenarios') return send(res, 200, { scenarios, reasons: REASONS });
  if (req.method === 'GET' && path === '/api/state') return send(res, 200, { ...engine.stats(), dopaDown: engine.isUpstreamDown(), chain: engine.verifyChain() });
  if (req.method === 'GET' && path === '/api/review') return send(res, 200, engine.reviews());
  if (req.method === 'GET' && path === '/api/audit') return send(res, 200, { chain: engine.verifyChain(), tail: engine.audit.slice(-15).reverse() });
  if (req.method !== 'POST') return send(res, 404, { error: 'not found' });
  // CSRF guard: a page on another origin can't send application/json without a preflight we never answer,
  // and a browser that does send Origin must match this host.
  if (!String(req.headers['content-type'] || '').startsWith('application/json')) return send(res, 415, { error: 'content-type must be application/json' });
  const origin = req.headers.origin;
  if (origin && origin.replace(/^https?:\/\//, '') !== req.headers.host) return send(res, 403, { error: 'cross-origin request refused' });

  const body = await readJson(req);
  if (world.engine.audit.length > 5000) rebuild();
  if (path === '/api/verify') return send(res, 200, world.engine.verify(body));
  if (path === '/api/upstream') { world.engine.setUpstreamDown(body.dopaDown); return send(res, 200, { dopaDown: world.engine.isUpstreamDown() }); }
  if (path === '/api/reset') { rebuild(); return send(res, 200, { ok: true }); }
  const m = /^\/api\/review\/([\w-]+)$/.exec(path);
  if (m) {
    const c = world.engine.decide(m[1], body);
    return c ? send(res, 200, c) : send(res, 404, { error: 'no open case with that id' });
  }
  return send(res, 404, { error: 'not found' });
}

async function staticFile(res, path) {
  // Package docs, read-only: only 00–07 and README from the package root.
  const doc = /^\/docs\/((?:\d\d-[\w-]+|README)\.md)$/.exec(path);
  if (doc) {
    const names = await readdir(PKG);
    if (!names.includes(doc[1])) return send(res, 404, 'not found', TYPES['.md']);
    return send(res, 200, await readFile(join(PKG, doc[1])), TYPES['.md']);
  }
  const rel = path === '/' ? '/index.html' : path;
  if (!/^\/[\w.-]+(\/[\w.-]+)?$/.test(rel) || rel.includes('..')) return send(res, 404, 'not found', 'text/plain');
  const base = rel.startsWith('/data/') ? HERE : join(HERE, 'public');
  try {
    return send(res, 200, await readFile(join(base, rel)), TYPES[extname(rel)] || 'application/octet-stream');
  } catch {
    return send(res, 404, 'not found', 'text/plain');
  }
}

http.createServer(async (req, res) => {
  // DNS-rebinding guard: this demo answers only to localhost names.
  if (!ALLOWED_HOSTS.has(String(req.headers.host || ''))) return send(res, 421, { error: 'unknown host' });
  const path = new URL(req.url, 'http://x').pathname;
  try {
    if (path.startsWith('/api/')) return await api(req, res, path);
    return await staticFile(res, path);
  } catch (e) {
    // Only input errors carry their message to the caller; anything else is logged, not echoed.
    if (e.status) return send(res, e.status, { error: e.message });
    if (/body too large|invalid JSON|JSON object/.test(e.message)) return send(res, 400, { error: e.message });
    console.error(e);
    return send(res, 500, { error: 'internal error' });
  }
}).listen(PORT, '127.0.0.1', () => console.log(`OTP 17-45 demo on http://localhost:${PORT}`));
