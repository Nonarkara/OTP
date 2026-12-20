import { paginateEvidence } from './edition-evidence.js';

const root = document.documentElement;
const language = document.querySelector('#edition-language');
const main = document.querySelector('main');
const menu = document.querySelector('#edition-menu');
const report = document.body.classList.contains('report');
const home = Boolean(document.querySelector('#start'));
const ride = Boolean(document.querySelector('#ride'));
const demo = Boolean(document.querySelector('.console'));
const supported = ['th', 'en', 'ja'];

function preferred() {
  const explicit = new URL(location.href).searchParams.get('lang');
  if (supported.includes(explicit)) return explicit;
  try {
    const saved = localStorage.getItem('otp-language');
    return supported.includes(saved) ? saved : 'th';
  } catch { return 'th'; }
}

const translateAttributes = {
  th: ['ภาษา', 'หน้าหลัก', 'ค้นชื่อเมืองหรือบัตร', 'หัวข้อ', 'เลือกเมืองหรือบัตร', 'แสดงภาษาไทยต้นฉบับ'],
  en: ['Language', 'Main navigation', 'Find a city or card', 'Contents', 'Choose a city or card', 'Read the Thai original'],
  ja: ['言語', 'メインメニュー', '都市名・カード名で検索', '目次', '都市・カードを選ぶ', 'タイ語の原文を読む'],
};

function localize() {
  root.lang = preferred();
  language.value = root.lang;
  const labels = translateAttributes[root.lang];
  language.setAttribute('aria-label', labels[0]);
  document.querySelector('.mast nav').setAttribute('aria-label', labels[1]);
  document.querySelector('#place-query')?.setAttribute('aria-label', labels[2]);
  main.querySelector('.edition-contents')?.setAttribute('aria-label', labels[3]);
  document.querySelector('#place-result')?.setAttribute('aria-label', labels[4]);
  document.querySelector('select[name="status"]')?.setAttribute('aria-label', {th:'กรณีจำลอง',en:'Ride scenario',ja:'乗車ケース'}[root.lang]);
  document.querySelectorAll('option[data-th]').forEach(option => {
    option.textContent = option.dataset[root.lang];
  });
  document.querySelectorAll('img[data-alt-th]').forEach(image => {
    image.alt = image.getAttribute(`data-alt-${root.lang}`);
  });
  document.querySelectorAll('[data-edition-original]').forEach(element => {
    if (!element.lang) element.lang = 'th';
  });
  document.dispatchEvent(new Event('otp-language-change'));
}

language.hidden = false;
language.addEventListener('change', () => {
  const locationURL = new URL(location.href);
  locationURL.searchParams.set('lang', language.value);
  history.replaceState(history.state, '', locationURL);
  try { localStorage.setItem('otp-language', language.value); } catch { /* URL preserves the choice */ }
  localize();
  updateDirectory();
});
if (menu) {
  menu.hidden = false;
  menu.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') === 'true';
    menu.setAttribute('aria-expanded', String(!open));
  });
}

function enablePanel(element) {
  element.dataset.editionPanel = '';
  if (!element.classList.contains('edition-leaf')) element.dataset.editionOriginal = '';
}

let initial = document.querySelector('#start');
if (home || ride) {
  [...main.children].filter(element => element.matches('section, form.trip')).forEach(enablePanel);
  if (ride) {
    initial = document.querySelector('#ride');
    main.querySelector(':scope > .src')?.setAttribute('data-ride-qualification', '');
  }
} else if (report) {
  initial = document.querySelector('#report-index');
  document.querySelectorAll('.doc > section, .doc .appx > details, .doc .ref.span-all').forEach(enablePanel);
  document.querySelector('.masthead').dataset.editionPanel = '';
  document.querySelector('.masthead').dataset.editionOriginal = '';
  document.querySelector('.masthead').id = 'report-title-page';
  document.querySelector('.report-jumps').classList.add('edition-redundant');
} else if (demo) {
  document.querySelectorAll('.console > section').forEach(enablePanel);
  initial = document.querySelector('.console > section');
}

