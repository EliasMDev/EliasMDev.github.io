'use strict';
// PREENCHA com os dados do seu projeto Supabase. Use só a chave pública (anon/publishable).
const SUPABASE_URL = 'https://lvdqyuzvoenzvrsjinqa.supabase.co';
const SUPABASE_KEY = 'sb_publishable_FNSeCsYKOgcZfA2sw6FQDg_31MS0a5-';

const $ = s => document.querySelector(s);
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const safe = u => /^https:\/\//i.test(u || '') ? u : '';
const link = (href, text, cls = 'btn') => el('a', { href, textContent: text, className: cls, target: '_blank', rel: 'noopener noreferrer' });
let db, admin = false, profile = { skills: 'AWS, DevOps, C#, PHP, JavaScript, CRUD, MVC' }, editing = null;

const seen = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add('show')));

function renderProfile() {
  for (const k of ['name', 'headline', 'about']) if (profile[k]) $('#' + k).textContent = profile[k];
  if (profile.name) { $('#brand').textContent = profile.name; document.title = profile.name + ' | DevOps AWS e Full Stack'; }
  $('#skills').replaceChildren(...(profile.skills || '').split(',').filter(s => s.trim()).map(s => el('span', { textContent: s.trim() })));
  const social = [['GitHub', 'github'], ['LinkedIn', 'linkedin'], ['Instagram', 'instagram'], ['Credly', 'credly']]
    .filter(([, k]) => safe(profile[k])).map(([t, k]) => link(profile[k], t));
  if (profile.email) social.push(el('a', { className: 'btn main', href: 'mailto:' + profile.email, textContent: 'Enviar e-mail' }));
  $('#social').replaceChildren(...social);
}

function card(item) {
  const body = el('div', {}, el('h3', { textContent: item.title }), el('p', { textContent: item.description || '' }));
  const row = el('span', { className: 'row' });
  if (safe(item.link)) row.append(link(item.link, item.kind === 'badge' ? 'Verificar badge' : 'Abrir projeto'));
  if (admin) row.append(
    el('button', { className: 'btn', textContent: 'Editar', onclick: () => openItem(item) }),
    el('button', { className: 'btn', textContent: 'Excluir', onclick: () => removeItem(item) }));
  body.append(row);
  const c = el('article', { className: 'card' });
  if (safe(item.image_url)) c.append(el('figure', {}, el('img', { src: item.image_url, alt: item.title, loading: 'lazy' })));
  c.append(body); seen.observe(c);
  return c;
}

async function load() {
  const [p, i] = await Promise.all([
    db.from('profile').select('*').maybeSingle(),
    db.from('items').select('*').order('position').order('id', { ascending: false })]);
  if (p.data) profile = p.data;
  renderProfile(); renderItems(i.data || [], i.error);
}

function renderItems(items, error) {
  for (const kind of ['projeto', 'badge', 'foto']) {
    const list = items.filter(x => x.kind === kind).map(card);
    $('#' + kind).replaceChildren(...(list.length ? list : [el('p', { className: 'empty', textContent: error ? 'Não foi possível carregar. Atualize a página.' : 'Em breve.' })]));
  }
}

const check = ({ error }) => { if (error) { alert('Não foi possível concluir: ' + error.message); throw error; } };
const fileName = url => url && url.split('/midia/')[1];

function openItem(item) {
  editing = item; const f = $('#itemForm'); f.reset();
  if (item) for (const k of ['kind', 'title', 'description', 'link', 'position']) f.elements[k].value = item[k] ?? '';
  $('#itemDlg').showModal();
}

async function removeItem(item) {
  if (!confirm('Excluir "' + item.title + '"?')) return;
  check(await db.from('items').delete().eq('id', item.id));
  if (fileName(item.image_url)) await db.storage.from('midia').remove([fileName(item.image_url)]);
  load();
}

