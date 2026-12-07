'use strict';

const storageScope = 'ecowise.v1:' + new URL('./', location.href).pathname;
const STORE = storageScope + ':accounts';
const SESSION = storageScope + ':session';
const DEMO_ID = 'demo';
const DEMO_PASSWORD = 'EcoWiseDemo1';
const dayStamp = (d) =>
  [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-');
const today = () => dayStamp(new Date());
const uid = () => crypto.randomUUID();
const formatDate = (value) =>
  new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }).format(
    new Date(value.length === 10 ? value + 'T12:00:00' : value),
  );
const rupiah = (value) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value);

function readAccounts() {
  return JSON.parse(localStorage.getItem(STORE) || '{}');
}
function readSession() {
  return JSON.parse(sessionStorage.getItem(SESSION) || localStorage.getItem(SESSION) || 'null');
}
function currentAccount(accounts = readAccounts()) {
  const session = readSession();
  const account = session && accounts[session.id];
  return account && account.version === session.version ? account : null;
}
function signIn(account, remember) {
  endSession();
  const storage = remember ? localStorage : sessionStorage;
  storage.setItem(SESSION, JSON.stringify({ id: account.id, version: account.version }));
}
function endSession() {
  sessionStorage.removeItem(SESSION);
  localStorage.removeItem(SESSION);
}
function updateAccounts(change) {
  const apply = async () => {
    const accounts = readAccounts();
    const result = await change(accounts);
    localStorage.setItem(STORE, JSON.stringify(accounts));
    return result;
  };
  return navigator.locks ? navigator.locks.request(STORE, apply) : apply();
}
function updateCurrent(change) {
  const originalId = currentAccount()?.id;
  return updateAccounts(async (accounts) => {
    const account = currentAccount(accounts);
    if (!account || account.id !== originalId)
      throw new Error('Sesi berubah. Silakan masuk kembali.');
    return change(account, accounts);
  });
}
function randomHex(bytes) {
  return Array.from(crypto.getRandomValues(new Uint8Array(bytes)), (n) =>
    n.toString(16).padStart(2, '0'),
  ).join('');
}
async function derive(secret, salt) {
  if (!crypto.subtle)
    throw new Error('Buka EcoWise melalui HTTPS atau localhost untuk menggunakan akun demo.');
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), 'PBKDF2', false, [
    'deriveBits',
  ]);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: encoder.encode(salt), iterations: 210000, hash: 'SHA-256' },
    key,
    256,
  );
  return Array.from(new Uint8Array(bits), (n) => n.toString(16).padStart(2, '0')).join('');
}
function normalizePhone(value) {
  return value
    .trim()
    .replace(/[\s()-]/g, '')
    .replace(/^(?:\+62|62)(?=8)/, '0');
}
function findAccount(accounts, identifier) {
  const normalized = identifier.trim().toLowerCase();
  return Object.values(accounts).find(
    (a) => a.email === normalized || a.phone === normalizePhone(normalized),
  );
}
function validateIdentity(accounts, profile, id) {
  if (!profile.name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email))
    throw new Error('Lengkapi nama dan alamat email yang valid.');
  if (!/^\+?\d{8,15}$/.test(profile.phone))
    throw new Error('Gunakan nomor HP yang terdiri dari 8–15 angka.');
  if (
    Object.values(accounts).some(
      (a) => a.id !== id && (a.email === profile.email || a.phone === profile.phone),
    )
  )
    throw new Error('Email atau nomor HP sudah digunakan di browser ini.');
}
function validPasswords(password, confirm) {
  if (password.length < 8) throw new Error('Gunakan minimal 8 karakter untuk kata sandi.');
  if (password !== confirm) throw new Error('Konfirmasi kata sandi belum cocok.');
}
function validUntil() {
  const date = new Date();
  date.setFullYear(date.getFullYear() + 1);
  return dayStamp(date);
}
function balance(a) {
  return a.expiry && a.expiry < today() ? 0 : a.points;
}
function addPoints(a, points) {
  a.points = balance(a) + points;
  a.expiry = validUntil();
}
function periodKey(period) {
  const date = new Date();
  if (period === 'Bulanan') return dayStamp(date).slice(0, 7);
  if (period === 'Mingguan') date.setDate(date.getDate() - ((date.getDay() + 6) % 7));
  return dayStamp(date);
}
function questKey(index) {
  return index + '/' + periodKey(tasks[index].period);
}
function notice(a, message) {
  a.activity.unshift({ message, time: new Date().toISOString() });
  a.activity = a.activity.slice(0, 40);
}
async function makeAccount(profile, password, demo = false) {
  const salt = randomHex(16);
  const recovery = demo ? null : randomHex(10).match(/.{4}/g).join('-').toUpperCase();
  const a = {
    ...profile,
    id: demo ? DEMO_ID : uid(),
    salt,
    digest: await derive(password, salt),
    recovery: recovery ? await derive(recovery, salt) : null,
    version: uid(),
    address: '',
    photo: '',
    points: demo ? 500 : 0,
    expiry: demo ? validUntil() : '',
    kg: demo ? 17 : 0,
    recycledPoints: demo ? 230 : 0,
    co2: demo ? 15 : 0,
    completed: {},
    pickups: [],
    claims: [],
    orders: [],
    activity: [],
    favorites: [],
    cart: {},
  };
  if (demo) {
    a.completed[questKey(1)] = true;
    a.completed[questKey(4)] = true;
    notice(a, 'Saldo contoh tersedia untuk mencoba penukaran hadiah.');
  }
  return { account: a, recovery };
}
async function enterDemo() {
  const account = await updateAccounts(async (accounts) => {
    if (!accounts[DEMO_ID]) {
      const profile = {
        name: 'Sahabat EcoWise',
        email: 'demo@ecowise.example',
        phone: '080000000000',
      };
      if (findAccount(accounts, profile.email) || findAccount(accounts, profile.phone))
        throw new Error('Identitas demo sudah digunakan.');
      accounts[DEMO_ID] = (await makeAccount(profile, DEMO_PASSWORD, true)).account;
    }
    return accounts[DEMO_ID];
  });
  signIn(account, false);
}
