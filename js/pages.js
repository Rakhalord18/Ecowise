'use strict';

function homePage() {
  const cards = [
    [
      'pickup',
      'bin',
      'Kumpulkan Sampah',
      'Ajukan penjemputan sampah yang sudah kamu pilah dari rumah.',
      'Ajukan penjemputan',
    ],
    [
      'dampak',
      'globe',
      'Dampak Lingkungan',
      'Lihat jumlah sampah yang dikelola dan dampak kegiatan daur ulangmu.',
      'Lihat dampak',
    ],
    [
      'marketplace',
      'bag',
      'Marketplace',
      'Temukan produk ramah lingkungan untuk kebutuhan sehari-hari.',
      'Kunjungi marketplace',
    ],
  ];
  return (
    '<section class="home-hero panel"><div><h1>Selamat datang <br>di <em>EcoWise</em></h1><p>Bergabunglah dalam misi kami untuk menciptakan lingkungan yang lebih bersih dan hijau melalui aksi nyata dan edukasi berkelanjutan.</p>' +
    link('pickup', 'Mulai Sekarang', 'primary') +
    '</div><img src="./assets/bins.jpg" alt="Tiga tempat sampah untuk kompos, sampah, dan daur ulang"></section>' +
    '<section class="home-cards" aria-label="Jelajahi EcoWise">' +
    cards
      .map(
        ([path, symbol, title, desc, cta]) =>
          '<article class="panel feature">' +
          badgeIcon(symbol) +
          '<h2>' +
          title +
          '</h2><p>' +
          desc +
          '</p>' +
          link(path, cta, 'text-link') +
          '</article>',
      )
      .join('') +
    '</section>'
  );
}
function pickupPage(a) {
  const recent = a.pickups
    .map((p) => {
      const summary = p.result
        ? '<span class="pill">Selesai · ' +
          p.result.kg +
          ' kg · +' +
          p.result.points +
          ' poin</span>'
        : button(
            'Catat hasil demo',
            'pickup-result',
            'secondary small',
            'data-pickup="' + escapeHtml(p.id) + '"',
          );
      return (
        '<li><div><strong>' +
        escapeHtml(p.category) +
        '</strong><small>' +
        escapeHtml(p.address) +
        ' · ' +
        formatDate(p.date) +
        '</small></div>' +
        summary +
        '</li>'
      );
    })
    .join('');
  return (
    heading('Pick Up Sampah', 'Lengkapi data penjemputan untuk mencatat permintaanmu.') +
    '<div class="pickup-grid"><section class="map-panel panel"><h2>' +
    icon('pin') +
    ' Lokasi penjemputan</h2><img src="./assets/map.png" alt="Peta referensi wilayah Palembang"><p>Wilayah Palembang</p></section>' +
    '<section class="panel padded"><h2>Data penjemputan</h2><form data-form="pickup">' +
    field('name', 'Nama lengkap', { value: a.name, auto: 'name' }) +
    field('phone', 'Nomor HP', { type: 'tel', value: a.phone, auto: 'tel' }) +
    '<div class="field"><label for="category">Kategori sampah</label><select id="category" name="category" required><option value="">Pilih kategori</option>' +
    ['Organik', 'Plastik', 'Kertas dan kardus', 'Logam', 'Kaca', 'Campuran terpilah']
      .map((c) => '<option>' + c + '</option>')
      .join('') +
    '</select></div>' +
    '<div class="field"><label for="address">Alamat penjemputan</label><textarea id="address" name="address" required maxlength="500" placeholder="Nama jalan, nomor rumah, dan patokan">' +
    escapeHtml(a.address) +
    '</textarea></div>' +
    rowError() +
    submit('Konfirmasi') +
    '<p class="hint">Permintaan demo tersimpan di perangkat ini.</p></form></section></div>' +
    (recent
      ? '<section class="panel padded spaced"><h2>Riwayat penjemputan</h2><ul class="records">' +
        recent +
        '</ul></section>'
      : '')
  );
}
function rewardPage(a) {
  const points = balance(a);
  const history = a.claims
    .map(
      (c) =>
        '<li><div><strong>' +
        escapeHtml(c.name) +
        '</strong><small>' +
        formatDate(c.date) +
        ' · ' +
        c.cost +
        ' poin</small></div><code>' +
        escapeHtml(c.code) +
        '</code></li>',
    )
    .join('');
  return (
    heading('Point & Reward', 'Tukarkan EcoPoint yang kamu kumpulkan dengan hadiah pilihan.') +
    '<section class="balance"><div>' +
    badgeIcon('coins') +
    '</div><div><span>Saldo EcoPoint</span><strong>' +
    points.toLocaleString('id-ID') +
    ' <small>EcoPoint</small></strong><p>' +
    (a.expiry
      ? 'Berlaku sampai ' + formatDate(a.expiry)
      : 'Selesaikan quest untuk mendapatkan poin pertama.') +
    '</p></div></section>' +
    '<h2 class="section-title">EcoReward</h2><div class="rows">' +
    prizes
      .map(
        (p, i) =>
          '<div class="row panel">' +
          badgeIcon('gift') +
          '<div class="row-text"><h3>' +
          p.name +
          '</h3><span>' +
          p.cost.toLocaleString('id-ID') +
          ' poin</span></div>' +
          button(
            points >= p.cost ? 'Klaim' : 'Poin kurang',
            'claim',
            'primary small',
            'data-id="' + i + '" ' + (points < p.cost ? 'disabled' : ''),
          ) +
          '</div>',
      )
      .join('') +
    '</div>' +
    (history
      ? '<section class="panel padded spaced"><h2>Riwayat klaim</h2><ul class="records">' +
        history +
        '</ul></section>'
      : '')
  );
}
function impactPage(a) {
  const metrics = [
    [
      'chart',
      'Total sampah yang dikelola',
      'Sampah yang telah dikumpulkan dan diproses untuk didaur ulang.',
      a.kg + ' kg',
    ],
    [
      'coins',
      'Poin yang telah dikumpulkan',
      'EcoPoint yang berasal dari kegiatan daur ulang sampah.',
      a.recycledPoints + ' poin',
    ],
    [
      'leaf',
      'Emisi yang dihemat',
      'Perkiraan pengurangan emisi karbon dari kegiatan daur ulang.',
      a.co2 + ' kg CO₂',
    ],
  ];
  return (
    heading('Dampak Lingkungan', 'Ringkasan hasil daur ulang yang tercatat di perangkat ini.') +
    '<div class="impact-list">' +
    metrics
      .map(
        ([symbol, title, desc, val]) =>
          '<section class="panel metric">' +
          badgeIcon(symbol) +
          '<div><h2>' +
          title +
          '</h2><p>' +
          desc +
          '</p></div><strong>' +
          val +
          '</strong></section>',
      )
      .join('') +
    '</div>'
  );
}
function educationPage() {
  const articleCards = articles
    .map(
      (v, i) =>
        '<article class="media-card panel"><img src="./assets/article-' +
        (i + 1) +
        '.jpg" alt=""><div><h3>' +
        v.title +
        '</h3><p>' +
        v.summary +
        '</p><footer><small>' +
        v.date +
        '</small>' +
        button(
          'Baca selengkapnya',
          'article',
          'text-link',
          'data-id="' + i + '" aria-label="Baca ' + v.title + '"',
        ) +
        '</footer></div></article>',
    )
    .join('');
  const videoCards = videos
    .map(
      (v, i) =>
        '<article class="media-card panel">' +
        button(
          '<img src="./assets/video-' + (i + 1) + '.jpg" alt="">',
          'video',
          'cover-button',
          'data-id="' + i + '" aria-label="Putar ' + v + '"',
        ) +
        '<div><h3>' +
        v +
        '</h3>' +
        button('Tonton video', 'video', 'text-link', 'data-id="' + i + '"') +
        '</div></article>',
    )
    .join('');
  return (
    heading('Edukasi') +
    '<h2 class="section-title first">Artikel</h2><section class="media-grid">' +
    articleCards +
    '</section><h2 class="section-title">Video</h2><section class="media-grid">' +
    videoCards +
    '</section>'
  );
}
let marketQuery = '';
let selectedProduct = 1;
function productDetails(p, a) {
  const fav = a.favorites.includes(p.id);
  return (
    '<h2>Detail produk</h2><img src="./assets/product-' +
    p.id +
    '.jpg" alt="' +
    escapeHtml(p.name) +
    '"><span class="category">' +
    p.category +
    '</span><h3>' +
    p.name +
    '</h3><strong class="price">' +
    rupiah(p.price) +
    '</strong><p>' +
    p.description +
    '</p><div class="detail-buttons">' +
    button(icon('cart') + ' Tambah ke keranjang', 'add-cart', 'primary', 'data-id="' + p.id + '"') +
    iconButton(
      'heart',
      fav ? 'Hapus dari favorit' : 'Simpan ke favorit',
      'favorite',
      'data-id="' + p.id + '" aria-pressed="' + fav + '"',
    ) +
    iconButton('share', 'Bagikan produk', 'share', 'data-id="' + p.id + '"') +
    '</div>'
  );
}
function catalogCards(list, a) {
  if (!list.length) return '<p class="empty">Produk yang cocok belum ditemukan.</p>';
  return list
    .map(
      (p) =>
        '<button class="product panel ' +
        (p.id === selectedProduct ? 'selected' : '') +
        '" aria-pressed="' +
        (p.id === selectedProduct) +
        '" type="button" data-action="product" data-id="' +
        p.id +
        '"><img src="./assets/product-' +
        p.id +
        '.jpg" alt=""><span class="product-body"><span class="category">' +
        p.category +
        '</span><strong>' +
        p.name +
        '</strong><span>' +
        rupiah(p.price) +
        '</span></span></button>',
    )
    .join('');
}
function filteredProducts() {
  const q = marketQuery.trim().toLocaleLowerCase('id-ID');
  return products.filter((p) => (p.name + ' ' + p.category).toLocaleLowerCase('id-ID').includes(q));
}
function marketplacePage(a) {
  const list = filteredProducts();
  const p = list.find((p) => p.id === selectedProduct) || list[0];
  if (p) selectedProduct = p.id;
  const cartCount = Object.values(a.cart).reduce((sum, n) => sum + n, 0);
  return (
    heading('Marketplace') +
    '<div class="market-tools"><label class="search">' +
    icon('search') +
    '<input id="market-search" type="search" aria-label="Cari produk" placeholder="Cari produk ramah lingkungan" value="' +
    escapeHtml(marketQuery) +
    '"></label>' +
    iconButton('bell', 'Aktivitas dan notifikasi', 'notifications') +
    button(
      icon('cart') + '<span class="count">' + cartCount + '</span>',
      'cart',
      'icon-button cart-button',
      'aria-label="Keranjang, ' + cartCount + ' barang"',
    ) +
    '</div>' +
    '<div class="market-layout"><div class="product-grid" id="catalog">' +
    catalogCards(list, a) +
    '</div><section id="product-detail" class="detail panel" ' +
    (!p ? 'hidden' : '') +
    '>' +
    (p ? productDetails(p, a) : '') +
    '</section></div>'
  );
}
function questPage(a) {
  const done = tasks.reduce((n, t, i) => n + (a.completed[questKey(i)] ? 1 : 0), 0);
  const groups = ['Harian', 'Mingguan', 'Bulanan']
    .map((period) => {
      const rows = tasks
        .map((t, i) => {
          if (t.period !== period) return '';
          const complete = !!a.completed[questKey(i)];
          return (
            '<div class="row panel">' +
            badgeIcon(t.icon, 'period-' + period.toLowerCase()) +
            '<div class="row-text"><h3>' +
            t.name +
            '</h3><span class="quest-status">' +
            icon('award', 15) +
            '70 poin · ' +
            (complete ? 'Selesai' : 'Belum selesai') +
            '</span></div>' +
            button(
              icon('check', 16) + ' ' + (complete ? 'Selesai' : 'Selesaikan'),
              'quest',
              'primary small',
              'data-id="' + i + '" ' + (complete ? 'disabled' : ''),
            ) +
            '</div>'
          );
        })
        .join('');
      return '<h2 class="section-title">' + period + '</h2><div class="rows">' + rows + '</div>';
    })
    .join('');
  return (
    heading('EcoQuest', 'Pilih tantangan dan tandai setelah kamu melakukannya.') +
    '<div class="quest-progress panel"><label for="progress">Progres quest aktif</label><strong>' +
    done +
    ' / ' +
    tasks.length +
    '</strong><progress id="progress" value="' +
    done +
    '" max="' +
    tasks.length +
    '"></progress></div>' +
    groups
  );
}
function profilePage(a) {
  const avatar = a.photo
    ? '<img src="' + escapeHtml(a.photo) + '" alt="Foto profil">'
    : icon('profile', 84);
  return (
    heading('Profil Saya') +
    '<section class="panel profile-grid"><div class="photo-col"><div class="avatar" id="avatar">' +
    avatar +
    '</div><label class="secondary upload">' +
    icon('profile', 17) +
    ' Ubah foto<input name="photo" id="photo" type="file" accept="image/png,image/jpeg,image/webp"></label></div>' +
    '<form data-form="profil">' +
    field('name', 'Nama lengkap', { value: a.name, auto: 'name' }) +
    field('email', 'Email', { type: 'email', value: a.email, auto: 'email' }) +
    field('phone', 'Nomor HP', { type: 'tel', value: a.phone, auto: 'tel' }) +
    '<div class="field"><label for="address">Alamat</label><textarea maxlength="500" name="address" id="address" placeholder="Masukkan alamat" autocomplete="street-address">' +
    escapeHtml(a.address) +
    '</textarea></div>' +
    '<div class="align-right">' +
    link('password', 'Edit Password', 'text-link') +
    '</div>' +
    rowError() +
    submit('Konfirmasi') +
    '</form></section>'
  );
}
function passwordPage(a) {
  return (
    link('profil', 'Kembali ke profil', 'back-link') +
    heading('Edit Password Saya') +
    '<section class="panel password-card"><form data-form="password">' +
    field('old', 'Password lama', { type: 'password', auto: 'current-password' }) +
    field('password', 'Password baru', {
      type: 'password',
      auto: 'new-password',
      min: 8,
      placeholder: 'Minimal 8 karakter',
    }) +
    field('confirm', 'Konfirmasi password baru', { type: 'password', auto: 'new-password' }) +
    rowError() +
    submit('Konfirmasi') +
    (a.id === DEMO_ID && !a.changedPassword
      ? '<p class="hint">Password awal akun demo: <code>' + DEMO_PASSWORD + '</code></p>'
      : '') +
    '</form></section>'
  );
}
