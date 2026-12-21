const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Clique no troféu: chuva de confete
const medal = document.getElementById('medal');
if (medal) medal.onclick = e => {
  if (calm) return;
  const r = e.currentTarget.getBoundingClientRect();
  for (let i = 0; i < 70; i++) {
    const s = document.createElement('i');
    s.style.cssText = `position:fixed;z-index:7;pointer-events:none;width:9px;height:14px;left:${r.x + r.width / 2}px;top:${r.y + r.height / 2}px;background:${['#1463ff', '#38bdf8', '#f5b70a', '#071225'][i % 4]}`;
    document.body.append(s);
    const x = (Math.random() - .5) * 500, y = -80 - Math.random() * 250;
    s.animate([{ transform: 'none' }, { transform: `translate(${x}px,${y}px) rotate(300deg)`, offset: .4 }, { transform: `translate(${x * 1.3}px,500px) rotate(900deg)`, opacity: 0 }], { duration: 1600, easing: 'ease-out' }).onfinish = () => s.remove();
  }
};

// Inclinação 3D nos cards
if (!calm && matchMedia('(hover: hover)').matches) {
  addEventListener('pointermove', e => {
    document.querySelectorAll('.card').forEach(c => {
      const r = c.getBoundingClientRect(), over = c.contains(e.target);
      c.style.setProperty('--ry', over ? ((e.clientX - r.x) / r.width - .5) * 8 + 'deg' : '0deg');
      c.style.setProperty('--rx', over ? (.5 - (e.clientY - r.y) / r.height) * 8 + 'deg' : '0deg');
    });
  });
}
