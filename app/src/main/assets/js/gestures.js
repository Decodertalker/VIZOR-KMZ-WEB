/* Deslizar hacia abajo para cerrar ventanas y paneles */
(function () {
  'use strict';
  let g = null;
  const q = s => document.querySelector(s);
  const closers = {
    modal: () => { const s = q('#modalRoot .scrim'); if (s && s.onclick) s.onclick(); },
    detail: () => q('#dClose').click(), pinBar: () => q('#pinX').click(),
    nearby: () => { q('#nearby').dataset.state = 'peek'; }
  };
  const kind = el => el.classList.contains('modal') ? 'modal' : el.id;
  // una ventana obligatoria (actualización) no tiene cierre al tocar fuera: tampoco se desliza
  const locked = k => k === 'modal' ? !(q('#modalRoot .scrim') || {}).onclick : k === 'nearby' && q('#nearby').dataset.state !== 'full';
  document.addEventListener('touchstart', e => {
    g = null; if (e.touches.length !== 1) return;
    const el = e.target.closest('.modal, #detail, #pinBar, #nearby');
    if (!el || locked(kind(el)) || e.target.closest('input, select, textarea, #dGrab')) return;
    for (let n = e.target; n && n !== el.parentElement; n = n.parentElement) if (n.scrollTop > 0) return;   // primero se desplaza el contenido
    const t = e.touches[0]; g = { el, x: t.clientX, y: t.clientY, dy: 0, on: false, t: e.timeStamp };
  }, { passive: true });
  document.addEventListener('touchmove', e => {
    if (!g) return;
    const t = e.touches[0], dx = t.clientX - g.x, dy = t.clientY - g.y;
    if (!g.on) { if (Math.abs(dx) > 10 && Math.abs(dx) > dy || dy < -8) { g = null; return; } if (dy < 10) return; g.on = true; }
    e.preventDefault(); g.dy = Math.max(0, dy); g.el.style.transition = 'none'; g.el.style.translate = '0 ' + g.dy + 'px';
  }, { passive: false });
  const end = () => {
    if (!g || !g.on) { g = null; return; }
    const { el, dy, t } = g, close = dy > 90 || (dy > 35 && dy / Math.max(1, performance.now() - t) > 0.5); g = null;
    el.style.transition = 'translate .2s ease'; el.style.translate = close ? '0 110%' : '0 0';
    setTimeout(() => { if (close) closers[kind(el)](); el.style.translate = ''; el.style.transition = ''; }, 200);
  };
  document.addEventListener('touchend', end); document.addEventListener('touchcancel', end);
})();
