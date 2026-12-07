'use strict';

const menu = [
  ['home', 'Homepage', 'home'],
  ['pickup', 'Pick Up Sampah', 'bin'],
  ['reward', 'Point & Reward', 'award'],
  ['dampak', 'Dampak Lingkungan', 'leaf'],
  ['edukasi', 'Edukasi', 'book'],
  ['marketplace', 'Marketplace', 'bag'],
  ['quest', 'Quest', 'trophy'],
];

const products = [
  {
    id: 1,
    name: 'Baju Katun Organik',
    category: 'Pakaian',
    price: 89000,
    description:
      'Kaus putih berbahan katun organik dengan potongan sederhana untuk dipakai sehari-hari.',
  },
  {
    id: 2,
    name: 'Sikat Gigi Eco',
    category: 'Perawatan diri',
    price: 15000,
    description: 'Sikat gigi bergagang bambu untuk mengurangi penggunaan plastik di kamar mandi.',
  },
  {
    id: 3,
    name: 'Pot Tanaman Plastik Daur Ulang',
    category: 'Dekorasi',
    price: 30000,
    description:
      'Pot tanaman kecil berbahan plastik daur ulang untuk menghijaukan meja atau sudut rumah.',
  },
  {
    id: 4,
    name: 'Botol Air Stainless Steel',
    category: 'Perlengkapan',
    price: 75000,
    description:
      'Botol minum isi ulang dari baja tahan karat untuk menemani perjalanan dan aktivitas harian.',
  },
  {
    id: 5,
    name: 'Buku Catatan Kertas Daur Ulang',
    category: 'Alat tulis',
    price: 25000,
    description: 'Buku catatan berbahan kertas daur ulang untuk mencatat ide dan rencana harian.',
  },
  {
    id: 6,
    name: 'Sweater Rajut Eco-friendly',
    category: 'Pakaian',
    price: 10000,
    description: 'Sweater rajut untuk digunakan kembali. Rawat seratnya dengan pencucian lembut.',
  },
];
const prizes = [
  { name: 'Diskon 10% di Toko Organik', cost: 500 },
  { name: 'Voucher Belanja Rp50.000', cost: 1000 },
  { name: 'Tas Belanja Ramah Lingkungan', cost: 750 },
  { name: 'Botol Minum Eco-friendly', cost: 600 },
  { name: 'Pelatihan Daur Ulang', cost: 300 },
];
const tasks = [
  { name: 'Kurangi penggunaan plastik sekali pakai', period: 'Harian', icon: 'bag' },
  { name: 'Pisahkan sampah organik dan anorganik', period: 'Harian', icon: 'bin' },
  { name: 'Gunakan transportasi umum selama 3 hari', period: 'Mingguan', icon: 'bus' },
  { name: 'Tanam satu pohon di lingkungan sekitar', period: 'Mingguan', icon: 'leaf' },
  { name: 'Tanam tiga pohon di lingkungan sekitar', period: 'Bulanan', icon: 'leaf' },
  { name: 'Buat kompos dari sampah organik rumah tangga', period: 'Bulanan', icon: 'recycle' },
];
const articles = [
  {
    title: 'Bagaimana Cara Mengurangi Sampah Plastik',
    date: '22 September 2025',
    summary: 'Tips praktis untuk mengurangi penggunaan plastik dalam kehidupan sehari-hari.',
    sections: [
      [
        'Mulai dari barang yang sering dibuang',
        'Periksa isi tempat sampah selama beberapa hari. Jika botol sekali pakai paling sering muncul, letakkan botol isi ulang di dekat tas supaya mudah dibawa sebelum berangkat.',
      ],
      [
        'Gunakan kembali yang sudah ada',
        'Simpan tas belanja dan wadah makanan yang masih layak. Saat membeli makanan, tanyakan apakah penjual bersedia memakai wadah yang kamu bawa.',
      ],
      [
        'Pilah sisanya',
        'Kosongkan dan bersihkan kemasan yang diterima pengelola daur ulang setempat. Simpan dalam keadaan kering dan pisahkan dari sisa makanan.',
      ],
    ],
  },
  {
    title: 'Manfaat Kompos untuk Tanaman',
    date: '16 Agustus 2025',
    summary: 'Kenali peran kompos bagi tanah dan pelajari cara memulainya di rumah.',
    sections: [
      [
        'Mengembalikan bahan organik ke tanah',
        'Kompos matang membantu tanah menahan air dan memperbaiki strukturnya. Daun kering dan sisa sayuran dapat menjadi bahan awal yang mudah ditemukan.',
      ],
      [
        'Seimbangkan isi wadah',
        'Potong kecil sisa buah dan sayuran, lalu campurkan dengan daun kering atau kertas polos yang disobek. Gunakan wadah dengan sirkulasi udara dan jaga isinya lembap seperti spons yang diperas.',
      ],
      [
        'Gunakan ketika matang',
        'Aduk secara berkala. Ketika bahan telah terurai, berwarna gelap, dan beraroma tanah, campurkan kompos secukupnya ke media tanam.',
      ],
    ],
  },
  {
    title: 'Daur Ulang: Dari Sampah Menjadi Berharga',
    date: '11 Mei 2025',
    summary: 'Ubah barang bekas menjadi produk yang dapat digunakan kembali.',
    sections: [
      [
        'Kenali bahan',
        'Pisahkan kertas, logam, plastik, dan kaca sesuai panduan pengelola setempat. Bahan yang tercampur sisa makanan dapat mengotori satu kumpulan material.',
      ],
      [
        'Pilih benda yang bisa digunakan lagi',
        'Stoples bersih dapat menjadi wadah alat tulis. Kardus yang masih kuat bisa dipakai untuk menyimpan barang atau mengirim paket.',
      ],
      [
        'Salurkan bahan yang tersisa',
        'Tanyakan jenis material yang diterima bank sampah. Kelompokkan, keringkan, dan simpan bahan sampai siap disetorkan.',
      ],
    ],
  },
];
const videos = [
  'Tutorial Membuat Ecobrick di Rumah',
  'Cara Memilah Sampah dengan Benar',
  'Dampak Sampah Plastik di Lautan',
];
