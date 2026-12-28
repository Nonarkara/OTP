// Local demo server: eligibility API + static briefing/demo pages. Zero dependencies.
import http from 'node:http';
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildFixtures } from './synthetic.js';
import { REASONS } from './engine.js';

const HERE = dirname(fileURLToPath(import.meta.url));
const PKG = join(HERE, '..');
const PORT = Number(process.env.PORT || 4517);
const publicDocuments = new Set((await readFile(join(HERE, 'public-documents.txt'), 'utf8')).trimEnd().split('\n'));
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.md': 'text/plain; charset=utf-8', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.pdf': 'application/pdf', '.woff2': 'font/woff2' };

// Retired pages answer at the page that took their content. A browser keeps the #fragment across the redirect; moved.js resolves it.
const MOVED = {
  '/index.html': '/', '/eligibility.html': '/',
  '/kb.html': '/report.html', '/kb-compare.html': '/report.html', '/studies.html': '/report.html', '/systems.html': '/report.html', '/architecture.html': '/report.html',
  '/tap.html': '/ride.html', '/tap-guide.pdf': '/ride.html', '/ride-lab.html': '/ride.html',
};

const publicHosts = String(process.env.PUBLIC_HOST || '').split(',').map((host) => host.trim()).filter(Boolean);
const ALLOWED_HOSTS = new Set([`localhost:${PORT}`, `127.0.0.1:${PORT}`, ...publicHosts]);
// The public origin serves only fixtures, including when reached on loopback through the tunnel.
const scenarioOnly = publicHosts.length > 0;
const { scenarios, newEngine } = buildFixtures();
const scenariosById = new Map(scenarios.map((scenario) => [scenario.id, scenario.request]));
const sessions = new Map();
const sessionLifetime = 30 * 60 * 1000;
const maxSessions = 128;
const maxEvents = 128;

const send = (res, code, body, type = TYPES['.json']) => {
  res.writeHead(code, {
    'content-type': type,
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
    'referrer-policy': 'no-referrer',
    'strict-transport-security': 'max-age=31536000',
    'permissions-policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
    'content-security-policy': "default-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'",
  });
  res.end(typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body));
};

async function readJson(req) {
  const chunks = [];
  let bytes = 0;
  for await (const chunk of req.iterator({ destroyOnReturn: false })) {
    bytes += chunk.length;
    if (bytes > 10_000) return { status: 413, error: 'body too large' };
    chunks.push(chunk);
  }
  let value;
  try { value = bytes ? JSON.parse(Buffer.concat(chunks)) : {}; }
  catch { return { status: 400, error: 'invalid JSON' }; }
  if (!value || typeof value !== 'object' || Array.isArray(value)) return { status: 400, error: 'body must be a JSON object' };
  return { value };
}

