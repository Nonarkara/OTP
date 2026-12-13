// Old addresses keep working. The server redirects retired pages; this finds the section an old #link meant,
// on this page or another one, and opens the closed block it sits in.
const ALIAS = {
  'eligibility-title': '/report.html#app-a', 'eligibility-options-title': '/report.html#h-opt', 'case-choice': '/demo.html',
  compare: '/report.html#h-opt', options: '/report.html#h-opt', costs: '/report.html#s5', handoff: '/demo.html', 'source-notes': '/report.html#s10',
  'ride-lab': '/ride.html', 'fare-flow': '/ride.html#fare-money', 'fare-money': '/ride.html#fare-money',
  sources: '/report.html#s10', docs: '/report.html#h-docs', questions: '/report.html#s8', scheme: '/report.html#scheme', cases: '/demo.html',
};
for (const id of ['h-opt', 'h-audit', 'h-docs', 'evidence-route-title', 'world-title', 'eligibility-mcp-title']) ALIAS[id] = `/report.html#${id}`;

function follow() {
  let id;
  try { id = decodeURIComponent(location.hash.slice(1)); } catch { return; }
  if (!id) return;
  const target = document.getElementById(id);
  if (!target) {
    if (Object.hasOwn(ALIAS, id)) location.replace(ALIAS[id]);
    return;
  }
  const box = target.closest('details') || target.querySelector(':scope > details');
  if (box && !box.open) {
    box.open = true;
    target.scrollIntoView();
  }
}
addEventListener('hashchange', follow);
follow();
