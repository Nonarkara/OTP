import { stops } from './guide.mjs';
import { readFileSync, writeFileSync } from 'node:fs';
import { languages, opening, lessons, places, milestones, thaiChapters, publicSteps } from './edition-content.mjs';
import { slides } from './edition-slides.mjs';

const folder = new URL('../app/public/', import.meta.url);
const read = name => readFileSync(new URL(name, folder), 'utf8');
const write = (name, value) => writeFileSync(new URL(name, folder), value.replace(/[ \t]+$/gm, ''));
const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
const words = set => languages.map((lang, i) => `<span lang="${lang}" data-language="${lang}">${escape(set[i])}</span>`).join('');
const label = (th, en, ja) => words([th, en, ja]);
const source = url => `<a href="${escape(url)}">${label('ที่มา', 'Source', '出典')}</a>`;
const link = (url, text, hot = false) => `<a${hot ? ' class="btn hot"' : ''} href="${url}">${words(text)}</a>`;
const illustration = (art, alt) => `<picture class="edition-picture"><source media="(max-width: 620px)" srcset="/art/edition-${art}-phone.webp"><img src="/art/edition-${art}.webp" width="1200" height="400" ${alt ? 'fetchpriority="high"' : 'loading="lazy"'} alt="${escape(alt?.[0] || '')}"${alt ? languages.map((language, i) => ` data-alt-${language}="${escape(alt[i])}"`).join('') : ''}></picture>`;
const historyIndex = ['ประวัติตั๋ว', 'Ticket history', '乗車券の歴史'];
const worldIndex = ['ตั๋วทั่วโลก', 'Tickets around the world', '世界の乗車券'];
const briefing = ['ข้อเสนอถึง สนข.', 'Proposal for OTP', 'タイのOTPへの提案'];
const ticketIndex = ['ตั๋วทำงานอย่างไร', 'How tickets work', '乗車券のしくみ'];
const thIndex = ['บทเรียนสำหรับไทย', 'Lessons for Thailand', 'タイへのヒント'];
const publicIndex = ['วิธีใช้ 17–45 ตามประกาศรัฐบาล', 'How to use 17–45 under the public guidance', '政府発表に基づく「17–45」の使い方'];
const terms = ['คำเรียกที่ควรรู้', 'Ticketing terms', '乗車券の用語'];
const backTo = (id, name) => link('#' + id, name);
const controls = (...links) => `<div class="edition-actions">${links.join('')}</div>`;

