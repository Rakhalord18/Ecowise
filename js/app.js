'use strict';

const screens = {
  home: homePage,
  pickup: pickupPage,
  reward: rewardPage,
  dampak: impactPage,
  edukasi: educationPage,
  marketplace: marketplacePage,
  quest: questPage,
  profil: profilePage,
  password: passwordPage,
};
const authRoutes = ['login', 'daftar', 'reset'];
let previousRoute = '';
let nextRoute = '';
const route = () => location.hash.slice(1).split('/')[0];
function nav(to) {
  if (location.hash === '#' + to) render();
  else location.hash = to;
}
function replaceRoute(to) {
  history.replaceState(null, '', '#' + to);
}
function render() {
  let a;
  try {
    a = currentAccount();
  } catch {
    app.innerHTML =
      '<main class="auth-card"><h1>Penyimpanan browser tidak tersedia</h1><p>Izinkan penyimpanan lokal untuk membuka akun demo EcoWise.</p></main>';
    return;
  }
  let page = route();
  if (!a && !authRoutes.includes(page)) {
    if (Object.hasOwn(screens, page)) nextRoute = location.hash.slice(1);
    page = 'login';
    replaceRoute(page);
  } else if (a && !Object.hasOwn(screens, page)) {
    page = 'home';
    replaceRoute(page);
  }
  if (page === 'marketplace') {
    const id = Number(location.hash.split('/')[1]);
    if (products.some((p) => p.id === id)) {
      selectedProduct = id;
      if (previousRoute !== page) marketQuery = '';
    }
  }
  if (page !== 'marketplace') marketQuery = '';
  const title =
    menu.find((m) => m[0] === page)?.[1] ||
    {
      login: 'Login',
      daftar: 'Daftar',
      reset: 'Reset Password',
      profil: 'Profil Saya',
      password: 'Edit Password Saya',
    }[page];
  document.title = title + ' · EcoWise';
  const changed = previousRoute !== page;
  app.innerHTML = a ? shell(page, screens[page](a)) : authPage(page);
  if (changed) {
    if (dialog.open) dialog.close();
    window.scrollTo(0, 0);
    if (previousRoute) document.getElementById('main-content')?.focus({ preventScroll: true });
  }
  previousRoute = page;
}
function enterApp() {
  const dest = nextRoute || 'home';
  nextRoute = '';
  nav(dest);
}
function identity(data) {
  return {
    name: data.get('name').trim(),
    email: data.get('email').trim().toLowerCase(),
    phone: normalizePhone(data.get('phone')),
  };
}
function assertAccount(a) {
  if (!a) throw new Error('Silakan login kembali.');
}
async function submitForm(form) {
  const f = new FormData(form);
  const password = f.get('password') || '';
  switch (form.dataset.form) {
    case 'login': {
      const account = findAccount(readAccounts(), f.get('ident'));
      if (!account || (await derive(password, account.salt)) !== account.digest)
        throw new Error('Nomor HP, email, atau kata sandi belum cocok.');
      signIn(account, f.has('remember'));
      enterApp();
      break;
    }
    case 'daftar': {
      const p = identity(f);
      validPasswords(password, f.get('confirm'));
      const result = await updateAccounts(async (accounts) => {
        validateIdentity(accounts, p);
        if (p.email === 'demo@ecowise.example' || p.phone === '080000000000')
          throw new Error('Gunakan identitas lain untuk akun pribadimu.');
        const made = await makeAccount(p, password);
        accounts[made.account.id] = made.account;
        return made;
      });
      signIn(result.account, false);
      const dest = nextRoute || 'home';
      nextRoute = '';
      replaceRoute(dest);
      render();
      showDialog(
        'Simpan kode pemulihan',
        '<p>Gunakan kode ini jika kamu lupa kata sandi. Simpan di tempat yang bisa kamu akses kembali.</p><p class="recovery-code"><code>' +
          result.recovery +
          '</code></p>' +
          button('Saya sudah menyimpan kode', 'close', 'primary full'),
      );
      break;
    }
    case 'reset': {
      validPasswords(password, f.get('confirm'));
      await updateAccounts(async (accounts) => {
        const a = findAccount(accounts, f.get('ident'));
        const code = f.get('recovery').trim().replace(/\s/g, '').toUpperCase();
        if (!a?.recovery || (await derive(code, a.salt)) !== a.recovery)
          throw new Error('Identitas akun atau kode pemulihan belum cocok.');
        a.digest = await derive(password, a.salt);
        a.version = uid();
      });
      nav('login');
      toast('Kata sandi disimpan. Silakan login kembali.');
      break;
    }
    case 'pickup': {
      const p = {
        id: uid(),
        name: f.get('name').trim(),
        phone: normalizePhone(f.get('phone')),
        category: f.get('category'),
        address: f.get('address').trim(),
        date: new Date().toISOString(),
      };
      if (!p.name || !p.address || !p.category || !/^\+?\d{8,15}$/.test(p.phone))
        throw new Error('Lengkapi nama, nomor HP yang valid, kategori, dan alamat.');
      await updateCurrent((a) => {
        a.pickups.unshift(p);
        notice(a, 'Permintaan penjemputan ' + p.category.toLowerCase() + ' tersimpan.');
      });
      render();
      toast('Permintaan demo tersimpan di riwayat penjemputan.');
      break;
    }
    case 'pickup-result': {
      const kg = Number(f.get('kg')),
        co2 = Number(f.get('co2') || 0);
      if (
        !Number.isFinite(kg) ||
        kg < 0.1 ||
        kg > 1000 ||
        !Number.isFinite(co2) ||
        co2 < 0 ||
        co2 > 10000
      )
        throw new Error('Periksa berat sampah dan data pengurangan emisi.');
      const points = Math.floor(kg * 10);
      await updateCurrent((acc) => {
        const pickup = acc.pickups.find((p) => p.id === form.dataset.pickup);
        if (!pickup || pickup.result)
          throw new Error('Hasil penjemputan ini sudah tercatat atau tidak tersedia.');
        pickup.result = { kg, co2, points };
        acc.kg = Math.round((acc.kg + kg) * 100) / 100;
        acc.co2 = Math.round((acc.co2 + co2) * 100) / 100;
        acc.recycledPoints += points;
        addPoints(acc, points);
        notice(acc, 'Hasil penjemputan demo dicatat: ' + kg + ' kg (+' + points + ' poin).');
      });
      dialog.close();
      render();
      toast('Hasil tersimpan. Dampak lingkungan dan EcoPoint diperbarui.');
      break;
    }
    case 'profil': {
      const profile = identity(f);
      await updateCurrent((a, accounts) => {
        validateIdentity(accounts, profile, a.id);
        if (
          a.id !== DEMO_ID &&
          (profile.email === 'demo@ecowise.example' || profile.phone === '080000000000')
        )
          throw new Error('Identitas ini digunakan oleh akun demo.');
        Object.assign(a, profile, { address: f.get('address').trim() });
      });
      render();
      toast('Profil berhasil diperbarui.');
      break;
    }
    case 'password': {
      validPasswords(password, f.get('confirm'));
      const remember = !!localStorage.getItem(SESSION);
      const updated = await updateCurrent(async (a) => {
        if ((await derive(f.get('old'), a.salt)) !== a.digest)
          throw new Error('Password lama belum cocok.');
        a.digest = await derive(password, a.salt);
        a.version = uid();
        a.changedPassword = true;
        return a;
      });
      signIn(updated, remember);
      nav('profil');
      toast('Password berhasil diperbarui.');
      break;
    }
  }
}
function cartDialog(a) {
  const items = products.filter((p) => a.cart[p.id] > 0);
  const total = items.reduce((n, p) => n + p.price * a.cart[p.id], 0);
  const history = a.orders.length
    ? '<details class="shop-history"><summary>Riwayat pesanan demo (' +
      a.orders.length +
      ')</summary><ul class="records">' +
      a.orders
        .map(
          (o) =>
            '<li><div><strong>' +
            rupiah(o.total) +
            '</strong><small>' +
            o.lines.map((l) => escapeHtml(l.name) + ' × ' + l.qty).join(', ') +
            '</small><small>' +
            formatDate(o.date) +
            '</small></div></li>',
        )
        .join('') +
      '</ul></details>'
    : '';
  const rows = items
    .map(
      (p) =>
        '<li class="cart-line"><img src="./assets/product-' +
        p.id +
        '.jpg" alt=""><div><strong>' +
        p.name +
        '</strong><small>' +
        rupiah(p.price) +
        '</small></div><div class="quantity">' +
        iconButton('minus', 'Kurangi ' + p.name, 'minus', 'data-id="' + p.id + '"') +
        '<span>' +
        a.cart[p.id] +
        '</span>' +
        iconButton('plus', 'Tambah ' + p.name, 'plus', 'data-id="' + p.id + '"') +
        '</div></li>',
    )
    .join('');
  showDialog(
    'Keranjang',
    items.length
      ? '<ul class="cart-lines">' +
          rows +
          '</ul><p class="cart-total"><span>Total</span><strong>' +
          rupiah(total) +
          '</strong></p><p class="hint">Pesanan simulasi disimpan di browser, tanpa pembayaran atau pengiriman.</p>' +
          button('Simpan pesanan demo', 'checkout', 'primary full') +
          history
      : '<p>Keranjang masih kosong. Pilih produk di marketplace untuk mulai belanja.</p>' +
          button('Kembali ke produk', 'close', 'secondary') +
          history,
  );
}
function refreshCatalog() {
  const a = currentAccount();
  assertAccount(a);
  const list = filteredProducts();
  const p = list.find((p) => p.id === selectedProduct) || list[0];
  if (p) selectedProduct = p.id;
  const catalog = document.querySelector('#catalog');
  const detail = document.querySelector('#product-detail');
  catalog.innerHTML = catalogCards(list, a);
  detail.hidden = !p;
  detail.innerHTML = p ? productDetails(p, a) : '';
}
async function productAction(action, id) {
  const p = products.find((p) => p.id === id);
  if (!p) return;
  if (action === 'product') {
    selectedProduct = id;
    replaceRoute('marketplace/' + id);
    refreshCatalog();
    document.querySelector('#catalog [data-id="' + id + '"]')?.focus({ preventScroll: true });
    if (matchMedia('(max-width: 760px)').matches)
      document
        .querySelector('#product-detail')
        .scrollIntoView({
          behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
          block: 'start',
        });
    return;
  }
  if (action === 'share') {
    const url = new URL(location.href);
    url.hash = 'marketplace/' + id;
    try {
      await navigator.clipboard.writeText(url.href);
      toast('Tautan produk disalin.');
    } catch {
      showDialog(
        'Bagikan produk',
        '<p>Salin tautan produk ini.</p><input aria-label="Tautan produk" readonly value="' +
          escapeHtml(url.href) +
          '">',
      );
    }
    return;
  }
  await updateCurrent((a) => {
    if (action === 'favorite') {
      a.favorites = a.favorites.includes(id)
        ? a.favorites.filter((n) => n !== id)
        : [...a.favorites, id];
      return;
    }
    const next = (a.cart[id] || 0) + (action === 'minus' ? -1 : 1);
    if (next > 99) throw new Error('Jumlah maksimum 99 per produk.');
    if (next > 0) a.cart[id] = next;
    else delete a.cart[id];
  });
  render();
  if (['plus', 'minus'].includes(action)) cartDialog(currentAccount());
  if (action === 'add-cart') toast(p.name + ' masuk ke keranjang.');
  if (action === 'favorite')
    toast(
      currentAccount().favorites.includes(id)
        ? 'Produk disimpan ke favorit.'
        : 'Produk dihapus dari favorit.',
    );
}
function actionConfirm(title, desc, label, action, id) {
  showDialog(
    title,
    '<p>' +
      escapeHtml(desc) +
      '</p><div class="dialog-actions">' +
      button('Batal', 'close', 'secondary') +
      button(label, action, 'primary', 'data-id="' + id + '"') +
      '</div>',
  );
}
async function onAction(el) {
  const action = el.dataset.action;
  const id = Number(el.dataset.id);
  if (action === 'close') {
    dialog.close();
    return;
  }
  if (action === 'reveal') {
    const input = document.getElementById(el.getAttribute('aria-controls'));
    const visible = input.type === 'password';
    input.type = visible ? 'text' : 'password';
    el.innerHTML = icon(visible ? 'eyeOff' : 'eye');
    el.setAttribute('aria-pressed', String(visible));
    el.setAttribute('aria-label', visible ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi');
    return;
  }
  if (action === 'demo') {
    await enterDemo();
    enterApp();
    return;
  }
  const a = currentAccount();
  assertAccount(a);
  switch (action) {
    case 'menu':
    case 'close-menu': {
      const open = action === 'menu' && !app.classList.contains('menu-open');
      app.classList.toggle('menu-open', open);
      document.querySelector('[data-action="menu"]').setAttribute('aria-expanded', String(open));
      if (open) document.querySelector('#sidebar a').focus();
      else document.querySelector('[data-action="menu"]').focus();
      break;
    }
    case 'signout':
      endSession();
      nextRoute = '';
      dialog.close();
      nav('login');
      break;
    case 'pickup-result':
      showDialog(
        'Catat hasil penjemputan',
        '<p>Masukkan hasil penimbangan untuk simulasi daur ulang. Setiap kilogram bernilai 10 EcoPoint.</p><form data-form="pickup-result" data-pickup="' +
          escapeHtml(el.dataset.pickup) +
          '"><div class="field"><label for="kg">Berat sampah (kg)</label><input id="kg" type="number" name="kg" min="0.1" max="1000" step="0.1" required></div><div class="field"><label for="co2">Pengurangan emisi tercatat (kg CO₂, opsional)</label><input id="co2" type="number" name="co2" min="0" max="10000" step="0.01" placeholder="Isi jika tersedia"></div>' +
          rowError() +
          submit('Simpan hasil demo') +
          '</form>',
      );
      break;
    case 'claim': {
      const p = prizes[id];
      actionConfirm(
        'Klaim hadiah?',
        p.name + ' menggunakan ' + p.cost + ' EcoPoint dari saldo kamu.',
        'Klaim hadiah',
        'confirm-claim',
        id,
      );
      break;
    }
    case 'confirm-claim': {
      const p = prizes[id];
      const code = await updateCurrent((acc) => {
        if (balance(acc) < p.cost) throw new Error('Saldo EcoPoint belum cukup.');
        acc.points = balance(acc) - p.cost;
        const code = 'ECO-' + randomHex(4).toUpperCase();
        acc.claims.unshift({ ...p, code, date: new Date().toISOString() });
        notice(acc, 'Hadiah diklaim: ' + p.name + '.');
        return code;
      });
      render();
      showDialog(
        'Hadiah berhasil diklaim',
        '<p>' +
          p.name +
          '</p><p class="recovery-code"><code>' +
          code +
          '</code></p><p class="hint">Kode demo tersimpan di riwayat klaim.</p>' +
          button('Selesai', 'close', 'primary full'),
      );
      break;
    }
    case 'quest':
      actionConfirm(
        'Selesaikan quest?',
        tasks[id].name + '. Konfirmasikan setelah kamu melakukan tugas ini.',
        'Selesai, ambil 70 poin',
        'confirm-quest',
        id,
      );
      break;
    case 'confirm-quest':
      await updateCurrent((acc) => {
        const key = questKey(id);
        if (acc.completed[key]) throw new Error('Quest ini sudah selesai untuk periode ini.');
        acc.completed[key] = true;
        addPoints(acc, 70);
        notice(acc, 'Quest selesai: ' + tasks[id].name + ' (+70 poin).');
      });
      dialog.close();
      render();
      toast('Quest selesai. 70 EcoPoint masuk ke saldo.');
      break;
    case 'article': {
      const art = articles[id];
      showDialog(
        art.title,
        '<img class="dialog-cover" src="./assets/article-' +
          (id + 1) +
          '.jpg" alt=""><small>' +
          art.date +
          '</small>' +
          art.sections.map(([h, p]) => '<h3>' + h + '</h3><p>' + p + '</p>').join(''),
      );
      break;
    }
    case 'video':
      showDialog(
        videos[id],
        '<video controls playsinline preload="metadata" poster="./assets/video-' +
          (id + 1) +
          '.jpg" aria-label="' +
          escapeHtml(videos[id]) +
          '"><source src="./assets/video-' +
          (id + 1) +
          '.mp4" type="video/mp4">Browser tidak dapat memutar video ini.</video><p class="hint">Panduan visual dengan teks bahasa Indonesia.</p>',
      );
      dialog
        .querySelector('video')
        .play()
        .catch(() => {});
      break;
    case 'product':
    case 'add-cart':
    case 'plus':
    case 'minus':
    case 'favorite':
    case 'share':
      await productAction(action, id);
      break;
    case 'cart':
      cartDialog(a);
      break;
    case 'checkout':
      await updateCurrent((acc) => {
        const lines = products
          .filter((p) => acc.cart[p.id] > 0)
          .map((p) => ({ name: p.name, price: p.price, qty: acc.cart[p.id] }));
        if (!lines.length) throw new Error('Keranjang masih kosong.');
        const total = lines.reduce((n, l) => n + l.price * l.qty, 0);
        acc.orders.unshift({ lines, total, date: new Date().toISOString() });
        acc.cart = {};
        notice(acc, 'Pesanan demo disimpan, total ' + rupiah(total) + '.');
      });
      render();
      cartDialog(currentAccount());
      toast('Pesanan demo tersimpan.');
      break;
    case 'notifications':
      showDialog(
        'Aktivitas terbaru',
        a.activity.length
          ? '<ul class="records">' +
              a.activity
                .map(
                  (n) =>
                    '<li><div><strong>' +
                    escapeHtml(n.message) +
                    '</strong><small>' +
                    formatDate(n.time) +
                    '</small></div></li>',
                )
                .join('') +
              '</ul>'
          : '<p>Aktivitas penjemputan, quest, dan pesananmu akan muncul di sini.</p>',
      );
      break;
  }
}
async function setPhoto(file) {
  if (!file) return;
  const id = currentAccount()?.id;
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 8 * 1024 * 1024)
    throw new Error('Pilih foto JPG, PNG, atau WebP sampai 8 MB.');
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 256;
    const size = Math.min(img.width, img.height);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, 256, 256);
    ctx.drawImage(img, (img.width - size) / 2, (img.height - size) / 2, size, size, 0, 0, 256, 256);
    const photo = canvas.toDataURL('image/jpeg', 0.82);
    await updateCurrent((a) => {
      if (a.id !== id) throw new Error('Sesi akun berubah.');
      a.photo = photo;
    });
    const avatar = document.querySelector('#avatar');
    if (avatar) avatar.innerHTML = '<img src="' + photo + '" alt="Foto profil">';
    toast('Foto profil diperbarui.');
  } finally {
    URL.revokeObjectURL(url);
  }
}
function friendlyError(err) {
  return err.name === 'QuotaExceededError'
    ? 'Penyimpanan browser penuh. Perubahan belum tersimpan.'
    : err.message || 'Terjadi kesalahan. Silakan coba lagi.';
}
document.addEventListener('submit', async (event) => {
  const form = event.target;
  if (!form.dataset.form) return;
  event.preventDefault();
  const btn = form.querySelector('[type="submit"]');
  if (btn.disabled) return;
  btn.disabled = true;
  try {
    await submitForm(form);
  } catch (err) {
    showError(form, friendlyError(err));
  } finally {
    btn.disabled = false;
  }
});
document.addEventListener('click', async (event) => {
  if (event.target.closest('.skip')) {
    event.preventDefault();
    document.getElementById('main-content')?.focus();
    return;
  }
  const el = event.target.closest('[data-action]');
  if (!el) {
    if (event.target.closest('#sidebar a')) app.classList.remove('menu-open');
    return;
  }
  if (el.disabled || el.dataset.busy) return;
  el.dataset.busy = '1';
  try {
    await onAction(el);
  } catch (err) {
    toast(friendlyError(err));
  } finally {
    delete el.dataset.busy;
  }
});
document.addEventListener('input', (e) => {
  if (e.target.id === 'market-search') {
    marketQuery = e.target.value;
    refreshCatalog();
  }
});
document.addEventListener('change', (e) => {
  if (e.target.id === 'photo')
    setPhoto(e.target.files[0]).catch((err) => toast(friendlyError(err)));
});
dialog.addEventListener('close', () => {
  if (!dialog.open) dialog.replaceChildren();
});
dialog.addEventListener('click', (e) => {
  if (e.target === dialog) {
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      dialog.close();
  }
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && app.classList.contains('menu-open'))
    document.querySelector('[data-action="close-menu"]')?.click();
});
window.addEventListener('hashchange', () => {
  app.classList.remove('menu-open');
  render();
});
window.addEventListener('storage', (e) => {
  if (e.key === STORE || e.key === SESSION || e.key === null) {
    if (dialog.open) dialog.close();
    render();
  }
});
render();
