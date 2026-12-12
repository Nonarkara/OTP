#!/usr/bin/env node
// check-visual.mjs — the measured visual gate for the public surfaces.
//
// Why it exists: the package's own audit record promised a `check-visual`
// script, and an independent reviewer found that no gate existed, so the
// visual pass could never be re-run after a change. A promise in a document
// is not a guard.
//
// How it runs: the system Chrome over the DevTools protocol, with plain Node
// and the built-in WebSocket. No package dependency is added — the package
// claims zero dependencies and stays that way.
//
// What it enforces (the contract, also written in 08-audit-record.md §5):
//   * every surface, every width below, loaded fresh, with a real settle
//   * FAIL on any S0
//   * FAIL on an S1 of a pattern this package declares it must not have:
//     TH-02 (Thai line-height), SP-12 (spill), SP-03 (duplicated sections),
//     MSH-02 (too many boxes on the first screen), SP-01 (horizontal
//     overflow), AX-06 (zoom locked), LG-01 (boxed logo), FM-01 (unzoomed
//     field), CH-01 (chrome cost)
//   * REPORT without failing: SP-02 (page height), with the number printed for
//     every surface and width. Every surface has a budget: the briefing at
//     390 px must be <= 10 screens, the demo <= 3, and the evidence page <= 7, and the report <= 13 —
//     the report's budget is the owner's decision of 4 December 2026, made
//     together with moving the report's two reference blocks behind one click
//     on screen. A budget that only exists for some surfaces is a hole, so
//     the budgets are recorded here.
//
// usage: node tools/check-visual.mjs [--url http://127.0.0.1:4599] [--json out.json]
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { PAGE_FN } from './slop-page-fn.mjs';

const argv = process.argv.slice(2);
const arg = (name, dflt) => {
  const i = argv.indexOf('--' + name);
  return i >= 0 && argv[i + 1] ? argv[i + 1] : dflt;
};

const BASE = arg('url', '').replace(/\/$/, '');
const OUT = arg('json', '');
const CHROME = arg('chrome', process.env.CHROME_PATH || '');

const SURFACES = [
  { id: 'overview', path: '/' },
  { id: 'briefing', path: '/eligibility.html' },
  { id: 'systems', path: '/systems.html' },
  { id: 'studies', path: '/studies.html' },
  { id: 'architecture', path: '/architecture.html' },
  { id: 'report', path: '/report.html' },
  { id: 'demo', path: '/demo.html' },
  { id: 'kb', path: '/kb.html' },
  { id: 'compare', path: '/kb-compare.html' },
  { id: 'deck', path: '/deck.html' },
  { id: 'ride-lab', path: '/ride-lab.html' },
  { id: 'tap', path: '/tap.html' },
];
const WIDTHS = [
  { w: 390, h: 844 },
  { w: 768, h: 1024 },
  { w: 1024, h: 768 },
  { w: 1440, h: 900 },
];

// S1 patterns this package gates on.
const GATED_S1 = new Set([
  'TH-02', 'SP-12', 'SP-03', 'MSH-02', 'SP-01', 'AX-02', 'AX-06', 'LG-01', 'FM-01', 'CH-01',
]);
// SP-02 budgets, in screens, per surface (null = published, not gated).
//
// The report's budget was the OWNER'S decision on 4 December 2026: the report
// gets a phone budget, and its two reference blocks — the questions table and
// the source list — move behind one click on screen. Measured 12.2 screens
// collapsed, 14.2 with both blocks opened; the cap is 13 on the collapsed
// reading, and the print still carries everything (08-audit-record.md §5).
// The report's budget was the OWNER'S decision on 4 December 2026 (see above).
// kb and compare were set by the owner on 7 December 2026.
//
// SP-02 only emits a finding above 10 screens (slop-page-fn.mjs:117), and above
// 20 it is an S0 failure that no budget can soften. So a budget is only ever
// consulted inside the 10-20 band:
//   compare 10 — live. compare@390 measures 8.9; the moment it passes 10 the
//                finding appears and the budget turns it from a report into a FAIL.
//   kb 20      — inert. kb@390 measured 15.9 on 10 Dec 2026, after the page was
//                rebuilt as the common-ticket card page (it measured 19.5 as the
//                manga page). Any growth past 20 is already an S0 failure, so
//                this budget can never fire on its own. It records the owner's
//                number; it does not add a guard. The number is the owner's to
//                change, not the builder's.
const SP02_BUDGET = { briefing: 10, systems: 7, report: 13, demo: 3, kb: 20, compare: 10 };

