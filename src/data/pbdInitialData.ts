/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { RaporPendidikanItem, RapbsSebelumnyaItem } from '../types';
import * as XLSX from 'xlsx';

export const SAMPLE_RAPOR_PENDIDIKAN_PRIORITAS: RaporPendidikanItem[] = [
  {
    id: 'RAPOR-01',
    kodeIndikator: 'A.1',
    namaIndikator: 'Kemampuan Literasi',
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
    id: 'RAPOR-02',
    kodeIndikator: 'A.2',
    namaIndikator: 'Kemampuan Numerasi',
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
    id: 'RAPOR-03',
    kodeIndikator: 'A.3',
    namaIndikator: 'Karakter (Profil Pelajar Pancasila)',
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
    id: 'RAPOR-04',
    kodeIndikator: 'D.1',
    namaIndikator: 'Kualitas Pembelajaran',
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
    id: 'RAPOR-05',
    kodeIndikator: 'D.4',
    namaIndikator: 'Iklim Keamanan Satuan Pendidikan',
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
  {
    id: 'RAPOR-06',
    kodeIndikator: 'D.8',
    namaIndikator: 'Iklim Kebhinekaan',
    skor: 68.5,
    capaian: 'Baik',
    akarMasalah: 'Pemeliharaan harmoni keberagaman dan toleransi sosial antar peserta didik dari berbagai latar belakang budaya.',
    inspirasiBenahi: 'Penyelenggaraan festival budaya Nusantara & penguatan persaudaraan antar paguyuban siswa di sekolah.',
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
  }
];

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
  const templateRows = SAMPLE_RAPOR_PENDIDIKAN_PRIORITAS.map((item, idx) => ({
    'No': idx + 1,
    'Kode Indikator': item.kodeIndikator,
    'Nama Indikator Rapor Pendidikan': item.namaIndikator,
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

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(templateRows);
  XLSX.utils.book_append_sheet(wb, ws, 'Rekomendasi_Prioritas_PBD');
  XLSX.writeFile(wb, 'Template_Rapor_Pendidikan_Rekomendasi_Prioritas.xlsx');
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
 * Parses user-uploaded Excel file for Rapor Pendidikan Rekomendasi Prioritas
 */
export async function parseRaporExcelFile(file: File): Promise<RaporPendidikanItem[]> {
  const data = await file.arrayBuffer();
  const workbook = XLSX.read(data, { type: 'array' });
  const firstSheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[firstSheetName];
  const rows: Record<string, any>[] = XLSX.utils.sheet_to_json(worksheet, { defval: '' });

  if (rows.length === 0) {
    throw new Error('File Excel kosong atau format tabel tidak dikenali.');
  }

  const result: RaporPendidikanItem[] = rows.map((r, i) => {
    // Dynamic column matching for diverse teacher inputs
    const kodeIndikator = String(r['Kode Indikator'] || r['Indikator'] || r['Kode'] || `A.${i + 1}`).trim();
    const namaIndikator = String(r['Nama Indikator Rapor Pendidikan'] || r['Nama Indikator'] || r['Indikator Prioritas'] || 'Indikator Prioritas Rapor').trim();
    const skor = Number(r['Skor Capaian'] || r['Skor'] || 60);
    const capaianRaw = String(r['Label Capaian (Kurang/Sedang/Baik)'] || r['Capaian'] || r['Kategori'] || 'Sedang').trim().toLowerCase();
    const capaian: 'Kurang' | 'Sedang' | 'Baik' =
      capaianRaw.includes('kurang') ? 'Kurang' : capaianRaw.includes('baik') ? 'Baik' : 'Sedang';

    const akarMasalah = String(r['Identifikasi Masalah & Akar Masalah'] || r['Akar Masalah'] || r['Masalah'] || 'Perlu peningkatan capaian pembelajaran').trim();
    const inspirasiBenahi = String(r['Inspirasi Benahi / Rekomendasi PBD'] || r['Inspirasi Benahi'] || r['Rekomendasi'] || 'Penguatan kegiatan pembelajaran').trim();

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

    return {
      id: `RAPOR-UPLOAD-${Date.now()}-${i}`,
      kodeIndikator,
      namaIndikator,
      skor: isNaN(skor) ? 55 : skor,
      capaian,
      akarMasalah,
      inspirasiBenahi,
      kegiatanArkas: {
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
        total: isNaN(total) ? 5000000 : total,
        kategoriBelanja: ['Belanja Pegawai', 'Belanja Barang dan Jasa', 'Belanja Modal'].includes(kategoriBelanja)
          ? kategoriBelanja
          : 'Belanja Barang dan Jasa',
        distribusiBulan: [0, 0, Math.round(total / 2), 0, 0, Math.round(total / 2), 0, 0, 0, 0, 0, 0]
      },
      isSelected: true
    };
  });

  return result;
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