const animationCopy = {
  media: {
    objects: [['เครื่องอ่าน', 'Reader', '読み取り機'], ['เสาอากาศ', 'Antenna', 'アンテナ'], ['ชิป', 'Chip', 'ICチップ']],
    lines: [
      ['ยื่นบัตรให้ใกล้เครื่องอ่าน', 'Hold the card near the reader.', 'カードを読み取り機に近づけます。'],
      ['สนามจากเครื่องอ่านส่งพลังเข้าขดลวด', 'The reader’s field powers the coil.', '読み取り機の電波がコイルに電力を届けます。'],
      ['ชิปตอบกลับ เครื่องอ่านส่งผลให้ระบบประตู', 'The chip replies. The gate system receives the result.', 'ICチップが応答し、改札側に結果が伝わります。'],
    ],
  },
  'tap-time': {
    objects: [['ประตู', 'Gate', '改札'], ['คิดค่าเดินทาง', 'Fare system', '運賃計算'], ['บัญชีธนาคาร', 'Bank account', '銀行の明細']],
    lines: [
      ['ยื่นบัตรที่รองรับให้ใกล้เครื่องอ่าน', 'Hold a supported card near the reader.', '対応カードを読み取り機に近づけます。'],
      ['ประตูเปิด เมื่อแตะออก ระบบจึงจับคู่เที่ยวและคิดค่าโดยสาร', 'The gate opens. When you tap out, the system matches the trip and works out the fare.', '改札が開きます。出場時のタッチで乗車記録をつなぎ、運賃を計算します。'],
      ['ภายหลัง ยอดจริงแสดงในรายการบัตร', 'The final fare appears in your card activity later.', 'あとで運賃がカードの明細に反映されます。'],
    ],
  },
  connection: {
    objects: [['เครื่องอ่าน', 'Reader', '読み取り機'], ['พักรายการ', 'Local record', '一時保存'], ['ระบบกลาง', 'Back office', '中央システム']],
    lines: [
      ['ฉากสมมติ เครื่องอ่านติดต่อระบบกลางไม่ได้', 'Simulation. The reader loses its connection.', 'シミュレーション。読み取り機が通信できなくなりました。'],
      ['ถ้าระบบรองรับ เครื่องอ่านพักรายการไว้', 'A reader configured for this can hold the tap locally.', '対応機器なら利用記録を一時保存できます。'],
      ['เมื่อกลับมาเชื่อมต่อ จึงส่งรายการที่พักไว้', 'When the link returns, the reader sends the saved record.', '通信が戻ったら、保存した記録を送ります。'],
    ],
  },
  'thai-transfer': {
    objects: [['เข้า สาย ก', 'Enter Line A', 'A線に入場'], ['เปลี่ยนสาย', 'Transfer', '乗り換え'], ['ออก สาย ข', 'Exit Line B', 'B線から出場']],
    lines: [
      ['ใช้บัตรใบที่ผูกในเป๋าตังแตะเข้า', 'Tap in with the card you registered in Paotang.', 'Paotangに登録したカードで入場します。'],
      ['เปลี่ยนสายที่สถานีเชื่อมต่อภายใน 30 นาที', 'Change at a connecting station within 30 minutes.', '接続駅で30分以内に乗り換えます。'],
      ['แตะบัตรใบเดิมออก การเดินทางรวมไม่เกิน 3 ชั่วโมง', 'Tap out with the same card. Keep the whole trip within three hours.', '同じカードで出場します。移動全体は3時間以内です。'],
    ],
  },
  'thai-refund': {
    objects: [['จ่ายปกติ', 'Pay full fare', '通常運賃'], ['ระบบคิดส่วนต่าง', 'Work out the difference', '差額を計算'], ['เงินคืน', 'Refund', '返金']],
    lines: [
      ['ระบบเรียกเก็บค่าโดยสารปกติก่อน', 'The system charges the regular fare first.', '先に通常運賃を支払います。'],
      ['เมื่อจบเที่ยว ระบบคิดส่วนต่างตามสิทธิ์', 'After the trip, the system works out your eligible refund.', '乗車が終わると、条件に応じて返金額が計算されます。'],
      ['เปิดเป๋าตัง แล้วดูยอดคืนใน G-Wallet', 'Open Paotang and check the refund in G-Wallet.', 'Paotangを開き、G-Walletで返金を確認します。'],
    ],
  },
};
function mechanism(id) {
  const copy = animationCopy[id];
  if (!copy) return '';
  return `<div class="mechanism" data-mechanism="${id}" data-step="0">
    ${id === 'media' ? `<div class="cutaway" aria-hidden="true"><i class="cutaway-reader"></i><i class="cutaway-card"><b class="cutaway-coil"></b><b class="cutaway-chip"></b></i></div>` : ''}
    <ol class="mechanism-track">${copy.objects.map((object, index) => `<li><i class="object object-${index}" aria-hidden="true"></i>${words(object)}</li>`).join('')}</ol>
    <div class="mechanism-progress" aria-hidden="true"><i></i></div>
    <div aria-live="polite" class="mechanism-message">${copy.lines.map((line, index) => `<p data-step-copy="${index}">${words(line)}</p>`).join('')}</div>
    <div class="edition-actions" data-mechanism-navigation hidden>
      <button type="button" class="btn hot" data-animate>${label('ดูขั้นถัดไป', 'Show next step', '次の動きを見る')}</button>
      <span data-step-count>1 / 3</span>
    </div>
  </div>`;
}
const heading = (title, sub = '') => `<h2 tabindex="-1">${words(title)}</h2>${sub && `<p class="product-name">${escape(sub)}</p>`}`;
const panel = (id, content, type = '') => `<section class="edition-leaf ${type}" id="${id}" data-edition-panel>${content}</section>`;
const makeLesson = ([id, art, url, title, body], index, array, group, indexName) => {
  const next = array[index + 1];
  const visual = ['tap', 'stripe', 'scan', 'help', 'posting', 'recovery'].includes(art) && !animationCopy[id] ? illustration(art) : '';
  return panel(id, `${visual}<div class="edition-copy">${heading(title)}<p>${words(body)}</p>${mechanism(id)}
    ${controls(next ? link('#' + next[0], next[3], !animationCopy[id]) : backTo(group, indexName), next ? backTo(group, indexName) : '', source(url))}</div>`, visual ? 'edition-spread' : '');
};
const makeList = (id, title, items, intro = '') => panel(id, `${heading(title)}${intro}<ul class="edition-directory">${items.map(([target, text, name]) => `<li>${link('#' + target, text)}${name ? ` <span>${escape(name)}</span>` : ''}</li>`).join('')}</ul>`);
const world = places.map(([id, name, art, url, title, body], i) => panel('place-' + id, `${illustration(art)}
  <div class="edition-copy">${heading(title, name)}<p>${words(body)}</p>
  <p class="edition-caption">${label('ภาพตัวอย่าง', 'Illustrated example', 'イラストはイメージです')}</p>
  ${controls(link('#place-' + places[(i + 1) % places.length][0], places[(i + 1) % places.length][4], true), backTo('comparisons', worldIndex), source(url))}</div>`, 'edition-spread'));
