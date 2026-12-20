// The Thai report remains one coherent document in print. On screen, group
// whole paragraphs, list entries and table rows under their own headings.
let currentPanel;
let sheet = 0;
let lastTarget;
let frame;

const words = {
  th: ['ก่อนหน้า', 'ถัดไป', 'หน้าหลักฐาน'],
  en: ['Previous', 'Next', 'Evidence sheet'],
  ja: ['前へ', '次へ', '資料ページ'],
};

function evidenceUnits(container, heading) {
  const units = [];
  let label = heading;
  for (const element of container.children) {
    if (element.matches('summary, [data-evidence-nav], .edition-historical, .rc-axis')) continue;
    if (element.matches('h2,h3,h4,figure.wide > figcaption:first-child')) {
      label = element;
      continue;
    }
    if (element.matches('.app-body,.rs-body,aside.rs-side,.scroll-x,table,tbody,dl.facts,ol.plain,ul.plain,.refs,.points,.cats,figure.wide,#chart,.rc,.verification-flow,.verification-flow > ol')) {
      const nested = evidenceUnits(element, label);
      if (nested.length) units.push(...nested);
      else units.push({ element, label });
    } else if (element.matches('thead,tfoot,colgroup')) {
      continue;
    } else if (!element.matches('a:empty')) {
      units.push({ element, label });
    }
  }
  return units;
}

function setVisible(all, selected) {
  const visible = new Set(selected.flatMap(({ element, label }) => [element, label]));
  for (const { element, label } of all) {
    element.toggleAttribute('data-evidence-hidden', !visible.has(element));
    label?.toggleAttribute('data-evidence-hidden', !visible.has(label));
  }
  for (const table of new Set(all.map(({element}) => element.closest('table')).filter(Boolean))) {
    table.toggleAttribute('data-evidence-hidden', ![...table.querySelectorAll('tbody tr')].some(row => !row.hasAttribute('data-evidence-hidden')));
  }
  const chart = all.find(({element}) => element.matches('.rc-group'))?.element.closest('.rc');
  if (chart) chart.toggleAttribute('data-evidence-hidden', ![...chart.querySelectorAll('.rc-group,.rc-key')].some(element => !element.hasAttribute('data-evidence-hidden')));
}

function render(panel, target) {
  const contents = panel.querySelector(':scope > .app-body') || panel;
  const items = evidenceUnits(contents);
  if (!items.length) return;
  let navigation = contents.querySelector(':scope > [data-evidence-nav]');
  if (!navigation) {
    navigation = document.createElement('nav');
    navigation.dataset.evidenceNav = '';
    navigation.className = 'edition-actions';
    contents.append(navigation);
  }

  const [previous, next, name] = words[document.documentElement.lang] || words.th;
  navigation.setAttribute('aria-label', name);
  const back = document.createElement('button');
  const forward = document.createElement('button');
  for (const [button, text] of [[back, previous], [forward, next]]) {
    button.type = 'button';
    button.className = 'btn';
    button.textContent = text;
  }
  const position = document.createElement('span');
  position.setAttribute('aria-live', 'polite');
  position.textContent = '1 / 1';
  navigation.replaceChildren(back, position, forward);
  const views = [[]];
  for (const item of items) {
    const view = views.at(-1);
    view.push(item);
    setVisible(items, view);
    if (view.length > 1 && document.documentElement.scrollHeight > innerHeight + 1) {
      view.pop();
      views.push([item]);
    }
  }
  let chosen = sheet;
  if (target && target !== panel && target.id !== panel.getAttribute('aria-labelledby')) {
    const index = views.findIndex(view => view.some(({element, label}) =>
      element === target || element.contains(target) || label === target));
    if (index >= 0) chosen = index;
  }
  const select = (index, updateAddress) => {
    sheet = Math.min(Math.max(0, index), views.length - 1);
    setVisible(items, views[sheet]);
    navigation.hidden = views.length === 1;
    position.textContent = `${sheet + 1} / ${views.length}`;
    back.disabled = sheet === 0;
    forward.disabled = sheet === views.length - 1;
    if (updateAddress) {
      const url = new URL(location.href);
      url.searchParams.set('sheet', String(sheet + 1));
      if (panel.id) url.hash = panel.id;
      else if (panel.getAttribute('aria-labelledby')) url.hash = panel.getAttribute('aria-labelledby');
      history.pushState(history.state, '', url);
      scrollTo(0, 0);
    }
  };
  select(chosen, false);
  back.addEventListener('click', () => select(sheet - 1, true));
  forward.addEventListener('click', () => select(sheet + 1, true));
}

export function paginateEvidence(panel, target) {
  cancelAnimationFrame(frame);
  if (!panel?.matches('.doc .rs:not(.appx),.doc .app,.doc .ref.span-all')) {
    currentPanel = null;
    return;
  }
  currentPanel = panel;
  lastTarget = target;
  sheet = Math.max(0, (Number(new URL(location.href).searchParams.get('sheet')) || 1) - 1);
  frame = requestAnimationFrame(() => render(panel, sheet ? null : target));
}

addEventListener('resize', () => {
  if (!currentPanel) return;
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(() => render(currentPanel, sheet ? null : lastTarget));
});
document.addEventListener('otp-report-ready', () => {
  if (currentPanel) paginateEvidence(currentPanel, lastTarget);
});
document.fonts.ready.then(() => {
  if (currentPanel) paginateEvidence(currentPanel, lastTarget);
});
