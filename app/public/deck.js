(() => {
  const slides = [...document.querySelectorAll('.slide')];
  const $ = (id) => document.getElementById(id);
  const root = document.documentElement;
  document.body.classList.add('single-mode');
  let idx = 0;

  function show(n, updateAddress = false) {
    idx = (n + slides.length) % slides.length;
    slides.forEach((s, i) => s.classList.toggle('is-active', i === idx));
    if (updateAddress && location.hash !== `#${idx + 1}`) history.pushState(null, '', `#${idx + 1}`);
    if (!document.body.classList.contains('single-mode')) slides[idx].scrollIntoView();
    $('counter').textContent = `${idx + 1} / ${slides.length}`;
    $('slide-number').value = String(idx + 1);
  }
  // Links to the old eight-slide deck (#6 to #8) open the last slide.
  function syncFromHash() {
    const hash = /^#(\d+)$/.exec(location.hash);
    show(hash ? Math.min(slides.length, Math.max(1, Number(hash[1]))) - 1 : 0);
  }
  // A slide is drawn at 1280 x 720 and zoomed to the space between the two bars. Phones reflow instead (deck.css).
  function fit() {
    const free = innerHeight - document.querySelector('.mast').offsetHeight - document.querySelector('.deck-bar').offsetHeight - 24;
    root.style.setProperty('--k', Math.max(.5, Math.min((root.clientWidth - 32) / 1280, free / 720)).toFixed(4));
  }

  $('prev').onclick = () => show(idx - 1, true);
  $('next').onclick = () => show(idx + 1, true);
  $('slide-number').onchange = () => show(Number($('slide-number').value) - 1, true);
  $('mode').onclick = () => {
    const all = !document.body.classList.toggle('single-mode');
    $('mode').textContent = all ? 'ดูทีละหน้า' : 'ดูทุกหน้า';
  };
  $('share-slide').onclick = async () => {
    const link = new URL(location.href);
    link.hash = String(idx + 1);
    const status = document.querySelector('.share-status');
    try {
      await navigator.clipboard.writeText(link.href);
      status.textContent = 'คัดลอกแล้ว';
    } catch {
      history.replaceState(null, '', link.hash);
      status.textContent = 'คัดลอกจากแถบที่อยู่';
    }
  };
  addEventListener('keydown', (e) => {
    // ponytail: the bar's buttons keep the slide keys, so a click on "next" doesn't strand the arrows
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || !document.body.classList.contains('single-mode')) return;
    if (e.target.closest('a, button') && (!e.target.closest('.deck-bar button') || e.key === ' ')) return;
    const to = { ArrowRight: idx + 1, PageDown: idx + 1, ' ': idx + 1, ArrowLeft: idx - 1, PageUp: idx - 1, Home: 0, End: slides.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    show(to, true);
  });
  addEventListener('hashchange', syncFromHash);
  addEventListener('resize', fit);
  fit();
  syncFromHash();
})();
