// The measured-visual instrument, as a page function.
//
// Source: SLOP-FIELD-GUIDE.md, Appendix A (the reference checker), with the
// adaptations recorded in simcity/tools/vendor-slop-check.mjs:
//   A8  the hit test no longer treats body/html as a target at every point
//   A9  a control is probed where it is on screen, not only inside the fold
//   A10 the box census implements O17 ("a container that groups content"),
//        and the box-fit rule scans the same boxes the census counts
//
// The guide is the canon. When the guide changes, re-vendor this file and
// re-measure the surfaces; the numbers in 08-audit-record.md §5 are only
// comparable with the instrument that produced them.
//
// This copy is byte-identical to the PAGE_FN that
// simcity/tools/vendor-slop-check.mjs generates from the guide.
const PAGE_FN = function (opts) {
  const doc = document.documentElement, vw = doc.clientWidth, vh = innerHeight;
  const F = []; const A = [];
  const sel = el => { if (!el || el === document.body) return 'body'; let s = el.tagName.toLowerCase(); if (el.id) return s + '#' + el.id; if (typeof el.className === 'string' && el.className) s += '.' + el.className.trim().split(/\s+/).slice(0, 3).join('.'); const p = el.parentElement; if (p && p !== document.body) { const i = [...p.children].indexOf(el) + 1; s = p.tagName.toLowerCase() + '>' + s + ':nth-child(' + i + ')'; } return s; };
  const clipAnc = el => { let p = el.parentElement; while (p) { const s = getComputedStyle(p); if (/(hidden|clip|auto|scroll)/.test(s.overflowX)) return p; p = p.parentElement; } return null; };
  const opaque = el => { const s = getComputedStyle(el); const bg = s.backgroundColor; const m = bg.match(/rgba?\(([^)]+)\)/); const a = m && m[1].split(',')[3] !== undefined ? parseFloat(m[1].split(',')[3]) : (bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent' ? 1 : 0); return a >= 0.5 || /^(IMG|CANVAS|VIDEO|SVG)$/.test(el.tagName) || (el.textContent || '').trim().length > 0; };
  const hit = (el, x, y) => { const st = document.elementsFromPoint(x, y); return st.some(n => {
    if (n === el) return true;                 // the element itself
    if (el.contains(n)) return true;          // a descendant (icon in a button)
    if (!n.contains(el)) return false;        // unrelated
    if (n === document.body || n === document.documentElement) return false; // generic containers are not targets
    // An ancestor counts as a hit only when it can ACT on the control: a
    // label around a field, a link around a glyph. A plain div wrapper
    // receives the click and does nothing with it, so a control inside one
    // is still unreachable — which is the ordinary case in production
    // markup (a dead button inside a card), not the rare one.
    const tag = n.tagName;
    const act = /^(BUTTON|A|INPUT|SELECT|TEXTAREA|SUMMARY|LABEL)$/.test(tag) ||
      n.getAttribute('role') === 'button' || n.hasAttribute('onclick');
    if (!act) return false;
    return getComputedStyle(n).pointerEvents !== 'none'; // an ancestor that cannot be clicked is not a hit
  }); };
  // SP-01 offenders + SP-12 text spill
  const overflowX = doc.scrollWidth - vw;
  if (overflowX > 2) { const off = []; for (const el of document.querySelectorAll('body *')) { const b = el.getBoundingClientRect(); if (b.width > 0 && (b.right > vw + 1 || b.left < -1)) { const c = clipAnc(el); if (!c) off.push({ sel: sel(el), left: Math.round(b.left), right: Math.round(b.right), pos: getComputedStyle(el).position }); } } F.push({ pattern: 'SP-01', severity: 'S0', selector: 'html', evidence: { overflowX, offenders: off.slice(0, 15) }, fix: 'RB-01: fix offender at source; body clip is guard only' }); }
  for (const el of document.querySelectorAll('p,h1,h2,h3,li,td,button,a,span')) { if (!el.textContent.trim() || el.children.length) continue; const r = document.createRange(); r.selectNodeContents(el); const u = r.getClientRects(); if (!u.length) continue; let L = 1e9, R = -1e9, T = 1e9, B = -1e9; for (const q of u) { L = Math.min(L, q.left); R = Math.max(R, q.right); T = Math.min(T, q.top); B = Math.max(B, q.bottom); } const b = el.getBoundingClientRect(); const s = getComputedStyle(el); const pl = parseFloat(s.paddingLeft), pr = parseFloat(s.paddingRight), pt = parseFloat(s.paddingTop), pb = parseFloat(s.paddingBottom); if (R > b.right - pr + 2 || L < b.left + pl - 2 || B > b.bottom - pb + 2) F.push({ pattern: 'SP-12', severity: opts.stress ? 'S2' : 'S1', selector: sel(el), evidence: { spillRight: Math.round(R - (b.right - pr)), spillBottom: Math.round(B - (b.bottom - pb)) }, fix: 'overflow-wrap:anywhere; grapheme-safe clamp (TH-07); never fixed height' }); }
  // SP-04/13 occlusion + AX-02 effective tap
  const controls = [...document.querySelectorAll('a,button,[role="button"],input,select,textarea')];
  const a9StartY = scrollY; const a9PrevSB = doc.style.scrollBehavior; doc.style.scrollBehavior = 'auto';
  for (const el of controls) { const b = el.getBoundingClientRect(); if (b.width <= 0 || b.height <= 0) continue;
    el.scrollIntoView({ block: 'center', inline: 'nearest' });
    const b2 = el.getBoundingClientRect();
    const rs = el.getClientRects(); const r0 = rs.length ? rs[0] : b2;
    const cx = r0.left + r0.width / 2, cy = r0.top + r0.height / 2;
    if (cy < 0 || cy > vh || cx < 0 || cx > vw) continue; if (!hit(el, cx, cy)) { F.push({ pattern: 'SP-13', severity: 'S0', selector: sel(el), evidence: { centre: [Math.round(cx), Math.round(cy)], top: sel(document.elementsFromPoint(cx, cy)[0]) }, fix: 'pointer-events:none on decoration; wire or remove; RB-02' }); continue; }
    // A native toggle also activates through its associated label.
    const labelHit = el.matches('input[type="radio"],input[type="checkbox"]') && [...el.labels].some(label => {
      const box = label.getBoundingClientRect();
      return box.width >= 44 && box.height >= 44 && hit(el, box.x + box.width / 2, box.y + box.height / 2);
    });
    const probes = [[cx - 21, cy], [cx + 21, cy], [cx, cy - 21], [cx, cy + 21]];
    const hitOk = labelHit || probes.every(([x, y]) => x < 0 || y < 0 || x > vw || y > vh || hit(el, x, y));
    const inlineText = el.tagName === 'A' && getComputedStyle(el).display === 'inline' && !!el.closest('p,li,figcaption,blockquote,td,dd');
  if ((b.width < 24 || b.height < 24) && !hitOk && !inlineText) F.push({ pattern: 'AX-02', severity: 'S1', selector: sel(el), evidence: { w: Math.round(b.width), h: Math.round(b.height), hit44: hitOk }, fix: 'extend hit area invisibly (O16); ≥44 primary touch' }); else if (b.width < 24 || b.height < 24) A.push({ pattern: 'AX-02', evidence: { sel: sel(el), w: Math.round(b.width), h: Math.round(b.height), hit44: hitOk, note: 'small visual, hit≥44 — auditor judges (O16)' } }); }
  scrollTo(0, a9StartY); doc.style.scrollBehavior = a9PrevSB;
  // CH-01 / MP-02 chrome union
  const fixed = [...document.querySelectorAll('*')].filter(el => { const p = getComputedStyle(el).position; return p === 'fixed' || p === 'sticky'; });
  let topStack = 0, botStack = 0;
  for (const el of fixed) { const b = el.getBoundingClientRect(); if (b.width < vw * 0.6 || b.height <= 0) continue; if (b.top <= 2 && b.bottom < vh * 0.6) topStack = Math.max(topStack, b.bottom); if (b.bottom >= vh - 2 && b.top > vh * 0.4) botStack = Math.max(botStack, vh - b.top); }
  const chromePct = Math.round((topStack + botStack) / vh * 100);
  if (opts.map) { if (topStack > 56) F.push({ pattern: 'MP-02', severity: 'S1', selector: 'header/fixed', evidence: { topStack: Math.round(topStack), rule: '<=56' }, fix: 'RB-06 merge bands; symbols over prose' }); if (botStack > 56) F.push({ pattern: 'MP-02', severity: 'S1', selector: 'footer/fixed', evidence: { bottomStack: Math.round(botStack), rule: '<=56' }, fix: 'RB-06; consent band counts (O20)' }); }
  else if ((vh < 800 && chromePct > 18) || (vh >= 800 && chromePct > 12)) F.push({ pattern: 'CH-01', severity: 'S1', selector: 'fixed/sticky', evidence: { chromePct, topStack: Math.round(topStack), bottomStack: Math.round(botStack) }, fix: 'RB-06 chrome diet' });
  // MP-01 visible map share
  if (opts.map) { const mapEl = document.querySelector('#map,[data-map],.leaflet-container,.maplibregl-map,main canvas'); if (mapEl) { let mp = 0, tot = 0; for (let iy = 0; iy < 32; iy++) for (let ix = 0; ix < 32; ix++) { const x = (ix + 0.5) * vw / 32, y = (iy + 0.5) * vh / 32; tot++; const st = document.elementsFromPoint(x, y); const dec = st.find(opaque); if (dec && mapEl.contains(dec)) mp++; } const pct = Math.round(mp / tot * 100); if (pct < 60) F.push({ pattern: 'MP-01', severity: 'S1', selector: sel(mapEl), evidence: { firstScreenPct: pct, rule: '>=60' }, fix: 'RB-04 dock panels; slim bars; remove load modal' }); else A.push({ pattern: 'MP-01', evidence: { firstScreenPct: pct, status: 'pass' } }); } else F.push({ pattern: 'MP-01', severity: 'S1', selector: 'main', evidence: { mapEl: null }, fix: 'map element not found; verify selector' }); }
  // LG-01 logo boxing
  const logos = [...document.querySelectorAll('img,svg')].filter(el => /logo|brand|wordmark/i.test((el.getAttribute('alt') || '') + (el.getAttribute('src') || '') + el.id + (typeof el.className === 'string' ? el.className : '')) || (el.closest('header a[href="/"]')));
  for (const lg of logos) { let p = lg; while (p && p !== document.body && !/^(SECTION|MAIN)$/.test(p.tagName)) { const s = getComputedStyle(p); const bw = parseFloat(s.borderTopWidth) + parseFloat(s.borderLeftWidth); const bg = s.backgroundColor; const hasBg = bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent'; if (bw > 0 || s.outlineStyle !== 'none' || s.boxShadow !== 'none' || (hasBg && parseFloat(s.borderRadius) > 0)) { F.push({ pattern: 'LG-01', severity: 'S1', selector: sel(p), evidence: { border: bw, shadow: s.boxShadow !== 'none', bg: hasBg, radius: s.borderRadius }, fix: 'RB-07: logo directly on surface; strip chip/box/shadow' }); break; } p = p.parentElement; } }
  // MSH-02 box-fit (visual, O16/O17)
  const o17box = (el) => { const t = el.tagName; if (/^(A|BUTTON|INPUT|SELECT|TEXTAREA|LABEL|OPTION)$/.test(t)) return false; if (getComputedStyle(el).display === 'inline') return false; return el.children.length > 0; };
  for (const el of document.querySelectorAll('body *')) { const s = getComputedStyle(el); const b = el.getBoundingClientRect(); if (b.width < 20 || b.height < 12 || b.top > vh || b.bottom < 0) continue; if (!o17box(el)) continue; const isBox = parseFloat(s.borderTopWidth) > 0 || s.boxShadow !== 'none' || (s.backgroundColor !== 'rgba(0, 0, 0, 0)' && s.backgroundColor !== 'transparent'); if (!isBox || /^(TD|TH|TR|LI)$/.test(el.tagName) || el.closest('table,[role="grid"],.leaflet-container,.maplibregl-map')) continue; const r = document.createRange(); r.selectNodeContents(el); const rects = [...r.getClientRects()].filter(q => q.width > 0 && q.height > 0); if (!rects.length) continue; let L = 1e9, R = -1e9, T = 1e9, B = -1e9; for (const q of rects) { L = Math.min(L, q.left); R = Math.max(R, q.right); T = Math.min(T, q.top); B = Math.max(B, q.bottom); } const cw = R - L, ch = B - T; if (cw > 0 && ch > 0 && (b.width / cw > 2 || b.height / ch > 1.6)) A.push({ pattern: 'MSH-02', evidence: { sel: sel(el), wRatio: +(b.width / cw).toFixed(2), hRatio: +(b.height / ch).toFixed(2), note: 'candidate — auditor confirms grouping box vs instrument (O17)' } }); }
  // MSH-03 void occupancy
  { let rows = []; for (let iy = 0; iy < 32; iy++) { let occ = 0; for (let ix = 0; ix < 48; ix++) { const st = document.elementsFromPoint((ix + 0.5) * vw / 48, (iy + 0.5) * vh / 32); const d = st.find(opaque); if (d && d !== document.body && d !== doc) occ++; } rows.push(occ >= 48 * 0.6); } let run = 0, max = 0; for (const o of rows) { run = o ? 0 : run + 1; max = Math.max(max, run); } const voidPct = Math.round(max / 32 * 100); if (voidPct > 33) F.push({ pattern: 'MSH-03', severity: 'S1', selector: 'first-screen', evidence: { voidPct, rule: '<=33' }, fix: 'RB-03: shrink first expansion; named job or remove void' }); }
  // TH-01/02/03 + census
  const TH = /[\u0E01-\u0E3E\u0E40-\u0E7F]/; const fonts = {}, radii = {}, shadows = new Set(); let boxes = 0, pills = 0, sizes = new Set(), upper = 0, thaiBad = 0;
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
  // Native select menus are painted by the browser. The author controls the field, not option line boxes.
  while ((n = walk.nextNode())) { const t = n.textContent; if (!t.trim()) continue; const el = n.parentElement; if (!el) continue; const s = getComputedStyle(el); const fs = parseFloat(s.fontSize), lh = parseFloat(s.lineHeight) || fs * 1.2; const f = s.fontFamily.split(',')[0].replace(/["']/g, ''); fonts[f] = (fonts[f] || 0) + 1; sizes.add(Math.round(fs)); if (s.textTransform === 'uppercase') upper++; if (TH.test(t)) { const langOk = el.closest('[lang="th"],[lang^="th-"]') || /^th/i.test(doc.lang); if (!langOk) F.push({ pattern: 'TH-01', severity: 'S1', selector: sel(el), evidence: { text: t.slice(0, 30) }, fix: 'lang=th on block' }); if (lh / fs < 1.3) F.push({ pattern: 'TH-02', severity: 'S1', selector: sel(el), evidence: { ratio: +(lh / fs).toFixed(2) }, fix: 'Thai line-height ≥1.5 body / ≥1.3 heading' }); else if (lh / fs < 1.5 && !/^(H1|H2|H3|H4)$/.test(el.tagName)) F.push({ pattern: 'TH-02', severity: 'S1', selector: sel(el), evidence: { ratio: +(lh / fs).toFixed(2), role: 'body' }, fix: 'Thai body ≥1.5' }); if (s.letterSpacing !== '0px' && s.letterSpacing !== 'normal') F.push({ pattern: 'TH-03', severity: 'S1', selector: sel(el), evidence: { letterSpacing: s.letterSpacing }, fix: 'no tracking on Thai' }); if (s.fontStyle === 'italic') F.push({ pattern: 'TH-03', severity: 'S1', selector: sel(el), evidence: { italic: true }, fix: 'no synthetic italic on Thai' }); thaiBad++; } }
  for (const el of document.querySelectorAll('body *')) { const s = getComputedStyle(el); const b = el.getBoundingClientRect(); if (b.width <= 0) continue; if (s.borderRadius !== '0px') radii[s.borderRadius] = (radii[s.borderRadius] || 0) + 1; if (s.boxShadow !== 'none') shadows.add(s.boxShadow); const isBox = parseFloat(s.borderTopWidth) > 0 || s.boxShadow !== 'none' || (s.backgroundColor !== 'rgba(0, 0, 0, 0)' && s.backgroundColor !== 'transparent'); if (isBox && b.top < vh && !el.closest('table,[role="grid"],.leaflet-container,.maplibregl-map') && !/^(TD|TH|TR)$/.test(el.tagName) && o17box(el)) boxes++; if (parseFloat(s.borderRadius) >= b.height / 2 && b.height > 0 && b.width > b.height) pills++; }
  if (shadows.size > 3) F.push({ pattern: 'ST-04', severity: 'S1', selector: 'page', evidence: { distinctShadows: shadows.size, rule: '<=3' }, fix: 'shadow = elevation; ≤3' });
  if (boxes > 15) F.push({ pattern: 'MSH-02', severity: 'S1', selector: 'first-screen', evidence: { boxes, rule: '<=15', note: 'O17 definition applied' }, fix: 'subtract chrome; data cells excluded' });
  if (pills > 5) F.push({ pattern: 'ST-04', severity: 'S1', selector: 'page', evidence: { pills, rule: '<=5' }, fix: '≤5 pills' });
  if (sizes.size > 8) A.push({ pattern: 'SP-18', evidence: { typeSizes: sizes.size, rule: '<=8', note: 'census includes hidden/utility sizes — auditor confirms per screen' } });
  A.push({ pattern: 'CENSUS', evidence: { fonts: Object.keys(fonts), radii: Object.keys(radii).length, shadows: shadows.size, boxes, pills, typeSizes: sizes.size, uppercase: upper, thaiNodes: thaiBad } });
  // FM-01 input zoom
  if (vw <= 430) for (const el of document.querySelectorAll('input,select,textarea')) { const fs = parseFloat(getComputedStyle(el).fontSize); if (fs < 16) F.push({ pattern: 'FM-01', severity: 'S1', selector: sel(el), evidence: { fontSize: fs }, fix: '≥16px on focusable fields; never maximum-scale=1' }); }
  // SP-03 dup 3-gram
  const secEls = [...document.querySelectorAll('section,main>div')];
  const secs = secEls.map(s => (s.innerText || '').replace(/\s+/g, ' ').trim().toLowerCase());
  const grams = t => { const g = new Set(); for (let i = 0; i < t.length - 2; i++) g.add(t.slice(i, i + 3)); return g; };
  const substantial = t => { const w = t.split(/\s+/).filter(Boolean).length; const cjk = /[\u0E00-\u0E7F\u4E00-\u9FFF]/.test(t); return cjk ? t.length >= 350 : w >= 180; };
  for (let i = 0; i < secs.length; i++) for (let j = i + 1; j < secs.length; j++) { if (!secs[i] || !secs[j]) continue; if (secEls[i].contains(secEls[j]) || secEls[j].contains(secEls[i])) continue; const a = grams(secs[i]), b = grams(secs[j]); let inter = 0; for (const g of a) if (b.has(g)) inter++; const cont = inter / Math.max(1, Math.min(a.size, b.size)); if (cont > 0.8) { const sev = cont > 0.9 && substantial(secs[i]) && substantial(secs[j]) ? 'S0' : 'S1'; F.push({ pattern: 'SP-03', severity: sev, selector: 'sections[' + i + ',' + j + ']', evidence: { containment: +cont.toFixed(2), substantial: substantial(secs[i]) && substantial(secs[j]) }, fix: 'dedupe; every section answers a unique question' }); } }
  // SP-14 scroll sweep
  //
  // The stall test must be read against the sweep's OWN step. The sweep walks
  // the page in 19 steps, so a step is max/19 pixels wide; the rule calls a
  // step a stall when it moved less than 2px. On a page with only a few
  // pixels to scroll, every step is under 2px by construction — the page
  // scrolled perfectly, reached the bottom, and was reported as a scroll trap.
  // Measured on the OTP demo: 20px of scroll, steps of 1.05px, 16 "stalls",
  // an S0 that named a page that had finished scrolling. The stall is only
  // evidence of a trap when a real step was expected.
  // The sweep asks whether the scroll position MOVES. An animated scroll is
  // not a trap, so the sweep is forced to be instant: an author rule with
  // `!important` beats a plain inline style, so the override carries the same
  // priority, and the page's own value is restored afterwards.
  const sbVal = doc.style.getPropertyValue('scroll-behavior');
  const sbPri = doc.style.getPropertyPriority('scroll-behavior');
  doc.style.setProperty('scroll-behavior', 'auto', 'important');
  const max = doc.scrollHeight - vh; let last = -1, stall = 0, ok = true;
  const stepUsable = max / 19 >= 2;
  for (let i = 0; i < 20; i++) { scrollTo(0, Math.round(i * max / 19)); const y = scrollY; if (y < last - 2) ok = false; if (stepUsable && Math.abs(y - last) < 2 && y < max - 2) stall++; last = y; }
  scrollTo(0, 0);
  if (sbVal) doc.style.setProperty('scroll-behavior', sbVal, sbPri); else doc.style.removeProperty('scroll-behavior');
  if (!ok || stall > 2 || last < max - 2) F.push({ pattern: 'SP-14', severity: 'S0', selector: 'html', evidence: { monotonic: ok, stall, reachedBottom: last >= max - 2, scrollablePx: Math.round(max), stepPx: +(max / 19).toFixed(2) }, fix: 'no scroll-jacking; cooperative map gestures; snap proximity' });
  // meta / motion / page height
  if (!document.querySelector('meta[name="viewport"]')) F.push({ pattern: 'AX-06', severity: 'S1', selector: 'head', evidence: { viewportMeta: false }, fix: 'add viewport meta' });
  if (/user-scalable=no|maximum-scale=1/.test(document.querySelector('meta[name="viewport"]')?.content || '')) F.push({ pattern: 'AX-06', severity: 'S1', selector: 'meta[viewport]', evidence: { content: document.querySelector('meta[name="viewport"]').content }, fix: 'allow zoom' });
  let rm = false; for (const ss of document.styleSheets) { try { rm ||= [...ss.cssRules].some(r => (r.cssText || '').includes('prefers-reduced-motion')); } catch {} }
  if (!rm) F.push({ pattern: 'MO-07', severity: 'S1', selector: 'styles', evidence: { reducedMotion: false }, fix: 'prefers-reduced-motion path' });
  const ratio = +(doc.scrollHeight / vh).toFixed(1);
  if (!opts.map && (vw === 1440 || vw === 390)) { if (ratio > 20) F.push({ pattern: 'SP-02', severity: 'S0', selector: 'html', evidence: { viewportHeights: ratio }, fix: 'RB-08 compaction without deletion' }); else if (ratio > 10) F.push({ pattern: 'SP-02', severity: 'S1', selector: 'html', evidence: { viewportHeights: ratio }, fix: 'RB-08; MSH-05 scroll honesty' }); }
  // advisory default-token ratio (normalized)
  try { const cv = document.createElement('canvas'); cv.width = cv.height = 1; const cx = cv.getContext('2d', { willReadFrequently: true }); const targets = ['667eea', '764ba2', '6366f1', '8b5cf6', 'a855f7', 'd946ef', 'ec4899', '3b82f6', '10b981', '22d3ee', '0f172a', '111827', '18181b'].map(h => [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]); let hit = 0, tot = 0; for (const el of document.querySelectorAll('body *')) { const s = getComputedStyle(el); for (const c of [s.color, s.backgroundColor]) { if (!c || c === 'rgba(0, 0, 0, 0)' || c === 'transparent') continue; cx.fillStyle = '#000'; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; tot++; if (targets.some(t => Math.abs(t[0] - d[0]) <= 8 && Math.abs(t[1] - d[1]) <= 8 && Math.abs(t[2] - d[2]) <= 8)) hit++; } } A.push({ pattern: 'ST-01', evidence: { defaultTokenRatio: tot ? +(hit / tot).toFixed(2) : 0, note: 'ADVISORY only; never a gate (O2)' } }); } catch {}
  return { findings: F, advisory: A, meta: { vw, vh, overflowX, pageHeight: doc.scrollHeight, viewportHeights: ratio, topStack: Math.round(topStack), bottomStack: Math.round(botStack), lang: doc.lang } };
};

export { PAGE_FN };