$('#itemForm').onsubmit = async e => {
  e.preventDefault();
  const button = e.submitter; button.disabled = true;
  try {
    const data = Object.fromEntries(new FormData(e.target)); const file = data.file; delete data.file;
    data.position = Number(data.position) || 0; data.link = data.link || null;
    if (file.size) {
      const path = crypto.randomUUID() + '.' + file.type.split('/')[1];
      check(await db.storage.from('midia').upload(path, file));
      data.image_url = db.storage.from('midia').getPublicUrl(path).data.publicUrl;
    }
    check(await (editing ? db.from('items').update(data).eq('id', editing.id) : db.from('items').insert(data)));
    if (file.size && fileName(editing?.image_url)) await db.storage.from('midia').remove([fileName(editing.image_url)]);
    $('#itemDlg').close(); load();
  } finally { button.disabled = false; }
};

$('#edit').onclick = () => {
  for (const i of $('#profileForm').querySelectorAll('[name]')) i.value = profile[i.name] || $('#' + i.name)?.textContent || '';
  $('#profileDlg').showModal();
};
$('#profileForm').onsubmit = async e => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(e.target));
  for (const k in data) data[k] = data[k] || null;
  check(await db.from('profile').upsert({ id: 1, ...data }));
  $('#profileDlg').close(); load();
};

$('#add').onclick = () => openItem(null);
$('#out').onclick = async () => { await db.auth.signOut(); location.reload(); };
document.querySelectorAll('.close').forEach(b => b.onclick = () => b.closest('dialog').close());

$('#loginForm').onsubmit = async e => {
  e.preventDefault();
  if (!db) return;
  const { error } = await db.auth.signInWithOtp({ email: new FormData(e.target).get('email'),
    options: { shouldCreateUser: false, emailRedirectTo: location.origin + location.pathname } });
  $('#loginMsg').textContent = error ? 'Não foi possível enviar. Confira o e-mail ou aguarde alguns minutos.' : 'Link enviado. Abra seu e-mail neste aparelho.';
};
const askLogin = () => { if (location.hash === '#admin' && !admin) $('#login').showModal(); };
addEventListener('hashchange', askLogin);

// Menu
const menu = $('#menu'), nav = $('nav');
menu.onclick = () => menu.setAttribute('aria-expanded', nav.classList.toggle('open'));
nav.onclick = () => { nav.classList.remove('open'); menu.setAttribute('aria-expanded', false); };
const spy = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) nav.querySelectorAll('a').forEach(a => a.classList.toggle('on', a.hash === '#' + e.target.id));
}), { rootMargin: '-45% 0px -50%' });
document.querySelectorAll('section, footer').forEach(s => spy.observe(s));

// Rede de nós animada (nuvem) que reage ao mouse
const cv = $('#net'), cx = cv.getContext('2d'), mouse = { x: -999, y: -999 };
let dots = [];
function size() {
  cv.width = cv.clientWidth; cv.height = cv.clientHeight;
  dots = Array.from({ length: Math.min(90, cv.width / 14) }, () => ({ x: Math.random() * cv.width, y: Math.random() * cv.height, vx: Math.random() - .5, vy: Math.random() - .5 }));
}
function line(a, b, max) {
  const d = Math.hypot(a.x - b.x, a.y - b.y);
  if (d > max) return;
  cx.strokeStyle = `rgba(31,107,255,${1 - d / max})`; cx.beginPath(); cx.moveTo(a.x, a.y); cx.lineTo(b.x, b.y); cx.stroke();
}
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
function draw() {
  cx.clearRect(0, 0, cv.width, cv.height); cx.fillStyle = '#8cc2ff';
  dots.forEach((p, i) => {
    p.x += p.vx * .6; p.y += p.vy * .6;
    if (p.x < 0 || p.x > cv.width) p.vx *= -1;
    if (p.y < 0 || p.y > cv.height) p.vy *= -1;
    cx.fillRect(p.x - 1.5, p.y - 1.5, 3, 3);
    for (const q of dots.slice(i + 1)) line(p, q, 120);
    line(p, mouse, 200);
  });
  if (!still) requestAnimationFrame(draw);
}
addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
addEventListener('resize', () => { size(); if (still) draw(); });
size(); draw();

(async () => {
  renderProfile(); renderItems([]);
  if (SUPABASE_URL.includes('SEU-PROJETO') || !window.supabase) return;
  db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  const { data } = await db.auth.getSession();
  if (data.session) admin = (await db.rpc('is_admin')).data === true;
  $('#bar').hidden = !admin;
  await load(); askLogin();
})();
