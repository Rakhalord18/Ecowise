'use strict';

const app = document.getElementById('app');
const dialog = document.getElementById('dialog');
const escapeHtml = (value) =>
  String(value ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
const paths = {
  home: '<path d="m3 10 9-7 9 7v10H3z"/><path d="M9 20v-7h6v7"/>',
  bin: '<path d="M3 6h18M9 6V3h6v3M5 6l1 14h12l1-14M10 10v6m4-6v6"/>',
  award: '<circle cx="12" cy="8" r="5"/><path d="m8 12-2 9 6-3 6 3-2-9"/>',
  leaf: '<path d="M20 3c1 9-2 16-10 16-5 0-7-3-6-7 1-5 8-4 16-9ZM3 21c2-5 6-8 12-11"/>',
  book: '<path d="M2 4c4-1 7 0 10 2 3-2 6-3 10-2v15c-4-1-7 0-10 2-3-2-6-3-10-2zM12 6v15"/>',
  bag: '<rect x="4" y="6" width="16" height="15" rx="3"/><path d="M8 9V6a4 4 0 0 1 8 0v3"/>',
  trophy:
    '<path d="M7 3h10v5a5 5 0 0 1-10 0zM7 5H3v2c0 3 2 4 5 4m9-6h4v2c0 3-2 4-5 4m-4 2v6m-5 2h10m-8-2h6"/>',
  profile:
    '<circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="9" r="3"/><path d="M5 18c2-5 12-5 14 0"/>',
  logout: '<path d="M10 4H4v16h6m-2-8h13m-4-4 4 4-4 4"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  close: '<path d="m6 6 12 12m0-12L6 18"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  pin: '<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 0 1 14 0z"/><circle cx="12" cy="10" r="2"/>',
  coins:
    '<ellipse cx="10" cy="7" rx="7" ry="3"/><path d="M3 7v5c0 2 4 4 10 3m4-8v3M6 15v2c0 2 4 4 9 3s6-2 6-4v-4m-8-2c5-1 8 0 8 2s-3 3-7 3"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 4 5 14 0 18-5-4-5-14 0-18z"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  cart: '<path d="M2 3h3l3 13h10l3-10H6"/><circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/>',
  heart: '<path d="M12 20 3.5 12A5 5 0 0 1 12 6a5 5 0 0 1 8.5 6z"/>',
  share:
    '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m9 11 6-4m-6 6 6 4"/>',
  bell: '<path d="M4 17h16l-2-4V9a6 6 0 0 0-12 0v4zM10 20a2 2 0 0 0 4 0"/>',
  bus: '<rect x="4" y="3" width="16" height="15" rx="3"/><path d="M4 11h16m-13 8v2m10-2v2M7 15h2m6 0h2"/>',
  recycle:
    '<path d="m8 7 3-5 4 6m-1-4 1 4 4-1M18 10l4 7h-7m3 3-3-3 3-3M11 19H3l4-7m-4 1 4-1 1 4"/>',
  chart: '<path d="M3 21h18M5 18v-6h3v6m3 0V8h3v10m3 0V3h3v15"/>',
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  eyeOff:
    '<path d="m3 3 18 18M9 6a10 10 0 0 1 3-1c6 0 10 7 10 7a20 20 0 0 1-3 4M6 7a19 19 0 0 0-4 5s4 7 10 7c2 0 3-.4 5-1.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
  play: '<path d="m8 4 12 8-12 8z"/>',
  lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/>',
  chevron: '<path d="m9 5 7 7-7 7"/>',
  minus: '<path d="M5 12h14"/>',
  plus: '<path d="M5 12h14m-7-7v14"/>',
  gift: '<path d="M3 8h18v5H3zM5 13v8h14v-8M12 8v13"/><path d="M12 8C5 8 4 3 7 3s4 2 5 5c1-3 3-5 5-5s3 5-5 5z"/>',
};
const icon = (name, size = 20) =>
  '<svg aria-hidden="true" width="' +
  size +
  '" height="' +
  size +
  '" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' +
  (paths[name] || '') +
  '</svg>';
const logo = () =>
  '<div class="brand"><img src="./assets/logo.png" alt="EcoWise"><span>Make Waste Worth It</span></div>';
const button = (label, action, cls = 'primary', extra = '') =>
  '<button type="button" class="' +
  cls +
  '" data-action="' +
  action +
  '" ' +
  extra +
  '>' +
  label +
  '</button>';
const iconButton = (name, label, action, extra = '') =>
  button(
    icon(name),
    action,
    'icon-button',
    'aria-label="' + escapeHtml(label) + '" title="' + escapeHtml(label) + '" ' + extra,
  );
const link = (route, label, cls = '') =>
  '<a class="' + cls + '" href="#' + route + '">' + label + '</a>';
const badgeIcon = (name, cls = '') =>
  '<span class="badge-icon ' + cls + '">' + icon(name, 25) + '</span>';
const heading = (title, desc = '') =>
  '<header class="page-heading"><h1>' +
  title +
  '</h1>' +
  (desc ? '<p>' + desc + '</p>' : '') +
  '</header>';
const rowError = () => '<p role="alert" class="error" hidden></p>';
const submit = (label) => '<button type="submit" class="primary">' + label + '</button>';
function field(name, label, opts = {}) {
  const type = opts.type || 'text';
  const id = 'field-' + name;
  const attributes = [
    'id="' + id + '"',
    'name="' + name + '"',
    'type="' + type + '"',
    opts.optional ? '' : 'required',
    'maxlength="' + (opts.max || (type === 'password' ? 128 : 180)) + '"',
    opts.auto ? 'autocomplete="' + opts.auto + '"' : '',
    opts.min ? 'minlength="' + opts.min + '"' : '',
    'placeholder="' + escapeHtml(opts.placeholder || label) + '"',
    'value="' + escapeHtml(opts.value || '') + '"',
  ].join(' ');
  return (
    '<div class="field"><label for="' +
    id +
    '">' +
    label +
    '</label><div class="input-wrap"><input ' +
    attributes +
    '>' +
    (type === 'password'
      ? button(
          icon('eye'),
          'reveal',
          'reveal',
          'aria-label="Tampilkan kata sandi" aria-pressed="false" aria-controls="' + id + '"',
        )
      : '') +
    '</div></div>'
  );
}
function authPage(route) {
  const login = route === 'login',
    signup = route === 'daftar';
  const title = login ? 'Selamat datang' : signup ? 'Buat akun EcoWise' : 'Reset password';
  const intro = login
    ? 'Masuk untuk melanjutkan aktivitasmu di EcoWise.'
    : signup
      ? 'Daftarkan akun demo di browser ini.'
      : 'Gunakan kode pemulihan yang kamu simpan saat mendaftar.';
  const ident = field('ident', 'Nomor HP atau email', {
    auto: 'username',
    placeholder: 'Masukkan nomor HP atau email',
  });
  const pwd = field('password', login ? 'Kata sandi' : 'Kata sandi baru', {
    type: 'password',
    auto: login ? 'current-password' : 'new-password',
    min: login ? 0 : 8,
    placeholder: login ? 'Masukkan kata sandi' : 'Minimal 8 karakter',
  });
  const confirm = field('confirm', 'Konfirmasi kata sandi', {
    type: 'password',
    auto: 'new-password',
    placeholder: 'Ulangi kata sandi',
  });
  const registerFields =
    field('name', 'Nama lengkap', { auto: 'name' }) +
    field('phone', 'Nomor HP', { type: 'tel', auto: 'tel' }) +
    field('email', 'Email', { type: 'email', auto: 'email' });
  const tabs =
    '<nav class="auth-tabs" aria-label="Akses akun">' +
    link('login', 'Login', login ? 'active' : '') +
    link('daftar', 'Daftar', signup ? 'active' : '') +
    '</nav>';
  return (
    '<div class="auth-screen"><header class="auth-header">' +
    logo() +
    '</header><main id="main-content" tabindex="-1" class="auth-layout"><div class="auth-art"><img src="./assets/' +
    (login ? 'login' : 'register') +
    '.jpg" alt="Warga memilah sampah di dekat truk daur ulang"></div><div class="auth-card">' +
    (!login && !signup ? link('login', 'Kembali ke login', 'back-link') : '') +
    '<h1>' +
    title +
    '</h1><p class="muted">' +
    intro +
    '</p>' +
    (login || signup ? tabs : '') +
    '<form id="auth-form" data-form="' +
    route +
    '">' +
    (signup ? registerFields : ident) +
    (!login && !signup
      ? field('recovery', 'Kode pemulihan', { auto: 'off', placeholder: 'Kode dari pendaftaran' })
      : '') +
    pwd +
    (login
      ? '<div class="between"><label class="checkbox"><input type="checkbox" name="remember"> Ingat saya</label>' +
        link('reset', 'Lupa password?', 'text-link') +
        '</div>'
      : confirm) +
    rowError() +
    submit(login ? 'Login' : signup ? 'Daftar' : 'Simpan kata sandi') +
    '</form>' +
    (login
      ? '<div class="divider"><span>atau</span></div>' +
        button('Coba akun demo', 'demo', 'secondary full')
      : '') +
    '<p class="local-note">' +
    icon('lock', 15) +
    ' Data akun tersimpan di browser ini.</p></div></main></div>'
  );
}
function navigation(route) {
  const item = ([path, label, symbol]) =>
    '<a href="#' +
    path +
    '" ' +
    (route === path || (path === 'profil' && route === 'password')
      ? 'class="active" aria-current="page"'
      : '') +
    '>' +
    icon(symbol) +
    '<span>' +
    label +
    '</span></a>';
  return (
    '<aside id="sidebar" class="sidebar"><a class="brand-link" href="#home" aria-label="EcoWise Homepage">' +
    logo() +
    '</a><nav aria-label="Menu utama">' +
    menu.map(item).join('') +
    '</nav><nav class="nav-bottom" aria-label="Akun">' +
    item(['profil', 'Profile', 'profile']) +
    button(icon('logout') + '<span>Sign Out</span>', 'signout', 'nav-button') +
    '</nav></aside>'
  );
}
function shell(route, content) {
  return (
    '<div class="site-shell">' +
    navigation(route) +
    '<button class="scrim" data-action="close-menu" aria-label="Tutup menu"></button><div class="workspace"><header class="mobile-bar">' +
    button(
      icon('menu'),
      'menu',
      'icon-button',
      'aria-label="Buka menu" aria-controls="sidebar" aria-expanded="false"',
    ) +
    '<a class="mobile-brand" href="#home" aria-label="EcoWise Homepage"><img src="./assets/logo.png" alt=""></a><a href="#profil" aria-label="Buka profil">' +
    icon('profile', 25) +
    '</a></header>' +
    '<main id="main-content" tabindex="-1" class="content">' +
    content +
    '</main></div></div>'
  );
}
let toastTimer;
function toast(message) {
  const el = document.querySelector('#toast');
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 3800);
}
function showDialog(title, html) {
  const isOpen = dialog.open;
  dialog.innerHTML =
    '<header class="dialog-head"><h2 id="dialog-title">' +
    escapeHtml(title) +
    '</h2>' +
    iconButton('close', 'Tutup', 'close') +
    '</header><div class="dialog-body">' +
    html +
    '</div>';
  if (!isOpen) dialog.showModal();
}
function showError(form, message) {
  const el = form.querySelector('.error');
  if (!el) return toast(message);
  el.textContent = message;
  el.hidden = false;
}
