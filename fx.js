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

// Contato: monta a mensagem e abre o e-mail
const talk = document.getElementById('talk');
if (talk) {
  const show = (id, text) => document.getElementById(id).textContent = text;
  const preview = () => {
    const d = new FormData(talk);
    show('pSubject', d.get('subject'));
    show('pText', d.get('text') || 'Sua mensagem aparece aqui enquanto você escreve.');
    show('pWho', d.get('who') ? '— ' + d.get('who') : '');
  };
  talk.addEventListener('input', preview);
  preview();
  const email = () => {
    if (!profile.email) show('talkMsg', 'E-mail indisponível no momento. Use uma das redes no topo.');
    return profile.email;
  };
  talk.onsubmit = e => {
    e.preventDefault();
    const to = email();
    if (!to) return;
    const d = new FormData(talk), enc = encodeURIComponent;
    const subject = enc('[Portfólio] ' + d.get('subject'));
    const body = enc(d.get('text') + '\n\n' + d.get('who'));
    if (!calm) document.getElementById('plane').animate([{ transform: 'none' }, { transform: 'translate(300px,-300px) scale(.4)', opacity: 0 }], { duration: 900, easing: 'ease-in' });
    if (e.submitter.value === 'gmail') window.open(`https://mail.google.com/mail/?view=cm&fs=1&to=${enc(to)}&su=${subject}&body=${body}`, '_blank', 'noopener');
    else location.href = `mailto:${to}?subject=${subject}&body=${body}`;
  };
  document.getElementById('copy').onclick = async () => {
    const to = email();
    if (!to) return;
    try { await navigator.clipboard.writeText(to); show('talkMsg', 'E-mail copiado.'); }
    catch { show('talkMsg', to); }
  };
}

// Bonequinho que sobe a escada em looping
const stage = document.getElementById('stage');
if (stage) {
  const steps = [...stage.querySelectorAll('.step')], man = document.getElementById('climber');
  let at = 0, timer, landing;
  const go = i => {
    at = i;
    clearTimeout(timer); clearTimeout(landing);
    man.classList.remove('win'); man.classList.add('walking');
    man.style.left = 12.5 + i * 25 + '%';
    man.style.bottom = 4.5 + i * 3.5 + 'rem';
    steps.forEach((s, k) => s.classList.toggle('lit', k <= i));
    document.getElementById('say').textContent = steps[i].dataset.say;
    landing = setTimeout(() => {
      man.classList.remove('walking');
      if (i === 3) { man.classList.add('win'); const r = stage.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) medal.onclick({ currentTarget: man }); }
    }, 900);
    timer = setTimeout(() => go((i + 1) % 4), i === 3 ? 4500 : 3000);
  };
  steps.forEach((s, i) => s.onclick = () => go(i));
  go(0);
}

// Menu: botão que vira X e painel alinhado aos ícones
const button = document.getElementById('menu'), panel = document.querySelector('header nav');
button.innerHTML = '<i></i><i></i><i></i>';
button.addEventListener('click', () => {
  const right = button.getBoundingClientRect().right, left = document.getElementById('icons').getBoundingClientRect().left;
  panel.style.right = document.documentElement.clientWidth - right + 'px';
  panel.style.width = Math.max(right - left, 200) + 'px';
});

// Texto que se digita sozinho
const typed = document.getElementById('typed');
if (typed && !calm) {
  const words = ['DevOps', 'Dev Full Stack', 'apaixonado por nuvem', 'competidor rumo ao ouro'];
  let w = 0, n = 0, step = 1;
  (function type() {
    n += step;
    typed.textContent = words[w].slice(0, n);
    let wait = step > 0 ? 90 : 40;
    if (n === words[w].length) { step = -1; wait = 1500; }
    else if (n === 0) { step = 1; w = (w + 1) % words.length; }
    setTimeout(type, wait);
  })();
}