async function api(req, res, path) {
  const { method } = req;
  if (method === 'GET' && path === '/api/scenarios') {
    const available = scenarioOnly ? scenarios.map(({ id, th, en, expect }) => ({ id, th, en, expect })) : scenarios;
    return send(res, 200, { scenarios: available, reasons: REASONS, scenarioOnly });
  }
  const read = method === 'GET' && ['/api/state', '/api/review', '/api/audit'].includes(path);
  const review = /^\/api\/review\/([a-f0-9]{8})$/.exec(path);
  const write = method === 'POST' && (review || ['/api/session', '/api/verify', '/api/upstream', '/api/reset'].includes(path));
  if (!read && !write) return send(res, 404, { error: 'not found' });

  let body;
  if (write) {
    const mediaType = String(req.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
    if (mediaType !== 'application/json') return send(res, 415, { error: 'content-type must be application/json' });
    const origin = req.headers.origin;
    if (origin && ![`http://${req.headers.host}`, `https://${req.headers.host}`].includes(origin)) {
      return send(res, 403, { error: 'cross-origin request refused' });
    }
    const parsed = await readJson(req);
    if (parsed.error) {
      if (parsed.status === 413) res.shouldKeepAlive = false; // close instead of draining an oversized body
      return send(res, parsed.status, { error: parsed.error });
    }
    body = parsed.value;
  }

  const now = Date.now();
  if (path === '/api/session') {
    for (const [id, entry] of sessions) if (entry.expires <= now) sessions.delete(id);
    if (sessions.size >= maxSessions) {
      res.setHeader('Retry-After', '60');
      return send(res, 429, { error: 'ระบบทดลองเต็ม กรุณาลองใหม่ใน 1 นาที / Demo full. Try again in one minute. / 混雑しています。1分後に再試行してください。' });
    }
    const session = randomUUID();
    sessions.set(session, { engine: newEngine(), expires: now + sessionLifetime });
    return send(res, 201, { session });
  }
  const sessionId = req.headers['x-otp-session'];
  const entry = sessions.get(sessionId);
  if (!entry || entry.expires <= now) return send(res, 410, { error: 'รอบทดลองหมดอายุ กรุณาโหลดหน้าใหม่' });
  entry.expires = now + sessionLifetime;
  // Map insertion order records use even when requests share the same millisecond.
  sessions.delete(sessionId);
  sessions.set(sessionId, entry);
  const { engine } = entry;
  // Only send the fields used by the console. Internal HMACs and arbitrary reviewer input stay server-side.
  const caseView = ({ case_id, cid_masked, status, final_reason, reason_code, registry_finding, approve_as }) =>
    ({ case_id, cid_masked, status, final_reason, reason_code, registry_finding, approve_as });
  if (path === '/api/state') return send(res, 200, { ...engine.stats(), dopaDown: engine.isUpstreamDown() });
  if (path === '/api/review') return send(res, 200, engine.reviews().map(caseView));
  if (path === '/api/audit') {
    const tail = engine.audit.slice(-15).reverse().map(({ seq, ts, event, outcome, decision, reason_code, dopa, cid_hmac, hash }) =>
      ({ seq, ts, event, outcome, decision, reason_code, dopa, cid_hmac: cid_hmac?.slice(0, 10), hash: hash.slice(0, 8) }));
    return send(res, 200, { chain: engine.verifyChain(), tail });
  }
  if (path === '/api/reset') {
    entry.engine = newEngine();
    entry.expires = now + sessionLifetime;
    return send(res, 200, { ok: true });
  }
  if (engine.audit.length >= maxEvents) return send(res, 409, { error: 'บันทึกเต็ม กรุณาล้างข้อมูลทดลองรอบนี้' });
  if (path === '/api/verify') {
    if (scenarioOnly || body.scenario !== undefined) {
      const fixture = scenariosById.get(body.scenario);
      if (!fixture || Object.keys(body).length !== 1) return send(res, 400, { error: 'เลือกสถานการณ์สังเคราะห์จากรายการ' });
      return send(res, 200, engine.verify(fixture));
    }
    return send(res, 200, engine.verify(body));
  }
  if (path === '/api/upstream') {
    if (typeof body.dopaDown !== 'boolean') return send(res, 400, { error: 'dopaDown must be boolean' });
    engine.setUpstreamDown(body.dopaDown);
    return send(res, 200, { dopaDown: engine.isUpstreamDown() });
  }
  if (review) {
    const c = engine.decide(review[1], { decision: body.decision, reason_code: body.reason_code });
    return c ? send(res, 200, caseView(c)) : send(res, 404, { error: 'no open case with that id' });
  }
  return send(res, 404, { error: 'not found' });
}

async function staticFile(res, path) {
  if (path === '/report.pdf') return send(res, 200, await readFile(join(PKG, 'report.pdf')), 'application/pdf');
  if (path === '/otp-dg-deck.pdf') return send(res, 200, await readFile(join(PKG, 'otp-dg-deck.pdf')), 'application/pdf');
  if (path.startsWith('/docs/')) {
    const name = path.slice('/docs/'.length);
    if (!publicDocuments.has(name)) return send(res, 404, 'not found', 'text/plain');
    try { return send(res, 200, await readFile(join(PKG, name)), TYPES['.md']); }
    catch (e) { if (e.code !== 'ENOENT') throw e; return send(res, 404, 'not found', TYPES['.md']); }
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

http.createServer({ requestTimeout: 15_000, headersTimeout: 10_000, connectionsCheckingInterval: 1000 }, async (req, res) => {
  // Accept only loopback and configured public hosts.
  if (!ALLOWED_HOSTS.has(String(req.headers.host || ''))) return send(res, 421, { error: 'unknown host' });
  try {
    const path = new URL(req.url, 'http://x').pathname;
    if (path.startsWith('/api/')) return await api(req, res, path);
    if (req.method === 'GET' || req.method === 'HEAD') {
      if (Object.hasOwn(MOVED, path)) {
        res.writeHead(301, { location: MOVED[path] + new URL(req.url, 'http://x').search, 'cache-control': 'no-store' });
        return res.end();
      }
      return await staticFile(res, path);
    }
    return send(res, 405, { error: 'method not allowed' });
  } catch (e) {
    // Only input errors carry their message to the caller; anything else is logged, not echoed.
    if (e.status) return send(res, e.status, { error: e.message });
    if (req.destroyed && !res.writable) return;
    console.error('OTP request failed', e.code || e.name);
    return send(res, 500, { error: 'internal error' });
  }
}).listen(PORT, '127.0.0.1', () => console.log(`OTP 17-45 demo on http://localhost:${PORT}`));
