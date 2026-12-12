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

const flowControls = document.querySelector('.ov-route-controls');
const fareFlow = document.getElementById('fare-flow');
const flowSummary = document.getElementById('flow-summary');
const flowDescriptions = {
  rider: 'ผู้โดยสารเดินทางข้ามสาย รายการจากทั้งสองสายจึงใช้คิดค่าโดยสารรวม',
  operators: 'เมื่อปิดเที่ยว ผู้ให้บริการทั้งสองรายได้รับส่วนแบ่งตามข้อตกลง',
  refund: 'ผู้โดยสารรับส่วนต่างคืนเมื่อเข้าเงื่อนไข ส่วนแบ่งผู้ให้บริการคิดแยกตามข้อตกลง',
};
if (flowControls && fareFlow && flowSummary) {
  const flowButtons = [...flowControls.querySelectorAll('button[data-flow]')];
  function showFlow(flow) {
    flowButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.flow === flow)));
    fareFlow.dataset.flow = flow;
    flowSummary.textContent = flowDescriptions[flow];
  }
  flowControls.hidden = false;
  flowSummary.hidden = false;
  flowButtons.forEach(button => button.addEventListener('click', () => showFlow(button.dataset.flow)));
  const showFromLink = () => showFlow(location.hash === '#fare-money' ? 'operators' : 'rider');
  window.addEventListener('hashchange', showFromLink);
  showFromLink();
}
