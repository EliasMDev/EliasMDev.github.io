'use strict';
// PREENCHA com os dados do seu projeto Supabase. Use só a chave pública (anon/publishable).
const SUPABASE_URL = 'https://lvdqyuzvoenzvrsjinqa.supabase.co';
const SUPABASE_KEY = 'sb_publishable_FNSeCsYKOgcZfA2sw6FQDg_31MS0a5-';

const $ = s => document.querySelector(s);
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const safe = u => /^https:\/\//i.test(u || '') ? u : '';
const link = (href, text, cls = 'btn') => el('a', { href, textContent: text, className: cls, target: '_blank', rel: 'noopener noreferrer' });
let db, admin = false, profile = { skills: 'AWS, DevOps, C#, PHP, JavaScript, CRUD, MVC' }, editing = null;

const ICONS = {
  github: '<path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-4a3 3 0 0 0-1-2.500c3-.3 6-1.500 6-6.500a5 5 0 0 0-1.500-3.500 5 5 0 0 0 0-3.500s-1-.3-3.500 1.500a12 12 0 0 0-7 0C6.500 1.700 5.500 2 5.500 2a5 5 0 0 0 0 3.500A5 5 0 0 0 4 9c0 5 3 6.200 6 6.500a3 3 0 0 0-1 2.500v4"/>',
  linkedin: '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2z"/><circle cx="4" cy="4" r="2"/>',
  instagram: '<rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.500 6.500h.01"/>',
  credly: '<circle cx="12" cy="8" r="6"/><path d="M8.500 13 7 22l5-3 5 3-1.500-9"/>'
};
const seen = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add('show')));

function renderProfile() {
  for (const k of ['name', 'headline', 'about']) if (profile[k] && $('#' + k)) $('#' + k).textContent = profile[k];
  $('#skills')?.replaceChildren(...(profile.skills || '').split(',').filter(s => s.trim()).map(s => el('span', { textContent: s.trim() })));
  const social = [['GitHub', 'github'], ['LinkedIn', 'linkedin'], ['Instagram', 'instagram'], ['Credly', 'credly']]
    .filter(([, k]) => safe(profile[k])).map(([t, k]) => link(profile[k], t));
  if (profile.email) social.push(el('a', { className: 'btn main', href: 'mailto:' + profile.email, textContent: 'Enviar e-mail' }));
  $('#social')?.replaceChildren(...social);
  $('#icons').replaceChildren(...Object.keys(ICONS).filter(k => safe(profile[k])).map(k => {
    const n = link(profile[k], '', ''); n.title = k; n.setAttribute('aria-label', k);
    n.innerHTML = '<svg viewBox="0 0 24 24">' + ICONS[k] + '</svg>'; return n;
  }));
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
    if (!$('#' + kind)) continue;
    const list = items.filter(x => x.kind === kind).map(card);
    $('#' + kind).replaceChildren(...(list.length ? list : [el('p', { className: 'empty', textContent: error ? 'Não foi possível carregar. Atualize a página.' : 'Em breve.' })]));
  }
}

const check = ({ error }) => { if (error) { alert('Não foi possível concluir: ' + error.message); throw error; } };
const fileName = url => url && url.split('/midia/')[1];

function openItem(item) {
  editing = item; const f = $('#itemForm'); f.reset();
  if (item) for (const k of ['kind', 'title', 'description', 'link', 'position']) f.elements[k].value = item[k] ?? '';
  if (!item) f.elements.kind.value = document.body.dataset.kind;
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
    options: { shouldCreateUser: false, emailRedirectTo: location.origin + '/' } });
  $('#loginMsg').textContent = error ? 'Não foi possível enviar. Confira o e-mail ou aguarde alguns minutos.' : 'Link enviado. Abra seu e-mail neste aparelho.';
};
const askLogin = () => { if (location.hash === '#admin' && !admin) $('#login').showModal(); };
addEventListener('hashchange', askLogin);

// Menu
const menu = $('#menu'), nav = $('nav');
const toggle = open => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); };
menu.onclick = e => { e.stopPropagation(); toggle(!nav.classList.contains('open')); };
addEventListener('click', e => { if (!nav.contains(e.target)) toggle(false); });
addEventListener('keydown', e => { if (e.key === 'Escape') toggle(false); });
$('#edit').hidden = !$('#name');

(async () => {
  renderProfile(); renderItems([]);
  if (SUPABASE_URL.includes('SEU-PROJETO') || !window.supabase) return;
  db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  const { data } = await db.auth.getSession();
  if (data.session) admin = (await db.rpc('is_admin')).data === true;
  $('#bar').hidden = !admin;
  await load(); askLogin();
})();