const history = milestones.map(([id, date, url, title, body], i) => panel('history-' + id, `<div class="ticket-specimen specimen-${id}"><strong>${date}</strong></div>
  <div class="edition-copy">${heading(title)}<p>${words(body)}</p>${controls(link('#history-' + milestones[(i + 1) % milestones.length][0], milestones[(i + 1) % milestones.length][3], true), backTo('ticket-history', historyIndex), source(url))}</div>`, 'edition-spread'));
const pairs = [
  ['fare-location', 'japan', 'singapore', ['ใครคิดค่าโดยสาร?', 'Where is the fare calculated?', '運賃はどこで計算する？']],
  ['visible-value', 'argentina', 'singapore', ['เห็นยอดเมื่อไร?', 'When can I see the balance?', '残額はいつ見られる？']],
  ['later-charge', 'bangkok', 'london', ['ยอดเกิดหลังแตะอย่างไร?', 'What happens after the tap?', 'タッチのあと、運賃はどう決まる？']],
  ['proof', 'hong-kong', 'california', ['ส่วนลดผูกกับอะไร?', 'What carries the discount?', '割引は何にひも付く？']],
];
const comparisons = pairs.map(([id, left, right, title]) => panel('compare-' + id, `${heading(title)}
  <div class="edition-pair">${[left, right].map(place => {
    const [, name, , , title, body] = places.find(([id]) => id === place);
    const fareLocation = {
      japan: ['แบบเดิมคิดที่ประตู แบบใหม่ย้ายไปเซิร์ฟเวอร์', 'Earlier gates priced the fare. The new rail system moves that job to servers.', '従来は改札機で計算。新しい鉄道システムではサーバーに移します。'],
      singapore: ['SimplyGo รวมรายการแตะแล้วคิดค่าโดยสารในระบบกลาง', 'SimplyGo combines taps and prices the journey in the back office.', 'SimplyGoはタッチの記録をまとめ、システム側で運賃を計算します。'],
    };
    return `<section><h3>${link('#place-' + place, title)}</h3><p class="product-name">${escape(name)}</p><p>${words(id === 'fare-location' ? fareLocation[place] : body)}</p></section>`;
  }).join('')}</div>${controls(backTo('world-pairs', ['เทียบสองระบบ', 'Compare two systems', '2つの仕組みを比べる']))}`));
const search = `<form class="edition-search" data-place-search hidden role="search"><label for="place-query">${label('ค้นชื่อเมืองหรือบัตร', 'Find a city or card', '都市名・カード名で検索')}</label>
  <input id="place-query" type="search" autocomplete="off"><select id="place-result" aria-label="City or card"></select>
  <button class="btn hot" type="submit">${label('เปิด', 'Open', '開く')}</button></form>`;
const reportIndex = panel('report-index', `<div class="edition-copy"><h1 tabindex="-1">${label('เลือกเรื่องที่จะอ่าน', 'Choose a question', '知りたいことを選ぶ')}</h1>
  ${controls(link('#ticket-guide', ticketIndex, true), backTo('comparisons', worldIndex), backTo('ticket-history', historyIndex), backTo('thai-guide', thIndex), backTo('thai-public', publicIndex))}
  <h2>${label('หลักฐานของข้อเสนอ', 'Evidence for the proposal', '提案を支える資料')}</h2>
  ${controls(backTo('report-sections', ['สารบัญรายงาน', 'Report contents', '報告書の目次']), link('/report.pdf', ['รายงาน PDF (ไทย)', 'Report PDF (Thai)', '報告書PDF（タイ語）']))}</div>`);
