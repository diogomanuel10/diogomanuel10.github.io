{
  const root = document.documentElement;
  const set = l => {
    root.dataset.l = l;
    root.lang = l;
    try { localStorage.setItem('lang', l); } catch (e) {}
    for (const k of ['pt', 'en']) document.getElementById('b-' + k)?.setAttribute('aria-pressed', String(k === l));
    for (const a of document.querySelectorAll('[data-pdf]')) a.href = `cv-${l}.pdf`;
  };
  set(root.dataset.l || 'pt');
  for (const k of ['pt', 'en']) document.getElementById('b-' + k)?.addEventListener('click', () => set(k));
  addEventListener('hashchange', () => { const h = location.hash.slice(1); if (h === 'pt' || h === 'en') set(h); });

  const gal = document.querySelector('.gal');
  if (gal) {
    const step = d => gal.scrollBy({ left: d * gal.clientWidth * 0.86, behavior: 'smooth' });
    document.getElementById('g-prev')?.addEventListener('click', () => step(-1));
    document.getElementById('g-next')?.addEventListener('click', () => step(1));
    gal.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); });
  }
}
