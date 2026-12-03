// Cost ranges against the 500,000 THB ceiling. One group per option, one row per pricing column (A/B/C).
// Shared by the briefing and the report. Every number shown comes from briefing.json, which engine.test.js
// checks row by row against tools/cost_model.py.
const fmtN = (n) => n.toLocaleString('en-US');
const escH = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function rangeChart(costs, ceiling) {
  // ponytail: the scale stops at 2× the ceiling, where the decision is; a longer bar ends in a cut mark and
  // its exact figure is always in the value column.
  const max = 2 * ceiling;
  const pct = (v) => `${(Math.min(v, max) / max) * 100}%`;
  const name = Object.fromEntries(costs.columns.map((c) => [c.id, c.th.split(' (')[0]]));
  const row = (k, lo, hi) => {
    const m = ceiling - hi;
    const tag = m < 0 ? `<em>เกิน ${fmtN(-m)}</em>` : `<em class="${m < 0.02 * ceiling ? 'thin' : ''}">เหลือ ${fmtN(m)}</em>`;
    const inHi = Math.min(hi, ceiling);
    const inBar = lo < ceiling ? `<i class="in" style="left:${pct(lo)};width:calc(${pct(inHi)} - ${pct(lo)})"></i>` : '';
    const outLo = Math.max(lo, ceiling);
    const outBar = hi > ceiling ? `<i class="out${hi > max ? ' cut' : ''}" style="left:${pct(outLo)};width:calc(${pct(hi)} - ${pct(outLo)})"></i>` : '';
    return `<div class="rc-row"><span class="k"><b>${k}</b><span class="nm">${escH(name[k])}</span></span>
      <div class="rc-track" role="img" aria-label="${k}: ${fmtN(lo)} ถึง ${fmtN(hi)} บาท, ${m < 0 ? 'เกินเพดาน' : 'อยู่ในเพดาน'}">${inBar}${outBar}</div>
      <span class="v">${fmtN(lo)} – ${fmtN(hi)}${tag}</span></div>`;
  };
  return `<figure class="rc">
    <div class="rc-axis" aria-hidden="true"><span></span><div class="ticks"><span>0</span><span class="ceil" style="left:50%">เพดาน ${fmtN(ceiling)}</span><span style="left:100%">${fmtN(max)}</span></div></div>
    ${costs.rows.map((r) => `<div class="rc-group ${escH(r.id)}${r.recommended ? ' is-rec' : ''}">
      <p class="rc-name">${escH(r.th)}${r.recommended ? '<span class="rec">แนะนำ</span>' : ''}<span class="meta">${escH(r.days)} คน-วัน · ${escH(r.weeks)} สัปดาห์</span></p>
      ${row('A', ...r.A)}${row('B', ...r.B)}${row('C', ...r.C)}</div>`).join('')}
    <figcaption class="rc-key">แท่งทึบคือส่วนที่อยู่ในเพดาน แท่งโปร่งคือส่วนที่เกิน หัวลูกศรคือเกิน ${fmtN(max)} บาท (ตัวเลขจริงอยู่ขวามือ) · ${costs.columns.map((c) => `<b>${c.id}</b> ${escH(c.th)}`).join(' · ')}</figcaption>
  </figure>`;
}
