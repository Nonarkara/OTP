// Cost ranges against the 500,000 THB ceiling. One row per option, one bar per pricing column (A/B/C).
// Shared by the briefing (on the field) and the report (on paper). Every number shown comes from briefing.json,
// which engine.test.js checks row by row against tools/cost_model.py.
const fmtN = (n) => n.toLocaleString('en-US');
const escH = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function rangeChart(costs, ceiling) {
  const max = 2_100_000; // ponytail: fixed axis just past the longest bar (1.745M); raise it if a band passes ~2M
  const pct = (v) => `${(v / max) * 100}%`;
  const ticks = [[0, '0'], [ceiling, `เพดาน ${fmtN(ceiling)}`, 'ceil'], [1_000_000, '1,000,000', 'hide-s'], [1_500_000, '1,500,000', 'hide-s'], [2_000_000, '2,000,000']];
  const bar = (k, lo, hi) => {
    const m = ceiling - hi;
    const tag = m < 0 ? `<em>เกิน ${fmtN(-m)}</em>` : `<em class="${m < 0.02 * ceiling ? 'thin' : ''}">เหลือ ${fmtN(m)}</em>`;
    const inHi = Math.min(hi, ceiling);
    const inBar = lo < ceiling ? `<i class="in" style="left:${pct(lo)};width:${pct(inHi - lo)}"></i>` : '';
    const outLo = Math.max(lo, ceiling);
    const outBar = hi > ceiling ? `<i class="out" style="left:${pct(outLo)};width:${pct(hi - outLo)}"></i>` : '';
    // a bar ending past 70% of the axis takes its label on its left, so the label never runs off the track
    return `<div class="rc-row"><span class="k">${k}</span>
      <div class="rc-track" style="--ceil:${pct(ceiling)}" role="img" aria-label="${k}: ${fmtN(lo)} ถึง ${fmtN(hi)} บาท, ${m < 0 ? 'เกินเพดาน' : 'อยู่ในเพดาน'}">${inBar}${outBar}</div>
      <span class="v${hi / max > 0.7 ? ' before' : ''}" style="--end:${pct(hi)};--start:${pct(lo)}">${fmtN(lo)} – ${fmtN(hi)}${tag}</span></div>`;
  };
  return `<figure class="rc">
    <div class="rc-key">${costs.columns.map((c) => `<span><b>${c.id}</b>${escH(c.th)}</span>`).join('')}</div>
    <div class="rc-axis" aria-hidden="true"><span></span><div class="ticks">${ticks.map(([v, t, cls]) => `<span class="${cls || ''}" style="left:${pct(v)}">${t}</span>`).join('')}</div></div>
    ${costs.rows.map((r) => `<div class="rc-group${r.recommended ? ' is-rec' : ''}">
      <p class="rc-name">${escH(r.th)}${r.recommended ? '<span class="rec">แนะนำ</span>' : ''}<span class="en">${escH(r.days)} คน-วัน · ${escH(r.weeks)} สัปดาห์</span></p>
      ${bar('A', ...r.A)}${bar('B', ...r.B)}${bar('C', ...r.C)}</div>`).join('')}
  </figure>`;
}