const report = [
  reportIndex,
  makeList('report-sections', ['สารบัญรายงานและภาคผนวก', 'Report and appendix contents', '報告書・付録の目次'], [
    ['report-chapters', ['บทที่ 1–6', 'Chapters 1–6', '第1〜6節']],
    ['report-materials', ['บทที่ 7–10', 'Chapters 7–10', '第7〜10節']],
    ['report-appendices', ['ภาคผนวก ก–จ', 'Appendices A–E', '付録 A〜E']],
    ['report-title-page', ['ปกรายงานและพิมพ์', 'Cover and print', '表紙と印刷']],
  ]),
  makeList('report-chapters', ['บทที่ 1–6', 'Chapters 1–6', '第1〜6節'], [
    ['s1', ['สรุป', 'Summary', '要約']], ['s2', ['ข้อจำกัด', 'Constraints', '制約']],
    ['s3', ['วิธีตรวจ', 'Verification', '確認方法']], ['s4', ['เวลา', 'Schedule', '日程']],
    ['s5', ['งบประมาณ', 'Costs', '費用']], ['s6', ['ทีมงาน', 'Team', '体制']],
  ]),
  makeList('report-materials', ['บทที่ 7–10', 'Chapters 7–10', '第7〜10節'], [
    ['s7', ['ต้นแบบ', 'Prototype', '試作']], ['s8', ['คำถาม', 'Open questions', '未決事項']],
    ['s9', ['ขอบเขต', 'Scope', '対象範囲']], ['s10', ['แหล่งอ้างอิง', 'References', '参考資料']],
  ]),
  makeList('report-appendices', ['ภาคผนวก', 'Appendices', '付録'], [
    ['app-a', ['ก สิทธิ์และปฏิทิน', 'A Eligibility and dates', 'A 対象者と日程']],
    ['app-b', ['ข รหัสผล', 'B Reason codes', 'B 判定コード']],
    ['app-c', ['ค ต้นทาง', 'C Primary documents', 'C 原資料']],
    ['app-d', ['ง ค่าโดยสาร', 'D Fares and settlement', 'D 運賃と精算']],
    ['app-e', ['จ กรณีศึกษา', 'E Case studies and pilots', 'E 事例と試験']],
  ]),
  makeList('ticket-guide', ticketIndex, ['media', 'ticket-terms', 'tap-time', 'tap-speed', 'connection'].map(id => [id, lessons.find(row => row[0] === id)[3]]).concat([['comparisons', worldIndex], ['ticket-history', historyIndex], ['thai-guide', thIndex]])),
  ...lessons.map((lesson, i) => makeLesson(lesson, i, lessons, 'ticket-guide', ticketIndex)),
  panel('comparisons', `${heading(worldIndex)}${search}
    <p>${label('เลือกตามภูมิภาค', 'Browse by region', '地域から探す')}</p>
    ${controls(backTo('world-asia', ['เอเชีย', 'Asia', 'アジア']), backTo('world-others', ['ภูมิภาคอื่น', 'Other regions', 'その他の地域']), backTo('world-pairs', ['เทียบสองระบบ', 'Compare two systems', '2つの仕組みを比べる']))}`),
  makeList('world-asia', ['เอเชีย', 'Asia', 'アジア'], places.slice(0, 5).map(([id, name, , , title]) => ['place-' + id, title, name])),
  makeList('world-others', ['ภูมิภาคอื่น', 'Other regions', 'その他の地域'], places.slice(5).map(([id, name, , , title]) => ['place-' + id, title, name])),
  makeList('world-pairs', ['เทียบสองระบบ', 'Compare two systems', '2つの仕組みを比べる'], pairs.map(([id, , , title]) => ['compare-' + id, title])),
  ...world, ...comparisons,
  makeList('ticket-history', historyIndex, milestones.map(([id, date, , title]) => ['history-' + id, title, date])),
  ...history,
  makeList('thai-guide', thIndex, thaiChapters.map(([id, , , title]) => [id, title])),
  ...thaiChapters.map((chapter, i) => makeLesson(chapter, i, thaiChapters, 'thai-guide', thIndex)),
  makeList('thai-public', publicIndex, publicSteps.map(([id, , , title]) => [id, title])),
  ...publicSteps.map((step, i) => makeLesson(step, i, publicSteps, 'thai-public', publicIndex)),
].join('\n');
const home = panel('start', `${illustration('interchange', opening.alt)}<div class="edition-copy">
    <h1 tabindex="-1">${words(opening.title)}</h1><p>${words(opening.text)}</p>
    ${controls(link('#why-ticket', ['เริ่มเดินทาง','Start the journey','旅を始める'], true))}
    <div class="edition-actions edition-start-links">${link('/report.html#comparisons', ['รอบโลก','World tickets','世界のきっぷ'])}${link('/report.html#ticket-history', historyIndex)}${link('/#answer', briefing)}${link('/report.html#thai-public', ['วิธีใช้ 17–45', 'Ride with 17–45', '「17–45」で乗る'])}</div>
    <p class="edition-caption">${label('ตัวละครในภาพเป็นบุคคลสมมติ', 'Fictional characters.', '局長と乗客は架空の人物です。')}</p>
  </div>`, 'edition-spread edition-opening');

