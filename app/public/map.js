// Eight-line map. Station coordinates come from the OTP GTFS feed.
// River and main roads come from an OpenStreetMap extract. Nothing here is guessed.
const SVG = 'http://www.w3.org/2000/svg';
const state = {
  data: null,
  base: null,
  line: 'all',
  station: null,
  world: null,
  cam: { x: 0, y: 0, k: 1 },
  fitted: false,
  drag: null,
  pointers: new Map(),
  pinch: null,
};

const el = (name, attrs = {}) => {
  const node = document.createElementNS(SVG, name);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  return node;
};

function bounds(data) {
  let minLat = 90, maxLat = -90, minLon = 180, maxLon = -180;
  for (const s of data.stations) {
    minLat = Math.min(minLat, s.lat); maxLat = Math.max(maxLat, s.lat);
    minLon = Math.min(minLon, s.lon); maxLon = Math.max(maxLon, s.lon);
  }
  const padLat = (maxLat - minLat) * 0.08;
  const padLon = (maxLon - minLon) * 0.08;
  return { minLat: minLat - padLat, maxLat: maxLat + padLat, minLon: minLon - padLon, maxLon: maxLon + padLon };
}

function project(lat, lon) {
  const b = state.world;
  const x = ((lon - b.minLon) / (b.maxLon - b.minLon)) * b.w;
  const y = ((b.maxLat - lat) / (b.maxLat - b.minLat)) * b.h;
  return [x, y];
}

function screenOf(lat, lon) {
  const [x, y] = project(lat, lon);
  return [x * state.cam.k + state.cam.x, y * state.cam.k + state.cam.y];
}

function colorOf(line) {
  return state.data.lines.find((l) => l.id === line)?.color || '#1b2440';
}

function fit(svg) {
  const w = svg.clientWidth || 800;
  const h = svg.clientHeight || 600;
  const b = bounds(state.data);
  // World units match the fitted frame, so k = 1 is the opening view.
  state.world = { ...b, w, h };
  state.cam = { x: 0, y: 0, k: 1 };
  state.fitted = true;
}

function metresPerWorld() {
  const b = state.world;
  const mid = (b.minLat + b.maxLat) / 2;
  const mPerDeg = 111320 * Math.cos((mid * Math.PI) / 180);
  return ((b.maxLon - b.minLon) * mPerDeg) / b.w;
}

