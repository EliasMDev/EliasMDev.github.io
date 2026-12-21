// Inclinação 3D e brilho que segue o mouse nos cards
if (matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) {
  const set = (c, v) => Object.entries(v).forEach(([k, x]) => c.style.setProperty(k, x));
  addEventListener('pointermove', e => {
    const c = e.target.closest?.('.card');
    if (!c) return;
    const r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    set(c, { '--x': x + 'px', '--y': y + 'px', '--ry': (x / r.width - .5) * 8 + 'deg', '--rx': (.5 - y / r.height) * 8 + 'deg' });
  });
  addEventListener('pointerout', e => {
    const c = e.target.closest?.('.card');
    if (c && !c.contains(e.relatedTarget)) set(c, { '--rx': '0deg', '--ry': '0deg' });
  });
}
