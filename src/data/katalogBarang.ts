/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { KatalogItem } from '../types';

export const KATALOG_ARKAS: KatalogItem[] = [
  // Alat Praktik & IPA
  {
    id: 'KAT-001',
    namaBarang: 'Magnet U & Batang Alnico Praktik IPA',
    kategori: 'Alat Praktik Siswa',
    spesifikasi: 'Bahan Alnico, kutub N-S cat merah-biru, keeper pelindung, kuat medan standar SMP',
    satuan: 'Set',
    standarHarga: 85000,
    kodeRekening: '5.1.02.01.01.0036',
    namaRekening: 'Belanja Alat Praktik Siswa',
    kataKunci: ['magnet', 'magnet u', 'magnet batang', 'alnico', 'ipa', 'fisika', 'alat lab']
  },
  {
    id: 'KAT-002',
    namaBarang: 'Mikroskop Monokuler Siswa Pembesaran 500x',
    kategori: 'Alat Praktik Siswa',
    spesifikasi: 'Lensa okuler 10x, 16x; lensa objektif 4x, 10x, 40x; kondensor cermin datar & cekung',
    satuan: 'Unit',
    standarHarga: 1450000,
    kodeRekening: '5.1.02.01.01.0036',
    namaRekening: 'Belanja Alat Praktik Siswa',
    kataKunci: ['mikroskop', 'monokuler', 'biologi', 'optik', 'lab', 'lensa']
  },
  {
    id: 'KAT-003',
    namaBarang: 'Globe Fisik Bola Dunia Diameter 30 cm',
    kategori: 'Media Pendidikan',
    spesifikasi: 'Diameter 30cm, peta fisik & politik dwifungsi, frame metal putar 360 derajat',
    satuan: 'Buah',
    standarHarga: 220000,
    kodeRekening: '5.1.02.01.01.0037',
    namaRekening: 'Belanja Media Pendidikan / Alat Peraga',
    kataKunci: ['globe', 'bola dunia', 'ips', 'geografi', 'peta']
  },
  {
    id: 'KAT-004',
    namaBarang: 'KIT Listrik dan Magnet SMP Lengkap',
    kategori: 'Alat Praktik Siswa',
    spesifikasi: 'Papan rangkaian, jepit buaya, saklar kutub ganda, kumparan 500 & 1000 lilitan, kompas mini',
    satuan: 'Box',
    standarHarga: 2850000,
    kodeRekening: '5.1.02.01.01.0036',
    namaRekening: 'Belanja Alat Praktik Siswa',
    kataKunci: ['kit listrik', 'kit magnet', 'praktik ipa', 'kumparan', 'sirkuit']
  },

  // Alat Tulis Kantor (ATK) & Kebutuhan Sekolah
  {
    id: 'KAT-005',
    namaBarang: 'Kertas HVS A4 75/80 GSM PaperOne / Sinar Dunia',
    kategori: 'Alat Tulis Kantor',
    spesifikasi: 'Ukuran 210 x 297 mm, 80 gram, putih cerah, isi 500 lembar per rim',
    satuan: 'Rim',
    standarHarga: 58000,
    kodeRekening: '5.1.02.01.01.0024',
    namaRekening: 'Belanja Alat Tulis Kantor',
    kataKunci: ['kertas', 'hvs', 'a4', 'paperone', 'sidu', 'rim', 'cetak', 'ujian']
  },
  {
    id: 'KAT-006',
    namaBarang: 'Kertas HVS F4/Folio 75 GSM',
    kategori: 'Alat Tulis Kantor',
    spesifikasi: 'Ukuran 215 x 330 mm, 75 gram, putih cerah, isi 500 lembar per rim',
    satuan: 'Rim',
    standarHarga: 63000,
    kodeRekening: '5.1.02.01.01.0024',
    namaRekening: 'Belanja Alat Tulis Kantor',
    kataKunci: ['kertas', 'hvs', 'f4', 'folio', 'ijazah', 'rapor']
  },
  {
    id: 'KAT-007',
    namaBarang: 'Tinta Printer Epson 003 / 664 Original Black',
    kategori: 'Bahan Komputer & Cetak',
    spesifikasi: 'Tinta cair botol 65ml original untuk printer L3110, L3150, L1110, L3210',
    satuan: 'Botol',
    standarHarga: 92000,
    kodeRekening: '5.1.02.01.01.0024',
    namaRekening: 'Belanja Alat Tulis Kantor',
    kataKunci: ['tinta', 'printer', 'epson', '003', '664', 'inkjet', 'refill']
  },
  {
    id: 'KAT-008',
    namaBarang: 'Spidol Whiteboard Snowman Boardmarker Hitam/Biru',
    kategori: 'Alat Tulis Kantor',
    spesifikasi: 'Tinta tidak permanen, mudah dihapus dari papan tulis, isi 12 pcs per lusin',
    satuan: 'Lusin',
    standarHarga: 96000,
    kodeRekening: '5.1.02.01.01.0024',
    namaRekening: 'Belanja Alat Tulis Kantor',
    kataKunci: ['spidol', 'whiteboard', 'snowman', 'boardmarker', 'papan tulis']
  },
  {
    id: 'KAT-009',
    namaBarang: 'Ordner / Map File Bantex Folio 7 cm',
    kategori: 'Alat Tulis Kantor',
    spesifikasi: 'Mekanik kunci rondo, bahan karton tebal lapis PVC, kapasitas 500 lembar SPJ',
    satuan: 'Buah',
    standarHarga: 34000,
    kodeRekening: '5.1.02.01.01.0024',
    namaRekening: 'Belanja Alat Tulis Kantor',
    kataKunci: ['ordner', 'bantex', 'map spj', 'binder', 'arsip', 'dokumen']
  },

  // Bahan Kebersihan & Sanitasi
  {
    id: 'KAT-010',
    namaBarang: 'Sapu Ijuk Standar Sekolah Gagang Kayu/Aluminium',
    kategori: 'Bahan Kebersihan',
    spesifikasi: 'Ijuk serat alami tebal, ikatan nilon kuat, panjang gagang 100 cm',
    satuan: 'Buah',
    standarHarga: 28000,
    kodeRekening: '5.1.02.01.01.0030',
    namaRekening: 'Belanja Bahan Pembersih dan Alat Kebersihan',
    kataKunci: ['sapu', 'sapu ijuk', 'kebersihan', 'ruang kelas', 'alat pel']
  },
  {
    id: 'KAT-011',
    namaBarang: 'Cairan Pembersih Lantai Karbol Wangi Jeruk / Cemara 4 Liter',
    kategori: 'Bahan Kebersihan',
    spesifikasi: 'Kemasan jerigen 4 liter, disinfektan pembunuh kuman 99%, wangi tahan lama',
    satuan: 'Jerigen',
    standarHarga: 55000,
    kodeRekening: '5.1.02.01.01.0030',
    namaRekening: 'Belanja Bahan Pembersih dan Alat Kebersihan',
    kataKunci: ['karbol', 'pembersih lantai', 'wipol', 'sos', 'kebersihan toilet', 'sanitasi']
  },
  {
    id: 'KAT-012',
    namaBarang: 'Tempat Sampah Plastik Pedal / Tutup Goyang 42 Liter',
    kategori: 'Alat Kebersihan',
    spesifikasi: 'Bahan plastik HDPE tebal, kapasitas 42 liter, warna hijau/kuning pemilah',
    satuan: 'Buah',
    standarHarga: 125000,
    kodeRekening: '5.1.02.01.01.0030',
    namaRekening: 'Belanja Bahan Pembersih dan Alat Kebersihan',
    kataKunci: ['tempat sampah', 'tong sampah', 'pedal', 'organik', 'kebersihan']
  },

  // Komputer, IT & Modal
  {
    id: 'KAT-013',
    namaBarang: 'Laptop Chromebook 14" Siswa / Guru (Belanja Modal)',
    kategori: 'Belanja Modal Peralatan Komputer',
    spesifikasi: 'Intel Celeron N4500 / Core i3, RAM 8GB LPDDR4x, eMMC/SSD 128GB, ChromeOS, Garansi 1 Tahun Resmi',
    satuan: 'Unit',
    standarHarga: 7200000,
    kodeRekening: '5.2.02.05.01.0005',
    namaRekening: 'Belanja Modal Peralatan Komputer - Personal Computer/Laptop',
    kataKunci: ['laptop', 'chromebook', 'komputer', 'modal', 'pc', 'anbk', 'it']
  },
  {
    id: 'KAT-014',
    namaBarang: 'LCD Proyektor HDMI 3800 Lumens XGA / WXGA',
    kategori: 'Belanja Modal Peralatan Studio & Presentasi',
    spesifikasi: '3800 ANSI Lumens, Kontras 15.000:1, Port HDMI/VGA/Audio, Lamp Life 10.000 jam',
    satuan: 'Unit',
    standarHarga: 6150000,
    kodeRekening: '5.2.02.08.01.0001',
    namaRekening: 'Belanja Modal Pengadaan Proyektor / Infocus',
    kataKunci: ['proyektor', 'infocus', 'lcd proyektor', 'hdmi', 'presentasi', 'modal']
  },
  {
    id: 'KAT-015',
    namaBarang: 'Router Wireless Dual Band Gigabit AC1200 / AX1500',
    kategori: 'Peralatan Jaringan Komputer',
    spesifikasi: 'Speed up to 1200 Mbps, 4 antena external 5dBi, 4 Port LAN Gigabit 1000 Mbps',
    satuan: 'Unit',
    standarHarga: 480000,
    kodeRekening: '5.1.02.01.01.0029',
    namaRekening: 'Belanja Perlengkapan Komputer & Jaringan',
    kataKunci: ['router', 'wifi', 'access point', 'tp-link', 'internet', 'jaringan']
  },
  {
    id: 'KAT-016',
    namaBarang: 'Langganan Akses Internet Sekolah Bulanan (Fiber Optik)',
    kategori: 'Jasa Komunikasi & Informatika',
    spesifikasi: 'Kecepatan minimal 50 - 100 Mbps Unlimited tanpa FUP untuk laboratorium dan tata usaha',
    satuan: 'Bulan',
    standarHarga: 650000,
    kodeRekening: '5.1.02.02.01.0063',
    namaRekening: 'Belanja Kawat/Faksimili/Internet/TV Berlangganan',
    kataKunci: ['internet', 'wifi', 'indihome', 'biznet', 'langganan internet', 'komunikasi']
  },

  // Honorarium Tenaga Kependidikan Non-ASN
  {
    id: 'KAT-017',
    namaBarang: 'Honorarium Guru Tidak Tetap (GTT) Terdaftar Dapodik',
    kategori: 'Honorarium Tenaga Pendidik',
    spesifikasi: 'Guru non-ASN berijazah S-1/D-IV, memenuhi beban kerja mengajar, memiliki NUPTK',
    satuan: 'Orang / Bulan',
    standarHarga: 1200000,
    kodeRekening: '5.1.02.02.01.0003',
    namaRekening: 'Belanja Honorarium Guru Tidak Tetap (GTT)',
    kataKunci: ['honor', 'honor guru', 'gtt', 'gaji guru', 'non asn', 'dapodik', 'pegawai']
  },
  {
    id: 'KAT-018',
    namaBarang: 'Honorarium Pegawai Tidak Tetap (PTT) / Tenaga Administrasi',
    kategori: 'Honorarium Tenaga Kependidikan',
    spesifikasi: 'Petugas tata usaha / operator Dapodik / perpustakaan non-ASN',
    satuan: 'Orang / Bulan',
    standarHarga: 950000,
    kodeRekening: '5.1.02.02.01.0004',
    namaRekening: 'Belanja Honorarium Pegawai Tidak Tetap (PTT)',
    kataKunci: ['honor ptt', 'operator', 'tata usaha', 'pegawai administrasi', 'staf']
  },
  {
    id: 'KAT-019',
    namaBarang: 'Honorarium Petugas Kebersihan / Penjaga Sekolah',
    kategori: 'Honorarium Tenaga Penunjang',
    spesifikasi: 'Petugas keamanan & kebersihan lingkungan sekolah bertugas penuh waktu',
    satuan: 'Orang / Bulan',
    standarHarga: 850000,
    kodeRekening: '5.1.02.02.01.0005',
    namaRekening: 'Belanja Jasa Tenaga Kebersihan & Keamanan Sekolah',
    kataKunci: ['honor satpam', 'penjaga sekolah', 'kebersihan', 'satpam']
  },

  // Konsumsi & Kegiatan Sekolah
  {
    id: 'KAT-020',
    namaBarang: 'Konsumsi Snack Box Kegiatan Rapat / Evaluasi Komite',
    kategori: 'Belanja Makanan dan Minuman',
    spesifikasi: '3 jenis kue/snack basah berkualitas + 1 air mineral cup 220ml dalam dos bersegel',
    satuan: 'Kotak',
    standarHarga: 15000,
    kodeRekening: '5.1.02.01.01.0052',
    namaRekening: 'Belanja Makanan dan Minuman Rapat',
    kataKunci: ['snack', 'makanan', 'minuman', 'konsumsi', 'rapat', 'kue']
  },
  {
    id: 'KAT-021',
    namaBarang: 'Konsumsi Nasi Kotak Kegiatan Ujian / Workshop Guru',
    kategori: 'Belanja Makanan dan Minuman',
    spesifikasi: 'Nasi putih, lauk utama (ayam/daging), sayur, sambal, kerupuk, buah dan air mineral botol',
    satuan: 'Kotak',
    standarHarga: 35000,
    kodeRekening: '5.1.02.01.01.0052',
    namaRekening: 'Belanja Makanan dan Minuman Rapat',
    kataKunci: ['nasi kotak', 'makan siang', 'konsumsi', 'catering', 'workshop']
  },

  // Pemeliharaan & Perbaikan Sarana
  {
    id: 'KAT-022',
    namaBarang: 'Jasa Servis & Pemeliharaan Komputer Lab / Laptop Sekolah',
    kategori: 'Jasa Pemeliharaan Peralatan',
    spesifikasi: 'Pembersihan heatsink, pasta processor, perbaikan sistem operasi, penggantian sparepart kecil',
    satuan: 'Unit',
    standarHarga: 150000,
    kodeRekening: '5.1.02.03.01.0010',
    namaRekening: 'Belanja Pemeliharaan Peralatan Komputer',
    kataKunci: ['servis komputer', 'maintenance laptop', 'reparasi', 'pemeliharaan pc']
  },
  {
    id: 'KAT-023',
    namaBarang: 'Cat Tembok Berkualitas Eksterior / Interior 25 Kg',
    kategori: 'Bahan Bangunan & Perbaikan',
    spesifikasi: 'Cat emulsi akrilik daya sebar 10m2/kg, tahan cuaca dan jamur untuk ruang kelas',
    satuan: 'Pail',
    standarHarga: 820000,
    kodeRekening: '5.1.02.01.01.0031',
    namaRekening: 'Belanja Bahan Material Pemeliharaan Gedung',
    kataKunci: ['cat', 'cat tembok', 'cat ruang kelas', 'pemeliharaan gedung', 'material']
  }
];