let current;
function followFragment(shouldFocus = false) {
  if (!initial) return;
  let id;
  try { id = decodeURIComponent(location.hash.slice(1)); } catch { id = ''; }
  const target = id ? document.getElementById(id) : null;
  const selection = target?.closest('[data-edition-panel]') || initial;
  if (current) current.parentElement.closest('[data-edition-panel]')?.classList.remove('edition-parent');
  document.querySelectorAll('[data-edition-panel]').forEach(panel => {
    panel.toggleAttribute('data-active', panel === selection);
    panel.inert = panel !== selection;
  });
  if (selection.matches('details')) {
    const parent = selection.parentElement.closest('[data-edition-panel]');
    parent?.classList.add('edition-parent');
    if (parent) parent.inert = false;
    selection.open = true;
  }
  main.dataset.editionInitial = String(selection === initial);
  const dock = main.querySelector('.edition-contents');
  if (dock) dock.hidden = selection === initial && !demo && !ride;
  if (report) paginateEvidence(selection, target);
  const changed = current !== selection;
  current = selection;
  if (shouldFocus && changed) {
    const fragment = location.hash;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (location.hash !== fragment || current !== selection) return;
      // Native fragment focus can run after the history callback. Focus a
      // heading only after the new view and its evidence sheet are visible.
      const heading = [...selection.querySelectorAll('h1,h2,h3,summary')]
        .find(element => element.getClientRects().length) || main;
      heading.setAttribute('tabindex', '-1');
      heading.focus({ preventScroll: true });
      scrollTo(0, 0);
    }));
  }
}

function selectResult() {
  if (!demo) return;
  if (location.hash === '#h-result') followFragment();
  else location.hash = 'h-result';
}
document.addEventListener('otp-demo-result', selectResult);

document.addEventListener('click', event => {
  const anchor = event.target.closest('a[href]');
  if (!anchor || event.defaultPrevented || root.lang === 'th') return;
  const url = new URL(anchor.href);
  if (url.origin !== location.origin || !['/', '/report.html', '/demo.html', '/deck.html', '/ride.html'].includes(url.pathname)) return;
  url.searchParams.set('lang', root.lang);
  anchor.href = url;
});

function updateDirectory() {
  const entries = [...document.querySelectorAll('#world-asia li, #world-others li')];
  const form = document.querySelector('[data-place-search]');
  if (!form) return;
  const input = form.querySelector('input');
  const results = form.querySelector('select');
  const query = input.value.normalize().toLocaleLowerCase().trim();
  results.replaceChildren(...entries.filter(entry => entry.textContent.normalize().toLocaleLowerCase().includes(query)).map(entry => {
    const anchor = entry.querySelector('a');
    const place = anchor.querySelector(`[lang="${root.lang}"]`).textContent;
    return new Option(`${place} · ${entry.lastElementChild.textContent}`, anchor.hash);
  }));
  form.querySelector('button').disabled = !results.length;
  if (!results.length) results.add(new Option({th: 'ไม่พบชื่อ', en: 'No matches', ja: '見つかりません'}[root.lang], ''));
}
const finder = document.querySelector('[data-place-search]');
if (finder) {
  finder.hidden = false;
  finder.querySelector('input').addEventListener('input', updateDirectory);
  finder.addEventListener('submit', event => {
    event.preventDefault();
    const value = finder.querySelector('select').value;
    if (value) location.hash = value;
  });
}

const motion = matchMedia('(prefers-reduced-motion: reduce)');
document.querySelectorAll('[data-mechanism]').forEach(lesson => {
  const button = lesson.querySelector('button');
  button.parentElement.hidden = false;
  button.addEventListener('click', () => {
    const step = (Number(lesson.dataset.step) + 1) % 3;
    lesson.dataset.step = String(step);
    lesson.querySelector('[data-step-count]').textContent = `${step + 1} / 3`;
    if (!motion.matches) {
      const indicator = lesson.querySelectorAll('.object')[step];
      indicator.animate([{ transform: 'translateX(-12px)' }, { transform: 'translateX(0)' }], { duration: 260, easing: 'ease-out' });
    }
  });
});

addEventListener('popstate', () => { localize(); updateDirectory(); followFragment(true); });
addEventListener('hashchange', () => followFragment(true));
addEventListener('beforeprint', () => {
  main.querySelectorAll('[data-edition-panel]').forEach(panel => { panel.inert = false; });
});
addEventListener('afterprint', () => followFragment());
localize();
updateDirectory();
document.body.classList.add('edition-ready');
followFragment();
