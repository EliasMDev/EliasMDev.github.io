const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
document.documentElement.classList.add('js');

// Páginas separadas pelo endereço (#projetos, #badges...)
function route() {
  const page = document.getElementById(location.hash.slice(1));
  const id = page?.classList.contains('page') ? page.id : 'inicio';
  document.body.dataset.page = id;
  document.querySelectorAll('.page').forEach(p => p.classList.toggle('active', p.id === id));
  document.querySelectorAll('nav a').forEach(a => a.hash === '#' + id ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  scrollTo(0, 0);
}
addEventListener('hashchange', route);
route();

// Ícones das redes no topo, a partir dos links salvos no perfil
const icons = {
  GitHub: '<path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.9a3.4 3.4 0 0 0-.9-2.6c3.100-.3 6.400-1.500 6.400-7A5.400 5.400 0 0 0 20 4.800 5 5 0 0 0 19.900 1S18.700.650 16 2.500a13.400 13.400 0 0 0-7 0C6.300.650 5.100 1 5.100 1A5 5 0 0 0 5 4.800a5.400 5.400 0 0 0-1.500 3.700c0 5.400 3.300 6.600 6.400 7A3.400 3.400 0 0 0 9 18.100V22"/>',
  LinkedIn: '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2z"/><circle cx="4" cy="4" r="2"/>',
  Instagram: '<rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.500 6.500h0"/>',
  Credly: '<circle cx="12" cy="8" r="6"/><path d="M8.500 13 7 22l5-3 5 3-1.500-9"/>'
};
const social = document.getElementById('social');
new MutationObserver(() => {
  document.getElementById('icons').replaceChildren(...[...social.querySelectorAll('a')].filter(a => icons[a.textContent]).map(a => {
    const n = a.cloneNode();
    n.className = ''; n.title = a.textContent; n.setAttribute('aria-label', a.textContent);
    n.innerHTML = '<svg viewBox="0 0 24 24">' + icons[a.textContent] + '</svg>';
    return n;
  }));
}).observe(social, { childList: true });

// Clique no troféu: chuva de confete
document.getElementById('medal').onclick = e => {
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
