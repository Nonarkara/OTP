// Eight-line map. Coordinates come from /data/network.json, built from the OTP GTFS feed.
const SVG = 'http://www.w3.org/2000/svg';
const state = { data: null, line: 'all', station: null, view: null };

const el = (name, attrs = {}) => {
  const node = document.createElementNS(SVG, name);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  return node;
};

function project(lat, lon, box) {
  const x = ((lon - box.minLon) / (box.maxLon - box.minLon)) * box.w;
  const y = ((box.maxLat - lat) / (box.maxLat - box.minLat)) * box.h;
  return [x, y];
}

function bounds(data) {
  let minLat = 90, maxLat = -90, minLon = 180, maxLon = -180;
  for (const s of data.stations) {
    minLat = Math.min(minLat, s.lat); maxLat = Math.max(maxLat, s.lat);
    minLon = Math.min(minLon, s.lon); maxLon = Math.max(maxLon, s.lon);
  }
  const padLat = (maxLat - minLat) * 0.06;
  const padLon = (maxLon - minLon) * 0.06;
  return { minLat: minLat - padLat, maxLat: maxLat + padLat, minLon: minLon - padLon, maxLon: maxLon + padLon };
}

function colorOf(data, line) {
  return data.lines.find((l) => l.id === line)?.color || '#1b2440';
}

function draw() {
  const svg = document.getElementById('map');
  const data = state.data;
  const w = svg.clientWidth || 800;
  const h = svg.clientHeight || 600;
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  svg.replaceChildren();
  const box = { ...bounds(data), w, h };
  state.view = box;

  const paths = el('g', { class: 'paths' });
  for (const path of data.paths) {
    if (state.line !== 'all' && path.line !== state.line) continue;
    const d = path.pts.map(([lat, lon], i) => {
      const [x, y] = project(lat, lon, box);
      return `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`;
    }).join(' ');
    paths.append(el('path', { d, fill: 'none', stroke: colorOf(data, path.line), 'stroke-width': path.line === 'green' ? 3.2 : 2.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
  }
  svg.append(paths);

  const links = el('g', { class: 'links' });
  for (const ix of data.interchanges) {
    if (state.line !== 'all' && !ix.ends.some((e) => e.line === state.line)) continue;
    const [a, b] = ix.ends;
    const [x1, y1] = project(a.lat, a.lon, box);
    const [x2, y2] = project(b.lat, b.lon, box);
    links.append(el('line', { x1, y1, x2, y2, stroke: '#1b2440', 'stroke-width': 1.2, 'stroke-dasharray': '2 2' }));
  }
  svg.append(links);

  const dots = el('g', { class: 'dots' });
  const seen = new Set();
  for (const s of data.stations) {
    if (state.line !== 'all' && !s.lines.includes(state.line)) continue;
    const key = `${s.lat},${s.lon},${s.name}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const [x, y] = project(s.lat, s.lon, box);
    const interchange = data.interchanges.some((ix) => ix.ends.some((e) => e.id === s.id));
    const c = el('circle', {
      cx: x, cy: y, r: interchange ? 4.2 : 2.6,
      fill: '#f6f4ef', stroke: colorOf(data, s.lines[0]), 'stroke-width': interchange ? 2 : 1.4,
      'data-id': s.id,
    });
    dots.append(c);
  }
  svg.append(dots);

  const labels = el('g', { class: 'ix-labels' });
  for (const ix of data.interchanges) {
    if (state.line !== 'all' && !ix.ends.some((e) => e.line === state.line)) continue;
    const a = ix.ends[0];
    const [x, y] = project(a.lat, a.lon, box);
    const t = el('text', { x: x + 6, y: y - 6, fill: '#1b2440', 'font-size': w < 500 ? 9 : 11, 'font-family': 'Anuphan, sans-serif' });
    t.textContent = ix.name;
    labels.append(t);
  }
  svg.append(labels);

  if (state.station) showStation(state.station);
}

function stationById(id) {
  return state.data.stations.find((s) => s.id === id);
}

function showStation(id) {
  const s = stationById(id);
  if (!s) return;
  state.station = id;
  const lm = state.data.lastMile[id] || { bus: [], boat: [], bus_n: 0, boat_n: 0 };
  const ix = state.data.interchanges.find((row) => row.ends.some((e) => e.id === id));
  const panel = document.getElementById('station-panel');
  const lines = s.lines.map((line) => state.data.lines.find((l) => l.id === line)?.th || line).join(' · ');
  const list = (rows, empty) => rows.length
    ? `<ul>${rows.map((r) => `<li>${r.name} <span class="num">${r.m}</span> ม.${r.routes?.length ? ` · ${r.routes.slice(0, 3).join(' ')}` : ''}</li>`).join('')}</ul>`
    : `<p>${empty}</p>`;
  panel.hidden = false;
  const pick = document.getElementById('station-pick');
  if (pick.value !== id) pick.value = id;
  panel.innerHTML = `<h2>${s.name}</h2>
    <p>${lines}${ix ? ` · เปลี่ยนสายที่จุดนี้ได้โดยไม่จ่ายค่าแรกเข้าซ้ำ (${ix.name})` : ''}</p>
    <h3>รถโดยสารในระยะ 400 เมตร</h3>
    ${list(lm.bus, 'ไม่มีข้อมูลป้ายรถโดยสารในระยะนี้จากตารางเดินรถ')}
    <h3>เรือในระยะ 400 เมตร</h3>
    ${list(lm.boat, 'ไม่มีข้อมูลท่าเรือในระยะนี้จากตารางเดินรถ')}
    <p class="src">ระยะเป็นเมตรเส้นตรงจากพิกัดใน GTFS ไม่ใช่เวลาเดิน ไม่มีข้อมูลวินหรือสองแถวในชุดนี้</p>`;
  document.getElementById('map-status').textContent = s.name;
}

function bind() {
  const svg = document.getElementById('map');
  svg.addEventListener('click', (ev) => {
    const direct = ev.target.getAttribute?.('data-id');
    if (direct) return showStation(direct);
    const box = svg.getBoundingClientRect();
    const x = ev.clientX - box.left;
    const y = ev.clientY - box.top;
    let best = null, bestD = 14;
    for (const c of svg.querySelectorAll('circle[data-id]')) {
      const d = Math.hypot(Number(c.getAttribute('cx')) - x, Number(c.getAttribute('cy')) - y);
      if (d < bestD) { bestD = d; best = c.getAttribute('data-id'); }
    }
    if (best) showStation(best);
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
  window.addEventListener('resize', () => { if (state.data) draw(); });
}

async function start() {
  const res = await fetch('/data/network.json');
  state.data = await res.json();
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
  document.getElementById('map-src').textContent = `พิกัดจากตารางเดินรถ สนข. รุ่น ${state.data.source.version} · ${state.data.colors_src}`;
  bind();
  draw();
  const want = new URLSearchParams(location.search).get('station');
  if (want) {
    const hit = state.data.stations.find((s) => s.name === want || s.id === want);
    if (hit) showStation(hit.id);
  }
}

start();