function install(name, html) {
  const start = '<!-- edition:start -->';
  const end = '<!-- edition:end -->';
  const file = read(name);
  if (!file.includes(start) || !file.includes(end)) throw Error('Missing edition markers in ' + name);
  write(name, file.slice(0, file.indexOf(start) + start.length) + '\n' + html + '\n' + file.slice(file.indexOf(end)));
}
const diagrams = [
  [label('เที่ยวเดียว', 'Single', '片道'), '/', label('ตั๋ววัน', 'Day pass', '一日券')],
  ['Luxembourg', '→', '€0'],
  ['Suica', '⇄', 'ICOCA'],
  ['EMV', '→', label('เครื่องอ่าน', 'Reader', '読取機')],
  ['฿10', '+', '฿20'],
];
const tour = stops.map(([id, title, body, note, url], i) => {
  const next = stops[i + 1];
  const previous = stops[i - 1];
  const footer = controls(link(previous ? '#' + previous[0] : '#start', ['ย้อนกลับ', 'Back', '戻る']),
    next ? link('#' + next[0], next[1], true) : link('/report.html#media', ticketIndex, true),
    url ? source(url) : '');
  const activity = id === 'shared-fare'
    ? `<label class="fare-switch"><input type="checkbox"> ${label('ลดค่าเปลี่ยนสาย','Transfer discount','乗継割引')} <strong>฿30</strong><strong>฿25</strong></label>`
    : `<details><summary>${label('ดูคำตอบ','Reveal the answer','答えを見る')}</summary><p>${words(note)}</p></details>`;
  return panel(id, `<div class="tour-line" aria-hidden="true">${stops.map((_, n) => `<i class="${n <= i ? 'visited' : ''}"></i>`).join('')}</div>
    <div class="edition-copy"><b>${i+1} / ${stops.length}</b>${heading(title)}<div class="ticket-pair" aria-hidden="true">${diagrams[i].map((item,k) => k === 1 ? `<b>${item}</b>` : `<div>${item}</div>`).join('')}</div><p>${words(body)}</p>${activity}${footer}</div>`, 'tour-stop');
});
install('index.html', [home, ...tour].join('\n'));
install('report.html', report);
let slideIndex = 0;
const deck = read('deck.html').replace(/<!-- slide-summary:start -->[\s\S]*?<!-- slide-summary:end -->/g, '');
write('deck.html', deck.replace(/<section class="slide s[1-5]"[^>]*>/g, openingTag => {
  const [title, summary, ...facts] = slides[slideIndex++];
  return `${openingTag}<!-- slide-summary:start --><article class="edition-slide-summary">
    ${slideIndex === 1 ? illustration('tap') : ''}
    <h2 tabindex="-1">${words(title)}</h2><p>${words(summary)}</p>
    <ul>${facts.map(fact => `<li>${words(fact)}</li>`).join('')}</ul>
    ${controls(link('/#answer', briefing), link('/report.html#thai-public', ['ประกาศ 14 ธ.ค.', '14 December guidance', '12月14日の政府発表']))}
  </article><!-- slide-summary:end -->`;
}));