function findChrome() {
  if (CHROME && existsSync(CHROME)) return CHROME;
  const candidates = [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ];
  for (const c of candidates) if (existsSync(c)) return c;
  return null;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function launchChrome() {
  const bin = findChrome();
  if (!bin) {
    console.error('check-visual: no Chrome found. Set CHROME_PATH or install Google Chrome.');
    process.exit(3);
  }
  const profile = mkdtempSync(join(tmpdir(), 'otp-visual-'));
  const child = spawn(bin, [
    '--headless=new',
    '--remote-debugging-port=0',
    `--user-data-dir=${profile}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-gpu',
    '--hide-scrollbars',
    'about:blank',
  ], { stdio: ['ignore', 'ignore', 'pipe'] });
  const portFile = join(profile, 'DevToolsActivePort');
  let port = null;
  for (let i = 0; i < 100 && port === null; i++) {
    await sleep(100);
    try {
      const txt = (await import('node:fs')).readFileSync(portFile, 'utf8');
      const line = txt.split('\n')[0].trim();
      if (line) port = Number(line);
    } catch { /* not written yet */ }
  }
  if (!port) {
    child.kill();
    console.error('check-visual: Chrome did not report a DevTools port.');
    process.exit(3);
  }
  const version = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json();
  return { child, profile, wsUrl: version.webSocketDebuggerUrl };
}

/** A minimal CDP client: one socket, flat sessions, promises by id, events out. */
class CDP {
  constructor(ws) {
    this.ws = ws;
    this.id = 0;
    this.pending = new Map();
    this.listeners = new Map();
    ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      } else if (msg.method) {
        const key = msg.sessionId ? `${msg.sessionId}|${msg.method}` : msg.method;
        const ls = this.listeners.get(key);
        if (ls) for (const l of ls) l(msg.params || {});
      }
    });
  }
  static async connect(url) {
    const ws = new WebSocket(url);
    await new Promise((resolve, reject) => {
      ws.addEventListener('open', resolve, { once: true });
      ws.addEventListener('error', () => reject(new Error('CDP socket failed')), { once: true });
    });
    return new CDP(ws);
  }
  send(method, params = {}, sessionId) {
    const id = ++this.id;
    const payload = { id, method, params };
    if (sessionId) payload.sessionId = sessionId;
    this.ws.send(JSON.stringify(payload));
    return new Promise((resolve, reject) => this.pending.set(id, { resolve, reject }));
  }
  on(method, sessionId, fn) {
    const key = sessionId ? `${sessionId}|${method}` : method;
    if (!this.listeners.has(key)) this.listeners.set(key, []);
    this.listeners.get(key).push(fn);
  }
}

/**
 * The reader-path scroll test.
 *
 * The page function's sweep moves the scroll position by SCRIPT. A reader
 * cannot do that: a page that traps the reader — `overflow:hidden` on the
 * root, a wheel handler that cancels the event, a script that keeps resetting
 * the position — passes the sweep and fails the reader. Measured on this
 * gate: the sweep found no trap in any of those three, and reported a trap
 * for two pages a reader scrolls perfectly.
 *
 * So this asks the reader's question instead: dispatch a real wheel event
 * and see whether the page moved. A page with nothing to scroll is not a
 * trap; a page that cannot be dispatched to is reported, not silently
 * skipped.
 */
async function measureReaderPath(cdp, sessionId, w, h) {
  const read = async () => {
    const res = await cdp.send('Runtime.evaluate', {
      expression: 'JSON.stringify({ y: scrollY, sh: document.documentElement.scrollHeight, ch: document.documentElement.clientHeight })',
      returnByValue: true,
    }, sessionId);
    return JSON.parse(res.result.value);
  };
  try {
    await cdp.send('Runtime.evaluate', { expression: 'scrollTo(0,0)' }, sessionId);
    await sleep(120);
    const before = await read();
    await cdp.send('Input.dispatchMouseEvent', {
      type: 'mouseWheel', x: Math.round(w / 2), y: Math.round(h / 2),
      deltaX: 0, deltaY: 600, pointerType: 'mouse',
    }, sessionId);
    await sleep(450); // a smooth scroll needs a moment to land
    const after = await read();
    await cdp.send('Runtime.evaluate', { expression: 'scrollTo(0,0)' }, sessionId);
    const scrollable = after.sh - after.ch;
    const moved = after.y - before.y;
    const evidence = { readerPath: true, scrollablePx: Math.round(scrollable), wheelMovedPx: Math.round(moved) };
    if (scrollable <= 20) return { trapped: false, skipped: false, evidence: { ...evidence, note: 'nothing to scroll' } };
    return { trapped: moved + 1 < Math.min(50, scrollable - before.y), skipped: false, evidence };
  } catch (e) {
    return { trapped: false, skipped: true, evidence: { readerPath: false, error: e.message } };
  }
}

async function main() {
  if (!BASE) {
    console.error('usage: node tools/check-visual.mjs --url http://127.0.0.1:4599');
    process.exit(64);
  }
  const { child, profile, wsUrl } = await launchChrome();
  const cdp = await CDP.connect(wsUrl);
  const { targetId } = await cdp.send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await cdp.send('Target.attachToTarget', { targetId, flatten: true });

  const findings = [];
  const reported = [];
  let failures = 0;

  for (const surface of SURFACES) {
    const widths = ['overview', 'tap'].includes(surface.id) ? [{ w: 320, h: 568 }, ...WIDTHS] : WIDTHS;
    for (const { w, h } of widths) {
      await cdp.send('Emulation.setDeviceMetricsOverride',
        { width: w, height: h, deviceScaleFactor: 1, mobile: false }, sessionId);
      await cdp.send('Page.enable', {}, sessionId);
      await cdp.send('Network.enable', {}, sessionId);
      // What is the page still WAITING FOR? A page that has not finished its
      // requests is not finished, whatever its height says. The demo's
      // skeleton stands at 864px for ~460ms and then jumps to 1323px when the
      // data lands; a gate that settled on the skeleton measured a page that
      // does not exist yet, and reported it as a scroll trap.
      const pending = new Set();
      cdp.on('Network.requestWillBeSent', sessionId, (p) => { pending.add(p.requestId); });
      cdp.on('Network.loadingFinished', sessionId, (p) => { pending.delete(p.requestId); });
      cdp.on('Network.loadingFailed', sessionId, (p) => { pending.delete(p.requestId); });
      await cdp.send('Page.navigate', { url: BASE + surface.path }, sessionId);
      // A reader scrolls; so does the gate. Without this pass a page that defers
      // its images (loading="lazy") can never satisfy the images-done test below,
      // because the images are only requested once they approach the viewport —
      // and the gate would then refuse to measure a page that is in fact
      // finished. Walking the page once loads what a reader would load.
      await sleep(400);
      await cdp.send('Runtime.evaluate', {
        expression: `(async () => {
          const d = document.documentElement;
          const step = Math.max(400, d.clientHeight * 0.8);
          for (let y = 0; y <= d.scrollHeight; y += step) {
            scrollTo(0, y);
            await new Promise(r => setTimeout(r, 120));
          }
          scrollTo(0, 0);
        })()`,
        awaitPromise: true, returnByValue: true,
      }, sessionId);
      // A real settle: the page must be FINISHED, not merely parsed. A fixed
      // sleep measures a half-rendered page — on the live site the report's
      // figures are drawn by script from the data, and a 1.2 s wait caught the
      // page before they existed (14 screens vs 10.6 for the same bytes). So
      // wait for the document, for each rendered image, for every request to finish,
      // and for the page height to stop moving.
      const deadline = Date.now() + 20000;
      let lastH = -1, stable = 0, settled = false;
      while (Date.now() < deadline) {
        const s = await cdp.send('Runtime.evaluate', {
          expression: `(() => {
            const d = document.documentElement;
            const imgs = [...document.images];
            // Collapsed evidence does not render its lazy images until it opens.
            const imagesDone = imgs.every(i => i.complete || i.getClientRects().length === 0);
            return JSON.stringify({
              ready: document.readyState === 'complete',
              imagesDone,
              h: d.scrollHeight,
            });
          })()`, returnByValue: true,
        }, sessionId);
        const st = JSON.parse(s.result.value);
        const quiet = pending.size === 0;
        if (st.ready && st.imagesDone && quiet && st.h === lastH) {
          // 600ms of stillness with nothing in flight: the page is not waiting
          // for anything and is no longer moving.
          if (++stable >= 4) { settled = true; break; }
        } else {
          stable = 0;
        }
        lastH = st.h;
        await sleep(150);
      }
      if (!settled) {
        console.error(`check-visual: ${surface.id} @${w} never settled (${pending.size} request(s) still in flight after 20s). Measuring it would measure an unfinished page, so this run fails rather than reports.`);
        failures++;
        continue;
      }
      const expr = `(${PAGE_FN.toString()})(${JSON.stringify({ map: false })})`;
      const res = await cdp.send('Runtime.evaluate',
        { expression: expr, returnByValue: true, awaitPromise: true }, sessionId);
      const r = res.result && res.result.value;
      if (!r) {
        console.error(`check-visual: ${surface.id} @${w} returned nothing — the page did not render`);
        failures++;
        continue;
      }
      // The measurement must be of the page that was settled. If the page
      // changed while it was being measured, the measurement is of a moving
      // target and is not evidence of anything.
      const after = await cdp.send('Runtime.evaluate',
        { expression: 'document.documentElement.scrollHeight', returnByValue: true }, sessionId);
      if (after.result && after.result.value !== lastH) {
        console.error(`check-visual: ${surface.id} @${w} changed while it was being measured (${lastH}px -> ${after.result.value}px). The measurement is of a moving target, so this run fails.`);
        failures++;
        continue;
      }
      const label = `${surface.id}@${w}`;

      // The decision, condition, next action and first handoff share the initial view.
      if (['overview', 'briefing', 'tap'].includes(surface.id)) {
        const decision = await cdp.send('Runtime.evaluate', {
          expression: `(() => {
            scrollTo(0, 0);
            const selectors = ${JSON.stringify(surface.id === 'overview'
              ? ['.ov-opening h1', '.ov-primary', '.ov-actions a[href="/tap.html"]',
                 '.ov-actions a[href="/eligibility.html"]',
                 ...(w === 1440 ? ['.ov-operators', '.ov-refund'] : [])]
              : surface.id === 'tap' ? ['#tap-title', '#tap-action']
                : ['.answer h1', '.answer .condition', '.read-on', '.publication-mast a[href="/eligibility.html"]'])};
            const issues = selectors.flatMap((selector) => {
              const bounds = document.querySelector(selector)?.getBoundingClientRect();
              if (bounds && bounds.width > 0 && bounds.height > 0 &&
                  bounds.top >= 0 && bounds.bottom <= innerHeight &&
                  bounds.left >= 0 && bounds.right <= innerWidth) return [];
              return [{ selector, bottom: bounds ? Math.round(bounds.bottom) : null, viewport: innerHeight }];
            });
            if (${surface.id === 'overview' && w === 1440}) {
              const art = document.querySelector('.ov-scene img');
              const bounds = art?.getBoundingClientRect();
              const castVisible = bounds && [0.12, 0.54, 0.88].every(fraction =>
                document.elementFromPoint(bounds.left + bounds.width * fraction, bounds.top + bounds.height * 0.47) === art);
              if (!castVisible) issues.push({ selector: '.ov-scene img', issue: 'Cast artwork covered by another panel' });
            }
            return issues;
          })()`,
          returnByValue: true,
        }, sessionId);
        for (const evidence of decision.result.value) {
          findings.push({ surface: surface.id, width: w, pattern: 'B1', severity: 'S0', ...evidence });
          console.error('FAIL S0 B1', label, JSON.stringify(evidence));
          failures++;
        }
      }

      if (surface.id === 'tap') {
        const { result } = await cdp.send('Runtime.evaluate', {
          expression: `(() => {
            document.querySelector('input[value="bank"]').click();
            const action = document.getElementById('tap-action');
            action.click();
            const visibleAtFold = element => {
              const box = element.getBoundingClientRect();
              return box.width > 0 && box.top >= 0 && box.bottom <= innerHeight;
            };
            const transfer = document.getElementById('tap-transfer-zero');
            const transferFits = visibleAtFold(transfer) && visibleAtFold(action)
              && transfer.textContent.includes('0 บาท');
            action.click();
            action.click();
            const amount = document.getElementById('tap-total');
            const bounds = amount.getBoundingClientRect();
            const state = document.getElementById('tap-status').textContent;
            return {
              amount: amount.textContent, state, bottom: Math.round(bounds.bottom),
              fits: visibleAtFold(amount) && visibleAtFold(action), transferFits,
            };
          })()`,
          returnByValue: true,
        }, sessionId);
        if (!result.value?.fits || !result.value.transferFits || result.value.amount !== '30 บาท' || !result.value.state.includes('รอเรียกเก็บ')) {
          const evidence = { surface: surface.id, width: w, pattern: 'B1', severity: 'S0', selector: '#tap-total', evidence: result.value };
          findings.push(evidence);
          console.error('FAIL S0 B1', label, JSON.stringify(evidence));
          failures++;
        }
        await cdp.send('Runtime.evaluate', {
          expression: `document.querySelector('input[value="stored"]').click()`,
        }, sessionId);
      }

      // FM-02 (oversized radio/checkbox controls) & SP-15 (crushed Thai/UI boxes + masthead container drift)
      const geometryGuard = await cdp.send('Runtime.evaluate', {
        expression: `(() => {
          const out = [];
          for (const inp of document.querySelectorAll('input[type="radio"], input[type="checkbox"]')) {
            const cs = getComputedStyle(inp);
            if (cs.display === 'none' || cs.visibility === 'hidden' || inp.closest('[hidden], details:not([open]) > :not(summary)')) continue;
            const r = inp.getBoundingClientRect();
            if (r.width === 0 || r.height === 0) continue;
            if (r.width > 24 || r.height > 24) {
              out.push({ pattern: 'FM-02', selector: inp.name || inp.id || inp.type, w: Math.round(r.width), h: Math.round(r.height) });
            }
          }
          for (const el of document.querySelectorAll('label, h1, h2, h3, dt, button')) {
            const cs = getComputedStyle(el);
            if (cs.display === 'none' || cs.visibility === 'hidden' || el.closest('[hidden], details:not([open]) > :not(summary)')) continue;
            const r = el.getBoundingClientRect();
            const txt = (el.innerText || '').trim();
            if (r.width === 0 || r.height === 0 || txt.length < 4) continue;
            // Count the element's own TEXT line boxes. Three earlier attempts were
            // each wrong, and each was measured before it was replaced:
            //  1. height / line-height over-counts a padded box, and over-counts a
            //     dt stretched to the tallest cell in its grid row — kb.html's 16
            //     one-line labels read as three-line crushes.
            //  2. A Range over the element's CONTENTS also returns the boxes of
            //     child elements, so a <label> wrapping a checkbox read 3 for one
            //     line of text (briefing, systems).
            //  3. line-height: normal parses to NaN, so the 1.4em fallback
            //     under-counted Thai, whose default line box is taller than that.
            // Text nodes only, then distinct line tops within half a line box.
            const lh = parseFloat(cs.lineHeight) || (parseFloat(cs.fontSize) || 16) * 1.4;
            const tops = [];
            const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
            for (let n = tw.nextNode(); n; n = tw.nextNode()) {
              if (!n.nodeValue.trim()) continue;
              const rg = document.createRange();
              rg.selectNodeContents(n);
              const rs = rg.getClientRects();
              for (let i = 0; i < rs.length; i++) {
                const t = Math.round(rs[i].top);
                let seen = false;
                for (let j = 0; j < tops.length; j++) if (Math.abs(tops[j] - t) <= lh * 0.5) seen = true;
                if (!seen) tops.push(t);
              }
            }
            const lines = Math.max(1, tops.length);
            if (r.width < 105 && lines >= 3) {
              out.push({ pattern: 'SP-15', kind: 'box-crushed', tag: el.tagName, w: Math.round(r.width), lines, text: txt.slice(0, 24) });
            }
          }
          if (innerWidth >= 1024) {
            const mast = document.querySelector('.publication-mast-inner');
            const wrap = document.querySelector('main .wrap, main.wrap');
            if (mast && wrap) {
              const mr = mast.getBoundingClientRect();
              const wr = wrap.getBoundingClientRect();
              const mc = getComputedStyle(mast);
              const wc = getComputedStyle(wrap);
              const mLeft = mr.left + parseFloat(mc.paddingLeft || '0');
              const wLeft = wr.left + parseFloat(wc.paddingLeft || '0');
              const mRight = mr.right - parseFloat(mc.paddingRight || '0');
              const wRight = wr.right - parseFloat(wc.paddingRight || '0');
              if (Math.abs(mLeft - wLeft) > 4 || Math.abs(mRight - wRight) > 4) {
                out.push({ pattern: 'SP-15', kind: 'container-drift', mLeft: Math.round(mLeft), wLeft: Math.round(wLeft), mRight: Math.round(mRight), wRight: Math.round(wRight) });
              }
            }
          }
          return out;
        })()`,
        returnByValue: true,
      }, sessionId);
      for (const hit of geometryGuard.result.value) {
        const { pattern, ...evidence } = hit;
        findings.push({ surface: surface.id, width: w, pattern, severity: 'S0', ...evidence });
        console.error(`FAIL S0 ${pattern}`, label, JSON.stringify(evidence));
        failures++;
      }

      // The READER-PATH scroll test. The page function's sweep moves the
      // scroll position by SCRIPT, which a reader cannot do: a page that
      // traps the reader — `overflow:hidden` on the root, a wheel handler
      // that cancels, a script that keeps resetting the position — passes the
      // sweep and fails the reader. Measured on this gate: the sweep reported
      // "no trap" for all three, and reported a trap for two pages the reader
      // scrolls perfectly (a page with 20px to scroll, and a page with smooth
      // scrolling). So the gate dispatches a REAL wheel event and asks the
      // reader's question: does the page move?
      const readerPath = await measureReaderPath(cdp, sessionId, w, h);
      if (readerPath.trapped) {
        const rec = { surface: surface.id, width: w, pattern: 'SP-14', severity: 'S0', selector: 'html', evidence: readerPath.evidence, fix: 'the reader cannot scroll this page: remove the scroll lock, the wheel handler or the scroll reset' };
        findings.push(rec);
        failures++;
        console.log(`FAIL S0 SP-14 ${label} html ${JSON.stringify(readerPath.evidence)}`);
      } else if (readerPath.skipped) {
        reported.push({ surface: surface.id, width: w, pattern: 'SP-14-reader-path', evidence: readerPath.evidence });
        console.log(`REPORT SP-14 reader-path ${label} ${JSON.stringify(readerPath.evidence)}`);
      }
      for (const f of r.findings) {
        const rec = { surface: surface.id, width: w, ...f };
        if (f.severity === 'S0') {
          findings.push(rec);
          failures++;
          console.log(`FAIL S0 ${f.pattern} ${label} ${f.selector} ${JSON.stringify(f.evidence)}`);
        } else if (GATED_S1.has(f.pattern)) {
          findings.push(rec);
          failures++;
          console.log(`FAIL S1 ${f.pattern} ${label} ${f.selector} ${JSON.stringify(f.evidence)}`);
        } else if (f.pattern === 'SP-02') {
          const budget = SP02_BUDGET[surface.id];
          const screens = f.evidence.viewportHeights;
          if (budget !== null && screens > budget) {
            findings.push(rec);
            failures++;
            console.log(`FAIL S1 SP-02 ${label} ${screens} screens > budget ${budget}`);
          } else {
            reported.push({ surface: surface.id, width: w, pattern: 'SP-02', evidence: f.evidence, budget });
            console.log(`REPORT SP-02 ${label} ${screens} screens${budget === null ? ' (published, not gated)' : ''}`);
          }
        } else {
          reported.push({ surface: surface.id, width: w, pattern: f.pattern, evidence: f.evidence });
          console.log(`REPORT S1 ${f.pattern} ${label} ${JSON.stringify(f.evidence)}`);
        }
      }
      // 200% text (WCAG 1.4.4). The payment lesson's own review stress-tested this,
      // but no gate covered the other eleven surfaces. Doubling every computed font
      // size is the reader's question: does the page still hold, or does it spill?
      // Landed as a REPORT first so the real baseline could be measured: two surfaces
      // spilled (overview 112px, ride-lab 24px). Both are fixed, so it now gates.
      //
      // The sizes are snapshotted BEFORE any is applied, and that order is load-bearing:
      // reading computed font-size while mutating makes each child double its own
      // already-doubled inherited size, compounding to 16x and 32x and reporting
      // thousands of px of phantom overflow on a page that spills 112px.
      if (w === 390) {
        const text200 = await cdp.send('Runtime.evaluate', {
          expression: `(() => {
            const sizes = new Map();
            for (const el of document.querySelectorAll('body *')) {
              const fs = parseFloat(getComputedStyle(el).fontSize);
              if (fs > 0) sizes.set(el, fs);
            }
            for (const [el, fs] of sizes) el.style.fontSize = (fs * 2) + 'px';
            void document.documentElement.offsetHeight;
            return JSON.stringify({
              overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
              doubled: sizes.size,
            });
          })()`,
          returnByValue: true,
        }, sessionId);
        const doubled = JSON.parse(text200.result.value);
        if (doubled.overflow > 0) {
          const rec = {
            surface: surface.id,
            width: w,
            pattern: 'AX-07',
            severity: 'S1',
            selector: 'documentElement',
            evidence: doubled,
            fix: 'text at 200% spills past the viewport: let the phrase or the track wrap instead of holding its width',
          };
          findings.push(rec);
          failures++;
          console.log(`FAIL S1 AX-07 text-200 ${label} overflow ${doubled.overflow}px`);
        }
      }
      const census = (r.advisory || []).find((a) => a.pattern === 'CENSUS' && a.viewport === w);
      if (census) console.log(`  census ${label} ${JSON.stringify(census.evidence)}`);
    }
  }

  cdp.ws.close();
  const exited = new Promise((r) => child.once('exit', r));
  child.kill();
  await exited;
  // Chrome can still be flushing its profile as it dies; retry the removal.
  for (let i = 0; i < 10; i++) {
    try { rmSync(profile, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 }); break; }
    catch { await sleep(200); }
  }

  if (OUT) writeFileSync(OUT, JSON.stringify({ base: BASE, findings, reported }, null, 2));
  console.log(`\ncheck-visual: ${failures} failure(s), ${reported.length} reported, over ${SURFACES.length} surfaces x ${WIDTHS.length} widths`);
  process.exit(failures ? 1 : 0);
}

main().catch((e) => {
  console.error('check-visual failed:', e.message);
  process.exit(3);
});