function pathD(pts) {
  return pts.map(([lat, lon], i) => {
    const [x, y] = project(lat, lon);
    return `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(' ');
}

function draw() {
  const svg = document.getElementById('map');
  const data = state.data;
  if (!data || !state.base) return;
  const w = svg.clientWidth || 800;
  const h = svg.clientHeight || 600;
  if (!state.fitted) fit(svg);
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  svg.replaceChildren();

  const world = el('g', {
    class: 'world',
    transform: `translate(${state.cam.x} ${state.cam.y}) scale(${state.cam.k})`,
  });

  const roads = el('g', { class: 'roads' });
  for (const road of state.base.roads) {
    const width = road.kind === 'motorway' ? 1.6 : road.kind === 'trunk' ? 1.2 : 0.8;
    roads.append(el('path', { d: pathD(road.pts), fill: 'none', stroke: '#cfc8b8', 'stroke-width': width / state.cam.k, 'stroke-linecap': 'round' }));
  }
  world.append(roads);

  const river = el('g', { class: 'river' });
  for (const way of state.base.river) {
    river.append(el('path', { d: pathD(way.pts), fill: 'none', stroke: '#b7c9c4', 'stroke-width': 3.2 / state.cam.k, 'stroke-linecap': 'round' }));
  }
  world.append(river);

  if (state.station) {
    const s = state.data.stations.find((row) => row.id === state.station);
    if (s) {
      const [x, y] = project(s.lat, s.lon);
      const r = 400 / metresPerWorld();
      world.append(el('circle', { cx: x, cy: y, r, fill: 'rgb(27 36 64 / .06)', stroke: '#1b2440', 'stroke-width': 1 / state.cam.k }));
      const lm = state.data.lastMile[s.id] || { bus: [], boat: [] };
      for (const stop of [...lm.bus, ...lm.boat]) {
        const [sx, sy] = project(stop.lat, stop.lon);
        world.append(el('rect', {
          x: sx - 2.2 / state.cam.k, y: sy - 2.2 / state.cam.k,
          width: 4.4 / state.cam.k, height: 4.4 / state.cam.k,
          fill: lm.boat.includes(stop) ? '#005b8d' : '#565656',
        }));
      }
    }
  }

  const paths = el('g', { class: 'paths' });
  for (const path of data.paths) {
    if (state.line !== 'all' && path.line !== state.line) continue;
    paths.append(el('path', {
      d: pathD(path.pts), fill: 'none', stroke: colorOf(path.line),
      'stroke-width': (path.line === 'green' ? 3.2 : 2.6) / Math.sqrt(state.cam.k),
      'stroke-linecap': 'round', 'stroke-linejoin': 'round',
    }));
  }
  world.append(paths);

  const dots = el('g', { class: 'dots' });
  const seen = new Set();
  for (const s of data.stations) {
    if (state.line !== 'all' && !s.lines.includes(state.line)) continue;
    const key = `${s.lat},${s.lon},${s.name}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const [x, y] = project(s.lat, s.lon);
    const interchange = data.interchanges.some((ix) => ix.ends.some((e) => e.id === s.id));
    if (interchange) {
      dots.append(el('circle', {
        cx: x, cy: y, r: 5.4 / Math.sqrt(state.cam.k),
        fill: 'none', stroke: '#1b2440', 'stroke-width': 1.4 / Math.sqrt(state.cam.k),
      }));
    }
    dots.append(el('circle', {
      cx: x, cy: y, r: (interchange ? 3.1 : 2.2) / Math.sqrt(state.cam.k),
      fill: '#f6f4ef', stroke: colorOf(s.lines[0]), 'stroke-width': 1.3 / Math.sqrt(state.cam.k),
      'data-id': s.id,
    }));
  }
  world.append(dots);
  svg.append(world);
  svg.append(labelLayer(w, h));
}

function labelLayer(w, h) {
  const g = el('g', { class: 'labels' });
  const k = state.cam.k;
  const phone = w < 600;
  const items = [];

  if (state.station) {
    const s = state.data.stations.find((row) => row.id === state.station);
    const lm = state.data.lastMile[s.id] || { bus: [], boat: [] };
    for (const stop of [...lm.bus.slice(0, 8), ...lm.boat.slice(0, 4)]) {
      const route = (stop.routes && stop.routes[0]) || '';
      if (!route) continue;
      items.push({ lat: stop.lat, lon: stop.lon, text: route, kind: 'route', pri: 5 });
    }
    items.push({ lat: s.lat, lon: s.lon, text: s.name, kind: 'station', pri: 4 });
  }

  for (const ix of state.data.interchanges) {
    if (state.line !== 'all' && !ix.ends.some((e) => e.line === state.line)) continue;
    const a = ix.ends[0];
    items.push({ lat: a.lat, lon: a.lon, text: ix.name, kind: 'ix', pri: 2 });
  }

  // Station names appear only after the reader zooms in. The opening frame keeps interchange names.
  const stationCut = phone ? 1.8 : 1.45;
  if (k >= stationCut) {
    for (const s of state.data.stations) {
      if (state.line !== 'all' && !s.lines.includes(state.line)) continue;
      if (state.data.interchanges.some((ix) => ix.ends.some((e) => e.id === s.id))) continue;
      items.push({ lat: s.lat, lon: s.lon, text: s.name, kind: 'station', pri: 1 });
    }
  }

  items.sort((a, b) => b.pri - a.pri);
  const placed = [];
  const font = phone ? 11 : 12;
  for (const item of items) {
    const [x, y] = screenOf(item.lat, item.lon);
    if (x < -20 || y < -20 || x > w + 20 || y > h + 20) continue;
    const tw = Math.min(item.text.length * font * 0.62, 148);
    const th = font + 2;
    const candidates = [
      [6, -8], [6, 12], [-tw - 6, -8], [-tw - 6, 12], [6, -20],
    ];
    let chosen = null;
    for (const [dx, dy] of candidates) {
      const box = { x: x + dx, y: y + dy - th, w: tw, h: th };
      if (box.x < 2 || box.y < 2 || box.x + box.w > w - 2 || box.y + box.h > h - 56) continue;
      if (placed.some((p) => !(box.x + box.w < p.x || p.x + p.w < box.x || box.y + box.h < p.y || p.y + p.h < box.y))) continue;
      chosen = box;
      break;
    }
    if (!chosen) continue;
    placed.push(chosen);
    const t = el('text', {
      x: chosen.x, y: chosen.y + font, fill: item.kind === 'route' ? '#565656' : '#1b2440',
      'font-size': item.kind === 'route' ? 10 : font,
      'font-family': item.kind === 'route' ? 'Jost, sans-serif' : 'Prompt, sans-serif',
    });
    t.textContent = item.text;
    g.append(t);
  }
  return g;
}

function showStation(id) {
  const s = state.data.stations.find((row) => row.id === id);
  if (!s) return;
  state.station = id;
  const lm = state.data.lastMile[id] || { bus: [], boat: [] };
  const ix = state.data.interchanges.find((row) => row.ends.some((e) => e.id === id));
  const panel = document.getElementById('station-panel');
  const lines = s.lines.map((line) => state.data.lines.find((l) => l.id === line)?.th || line).join(' · ');
  const list = (rows, empty) => rows.length
    ? `<ul>${rows.map((r) => `<li><span class="num">${(r.routes && r.routes[0]) || '—'}</span> ${r.name} <span class="num">${r.m}</span> ม.</li>`).join('')}</ul>`
    : `<p>${empty}</p>`;
  panel.hidden = false;
  panel.classList.remove('expanded');
  const pick = document.getElementById('station-pick');
  if (pick.value !== id) pick.value = id;
  panel.innerHTML = `<button type="button" class="sheet-handle" id="sheet-handle" aria-expanded="false">${s.name}</button>
    <div class="sheet-body">
      <p>${lines}${ix ? ` · เปลี่ยนสายได้โดยไม่จ่ายค่าแรกเข้าซ้ำ` : ''}</p>
      <h3>รถโดยสารในระยะ 400 เมตร</h3>
      ${list(lm.bus, 'ไม่มีข้อมูลป้ายรถโดยสารในระยะนี้จากตารางเดินรถ')}
      <h3>เรือในระยะ 400 เมตร</h3>
      ${list(lm.boat, 'ไม่มีข้อมูลท่าเรือในระยะนี้จากตารางเดินรถ')}
      <p class="src">ระยะเป็นเมตรเส้นตรงจากพิกัดใน GTFS ไม่ใช่เวลาเดิน ไม่มีข้อมูลวินหรือสองแถวในชุดนี้</p>
    </div>`;
  document.getElementById('map-status').textContent = s.name;
  bindSheet();
  focusStation(s);
}

function focusStation(s) {
  const svg = document.getElementById('map');
  const w = svg.clientWidth || 800;
  const h = svg.clientHeight || 600;
  // Zoom until the 400 m circle is large enough to read the stops inside it.
  const want = 96;
  const radius = 400 / metresPerWorld();
  const k = Math.max(1, Math.min(6, want / radius));
  const [x, y] = project(s.lat, s.lon);
  state.cam.k = k;
  state.cam.x = w / 2 - x * k;
  state.cam.y = h * 0.38 - y * k;
  draw();
}

function bindSheet() {
  const panel = document.getElementById('station-panel');
  const handle = document.getElementById('sheet-handle');
  if (!handle) return;
  const toggle = () => {
    const open = panel.classList.toggle('expanded');
    handle.setAttribute('aria-expanded', String(open));
  };
  handle.addEventListener('click', toggle);
  let startY = null;
  handle.addEventListener('pointerdown', (ev) => { startY = ev.clientY; });
  handle.addEventListener('pointerup', (ev) => {
    if (startY == null) return;
    const dy = ev.clientY - startY;
    startY = null;
    if (dy < -24) { panel.classList.add('expanded'); handle.setAttribute('aria-expanded', 'true'); }
    if (dy > 24) { panel.classList.remove('expanded'); handle.setAttribute('aria-expanded', 'false'); }
  });
}

function zoomAt(svg, cx, cy, nextK) {
  const k = Math.max(1, Math.min(6, nextK));
  const wx = (cx - state.cam.x) / state.cam.k;
  const wy = (cy - state.cam.y) / state.cam.k;
  state.cam.k = k;
  state.cam.x = cx - wx * k;
  state.cam.y = cy - wy * k;
  draw();
}

function bind() {
  const svg = document.getElementById('map');
  svg.addEventListener('pointerdown', (ev) => {
    svg.setPointerCapture(ev.pointerId);
    state.pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    if (state.pointers.size === 1) state.drag = { x: ev.clientX, y: ev.clientY, moved: false, id: ev.target.getAttribute?.('data-id') };
    if (state.pointers.size === 2) {
      const [a, b] = [...state.pointers.values()];
      state.pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), k: state.cam.k };
    }
  });
  svg.addEventListener('pointermove', (ev) => {
    if (!state.pointers.has(ev.pointerId)) return;
    state.pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    if (state.pointers.size === 2 && state.pinch) {
      const [a, b] = [...state.pointers.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      const rect = svg.getBoundingClientRect();
      zoomAt(svg, (a.x + b.x) / 2 - rect.left, (a.y + b.y) / 2 - rect.top, state.pinch.k * (d / state.pinch.d));
      return;
    }
    if (!state.drag) return;
    const dx = ev.clientX - state.drag.x;
    const dy = ev.clientY - state.drag.y;
    if (Math.hypot(dx, dy) > 4) state.drag.moved = true;
    state.cam.x += ev.clientX - state.drag.x;
    state.cam.y += ev.clientY - state.drag.y;
    state.drag.x = ev.clientX;
    state.drag.y = ev.clientY;
    const world = svg.querySelector('.world');
    if (world) world.setAttribute('transform', `translate(${state.cam.x} ${state.cam.y}) scale(${state.cam.k})`);
  });
  const endPointer = (ev) => {
    const drag = state.drag;
    state.pointers.delete(ev.pointerId);
    if (state.pointers.size < 2) state.pinch = null;
    if (state.pointers.size === 0) state.drag = null;
    if (drag?.moved) { draw(); return; }
    if (!drag) return;
    const rect = svg.getBoundingClientRect();
    const x = ev.clientX - rect.left;
    const y = ev.clientY - rect.top;
    let best = drag.id, bestD = 16;
    for (const s of state.data.stations) {
      const [sx, sy] = screenOf(s.lat, s.lon);
      const d = Math.hypot(sx - x, sy - y);
      if (d < bestD) { bestD = d; best = s.id; }
    }
    if (best) showStation(best);
  };
  svg.addEventListener('pointerup', endPointer);
  svg.addEventListener('pointercancel', endPointer);
  svg.addEventListener('wheel', (ev) => {
    if (!ev.ctrlKey && !ev.metaKey) return;
    ev.preventDefault();
    const rect = svg.getBoundingClientRect();
    zoomAt(svg, ev.clientX - rect.left, ev.clientY - rect.top, state.cam.k * (ev.deltaY < 0 ? 1.12 : 0.89));
  }, { passive: false });
  document.getElementById('zoom-in').addEventListener('click', () => {
    zoomAt(svg, svg.clientWidth / 2, svg.clientHeight / 2, state.cam.k * 1.25);
  });
  document.getElementById('zoom-out').addEventListener('click', () => {
    zoomAt(svg, svg.clientWidth / 2, svg.clientHeight / 2, state.cam.k / 1.25);
  });

  document.getElementById('station-pick').addEventListener('change', (ev) => {
    if (ev.target.value) showStation(ev.target.value);
  });
  document.getElementById('line-filters').addEventListener('click', (ev) => {
    const btn = ev.target.closest('button');
    if (!btn) return;
    state.line = btn.dataset.line;
    for (const b of document.querySelectorAll('#line-filters button')) b.setAttribute('aria-pressed', String(b === btn));
    draw();
  });
  window.addEventListener('resize', () => {
    if (!state.data) return;
    const keep = state.station;
    state.fitted = false;
    draw();
    if (keep) {
      const s = state.data.stations.find((row) => row.id === keep);
      if (s) focusStation(s);
    }
  });
}

