(() => {
  const slides = [...document.querySelectorAll('.slide')];
  const counter = document.getElementById('counter');
  const modeBtn = document.getElementById('mode');
  if (!slides.length) return;
  document.body.classList.add('single-mode');
  let idx = 0;

  function show(n, updateAddress = false) {
    idx = (n + slides.length) % slides.length;
    slides.forEach((s, i) => s.classList.toggle('is-active', i === idx));
    if (updateAddress) history.replaceState(null, "", "#" + (idx + 1));
    if (counter) {
      counter.textContent = `${String(idx + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
    }
  }

  function syncFromHash() {
    const hash = /^#(\d+)$/.exec(location.hash);
    show(hash ? Math.min(slides.length, Math.max(1, Number(hash[1]))) - 1 : 0);
  }

  const prevBtn = document.getElementById('prev');
  const nextBtn = document.getElementById('next');
  const printBtn = document.getElementById('print-pdf');

  if (prevBtn) prevBtn.addEventListener('click', () => show(idx - 1, true));
  if (nextBtn) nextBtn.addEventListener('click', () => show(idx + 1, true));
  if (printBtn) printBtn.addEventListener('click', () => window.print());
  const share = document.getElementById('share-slide');
  const shareStatus = document.querySelector('.share-status');
  if (share) share.addEventListener('click', async () => {
    const link = new URL(location.href);
    link.hash = String(idx + 1);
    try {
      await navigator.clipboard.writeText(link.href);
      shareStatus.textContent = 'คัดลอกลิงก์แล้ว';
    } catch {
      history.replaceState(null, '', link.hash);
      shareStatus.textContent = 'คัดลอกลิงก์จากแถบที่อยู่';
    }
  });
  if (modeBtn) {
    modeBtn.addEventListener('click', () => {
      const all = !document.body.classList.toggle('single-mode');
      modeBtn.textContent = all ? 'ดูทีละสไลด์' : 'ดูทุกสไลด์';
    });
  }

  const guide = document.getElementById('dg-guide');
  const guideButton = document.getElementById('dg-next');
  const captions = [
    guide.textContent,
    'ให้เจ้าของหลักฐานยืนยันสิทธิ์ แล้วผูกผลกับบัตรที่ผู้เดินรถรับ',
    'นำร่องกับผู้เดินรถที่พร้อม และทบทวนสิทธิ์เมื่อสถานะเปลี่ยน',
  ];
  const guideStops = [...document.querySelectorAll('[data-guide-stop]')];
  let guideStep = 0;
  guideButton.addEventListener('click', () => {
    guideStep = (guideStep + 1) % captions.length;
    guide.textContent = captions[guideStep];
    guideStops.forEach((stop, index) => stop.classList.toggle('guide-current', index === guideStep));
  });

  window.addEventListener('keydown', (e) => {
    // ponytail: the deck-bar buttons keep the slide keys, so a click on "next" doesn't strand the arrows
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey ||
        (e.target.closest('a, button, input, select, textarea, [tabindex], [contenteditable]') && !e.target.closest('.deck-bar button'))) return;
    if (e.key === ' ' && e.target.closest('button')) return;
    if (!document.body.classList.contains('single-mode')) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') {
      e.preventDefault();
      show(idx + 1, true);
    }
    if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
      e.preventDefault();
      show(idx - 1, true);
    }
    if (e.key === 'Home') {
      e.preventDefault();
      show(0, true);
    }
    if (e.key === 'End') {
      e.preventDefault();
      show(slides.length - 1, true);
    }
  });

  // the stage fills the screen under the real bar height (one row 53 px, two rows 81 px), not an assumed 48
  const bar = document.querySelector('.deck-bar');
  const setBar = () => bar && document.documentElement.style.setProperty('--bar', bar.offsetHeight + 'px');
  if (bar) { new ResizeObserver(setBar).observe(bar); setBar(); }
  window.addEventListener('hashchange', syncFromHash);
  syncFromHash();
})();
