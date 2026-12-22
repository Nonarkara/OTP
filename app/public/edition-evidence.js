// The Thai report remains one coherent document in print. On screen, group
// whole paragraphs, list entries and table rows under their own headings.
let currentPanel;
let sheet = 0;
let lastTarget;
let currentUnit;
let frame;

const words = {
  th: ['ก่อนหน้า', 'ถัดไป', 'หน้าหลักฐาน'],
  en: ['Previous', 'Next', 'Evidence sheet'],
  ja: ['前へ', '次へ', '資料ページ'],
};

function evidenceUnits(container, heading, wrappers) {
  const units = [];
  let label = heading;
  for (const element of container.children) {
    if (element.matches('summary, [data-evidence-nav], .edition-historical, .rc-axis')) continue;
    if (element.matches('h2,h3,h4,figcaption,[data-evidence-heading]')) {
      label = element;
      continue;
    }
    if (element.matches('.app-body,.rs-body,aside.rs-side,.scroll-x,table,tbody,dl.facts,ol.plain,ul.plain,.refs,.points,.cats,figure.wide,#chart,.rc,.verification-flow,.verification-flow > ol,[data-evidence-group]')) {
      const nested = evidenceUnits(element, label, wrappers);
      if (nested.length) {
        wrappers.push(element);
        units.push(...nested);
      } else if (!element.matches('[data-evidence-group]')) {
        units.push({ element, label });
      }
    } else if (element.matches('thead,tfoot,colgroup')) {
      continue;
    } else if (!element.matches('a:empty')) {
      units.push({ element, label });
    }
  }
  return units;
}

function setVisible(all, wrappers, selected) {
  const visible = new Set(selected.flatMap(({ element, label }) => label ? [element, label] : [element]));
  for (const node of new Set(all.flatMap(({ element, label }) => label ? [element, label] : [element]))) {
    node.toggleAttribute('data-evidence-hidden', !visible.has(node));
  }
  // Empty grid columns and figures must contribute no spacing to a sheet.
  for (const wrapper of wrappers) {
    wrapper.toggleAttribute('data-evidence-hidden', !selected.some(({ element }) => wrapper.contains(element)));
  }
}

function unitKey({ element, label }) {
  return element.id || label?.id || '';
}

function measureViews(items, wrappers) {
  const views = [];
  let view = [];
  for (const item of items) {
    const startsSheet = item.element.hasAttribute('data-evidence-break')
      || (item.label !== view.at(-1)?.label && item.label?.hasAttribute('data-evidence-break'));
    if (view.length && startsSheet) {
      views.push(view);
      view = [];
    }
    view.push(item);
    setVisible(items, wrappers, view);
    if (view.length > 1 && document.documentElement.scrollHeight > innerHeight + 1) {
      view.pop();
      views.push(view);
      view = [item];
    }
  }
  if (view.length) views.push(view);
  return views;
}

function render(panel, target, preserveUnit = false) {
  const contents = panel.querySelector(':scope > .app-body') || panel;
  const wrappers = [];
  const items = evidenceUnits(contents, undefined, wrappers);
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
  navigation.hidden = false;
  navigation.replaceChildren(back, position, forward);
  const views = measureViews(items, wrappers);
  let chosen = sheet;
  const preferred = new URL(location.href).searchParams.get('evidence');
  const anchor = preserveUnit ? currentUnit : target;
  const keyed = preferred ? views.findIndex(view => view.some(item => unitKey(item) === preferred)) : -1;
  const anchored = anchor && anchor !== panel && anchor.id !== panel.getAttribute('aria-labelledby')
    ? views.findIndex(view => view.some(({ element, label }) =>
      element === anchor || element.contains(anchor) || label === anchor))
    : -1;
  if (keyed >= 0 || anchored >= 0) chosen = keyed >= 0 ? keyed : anchored;
  const select = (index, updateAddress) => {
    sheet = Math.min(Math.max(0, index), views.length - 1);
    const selected = views[sheet];
    currentUnit = selected[0].element;
    setVisible(items, wrappers, selected);
    navigation.hidden = views.length === 1;
    position.textContent = `${sheet + 1} / ${views.length}`;
    back.disabled = sheet === 0;
    forward.disabled = sheet === views.length - 1;
    if (updateAddress) {
      const url = new URL(location.href);
      url.searchParams.set('sheet', String(sheet + 1));
      const key = unitKey(selected[0]);
      if (key && items.filter(item => unitKey(item) === key).length === 1) url.searchParams.set('evidence', key);
      else url.searchParams.delete('evidence');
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
  currentUnit = null;
  lastTarget = target;
  sheet = Math.max(0, (parseInt(new URL(location.href).searchParams.get('sheet'), 10) || 1) - 1);
  frame = requestAnimationFrame(() => render(panel, sheet ? null : target));
}

function refreshView() {
  if (!currentPanel) return;
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(() => render(currentPanel, lastTarget, Boolean(currentUnit?.isConnected)));
}
addEventListener('resize', refreshView);
document.addEventListener('otp-language-change', refreshView);
document.fonts.addEventListener('loadingdone', refreshView);
document.addEventListener('otp-report-ready', () => {
  if (currentPanel) paginateEvidence(currentPanel, lastTarget);
});
document.fonts.ready.then(() => {
  if (currentPanel) paginateEvidence(currentPanel, lastTarget);
});