async function start() {
  const [net, base] = await Promise.all([
    fetch('/data/network.json').then((r) => r.json()),
    fetch('/data/basemap.json').then((r) => r.json()),
  ]);
  state.data = net;
  state.base = base;
  const filters = document.getElementById('line-filters');
  filters.innerHTML = `<button type="button" data-line="all" aria-pressed="true">ทุกสาย</button>` +
    state.data.lines.map((l) => `<button type="button" data-line="${l.id}" aria-pressed="false"><i style="background:${l.color}"></i>${l.th}</button>`).join('');
  document.getElementById('map-count').textContent = `${state.data.counts.stations} สถานี · ${state.data.counts.interchanges} จุดเปลี่ยนสาย`;
  const pick = document.getElementById('station-pick');
  const names = [...state.data.stations].sort((a, b) => a.name.localeCompare(b.name, 'th'));
  for (const s of names) {
    const opt = document.createElement('option');
    opt.value = s.id;
    opt.textContent = s.name;
    pick.append(opt);
  }
  document.getElementById('map-src').textContent =
    `สถานีและเส้นทางจากตารางเดินรถ สนข. รุ่น ${state.data.source.version}. แม่น้ำและถนนจาก ${state.base.source.attribution}. ${state.data.colors_src}`;
  bind();
  draw();
  const want = new URLSearchParams(location.search).get('station');
  if (want) {
    const hit = state.data.stations.find((s) => s.name === want || s.id === want);
    if (hit) showStation(hit.id);
  }
}

start();
