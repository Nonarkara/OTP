// Published briefing fragments moved with their sections to the eligibility chapter.
const briefingAnchors = new Set([
  '#answer', '#h-path', '#h-opt', '#h-cost', '#h-ask', '#h-q', '#h-audit', '#h-docs', '#answer-th', '#case-result', '#model-result', '#compare', '#chart',
  '#questions', '#audit-state', '#docs', '#sources',
]);
function followBriefingAnchor() {
  if (briefingAnchors.has(location.hash)) {
    location.replace('/eligibility.html' + location.hash);
  }
}
followBriefingAnchor();
window.addEventListener('hashchange', followBriefingAnchor);
