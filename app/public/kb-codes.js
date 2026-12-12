const lookup = document.getElementById('verification-codes');
const phone = matchMedia('(max-width: 720px)');
let preferred = history.state?.codesOpen;
let automatic = lookup.open;

function setOpen(open) {
  automatic = open;
  lookup.open = open;
}

function followFragment() {
  const target = document.getElementById(location.hash.slice(1));
  if (!target || target === lookup || !lookup.contains(target)) return;
  const wasClosed = !lookup.open;
  setOpen(true);
  if (wasClosed) target.scrollIntoView();
}

function applyDefault() {
  setOpen(preferred ?? !phone.matches);
}

lookup.addEventListener('toggle', () => {
  if (lookup.open === automatic) return;
  preferred = lookup.open;
  automatic = preferred;
  history.replaceState({ ...history.state, codesOpen: preferred }, '');
});
phone.addEventListener('change', () => {
  applyDefault();
  if (preferred === undefined) followFragment();
});
window.addEventListener('hashchange', followFragment);
applyDefault();
followFragment();
