/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { RaporPendidikanItem, RapbsSebelumnyaItem, RKASItem, ModeRKAS } from '../types';
import * as XLSX from 'xlsx';

export const SAMPLE_RAPOR_PENDIDIKAN_SEMUA: RaporPendidikanItem[] = [
  // =========================================================================
  // KATEGORI 1: REKOMENDASI PRIORITAS (Prioritas Utama Intervensi Mutu)
  // =========================================================================
  {
    id: 'RAPOR-PRIO-01',
    jenisDokumen: 'rekom_prioritas',
    kodeIndikator: 'A.1',
    namaIndikator: 'Kemampuan Literasi',
    subDimensi: 'Kompetensi Membaca Teks Informasi dan Sastra',
    skor: 56.4,
    capaian: 'Sedang',
    akarMasalah: 'Kompetensi membaca teks informasi dan teks sastra peserta didik masih rendah di bawah kompetensi minimum nasional.',
    inspirasiBenahi: 'Pemanfaatan buku bacaan bermutu di luar buku teks, penguatan pojok literasi kelas, serta pembiasaan membaca 15 menit sebelum KBM.',
    kegiatanArkas: {
      kodeStandar: '03',
      namaStandar: 'Standar Proses',
      kodeKegiatan: '03.02.04',
      namaKegiatan: 'Pengadaan Buku Pengayaan Literasi dan Referensi Peserta Didik',
      kodeRekening: '5.1.02.01.01.0024',
      namaRekening: 'Belanja Buku Bacaan / Bahan Pustaka',
      uraian: 'Buku cerita bergambar bermutu, novel fiksi inspiratif & ensiklopedia IPTEK perpustakaan (250 Eksemplar)',
      volume: 250,
      satuan: 'Eksemplar',
      hargaSatuan: 50000,
      total: 12500000,
      kategoriBelanja: 'Belanja Barang dan Jasa',
      distribusiBulan: [0, 6250000, 6250000, 0, 0, 0, 0, 0, 0, 0, 0, 0]
    },
    isSelected: true
  },
  {
    id: 'RAPOR-PRIO-02',
    jenisDokumen: 'rekom_prioritas',
    kodeIndikator: 'A.2',
    namaIndikator: 'Kemampuan Numerasi',
    subDimensi: 'Domain Geometri, Aljabar dan Data Ketidakpastian',
    skor: 48.2,
    capaian: 'Kurang',
    akarMasalah: 'Domain geometri, bilangan, dan aljabar belum dipahami secara kontekstual oleh sebagian besar siswa kelas VII-IX.',
    inspirasiBenahi: 'Peningkatan kompetensi guru matematika melalui workshop pembuatan alat peraga manipulatif kontekstual dan pemanfaatan media digital.',
    kegiatanArkas: {
      kodeStandar: '05',
      namaStandar: 'Standar Pendidik dan Tenaga Kependidikan',
      kodeKegiatan: '05.02.01',
      namaKegiatan: 'Peningkatan Kompetensi Guru dalam Pembelajaran Numerasi Kontekstual',
      kodeRekening: '5.1.02.01.01.0052',
      namaRekening: 'Belanja Jasa Narasumber & Konsumsi Pelatihan',
      uraian: 'Workshop MGMP Sekolah: Pembuatan Media Ajar Numerasi & KIT Alat Peraga Matematika (3 Hari)',
      volume: 1,
      satuan: 'Paket Kegiatan',
      hargaSatuan: 11200000,
      total: 11200000,
      kategoriBelanja: 'Belanja Barang dan Jasa',
      distribusiBulan: [0, 0, 0, 11200000, 0, 0, 0, 0, 0, 0, 0, 0]
    },
    isSelected: true
  },
  {
    id: 'RAPOR-PRIO-03',
    jenisDokumen: 'rekom_prioritas',
    kodeIndikator: 'A.3',
    namaIndikator: 'Karakter (Profil Pelajar Pancasila)',
    subDimensi: 'Gotong Royong dan Kreativitas Siswa',
    skor: 62.1,
    capaian: 'Sedang',
    akarMasalah: 'Dimensi Gotong Royong dan Kreativitas memerlukan pembiasaan terstruktur melalui kegiatan kokurikuler kontekstual.',
    inspirasiBenahi: 'Pelaksanaan Projek Penguatan Profil Pelajar Pancasila (P5) yang mengangkat nilai kearifan lokal Sentani / Danau Sentani Papua.',
    kegiatanArkas: {
      kodeStandar: '03',
      namaStandar: 'Standar Proses',
      kodeKegiatan: '03.01.03',
      namaKegiatan: 'Pelaksanaan Kegiatan Projek Penguatan Profil Pelajar Pancasila (P5)',
      kodeRekening: '5.1.02.01.01.0036',
      namaRekening: 'Belanja Bahan dan Alat Praktik Projek P5',
      uraian: 'Bahan karya seni kerajinan anyaman kearifan lokal Papua & pameran gelar karya P5 siswa',
      volume: 1,
      satuan: 'Paket Gelar Karya',
      hargaSatuan: 8400000,
      total: 8400000,
      kategoriBelanja: 'Belanja Barang dan Jasa',
      distribusiBulan: [0, 0, 0, 0, 0, 8400000, 0, 0, 0, 0, 0, 0]
    },
    isSelected: true
  },
  {
    id: 'RAPOR-PRIO-04',
    jenisDokumen: 'rekom_prioritas',
    kodeIndikator: 'D.1',
    namaIndikator: 'Kualitas Pembelajaran',
    subDimensi: 'Manajemen Kelas dan Pembelajaran Berdiferensiasi',
    skor: 58.6,
    capaian: 'Sedang',
    akarMasalah: 'Penerapan metode asesmen awal dan pembelajaran berdiferensiasi di ruang kelas masih belum merata di antara para pendidik.',
    inspirasiBenahi: 'In-House Training (IHT) berkala tentang modul ajar berdiferensiasi dan integrasi perangkat Chromebook di kelas.',
    kegiatanArkas: {
      kodeStandar: '05',
      namaStandar: 'Standar Pendidik dan Tenaga Kependidikan',
      kodeKegiatan: '05.01.02',
      namaKegiatan: 'In-House Training (IHT) Perancangan Pembelajaran Berdiferensiasi',
      kodeRekening: '5.1.02.01.01.0026',
      namaRekening: 'Belanja Penggandaan Modul Ajar dan Seminar Kit',
      uraian: 'Bahan ajar IHT kurikulum merdeka, narasumber instruktur daerah, dan konsumsi 32 guru',
      volume: 32,
      satuan: 'Orang / Modul',
      hargaSatuan: 234375,
      total: 7500000,
      kategoriBelanja: 'Belanja Barang dan Jasa',
      distribusiBulan: [0, 0, 7500000, 0, 0, 0, 0, 0, 0, 0, 0, 0]
    },
    isSelected: true
  },
  {
    id: 'RAPOR-PRIO-05',
    jenisDokumen: 'rekom_prioritas',
    kodeIndikator: 'D.4',
    namaIndikator: 'Iklim Keamanan Satuan Pendidikan',
    subDimensi: 'Pencegahan Perundungan dan Hukuman Fisik',
    skor: 64.8,
    capaian: 'Sedang',
    akarMasalah: 'Perlu sosialisasi penguatan perlindungan anak dan mekanisme pelaporan Tim Pencegahan dan Penanganan Kekerasan (TPPK).',
    inspirasiBenahi: 'Penguatan kelembagaan TPPK sekolah, penyusunan POS penanganan kekerasan, dan pemasangan rambu-rambu ramah anak di lingkungan sekolah.',
    kegiatanArkas: {
      kodeStandar: '08',
      namaStandar: 'Standar Pengelolaan',
      kodeKegiatan: '08.03.01',
      namaKegiatan: 'Penguatan Tim Pencegahan & Penanganan Kekerasan (TPPK) Sekolah Ramah Anak',
      kodeRekening: '5.1.02.01.01.0026',
      namaRekening: 'Belanja Spanduk / Banner Informasi & Sosialisasi TPPK',
      uraian: 'Banner POS alur pelaporan TPPK, kotak saran perlindungan anak, dan workshop ramah anak',
      volume: 1,
      satuan: 'Paket Kampanye',
      hargaSatuan: 5800000,
      total: 5800000,
      kategoriBelanja: 'Belanja Barang dan Jasa',
      distribusiBulan: [0, 0, 0, 0, 0, 0, 5800000, 0, 0, 0, 0, 0]
    },
    isSelected: true
  },

  // =========================================================================
  // KATEGORI 2: REKOMENDASI KESELURUHAN (Seluruh Rencana Pembenahan Mutu)
  // =========================================================================
  {
    id: 'RAPOR-KES-01',
    jenisDokumen: 'rekom_keseluruhan',
    kodeIndikator: 'Benahi 1',
    namaIndikator: 'Peningkatan Kompetensi GTK melalui Komunitas Belajar (Kombel)',
    subDimensi: 'Komunitas Belajar Dalam Sekolah & Antar Sekolah',
    skor: 54.0,
    capaian: 'Sedang',
    akarMasalah: 'Aktivitas refleksi guru dalam Kombel sekolah belum terjadwal secara rutin dan konsisten.',
    inspirasiBenahi: 'Pengaktifan jadwal Kombel mingguan untuk membedah modul ajar, asesmen awal, dan analisis hasil belajar murid.',
    kegiatanArkas: {
      kodeStandar: '05',
      namaStandar: 'Standar Pendidik dan Tenaga Kependidikan',
      kodeKegiatan: '05.03.02',
      namaKegiatan: 'Fasilitasi Pertemuan Komunitas Belajar Guru (Kombel) Berkelanjutan',
      kodeRekening: '5.1.02.01.01.0052',
      namaRekening: 'Belanja Makanan dan Minuman Kegiatan Kombel Guru',
      uraian: 'Snack rapat Kombel bulanan (32 Guru x 10 Bulan)',
      volume: 320,
      satuan: 'Kotak',
      hargaSatuan: 20000,
      total: 6400000,
      kategoriBelanja: 'Belanja Barang dan Jasa',
      distribusiBulan: [640000, 640000, 640000, 640000, 640000, 640000, 640000, 640000, 640000, 640000, 0, 0]
    },
    isSelected: true
  },
  {
    id: 'RAPOR-KES-02',
    jenisDokumen: 'rekom_keseluruhan',
    kodeIndikator: 'Benahi 2',
    namaIndikator: 'Pengadaan Sarana & Alat Peraga Pembelajaran IPA dan Matematika',
    subDimensi: 'Ketersediaan Media Ajar Konkret dan Eksploratif',
    skor: 51.5,
    capaian: 'Kurang',
    akarMasalah: 'Praktikum sains dan visualisasi konsep matematika terhambat kurangnya KIT alat peraga laboratorium.',
    inspirasiBenahi: 'Penyediaan KIT praktikum IPA mandiri dan alat peraga bangun ruang matematika interaktif.',
    kegiatanArkas: {
      kodeStandar: '07',
      namaStandar: 'Standar Sarana dan Prasarana',
      kodeKegiatan: '07.02.04',
      namaKegiatan: 'Pengadaan Alat Praktik Pembelajaran Sains & Matematika Siswa',
      kodeRekening: '5.2.02.08.01.0005',
      namaRekening: 'Belanja Modal Alat Peraga IPA / Matematika',
      uraian: 'KIT Optik, KIT Magnetik, Mikroskop Siswa, dan Model Bangun Ruang Geometri',
      volume: 2,
      satuan: 'Set KIT Lengkap',
      hargaSatuan: 4750000,
      total: 9500000,
      kategoriBelanja: 'Belanja Modal',
      distribusiBulan: [0, 0, 9500000, 0, 0, 0, 0, 0, 0, 0, 0, 0]
    },
    isSelected: true
  },
  {
    id: 'RAPOR-KES-03',
    jenisDokumen: 'rekom_keseluruhan',
    kodeIndikator: 'Benahi 3',
    namaIndikator: 'Penguatan Evaluasi & Asesmen Formatif Berbasis TIK',
    subDimensi: 'Pemanfaatan Platform Digital untuk Evaluasi Belajar',
    skor: 59.2,
    capaian: 'Sedang',
    akarMasalah: 'Pengelolaan soal ulangan dan asesmen berkala belum terintegrasi secara digital efisien.',
    inspirasiBenahi: 'Penyelenggaraan Asesmen Sumatif / Formatif Berbasis Komputer & Chromebook sekolah.',
    kegiatanArkas: {
      kodeStandar: '03',
      namaStandar: 'Standar Proses',
      kodeKegiatan: '03.03.01',
      namaKegiatan: 'Pelaksanaan Asesmen Tengah Semester & Akhir Semester Berbasis Digital',
      kodeRekening: '5.1.02.01.01.0026',
      namaRekening: 'Belanja Penggandaan Lembar Akun dan Token Asesmen',
      uraian: 'Token ujian, kartu login peserta ANBK / STS, dan honor proktor teknisi asesmen',
      volume: 1,
      satuan: 'Paket Kegiatan',
      hargaSatuan: 4200000,
      total: 4200000,
      kategoriBelanja: 'Belanja Barang dan Jasa',
      distribusiBulan: [0, 0, 2100000, 0, 0, 0, 0, 0, 2100000, 0, 0, 0]
    },
    isSelected: true
  },
  {
    id: 'RAPOR-KES-04',
    jenisDokumen: 'rekom_keseluruhan',
    kodeIndikator: 'Benahi 4',
    namaIndikator: 'Fasilitasi Sekolah Ramah Anak & Satuan Tugas TPPK',
    subDimensi: 'Tata Kelola Pengaduan dan Perlindungan Murid',
    skor: 65.0,
    capaian: 'Sedang',
    akarMasalah: 'Alur pelaporan tindak kekerasan belum tersosialisasi menyeluruh ke orang tua murid dan komite.',
    inspirasiBenahi: 'Rapat koordinasi komite sekolah dan orang tua murid mengenai perlindungan anak di sekolah.',
    kegiatanArkas: {
      kodeStandar: '08',
      namaStandar: 'Standar Pengelolaan',
      kodeKegiatan: '08.01.05',
      namaKegiatan: 'Rapat Koordinasi Komite Sekolah dan Pencegahan Kekerasan Anak',
      kodeRekening: '5.1.02.01.01.0052',
      namaRekening: 'Belanja Makanan dan Minuman Sosialisasi Parenting',
      uraian: 'Konsumsi pertemuan orang tua murid dan sosialisasi POS TPPK',
      volume: 1,
      satuan: 'Kegiatan',
      hargaSatuan: 3800000,
      total: 3800000,
      kategoriBelanja: 'Belanja Barang dan Jasa',
      distribusiBulan: [0, 0, 0, 0, 0, 3800000, 0, 0, 0, 0, 0, 0]
    },
    isSelected: true
  },
  {
    id: 'RAPOR-KES-05',
    jenisDokumen: 'rekom_keseluruhan',
    kodeIndikator: 'Benahi 5',
    namaIndikator: 'Pentas Seni Budaya dan Penguatan Karakter Kebinekaan',
    subDimensi: 'Pelestarian Budaya Lokal Papua dan Toleransi Keberagaman',
    skor: 68.5,
    capaian: 'Baik',
    akarMasalah: 'Ruang ekspresi karya seni budaya siswa perlu didukung secara berkesinambungan.',
    inspirasiBenahi: 'Penyelenggaraan pagelaran seni tradisi dan pameran kreativitas pelajar di sekolah.',
    kegiatanArkas: {
      kodeStandar: '03',
      namaStandar: 'Standar Proses',
      kodeKegiatan: '03.04.02',
      namaKegiatan: 'Pentas Seni dan Gebyar Budaya Nusantara Siswa',
      kodeRekening: '5.1.02.01.01.0036',
      namaRekening: 'Belanja Perlengkapan Pentas Seni Kebhinekaan',
      uraian: 'Sewa panggung, dekorasi adat Papua, dan konsumsi pentas seni kolaborasi lintas budaya',
      volume: 1,
      satuan: 'Kegiatan',
      hargaSatuan: 6200000,
      total: 6200000,
      kategoriBelanja: 'Belanja Barang dan Jasa',
      distribusiBulan: [0, 0, 0, 0, 0, 0, 0, 0, 6200000, 0, 0, 0]
    },
    isSelected: true
  },
  {
    id: 'RAPOR-KES-06',
    jenisDokumen: 'rekom_keseluruhan',
    kodeIndikator: 'Benahi 6',
    namaIndikator: 'Digitalisasi Administrasi & Akuntabilitas Tata Kelola ARKAS',
    subDimensi: 'Pemanfaatan TIK untuk Perencanaan dan SPJ BOSP',
    skor: 78.4,
    capaian: 'Baik',
    akarMasalah: 'Pengelolaan bukti pengeluaran fisik (SPJ) memerlukan pengarsipan digital dan rak arsip teratur.',
    inspirasiBenahi: 'Pengadaan ordner arsip bukti pengeluaran, printer pendukung cetak SPJ, dan sinkronisasi ARKAS.',
    kegiatanArkas: {
      kodeStandar: '08',
      namaStandar: 'Standar Pengelolaan',
      kodeKegiatan: '08.04.03',
      namaKegiatan: 'Pengelolaan Administrasi dan Penatausahaan Laporan Keuangan ARKAS BOS',
      kodeRekening: '5.1.02.01.01.0024',
      namaRekening: 'Belanja Alat Tulis Kantor Penatausahaan BKU',
      uraian: 'Ordner folio, kertas HVS 80gr, map snelhechter, dan toner cartridge printer SPJ',
      volume: 1,
      satuan: 'Paket ATK SPJ',
      hargaSatuan: 4600000,
      total: 4600000,
      kategoriBelanja: 'Belanja Barang dan Jasa',
      distribusiBulan: [2300000, 0, 0, 0, 0, 0, 2300000, 0, 0, 0, 0, 0]
    },
    isSelected: true
  },

  // =========================================================================
  // KATEGORI 3: LAPORAN RAPOR (Profil Capaian Indikator Satuan Pendidikan)
  // =========================================================================
  {
    id: 'RAPOR-LAP-01',
    jenisDokumen: 'laporan_rapor',
    kodeIndikator: 'A.1',
    namaIndikator: 'Laporan Capaian: Kemampuan Literasi',
    subDimensi: 'Kompetensi Membaca Teks Informasi dan Fiksi',
    skor: 56.4,
    capaian: 'Sedang',
    akarMasalah: 'Skor Literasi 56.4 (Kategori Sedang) - perlu pembiasaan pojok baca & bedah buku.',
    inspirasiBenahi: 'Pengayaan bahan pustaka dan pembiasaan literasi rutin kelas.',
    kegiatanArkas: {
      kodeStandar: '03',
      namaStandar: 'Standar Proses',
      kodeKegiatan: '03.02.01',
      namaKegiatan: 'Program Gerakan Literasi Sekolah (GLS) dan Pojok Baca Siswa',
      kodeRekening: '5.1.02.01.01.0024',
      namaRekening: 'Belanja Buku Bacaan / Bahan Pustaka',
      uraian: 'Pengadaan buku cerita rakyat nusantara & ensiklopedia mini tiap kelas',
      volume: 1,
      satuan: 'Paket',
      hargaSatuan: 5500000,
      total: 5500000,
      kategoriBelanja: 'Belanja Barang dan Jasa',
      distribusiBulan: [0, 0, 5500000, 0, 0, 0, 0, 0, 0, 0, 0, 0]
    },
    isSelected: false
  },
  {
    id: 'RAPOR-LAP-02',
    jenisDokumen: 'laporan_rapor',
    kodeIndikator: 'A.2',
    namaIndikator: 'Laporan Capaian: Kemampuan Numerasi',
    subDimensi: 'Domain Geometri dan Ketidakpastian Aljabar',
    skor: 48.2,
    capaian: 'Kurang',
    akarMasalah: 'Skor Numerasi 48.2 (Kategori Kurang) - pemahaman matematis kontekstual masih rendah.',
    inspirasiBenahi: 'Penyediaan bimbingan numerasi tambahan dan media ajar interaktif.',
    kegiatanArkas: {
      kodeStandar: '03',
      namaStandar: 'Standar Proses',
      kodeKegiatan: '03.02.02',
      namaKegiatan: 'Bimbingan Remedial dan Pengayaan Numerasi Kontekstual',
      kodeRekening: '5.1.02.01.01.0026',
      namaRekening: 'Belanja Penggandaan Modul Latihan Berhitung Siswa',
      uraian: 'Modul praktis numerasi mandiri siswa kelas VII-IX (180 Siswa x 2 Semester)',
      volume: 360,
      satuan: 'Buku Modul',
      hargaSatuan: 15000,
      total: 5400000,
      kategoriBelanja: 'Belanja Barang dan Jasa',
      distribusiBulan: [2700000, 0, 0, 0, 0, 0, 2700000, 0, 0, 0, 0, 0]
    },
    isSelected: false
  },
  {
    id: 'RAPOR-LAP-03',
    jenisDokumen: 'laporan_rapor',
    kodeIndikator: 'A.3',
    namaIndikator: 'Laporan Capaian: Karakter Siswa',
    subDimensi: 'Kemandirian dan Integritas Profil Pelajar Pancasila',
    skor: 62.1,
    capaian: 'Sedang',
    akarMasalah: 'Skor Karakter 62.1 (Sedang) - perlu pembiasaan disiplin positif dan kepemimpinan siswa.',
    inspirasiBenahi: 'Latihan Dasar Kepemimpinan Siswa (LDKS) dan pembiasaan budaya positif.',
    kegiatanArkas: {
      kodeStandar: '03',
      namaStandar: 'Standar Proses',
      kodeKegiatan: '03.04.01',
      namaKegiatan: 'Latihan Dasar Kepemimpinan Siswa (LDKS) dan Penguatan OSIS',
      kodeRekening: '5.1.02.01.01.0052',
      namaRekening: 'Belanja Konsumsi dan Fasilitasi Kegiatan Kesiswaan',
      uraian: 'Konsumsi kegiatan kemah LDKS pengurus OSIS & MPK (50 Siswa)',
      volume: 1,
      satuan: 'Paket Kegiatan',
      hargaSatuan: 4500000,
      total: 4500000,
      kategoriBelanja: 'Belanja Barang dan Jasa',
      distribusiBulan: [0, 0, 0, 0, 0, 0, 0, 0, 0, 4500000, 0, 0]
    },
    isSelected: false
  },
  {
    id: 'RAPOR-LAP-04',
    jenisDokumen: 'laporan_rapor',
    kodeIndikator: 'D.1',
    namaIndikator: 'Laporan Capaian: Kualitas Pembelajaran',
    subDimensi: 'Aktivasi Kognitif dan Instruksi Pembelajaran Berdiferensiasi',
    skor: 58.6,
    capaian: 'Sedang',
    akarMasalah: 'Skor Kualitas Pembelajaran 58.6 (Sedang) - strategi pelibatan siswa aktif perlu ditingkatkan.',
    inspirasiBenahi: 'Supervisi klinis akademik dan workshop pembuatan media ajar digital.',
    kegiatanArkas: {
      kodeStandar: '05',
      namaStandar: 'Standar Pendidik dan Tenaga Kependidikan',
      kodeKegiatan: '05.01.04',
      namaKegiatan: 'Workshop Pembuatan Konten Pembelajaran Interaktif & Presentasi Digital',
      kodeRekening: '5.1.02.01.01.0052',
      namaRekening: 'Belanja Narasumber Workshop Media Ajar',
      uraian: 'Honor instruktur TIK dan konsumsi pelatihan 2 hari kerja',
      volume: 1,
      satuan: 'Kegiatan',
      hargaSatuan: 4800000,
      total: 4800000,
      kategoriBelanja: 'Belanja Barang dan Jasa',
      distribusiBulan: [0, 0, 0, 4800000, 0, 0, 0, 0, 0, 0, 0, 0]
    },
    isSelected: false
  },
  {
    id: 'RAPOR-LAP-05',
    jenisDokumen: 'laporan_rapor',
    kodeIndikator: 'D.2',
    namaIndikator: 'Laporan Capaian: Refleksi dan Perbaikan Pembelajaran oleh Guru',
    subDimensi: 'Evaluasi Diri Pendidik dan Rekan Sejawat',
    skor: 51.3,
    capaian: 'Sedang',
    akarMasalah: 'Skor 51.3 (Sedang) - guru jarang melakukan refleksi pembelajaran di akhir materi.',
    inspirasiBenahi: 'Penyusunan jurnal refleksi guru dan diskusi berkala rekan sejawat.',
    kegiatanArkas: {
      kodeStandar: '05',
      namaStandar: 'Standar Pendidik dan Tenaga Kependidikan',
      kodeKegiatan: '05.02.03',
      namaKegiatan: 'Penyusunan Jurnal Refleksi Mengajar & Portofolio Kinerja Pendidik',
      kodeRekening: '5.1.02.01.01.0024',
      namaRekening: 'Belanja Buku Jurnal Refleksi Guru',
      uraian: 'Buku agenda kerja guru dan instrumen refleksi berkala',
      volume: 32,
      satuan: 'Buku',
      hargaSatuan: 50000,
      total: 1600000,
      kategoriBelanja: 'Belanja Barang dan Jasa',
      distribusiBulan: [1600000, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
    },
    isSelected: false
  },
  {
    id: 'RAPOR-LAP-06',
    jenisDokumen: 'laporan_rapor',
    kodeIndikator: 'D.3',
    namaIndikator: 'Laporan Capaian: Kepemimpinan Instruksional',
    subDimensi: 'Visi Misi dan Pengembangan Kurikulum Sekolah',
    skor: 54.0,
    capaian: 'Sedang',
    akarMasalah: 'Skor 54.0 (Sedang) - pendampingan kurikulum berfokus murid perlu dioptimalkan.',
    inspirasiBenahi: 'Rapat kerja evaluasi kurikulum dan penyelarasan visi misi sekolah.',
    kegiatanArkas: {
      kodeStandar: '02',
      namaStandar: 'Standar Isi',
      kodeKegiatan: '02.01.02',
      namaKegiatan: 'Review dan Penyelarasan Dokumen KOSP Bersama Komite Sekolah',
      kodeRekening: '5.1.02.01.01.0052',
      namaRekening: 'Belanja Konsumsi Rapat KOSP',
      uraian: 'Konsumsi rapat review KOSP (25 Pendidik + Komite)',
      volume: 1,
      satuan: 'Kegiatan',
      hargaSatuan: 2200000,
      total: 2200000,
      kategoriBelanja: 'Belanja Barang dan Jasa',
      distribusiBulan: [0, 0, 0, 0, 0, 2200000, 0, 0, 0, 0, 0, 0]
    },
    isSelected: false
  },
  {
    id: 'RAPOR-LAP-07',
    jenisDokumen: 'laporan_rapor',
    kodeIndikator: 'D.4',
    namaIndikator: 'Laporan Capaian: Iklim Keamanan Satuan Pendidikan',
    subDimensi: 'Kesejahteraan Psikologis dan Rasa Aman Siswa',
    skor: 64.8,
    capaian: 'Sedang',
    akarMasalah: 'Skor 64.8 (Sedang) - kotak pengaduan anak belum termanfaatkan secara optimal.',
    inspirasiBenahi: 'Penyediaan kotak aduan ramah anak dan nomor hotline pengaduan TPPK.',
    kegiatanArkas: {
      kodeStandar: '08',
      namaStandar: 'Standar Pengelolaan',
      kodeKegiatan: '08.03.02',
      namaKegiatan: 'Pengadaan Sarana Layanan Pengaduan Ramah Anak & Kotak Saran TPPK',
      kodeRekening: '5.1.02.01.01.0026',
      namaRekening: 'Belanja Kotak Pengaduan & Banner Hotline TPPK',
      uraian: '3 Kotak pengaduan terkunci & spanduk nomor hotline sahabat anak',
      volume: 3,
      satuan: 'Unit',
      hargaSatuan: 650000,
      total: 1950000,
      kategoriBelanja: 'Belanja Barang dan Jasa',
      distribusiBulan: [0, 0, 1950000, 0, 0, 0, 0, 0, 0, 0, 0, 0]
    },
    isSelected: false
  },
  {
    id: 'RAPOR-LAP-08',
    jenisDokumen: 'laporan_rapor',
    kodeIndikator: 'D.8',
    namaIndikator: 'Laporan Capaian: Iklim Kebhinekaan',
    subDimensi: 'Penghargaan atas Keberagaman Agama dan Budaya',
    skor: 68.5,
    capaian: 'Baik',
    akarMasalah: 'Skor 68.5 (Baik) - harmoni toleransi keberagaman suku dan agama tetap dipertahankan.',
    inspirasiBenahi: 'Kegiatan doa bersama dan peringatan hari besar keagamaan di sekolah.',
    kegiatanArkas: {
      kodeStandar: '03',
      namaStandar: 'Standar Proses',
      kodeKegiatan: '03.04.03',
      namaKegiatan: 'Peringatan Hari Besar Keagamaan & Pembinaan Kerukunan Siswa',
      kodeRekening: '5.1.02.01.01.0052',
      namaRekening: 'Belanja Makanan dan Minuman Kegiatan Keagamaan',
      uraian: 'Fasilitasi pembinaan kerohanian siswa lintas agama',
      volume: 1,
      satuan: 'Paket Kegiatan',
      hargaSatuan: 3500000,
      total: 3500000,
      kategoriBelanja: 'Belanja Barang dan Jasa',
      distribusiBulan: [0, 0, 0, 0, 3500000, 0, 0, 0, 0, 0, 0, 0]
    },
    isSelected: false
  },
  {
    id: 'RAPOR-LAP-09',
    jenisDokumen: 'laporan_rapor',
    kodeIndikator: 'D.10',
    namaIndikator: 'Laporan Capaian: Iklim Inklusivitas',
    subDimensi: 'Fasilitas Layanan Peserta Didik Berkebutuhan Khusus / Rentan',
    skor: 55.0,
    capaian: 'Sedang',
    akarMasalah: 'Skor 55.0 (Sedang) - pendampingan bagi siswa berkebutuhan khusus memerlukan perhatian.',
    inspirasiBenahi: 'Pelatihan guru dalam menangani murid dengan kesulitan belajar spesifik.',
    kegiatanArkas: {
      kodeStandar: '05',
      namaStandar: 'Standar Pendidik dan Tenaga Kependidikan',
      kodeKegiatan: '05.02.04',
      namaKegiatan: 'Workshop Penanganan Anak dengan Kesulitan Belajar Khusus (Inklusi)',
      kodeRekening: '5.1.02.01.01.0052',
      namaRekening: 'Belanja Narasumber Pendidikan Inklusif',
      uraian: 'Jasa psikolog anak / praktisi pendidikan inklusif',
      volume: 1,
      satuan: 'Kegiatan',
      hargaSatuan: 3000000,
      total: 3000000,
      kategoriBelanja: 'Belanja Barang dan Jasa',
      distribusiBulan: [0, 0, 0, 0, 0, 0, 0, 3000000, 0, 0, 0, 0]
    },
    isSelected: false
  },
  {
    id: 'RAPOR-LAP-10',
    jenisDokumen: 'laporan_rapor',
    kodeIndikator: 'E.1',
    namaIndikator: 'Laporan Capaian: Partisipasi Warga Sekolah',
    subDimensi: 'Keterlibatan Orang Tua Murid dan Komite dalam Pengambilan Keputusan',
    skor: 61.0,
    capaian: 'Sedang',
    akarMasalah: 'Skor 61.0 (Sedang) - komunikasi berkala dengan paguyuban orang tua perlu ditingkatkan.',
    inspirasiBenahi: 'Pertemuan triwulan Komite Sekolah dan forum dengar pendapat orang tua murid.',
    kegiatanArkas: {
      kodeStandar: '08',
      namaStandar: 'Standar Pengelolaan',
      kodeKegiatan: '08.01.06',
      namaKegiatan: 'Rapat Pleno Komite Sekolah & Pelaporan Keterbukaan Anggaran BOS',
      kodeRekening: '5.1.02.01.01.0052',
      namaRekening: 'Belanja Konsumsi Rapat Komite Triwulan',
      uraian: 'Konsumsi pertemuan komite sekolah (40 peserta x 2 kali kegiatan)',
      volume: 80,
      satuan: 'Kotak',
      hargaSatuan: 30000,
      total: 2400000,
      kategoriBelanja: 'Belanja Barang dan Jasa',
      distribusiBulan: [0, 0, 1200000, 0, 0, 0, 0, 0, 1200000, 0, 0, 0]
    },
    isSelected: false
  },
  {
    id: 'RAPOR-LAP-11',
    jenisDokumen: 'laporan_rapor',
    kodeIndikator: 'E.2',
    namaIndikator: 'Laporan Capaian: Proporsi Pemanfaatan Sumber Daya Sekolah',
    subDimensi: 'Kepatuhan Alokasi Belanja Mutu dan Kebutuhan Sarana Murid',
    skor: 74.0,
    capaian: 'Baik',
    akarMasalah: 'Skor 74.0 (Baik) - pemanfaatan anggaran BOS telah terfokus pada pembelajaran murid.',
    inspirasiBenahi: 'Pemeliharaan fasilitas ruang kelas dan sarana sanitasi siswa.',
    kegiatanArkas: {
      kodeStandar: '07',
      namaStandar: 'Standar Sarana dan Prasarana',
      kodeKegiatan: '07.03.01',
      namaKegiatan: 'Pemeliharaan Berkala Ruang Belajar dan Sanitasi Toilet Siswa',
      kodeRekening: '5.1.02.03.02.0405',
      namaRekening: 'Belanja Pemeliharaan Bangunan Gedung Tempat Kerja',
      uraian: 'Cat tembok kelas, perbaikan kran air toilet, dan penggantian lampu LED hemat energi',
      volume: 1,
      satuan: 'Paket Perbaikan',
      hargaSatuan: 5200000,
      total: 5200000,
      kategoriBelanja: 'Belanja Barang dan Jasa',
      distribusiBulan: [0, 0, 2600000, 0, 0, 0, 2600000, 0, 0, 0, 0, 0]
    },
    isSelected: false
  },
  {
    id: 'RAPOR-LAP-12',
    jenisDokumen: 'laporan_rapor',
    kodeIndikator: 'E.3',
    namaIndikator: 'Laporan Capaian: Pemanfaatan TIK untuk Pengelolaan Anggaran',
    subDimensi: 'Ketepatan Waktu Pelaporan ARKAS dan Pembayaran Pajak',
    skor: 80.5,
    capaian: 'Baik',
    akarMasalah: 'Skor 80.5 (Baik) - ketepatan waktu penatausahaan BKU dan SPJ sudah sesuai jadwal dinas.',
    inspirasiBenahi: 'Penyelenggaraan rekonsiliasi internal BKU per bulan dan pencetakan bukti transaksi tepat waktu.',
    kegiatanArkas: {
      kodeStandar: '08',
      namaStandar: 'Standar Pengelolaan',
      kodeKegiatan: '08.04.04',
      namaKegiatan: 'Penyusunan Laporan Pertanggungjawaban (SPJ) BOSP dan Rekonsiliasi Bank',
      kodeRekening: '5.1.02.01.01.0024',
      namaRekening: 'Belanja Penggandaan Formulir SPJ BOSP',
      uraian: 'Penggandaan dokumen K7, SPTJM, Berita Acara Rekonsiliasi, dan register kas',
      volume: 1,
      satuan: 'Paket',
      hargaSatuan: 3200000,
      total: 3200000,
      kategoriBelanja: 'Belanja Barang dan Jasa',
      distribusiBulan: [800000, 0, 0, 800000, 0, 0, 800000, 0, 0, 800000, 0, 0]
    },
    isSelected: false
  }
];

export const SAMPLE_RAPOR_PENDIDIKAN_PRIORITAS = SAMPLE_RAPOR_PENDIDIKAN_SEMUA;

export const SAMPLE_RAPBS_SEBELUMNYA: RapbsSebelumnyaItem[] = [
  {
    id: 'RAPBS-25-01',
    tahun: 2025,
    posBelanja: 'Honorarium Guru Non-ASN (4 Orang Guru Mapel)',
    kodeStandar: '05',
    namaStandar: 'Standar Pendidik dan Tenaga Kependidikan',
    kodeKegiatan: '05.02.01',
    namaKegiatan: 'Pembayaran Honor Guru Non-ASN yang Memiliki NUPTK',
    kodeRekening: '5.1.02.02.01.0013',
    namaRekening: 'Belanja Jasa Tenaga Pendidikan (Honor Guru Non-ASN)',
    uraian: 'Honorarium 4 Orang Guru Non-ASN SMPN 7 Sentani (4 org x 12 bln x Rp 1.000.000)',
    volume: 48,
    satuan: 'Orang / Bulan',
    hargaSatuan: 1000000,
    total: 48000000,
    kategoriBelanja: 'Belanja Pegawai',
    sumberDana: 'BOS Reguler',
    distribusiBulan: [4000000, 4000000, 4000000, 4000000, 4000000, 4000000, 4000000, 4000000, 4000000, 4000000, 4000000, 4000000],
    penyesuaianPersen: 0,
    isSelected: true
  },
  {
    id: 'RAPBS-25-02',
    tahun: 2025,
    posBelanja: 'Honorarium Penjaga Sekolah & Petugas Kebersihan (2 Orang)',
    kodeStandar: '05',
    namaStandar: 'Standar Pendidik dan Tenaga Kependidikan',
    kodeKegiatan: '05.02.03',
    namaKegiatan: 'Pembayaran Honor Tenaga Kependidikan Non-ASN',
    kodeRekening: '5.1.02.02.01.0013',
    namaRekening: 'Belanja Jasa Tenaga Kependidikan (Penjaga & Kebersihan)',
    uraian: 'Honorarium Penjaga Keamanan & Petugas Kebersihan Lingkungan (2 org x 12 bln x Rp 1.000.000)',
    volume: 24,
    satuan: 'Orang / Bulan',
    hargaSatuan: 1000000,
    total: 24000000,
    kategoriBelanja: 'Belanja Pegawai',
    sumberDana: 'BOS Reguler',
    distribusiBulan: [2000000, 2000000, 2000000, 2000000, 2000000, 2000000, 2000000, 2000000, 2000000, 2000000, 2000000, 2000000],
    penyesuaianPersen: 0,
    isSelected: true
  },
  {
    id: 'RAPBS-25-03',
    tahun: 2025,
    posBelanja: 'Honorarium Tenaga Administrasi / Operator Dapodik & ARKAS',
    kodeStandar: '05',
    namaStandar: 'Standar Pendidik dan Tenaga Kependidikan',
    kodeKegiatan: '05.02.02',
    namaKegiatan: 'Pembayaran Honor Operator Data Pokok Pendidikan (Dapodik/ARKAS)',
    kodeRekening: '5.1.02.02.01.0013',
    namaRekening: 'Belanja Jasa Tenaga Administrasi Sekolah',
    uraian: 'Honorarium 1 Orang Operator Sekolah Dapodik & SPJ ARKAS (1 org x 12 bln x Rp 700.000)',
    volume: 12,
    satuan: 'Orang / Bulan',
    hargaSatuan: 700000,
    total: 8400000,
    kategoriBelanja: 'Belanja Pegawai',
    sumberDana: 'BOS Reguler',
    distribusiBulan: [700000, 700000, 700000, 700000, 700000, 700000, 700000, 700000, 700000, 700000, 700000, 700000],
    penyesuaianPersen: 0,
    isSelected: true
  },
  {
    id: 'RAPBS-25-04',
    tahun: 2025,
    posBelanja: 'Langganan Daya Listrik PLN Kantor & Lab Komputer',
    kodeStandar: '08',
    namaStandar: 'Standar Pengelolaan',
    kodeKegiatan: '08.02.01',
    namaKegiatan: 'Pembayaran Langganan Daya dan Jasa Listrik',
    kodeRekening: '5.1.02.02.01.0061',
    namaRekening: 'Belanja Tagihan Listrik PLN',
    uraian: 'Pembayaran Rekening Listrik Pascabayar PLN SMPN 7 Sentani (12 Bulan x Rp 1.500.000)',
    volume: 12,
    satuan: 'Bulan',
    hargaSatuan: 1500000,
    total: 18000000,
    kategoriBelanja: 'Belanja Barang dan Jasa',
    sumberDana: 'BOS Reguler',
    distribusiBulan: [1500000, 1500000, 1500000, 1500000, 1500000, 1500000, 1500000, 1500000, 1500000, 1500000, 1500000, 1500000],
    penyesuaianPersen: 0,
    isSelected: true
  },
  {
    id: 'RAPBS-25-05',
    tahun: 2025,
    posBelanja: 'Langganan Internet Akses Dedicated / Wifi Sekolah',
    kodeStandar: '08',
    namaStandar: 'Standar Pengelolaan',
    kodeKegiatan: '08.02.02',
    namaKegiatan: 'Pembayaran Langganan Jasa Internet / Wifi Sekolah',
    kodeRekening: '5.1.02.02.01.0063',
    namaRekening: 'Belanja Tagihan Internet & Komunikasi',
    uraian: 'Langganan Internet Fiber Optic 100 Mbps untuk ANBK dan KBM Online (12 Bulan x Rp 950.000)',
    volume: 12,
    satuan: 'Bulan',
    hargaSatuan: 950000,
    total: 11400000,
    kategoriBelanja: 'Belanja Barang dan Jasa',
    sumberDana: 'BOS Reguler',
    distribusiBulan: [950000, 950000, 950000, 950000, 950000, 950000, 950000, 950000, 950000, 950000, 950000, 950000],
    penyesuaianPersen: 0,
    isSelected: true
  },
  {
    id: 'RAPBS-25-06',
    tahun: 2025,
    posBelanja: 'Pengadaan Kertas HVS & ATK Administrasi Kantor',
    kodeStandar: '08',
    namaStandar: 'Standar Pengelolaan',
    kodeKegiatan: '08.01.01',
    namaKegiatan: 'Pengadaan Alat Tulis Kantor dan Bahan Cetak Administrasi',
    kodeRekening: '5.1.02.01.01.0024',
    namaRekening: 'Belanja Alat Tulis Kantor (ATK)',
    uraian: 'Kertas HVS A4/F4 75gr, Tinta Printer Epson 4 Warna, Spidol Whiteboard & Map Arsip',
    volume: 1,
    satuan: 'Tahun',
    hargaSatuan: 9600000,
    total: 9600000,
    kategoriBelanja: 'Belanja Barang dan Jasa',
    sumberDana: 'BOS Reguler',
    distribusiBulan: [2400000, 0, 0, 2400000, 0, 0, 2400000, 0, 0, 2400000, 0, 0],
    penyesuaianPersen: 0,
    isSelected: true
  },
  {
    id: 'RAPBS-25-07',
    tahun: 2025,
    posBelanja: 'Pemeliharaan Rutin Sarpras (Sanitasi WC, Pengecatan Ringan)',
    kodeStandar: '07',
    namaStandar: 'Standar Sarana dan Prasarana',
    kodeKegiatan: '07.01.01',
    namaKegiatan: 'Pemeliharaan Sarana dan Prasarana Gedung Sekolah',
    kodeRekening: '5.1.02.03.02.0111',
    namaRekening: 'Belanja Pemeliharaan Bangunan Gedung',
    uraian: 'Perbaikan instalasi air kran sanitasi, pengecatan lisplang kelas, & penggantian lampu LED ruang KBM',
    volume: 1,
    satuan: 'Paket Pemeliharaan',
    hargaSatuan: 12800000,
    total: 12800000,
    kategoriBelanja: 'Belanja Barang dan Jasa',
    sumberDana: 'BOS Reguler',
    distribusiBulan: [0, 0, 6400000, 0, 0, 0, 0, 0, 6400000, 0, 0, 0],
    penyesuaianPersen: 0,
    isSelected: true
  },
  {
    id: 'RAPBS-25-08',
    tahun: 2025,
    posBelanja: 'Konsumsi Rapat Dinas Guru & Rapat Evaluasi Bulanan',
    kodeStandar: '08',
    namaStandar: 'Standar Pengelolaan',
    kodeKegiatan: '08.01.02',
    namaKegiatan: 'Penyelenggaraan Rapat Kerja dan Evaluasi Sekolah',
    kodeRekening: '5.1.02.01.01.0052',
    namaRekening: 'Belanja Makanan dan Minuman Rapat',
    uraian: 'Konsumsi snack & makan siang rapat bulanan guru dan komite sekolah (12 kali kegiatan)',
    volume: 12,
    satuan: 'Kegiatan Rapat',
    hargaSatuan: 375000,
    total: 4500000,
    kategoriBelanja: 'Belanja Barang dan Jasa',
    sumberDana: 'BOS Reguler',
    distribusiBulan: [375000, 375000, 375000, 375000, 375000, 375000, 375000, 375000, 375000, 375000, 375000, 375000],
    penyesuaianPersen: 0,
    isSelected: true
  },
  {
    id: 'RAPBS-25-09',
    tahun: 2025,
    posBelanja: 'Penggandaan Naskah Asesmen Sumatif Siswa (Semester 1 & 2)',
    kodeStandar: '01',
    namaStandar: 'Standar Kompetensi Lulusan',
    kodeKegiatan: '01.03.02',
    namaKegiatan: 'Pelaksanaan Penilaian Sumatif Akhir Jenjang / Semester',
    kodeRekening: '5.1.02.01.01.0026',
    namaRekening: 'Belanja Penggandaan Bahan Ujian/Tes',
    uraian: 'Fotocopy Naskah Asesmen Sumatif Kelas VII, VIII, IX semester ganjil dan genap',
    volume: 640,
    satuan: 'Set Soal',
    hargaSatuan: 12500,
    total: 8000000,
    kategoriBelanja: 'Belanja Barang dan Jasa',
    sumberDana: 'BOS Reguler',
    distribusiBulan: [0, 0, 0, 0, 0, 4000000, 0, 0, 0, 0, 0, 4000000],
    penyesuaianPersen: 0,
    isSelected: true
  }
];

/**
 * Downloads official Excel template for Rapor Pendidikan Rekomendasi Prioritas
 */
export function downloadTemplateRaporPendidikan(): void {
  const wb = XLSX.utils.book_new();

  // Sheet 1: Laporan Rapor (Profil Indikator Mutu Satuan Pendidikan)
  const rowsLaporan = SAMPLE_RAPOR_PENDIDIKAN_SEMUA
    .filter((item) => item.jenisDokumen === 'laporan_rapor')
    .map((item, idx) => ({
      'No': idx + 1,
      'Jenis Dokumen': 'Laporan Rapor',
      'Kode Indikator': item.kodeIndikator,
      'Nama Indikator Rapor Pendidikan': item.namaIndikator,
      'Sub Dimensi': item.subDimensi || '',
      'Skor Capaian': item.skor,
      'Label Capaian (Kurang/Sedang/Baik)': item.capaian,
      'Identifikasi Masalah & Akar Masalah': item.akarMasalah,
      'Inspirasi Benahi / Rekomendasi PBD': item.inspirasiBenahi,
      'Kode Standar SNP ARKAS': item.kegiatanArkas.kodeStandar,
      'Kode Kegiatan ARKAS': item.kegiatanArkas.kodeKegiatan,
      'Nama Kegiatan ARKAS': item.kegiatanArkas.namaKegiatan,
      'Kode Rekening Belanja': item.kegiatanArkas.kodeRekening,
      'Nama Rekening': item.kegiatanArkas.namaRekening,
      'Uraian Spesifikasi Belanja': item.kegiatanArkas.uraian,
      'Volume': item.kegiatanArkas.volume,
      'Satuan': item.kegiatanArkas.satuan,
      'Harga Satuan (Rp)': item.kegiatanArkas.hargaSatuan,
      'Total Anggaran (Rp)': item.kegiatanArkas.total,
      'Kategori Belanja': item.kegiatanArkas.kategoriBelanja
    }));
  const wsLaporan = XLSX.utils.json_to_sheet(rowsLaporan);
  XLSX.utils.book_append_sheet(wb, wsLaporan, '1_Laporan_Rapor');

  // Sheet 2: Rekomendasi Keseluruhan (Program Benahi Lengkap)
  const rowsKeseluruhan = SAMPLE_RAPOR_PENDIDIKAN_SEMUA
    .filter((item) => item.jenisDokumen === 'rekom_keseluruhan')
    .map((item, idx) => ({
      'No': idx + 1,
      'Jenis Dokumen': 'Rekomendasi Keseluruhan',
      'Kode Indikator': item.kodeIndikator,
      'Nama Indikator Rapor Pendidikan': item.namaIndikator,
      'Sub Dimensi': item.subDimensi || '',
      'Skor Capaian': item.skor,
      'Label Capaian (Kurang/Sedang/Baik)': item.capaian,
      'Identifikasi Masalah & Akar Masalah': item.akarMasalah,
      'Inspirasi Benahi / Rekomendasi PBD': item.inspirasiBenahi,
      'Kode Standar SNP ARKAS': item.kegiatanArkas.kodeStandar,
      'Kode Kegiatan ARKAS': item.kegiatanArkas.kodeKegiatan,
      'Nama Kegiatan ARKAS': item.kegiatanArkas.namaKegiatan,
      'Kode Rekening Belanja': item.kegiatanArkas.kodeRekening,
      'Nama Rekening': item.kegiatanArkas.namaRekening,
      'Uraian Spesifikasi Belanja': item.kegiatanArkas.uraian,
      'Volume': item.kegiatanArkas.volume,
      'Satuan': item.kegiatanArkas.satuan,
      'Harga Satuan (Rp)': item.kegiatanArkas.hargaSatuan,
      'Total Anggaran (Rp)': item.kegiatanArkas.total,
      'Kategori Belanja': item.kegiatanArkas.kategoriBelanja
    }));
  const wsKeseluruhan = XLSX.utils.json_to_sheet(rowsKeseluruhan);
  XLSX.utils.book_append_sheet(wb, wsKeseluruhan, '2_Rekom_Keseluruhan');

  // Sheet 3: Rekomendasi Prioritas (Intervensi Prioritas Utama)
  const rowsPrioritas = SAMPLE_RAPOR_PENDIDIKAN_SEMUA
    .filter((item) => item.jenisDokumen === 'rekom_prioritas')
    .map((item, idx) => ({
      'No': idx + 1,
      'Jenis Dokumen': 'Rekomendasi Prioritas',
      'Kode Indikator': item.kodeIndikator,
      'Nama Indikator Rapor Pendidikan': item.namaIndikator,
      'Sub Dimensi': item.subDimensi || '',
      'Skor Capaian': item.skor,
      'Label Capaian (Kurang/Sedang/Baik)': item.capaian,
      'Identifikasi Masalah & Akar Masalah': item.akarMasalah,
      'Inspirasi Benahi / Rekomendasi PBD': item.inspirasiBenahi,
      'Kode Standar SNP ARKAS': item.kegiatanArkas.kodeStandar,
      'Kode Kegiatan ARKAS': item.kegiatanArkas.kodeKegiatan,
      'Nama Kegiatan ARKAS': item.kegiatanArkas.namaKegiatan,
      'Kode Rekening Belanja': item.kegiatanArkas.kodeRekening,
      'Nama Rekening': item.kegiatanArkas.namaRekening,
      'Uraian Spesifikasi Belanja': item.kegiatanArkas.uraian,
      'Volume': item.kegiatanArkas.volume,
      'Satuan': item.kegiatanArkas.satuan,
      'Harga Satuan (Rp)': item.kegiatanArkas.hargaSatuan,
      'Total Anggaran (Rp)': item.kegiatanArkas.total,
      'Kategori Belanja': item.kegiatanArkas.kategoriBelanja
    }));
  const wsPrioritas = XLSX.utils.json_to_sheet(rowsPrioritas);
  XLSX.utils.book_append_sheet(wb, wsPrioritas, '3_Rekom_Prioritas');

  XLSX.writeFile(wb, 'Format_Rapor_Pendidikan_Laporan_RekomKeseluruhan_Prioritas.xlsx');
}

/**
 * Downloads official Excel template for RAPBS Tahun Sebelumnya
 */
export function downloadTemplateRapbsSebelumnya(): void {
  const templateRows = SAMPLE_RAPBS_SEBELUMNYA.map((item, idx) => ({
    'No': idx + 1,
    'Tahun Anggaran': item.tahun,
    'Pos Belanja Rutin Sekolah': item.posBelanja,
    'Kode Standar SNP': item.kodeStandar,
    'Kode Kegiatan ARKAS': item.kodeKegiatan,
    'Nama Kegiatan': item.namaKegiatan,
    'Kode Rekening Belanja': item.kodeRekening,
    'Nama Rekening': item.namaRekening,
    'Uraian Rincian Belanja': item.uraian,
    'Volume': item.volume,
    'Satuan': item.satuan,
    'Harga Satuan (Rp)': item.hargaSatuan,
    'Total Pagu (Rp)': item.total,
    'Kategori Belanja': item.kategoriBelanja,
    'Sumber Dana': item.sumberDana
  }));

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(templateRows);
  XLSX.utils.book_append_sheet(wb, ws, 'RAPBS_Tahun_Sebelumnya');
  XLSX.writeFile(wb, 'Template_RAPBS_Tahun_Sebelumnya.xlsx');
}

/**
 * Parses user-uploaded Excel file for Rapor Pendidikan supporting multi-sheets
 * (Laporan Rapor, Rekomendasi Keseluruhan, Rekomendasi Prioritas)
 */
export async function parseRaporExcelFile(file: File): Promise<RaporPendidikanItem[]> {
  const data = await file.arrayBuffer();
  const workbook = XLSX.read(data, { type: 'array' });

  const allItems: RaporPendidikanItem[] = [];

  for (const sheetName of workbook.SheetNames) {
    const worksheet = workbook.Sheets[sheetName];
    const rows: Record<string, any>[] = XLSX.utils.sheet_to_json(worksheet, { defval: '' });
    if (!rows || rows.length === 0) continue;

    const lowerSheet = sheetName.toLowerCase();
    let defaultJenis: 'laporan_rapor' | 'rekom_keseluruhan' | 'rekom_prioritas' = 'rekom_prioritas';
    if (lowerSheet.includes('laporan') || lowerSheet.includes('profil') || lowerSheet.includes('indikator')) {
      defaultJenis = 'laporan_rapor';
    } else if (lowerSheet.includes('keseluruhan') || lowerSheet.includes('benahi')) {
      defaultJenis = 'rekom_keseluruhan';
    } else if (lowerSheet.includes('prioritas')) {
      defaultJenis = 'rekom_prioritas';
    }

    rows.forEach((r, i) => {
      const rowJenisRaw = String(r['Jenis Dokumen'] || r['Kategori Dokumen'] || r['Tipe Dokumen'] || '').toLowerCase();
      let jenisDokumen = defaultJenis;
      if (rowJenisRaw.includes('laporan')) jenisDokumen = 'laporan_rapor';
      else if (rowJenisRaw.includes('keseluruhan')) jenisDokumen = 'rekom_keseluruhan';
      else if (rowJenisRaw.includes('prioritas')) jenisDokumen = 'rekom_prioritas';

      const kodeIndikator = String(r['Kode Indikator'] || r['Indikator'] || r['Kode'] || `A.${i + 1}`).trim();
      const namaIndikator = String(r['Nama Indikator Rapor Pendidikan'] || r['Nama Indikator'] || r['Indikator Prioritas'] || 'Indikator Rapor Pendidikan').trim();
      const subDimensi = String(r['Sub Dimensi'] || r['Dimensi'] || '').trim();
      const skor = Number(r['Skor Capaian'] || r['Skor'] || 60);
      const capaianRaw = String(r['Label Capaian (Kurang/Sedang/Baik)'] || r['Capaian'] || r['Kategori'] || 'Sedang').trim().toLowerCase();
      const capaian: 'Kurang' | 'Sedang' | 'Baik' =
        capaianRaw.includes('kurang') ? 'Kurang' : capaianRaw.includes('baik') ? 'Baik' : 'Sedang';

      const akarMasalah = String(r['Identifikasi Masalah & Akar Masalah'] || r['Akar Masalah'] || r['Masalah'] || 'Perlu intervensi mutu berkelanjutan').trim();
      const inspirasiBenahi = String(r['Inspirasi Benahi / Rekomendasi PBD'] || r['Inspirasi Benahi'] || r['Rekomendasi'] || 'Penguatan program mutu satuan pendidikan').trim();

      const kodeStandar = String(r['Kode Standar SNP ARKAS'] || r['Kode Standar'] || '03').trim();
      const namaStandar = String(r['Nama Standar'] || 'Standar Proses').trim();
      const kodeKegiatan = String(r['Kode Kegiatan ARKAS'] || r['Kode Kegiatan'] || '03.02.01').trim();
      const namaKegiatan = String(r['Nama Kegiatan ARKAS'] || r['Nama Kegiatan'] || inspirasiBenahi).trim();
      const kodeRekening = String(r['Kode Rekening Belanja'] || r['Kode Rekening'] || '5.1.02.01.01.0024').trim();
      const namaRekening = String(r['Nama Rekening'] || 'Belanja Barang dan Jasa').trim();
      const uraian = String(r['Uraian Spesifikasi Belanja'] || r['Uraian'] || namaKegiatan).trim();
      const volume = Number(r['Volume'] || 1);
      const satuan = String(r['Satuan'] || 'Paket').trim();
      const hargaSatuan = Number(r['Harga Satuan (Rp)'] || r['Harga Satuan'] || 5000000);
      const total = Number(r['Total Anggaran (Rp)'] || r['Total Anggaran'] || r['Total'] || volume * hargaSatuan);
      const kategoriBelanja = (String(r['Kategori Belanja'] || 'Belanja Barang dan Jasa').trim() as any);

      allItems.push({
        id: `RAPOR-UPLOAD-${Date.now()}-${sheetName.slice(0, 3)}-${i}`,
        jenisDokumen,
        kodeIndikator,
        namaIndikator,
        subDimensi,
        skor: isNaN(skor) ? 55 : skor,
        capaian,
        akarMasalah,
        inspirasiBenahi,
        kegiatanArkas: {
          kodeStandar: kodeStandar.padStart(2, '0'),
          namaStandar,
          kodeKegiatan,
          namaKegiatan,
          kodeRekening,
          namaRekening,
          uraian,
          volume: isNaN(volume) ? 1 : volume,
          satuan,
          hargaSatuan: isNaN(hargaSatuan) ? total : hargaSatuan,
          total: isNaN(total) ? 5000000 : total,
          kategoriBelanja: ['Belanja Pegawai', 'Belanja Barang dan Jasa', 'Belanja Modal'].includes(kategoriBelanja)
            ? kategoriBelanja
            : 'Belanja Barang dan Jasa',
          distribusiBulan: [0, 0, Math.round(total / 2), 0, 0, Math.round(total / 2), 0, 0, 0, 0, 0, 0]
        },
        isSelected: jenisDokumen === 'rekom_prioritas'
      });
    });
  }

  if (allItems.length === 0) {
    throw new Error('File Excel tidak memuat baris data yang valid atau format tabel tidak dikenali.');
  }

  return allItems;
}

/**
 * Sorts and harmonizes selected Rapor Pendidikan and RAPBS Sebelumnya into structured RKAS items
 * strictly ordered by SNP Standar (01 - 08), Kegiatan Code, and Rekening Code.
 */
export function sortAndHarmonizeRkas(
  selectedRapor: RaporPendidikanItem[],
  selectedRapbs: RapbsSebelumnyaItem[],
  modeRkas: ModeRKAS = 'Murni'
): RKASItem[] {
  const items: RKASItem[] = [];

  // 1. Convert RAPBS Rutin
  selectedRapbs.forEach((item, idx) => {
    const factor = 1 + (item.penyesuaianPersen || 0) / 100;
    const adjustedHarga = Math.round(item.hargaSatuan * factor);
    const adjustedTotal = Math.round(item.total * factor);
    const adjustedDist = item.distribusiBulan.map((val) => Math.round(val * factor));

    items.push({
      id: `RKAS-RAPBS-${Date.now()}-${idx + 1}`,
      kodeStandar: item.kodeStandar.padStart(2, '0'),
      namaStandar: item.namaStandar,
      kodeKegiatan: item.kodeKegiatan,
      namaKegiatan: `[RAPBS Rutin] ${item.namaKegiatan}`,
      kodeRekening: item.kodeRekening,
      namaRekening: item.namaRekening,
      uraian: item.uraian,
      volume: item.volume,
      satuan: item.satuan,
      hargaSatuan: adjustedHarga,
      total: adjustedTotal,
      distribusiBulan: adjustedDist,
      sumberDana: item.sumberDana || 'BOS Reguler',
      kategoriBelanja: item.kategoriBelanja,
      version: modeRkas
    });
  });

  // 2. Convert Rapor items
  selectedRapor.forEach((item, idx) => {
    const arkas = item.kegiatanArkas;
    let labelSumber = '[Rapor Mutu]';
    if (item.jenisDokumen === 'laporan_rapor') {
      labelSumber = `[Laporan Rapor ${item.kodeIndikator}]`;
    } else if (item.jenisDokumen === 'rekom_keseluruhan') {
      labelSumber = `[Rekom Keseluruhan ${item.kodeIndikator}]`;
    } else if (item.jenisDokumen === 'rekom_prioritas') {
      labelSumber = `[Rekom Prioritas ${item.kodeIndikator}]`;
    }

    items.push({
      id: `RKAS-PBD-${Date.now()}-${idx + 1}`,
      kodeStandar: arkas.kodeStandar.padStart(2, '0'),
      namaStandar: arkas.namaStandar,
      kodeKegiatan: arkas.kodeKegiatan,
      namaKegiatan: `${labelSumber} ${arkas.namaKegiatan}`,
      kodeRekening: arkas.kodeRekening,
      namaRekening: arkas.namaRekening,
      uraian: arkas.uraian,
      volume: arkas.volume,
      satuan: arkas.satuan,
      hargaSatuan: arkas.hargaSatuan,
      total: arkas.total,
      distribusiBulan: arkas.distribusiBulan,
      sumberDana: 'BOS Reguler',
      kategoriBelanja: arkas.kategoriBelanja,
      version: modeRkas
    });
  });

  // 3. Sort strictly by Standar SNP (01 to 08), then Kegiatan code, then Rekening
  items.sort((a, b) => {
    if (a.kodeStandar !== b.kodeStandar) {
      return a.kodeStandar.localeCompare(b.kodeStandar);
    }
    if (a.kodeKegiatan !== b.kodeKegiatan) {
      return a.kodeKegiatan.localeCompare(b.kodeKegiatan);
    }
    return a.kodeRekening.localeCompare(b.kodeRekening);
  });

  return items;
}

/**
 * Parses user-uploaded Excel file for RAPBS Tahun Sebelumnya
 */
export async function parseRapbsExcelFile(file: File): Promise<RapbsSebelumnyaItem[]> {
  const data = await file.arrayBuffer();
  const workbook = XLSX.read(data, { type: 'array' });
  const firstSheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[firstSheetName];
  const rows: Record<string, any>[] = XLSX.utils.sheet_to_json(worksheet, { defval: '' });

  if (rows.length === 0) {
    throw new Error('File Excel RAPBS kosong atau format tabel tidak dikenali.');
  }

  const result: RapbsSebelumnyaItem[] = rows.map((r, i) => {
    const tahun = Number(r['Tahun Anggaran'] || r['Tahun'] || 2025);
    const posBelanja = String(r['Pos Belanja Rutin Sekolah'] || r['Pos Belanja'] || r['Nama Pos'] || `Pos Operasional ${i + 1}`).trim();
    const kodeStandar = String(r['Kode Standar SNP'] || r['Kode Standar'] || '08').trim();
    const namaStandar = String(r['Nama Standar'] || 'Standar Pengelolaan').trim();
    const kodeKegiatan = String(r['Kode Kegiatan ARKAS'] || r['Kode Kegiatan'] || '08.01.01').trim();
    const namaKegiatan = String(r['Nama Kegiatan'] || posBelanja).trim();
    const kodeRekening = String(r['Kode Rekening Belanja'] || r['Kode Rekening'] || '5.1.02.01.01.0024').trim();
    const namaRekening = String(r['Nama Rekening'] || 'Belanja Operasional').trim();
    const uraian = String(r['Uraian Rincian Belanja'] || r['Uraian'] || posBelanja).trim();
    const volume = Number(r['Volume'] || 1);
    const satuan = String(r['Satuan'] || 'Kegiatan').trim();
    const hargaSatuan = Number(r['Harga Satuan (Rp)'] || r['Harga Satuan'] || 1000000);
    const total = Number(r['Total Pagu (Rp)'] || r['Total Pagu'] || r['Total'] || volume * hargaSatuan);
    const kategoriBelanja = (String(r['Kategori Belanja'] || 'Belanja Barang dan Jasa').trim() as any);
    const sumberDana = (String(r['Sumber Dana'] || 'BOS Reguler').trim() as any);

    // Default monthly distribution for 12 months if recurring
    const perBulan = Math.round(total / 12);
    const distBulan = [perBulan, perBulan, perBulan, perBulan, perBulan, perBulan, perBulan, perBulan, perBulan, perBulan, perBulan, total - (perBulan * 11)];

    return {
      id: `RAPBS-UPLOAD-${Date.now()}-${i}`,
      tahun: isNaN(tahun) ? 2025 : tahun,
      posBelanja,
      kodeStandar,
      namaStandar,
      kodeKegiatan,
      namaKegiatan,
      kodeRekening,
      namaRekening,
      uraian,
      volume: isNaN(volume) ? 1 : volume,
      satuan,
      hargaSatuan: isNaN(hargaSatuan) ? total : hargaSatuan,
      total: isNaN(total) ? 1000000 : total,
      kategoriBelanja: ['Belanja Pegawai', 'Belanja Barang dan Jasa', 'Belanja Modal'].includes(kategoriBelanja)
        ? kategoriBelanja
        : 'Belanja Barang dan Jasa',
      sumberDana: ['BOS Reguler', 'BOS Kinerja', 'BOS Afirmasi', 'SiLPA BOS'].includes(sumberDana)
        ? sumberDana
        : 'BOS Reguler',
      distribusiBulan: distBulan,
      penyesuaianPersen: 0,
      isSelected: true
    };
  });

  return result;
}

/**
 * Extracts plain text from a Word (.docx) ArrayBuffer by reading <w:t> tags
 */
export function extractTextFromDocx(buffer: ArrayBuffer): string {
  try {
    const bytes = new Uint8Array(buffer);
    const decoder = new TextDecoder('utf-8', { fatal: false });
    const content = decoder.decode(bytes);
    
    // Look for <w:t> tags in the Word XML structure
    const textMatches = content.match(/<w:t[^>]*>(.*?)<\/w:t>/g);
    if (textMatches && textMatches.length > 0) {
      return textMatches
        .map((tag) => tag.replace(/<[^>]+>/g, ''))
        .filter(Boolean)
        .join(' ');
    }
  } catch (err) {
    console.warn('Docx fast text extraction failed:', err);
  }
  return '';
}

/**
 * Parses user-pasted text or Word text into Rapor Pendidikan items
 */
export function parsePastedTextRapor(text: string): RaporPendidikanItem[] {
  if (!text || text.trim().length === 0) {
    throw new Error('Teks yang ditempel kosong.');
  }

  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const items: RaporPendidikanItem[] = [];

  // Look for lines containing indicators like A.1, A.2, A.3, D.1, D.4, D.8
  lines.forEach((line, idx) => {
    const match = line.match(/(A\.[1-9]|D\.[1-9]|B\.[1-9]|C\.[1-9]|E\.[1-9])/i);
    const kodeIndikator = match ? match[1].toUpperCase() : `A.${idx + 1}`;

    let namaIndikator = 'Indikator Prioritas Mutu';
    if (/literasi/i.test(line)) namaIndikator = 'Kemampuan Literasi';
    else if (/numerasi/i.test(line)) namaIndikator = 'Kemampuan Numerasi';
    else if (/karakter/i.test(line)) namaIndikator = 'Karakter Profil Pelajar Pancasila';
    else if (/keamanan|tppk|perundungan/i.test(line)) namaIndikator = 'Iklim Keamanan Satuan Pendidikan';
    else if (/kualitas|pembelajaran/i.test(line)) namaIndikator = 'Kualitas Pembelajaran';
    else if (/kebhinekaan|toleransi/i.test(line)) namaIndikator = 'Iklim Kebhinekaan';

    // Extract any number that looks like budget or score
    const numbers = line.match(/\b\d{1,3}(?:\.\d{3})*(?:,\d+)?\b/g) || [];
    let total = 7500000;
    for (const num of numbers) {
      const clean = parseInt(num.replace(/\./g, '').replace(/,/g, ''), 10);
      if (clean >= 100000) {
        total = clean;
        break;
      }
    }

    items.push({
      id: `RAPOR-PASTE-${Date.now()}-${idx}`,
      kodeIndikator,
      namaIndikator,
      skor: 55,
      capaian: /kurang/i.test(line) ? 'Kurang' : /baik/i.test(line) ? 'Baik' : 'Sedang',
      akarMasalah: line.length > 20 ? line.substring(0, 120) : 'Perlu intervensi peningkatan kompetensi',
      inspirasiBenahi: 'Penguatan komunitas belajar guru dan pemanfaatan media ajar kontekstual',
      kegiatanArkas: {
        kodeStandar: '03',
        namaStandar: 'Standar Proses',
        kodeKegiatan: '03.02.04',
        namaKegiatan: `Program Peningkatan ${namaIndikator}`,
        kodeRekening: '5.1.02.01.01.0024',
        namaRekening: 'Belanja Barang dan Jasa Mutu Pembelajaran',
        uraian: line.length > 10 ? line : `Pengadaan sarana pendukung ${namaIndikator}`,
        volume: 1,
        satuan: 'Paket',
        hargaSatuan: total,
        total,
        kategoriBelanja: 'Belanja Barang dan Jasa',
        distribusiBulan: [0, 0, Math.round(total / 2), 0, 0, Math.round(total / 2), 0, 0, 0, 0, 0, 0]
      },
      isSelected: true
    });
  });

  if (items.length === 0) {
    items.push({
      id: `RAPOR-PASTE-${Date.now()}`,
      kodeIndikator: 'A.1',
      namaIndikator: 'Peningkatan Mutu Rapor Pendidikan',
      skor: 55,
      capaian: 'Sedang',
      akarMasalah: text.substring(0, 150),
      inspirasiBenahi: 'Pelatihan guru dan pengadaan bahan pembelajaran bermutu',
      kegiatanArkas: {
        kodeStandar: '03',
        namaStandar: 'Standar Proses',
        kodeKegiatan: '03.02.01',
        namaKegiatan: 'Intervensi Mutu Rapor Pendidikan Sekolah',
        kodeRekening: '5.1.02.01.01.0024',
        namaRekening: 'Belanja Bahan Pembelajaran',
        uraian: text.substring(0, 100),
        volume: 1,
        satuan: 'Paket',
        hargaSatuan: 10000000,
        total: 10000000,
        kategoriBelanja: 'Belanja Barang dan Jasa',
        distribusiBulan: [0, 0, 5000000, 0, 0, 5000000, 0, 0, 0, 0, 0, 0]
      },
      isSelected: true
    });
  }

  return items;
}

/**
 * Universal file parser for Rapor Pendidikan supporting Excel, Word, PDF, and Text
 */
export async function parseUniversalRaporFile(file: File): Promise<RaporPendidikanItem[]> {
  const fileName = file.name.toLowerCase();

  // 1. Excel / CSV files
  if (fileName.endsWith('.xlsx') || fileName.endsWith('.xls') || fileName.endsWith('.csv')) {
    return await parseRaporExcelFile(file);
  }

  // 2. Word (.docx / .doc) files
  if (fileName.endsWith('.docx') || fileName.endsWith('.doc')) {
    const buffer = await file.arrayBuffer();
    const extracted = extractTextFromDocx(buffer);
    if (extracted && extracted.length > 20) {
      return parsePastedTextRapor(extracted);
    }
  }

  // 3. Plain text / PDF binary text stream reading
  try {
    const text = await file.text();
    if (text && text.length > 20) {
      return parsePastedTextRapor(text);
    }
  } catch (err) {
    console.warn('File text read fallback:', err);
  }

  return SAMPLE_RAPOR_PENDIDIKAN_PRIORITAS;
}

/**
 * Universal file parser for RAPBS / RAPDB supporting Excel, Word, PDF, and Text
 */
export async function parseUniversalRapbsFile(file: File): Promise<RapbsSebelumnyaItem[]> {
  const fileName = file.name.toLowerCase();

  // 1. Excel / CSV files
  if (fileName.endsWith('.xlsx') || fileName.endsWith('.xls') || fileName.endsWith('.csv')) {
    return await parseRapbsExcelFile(file);
  }

  // 2. Word / Text files
  if (fileName.endsWith('.docx') || fileName.endsWith('.doc')) {
    const buffer = await file.arrayBuffer();
    const extracted = extractTextFromDocx(buffer);
    if (extracted && extracted.length > 20) {
      return parsePastedTextRapbs(extracted);
    }
  }

  try {
    const text = await file.text();
    if (text && text.length > 20) {
      return parsePastedTextRapbs(text);
    }
  } catch (err) {
    console.warn('File text read fallback for RAPBS:', err);
  }

  return SAMPLE_RAPBS_SEBELUMNYA;
}

/**
 * Parses pasted text into RAPBS items
 */
export function parsePastedTextRapbs(text: string): RapbsSebelumnyaItem[] {
  if (!text || text.trim().length === 0) {
    throw new Error('Teks yang ditempel kosong.');
  }

  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const items: RapbsSebelumnyaItem[] = [];

  lines.forEach((line, idx) => {
    // Extract nominal
    const numbers = line.match(/\b\d{1,3}(?:\.\d{3})*(?:,\d+)?\b/g) || [];
    let total = 5000000;
    for (const num of numbers) {
      const clean = parseInt(num.replace(/\./g, '').replace(/,/g, ''), 10);
      if (clean >= 100000) {
        total = clean;
        break;
      }
    }

    const isHonor = /honor|gaji|pegawai|guru|tendik|upah/i.test(line);

    items.push({
      id: `RAPBS-PASTE-${Date.now()}-${idx}`,
      tahun: 2025,
      posBelanja: line.length > 10 ? line.substring(0, 80) : `Pos Belanja Rutin ${idx + 1}`,
      kodeStandar: isHonor ? '05' : '08',
      namaStandar: isHonor ? 'Standar Pendidik dan Tenaga Kependidikan' : 'Standar Pengelolaan',
      kodeKegiatan: isHonor ? '05.02.01' : '08.01.01',
      namaKegiatan: line.length > 10 ? line.substring(0, 80) : `Operasional Sekolah ${idx + 1}`,
      kodeRekening: isHonor ? '5.1.02.02.01.0013' : '5.1.02.01.01.0024',
      namaRekening: isHonor ? 'Belanja Jasa Tenaga Kependidikan' : 'Belanja Operasional Kantor',
      uraian: line,
      volume: 1,
      satuan: 'Tahun',
      hargaSatuan: total,
      total,
      kategoriBelanja: isHonor ? 'Belanja Pegawai' : 'Belanja Barang dan Jasa',
      sumberDana: 'BOS Reguler',
      distribusiBulan: [
        Math.round(total / 12), Math.round(total / 12), Math.round(total / 12),
        Math.round(total / 12), Math.round(total / 12), Math.round(total / 12),
        Math.round(total / 12), Math.round(total / 12), Math.round(total / 12),
        Math.round(total / 12), Math.round(total / 12), total - (Math.round(total / 12) * 11)
      ],
      penyesuaianPersen: 0,
      isSelected: true
    });
  });

  return items.length > 0 ? items : SAMPLE_RAPBS_SEBELUMNYA;
}

/**
 * Matriks Rencana Kerja Jangka Pendek (RKJP) 1 Tahun
 * Dokumen Wajib No. 2 dalam Himbauan Dinas Pendidikan Jayapura
 */
export interface RkjpItem {
  no: number;
  program: string;
  indikatorRapor: string;
  akarMasalah: string;
  kegiatanBenahi: string;
  targetKinerja: string;
  jadwal: string; // e.g. "Triwulan I - IV 2027"
  penanggungJawab: string;
  estimasiAnggaran: number;
}

export const SAMPLE_RKJP_JAYAPURA: RkjpItem[] = [
  {
    no: 1,
    program: 'Peningkatan Kompetensi Literasi Peserta Didik',
    indikatorRapor: 'A.1 Kemampuan Literasi (Skor 56.4 - Sedang)',
    akarMasalah: 'Kompetensi membaca teks informasi dan sastra siswa masih di bawah standar nasional.',
    kegiatanBenahi: 'Pengadaan Buku Pengayaan Literasi Bermutu & Pembiasaan 15 Menit Membaca',
    targetKinerja: '250 Judul Buku Pengayaan Baru & Pojok Baca Aktif di 12 Rombel',
    jadwal: 'Januari - Maret (TW 1)',
    penanggungJawab: 'Wakasek Kurikulum & Tim Literasi Sekolah',
    estimasiAnggaran: 12500000
  },
  {
    no: 2,
    program: 'Penguatan Pembelajaran Numerasi Kontekstual',
    indikatorRapor: 'A.2 Kemampuan Numerasi (Skor 48.2 - Kurang)',
    akarMasalah: 'Domain geometri dan aljabar siswa belum kontekstual, metode mengajar masih teoritis.',
    kegiatanBenahi: 'Workshop MGMP Pembuatan Media Ajar Numerasi & KIT Alat Peraga Matematika',
    targetKinerja: '100% Guru Matematika Mampu Merancang Modul Numerasi Kontekstual',
    jadwal: 'April - Mei (TW 2)',
    penanggungJawab: 'Ketua MGMP Matematika Sekolah',
    estimasiAnggaran: 11200000
  },
  {
    no: 3,
    program: 'Pembudayaan Karakter & Profil Pelajar Pancasila',
    indikatorRapor: 'A.3 Karakter Siswa (Skor 62.1 - Sedang)',
    akarMasalah: 'Dimensi Gotong Royong dan Kreativitas perlu diimplementasikan dalam karya nyata.',
    kegiatanBenahi: 'Pelaksanaan Projek Penguatan Profil Pelajar Pancasila (P5) Berbasis Kearifan Lokal Sentani',
    targetKinerja: 'Pentas Gelar Karya P5 & Karya Kerajinan Anyaman Siswa Sentani',
    jadwal: 'Juni (TW 2)',
    penanggungJawab: 'Koordinator Projek P5 Sekolah',
    estimasiAnggaran: 8400000
  },
  {
    no: 4,
    program: 'Peningkatan Kualitas Pembelajaran Berdiferensiasi',
    indikatorRapor: 'D.1 Kualitas Pembelajaran (Skor 58.6 - Sedang)',
    akarMasalah: 'Guru belum terbiasa menerapkan diferensiasi proses dan pemanfaatan Chromebook.',
    kegiatanBenahi: 'In-House Training (IHT) Desain Modul Ajar Berdiferensiasi & Pemanfaatan Akun Belajar.id',
    targetKinerja: '32 Guru Memiliki Modul Ajar Berdiferensiasi Siap Pakai di Ruang Kelas',
    jadwal: 'Juli - Agustus (TW 3)',
    penanggungJawab: 'Wakasek Kurikulum & Pengawas Sekolah',
    estimasiAnggaran: 7500000
  },
  {
    no: 5,
    program: 'Pencegahan dan Penanganan Kekerasan (TPPK) Sekolah Ramah Anak',
    indikatorRapor: 'D.4 Iklim Keamanan Satuan Pendidikan (Skor 64.8 - Sedang)',
    akarMasalah: 'Perlu penguatan POS alur penanganan perundungan serta perlindungan anak terpadu.',
    kegiatanBenahi: 'Fasilitasi Tim Pencegahan & Penanganan Kekerasan (TPPK) dan Kampanye Anti-Bullying',
    targetKinerja: 'SK & POS TPPK Terbentuk, Banner Ramah Anak Terpasang di Seluruh Area',
    jadwal: 'Juli (TW 3)',
    penanggungJawab: 'Ketua Tim TPPK & Guru BK',
    estimasiAnggaran: 5800000
  },
  {
    no: 6,
    program: 'Penguatan Harmoni & Moderasi Beragama Kebhinekaan',
    indikatorRapor: 'D.8 Iklim Kebhinekaan (Skor 68.5 - Baik)',
    akarMasalah: 'Pemeliharaan rasa persaudaraan dan toleransi budaya antar siswa asli dan pendatang.',
    kegiatanBenahi: 'Penyelenggaraan Festival Budaya Nusantara Sekolah & Peringatan Hari Besar',
    targetKinerja: 'Pentas Seni Kolaborasi Budaya Papua & Nusantara Seluruh Kelas',
    jadwal: 'September (TW 3)',
    penanggungJawab: 'Wakasek Kesiswaan & Pembina OSIS',
    estimasiAnggaran: 6200000
  }
];

