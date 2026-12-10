/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { SchoolProfile, RKASItem, BKUTransaction, MergedGroup } from '../types';

export const INITIAL_SCHOOL_PROFILE: SchoolProfile = {
  npsn: '60300163',
  namaSekolah: 'SMP NEGERI 7 SENTANI',
  jenjang: 'SMP',
  alamat: 'Jl. BTN Sosial BPD Gunung',
  kelurahan: 'Hinekombe',
  kecamatan: 'Sentani',
  kabupaten: 'Kab. Jayapura',
  provinsi: 'Papua',
  kodePos: '99352',
  telepon: '(021) 9077-1027',
  email: 'info@spenjusentani.sch.id',
  kopSuratDinas: 'PEMERINTAH KABUPATEN JAYAPURA\nDINAS PENDIDIKAN',
  kopSuratSekolah: 'UPTD SATUAN PENDIDIKAN FORMAL SMP NEGERI 7 SENTANI',
  kepalaSekolah: {
    nama: 'Maikel Paul Wally, S.Pd',
    nip: '19781223 200312 1 006',
    jabatan: 'Kepala Sekolah',
    pangkat: 'Pembina / IV.a',
    noHpWa: '0812-4829-1082'
  },
  bendaharaBos: {
    nama: 'Rahel Natalia Done, S.Pd',
    nip: '19881227 2024190 2 036',
    jabatan: 'Bendahara BOSP',
    pangkat: 'Penata Muda / III.a',
    noHpWa: '0812-4036-9961',
    statusKepegawaian: 'PNS'
  },
  komiteSekolah: {
    nama: 'Simon Suebu, S.Sos',
    jabatan: 'Ketua Komite SMP Negeri 7 Sentani',
    pekerjaan: 'Tokoh Masyarakat / Pemerhati Pendidikan',
    alamat: 'Sentani, Kab. Jayapura',
    noHpWa: '0813-4421-9988'
  },
  pemegangBarang: {
    nama: 'Joice Dike, S.Pd',
    nip: '------',
    jabatan: 'Pengurus / Pemegang Barang'
  },
  rekeningBank: {
    namaBank: 'Bank Papua (Bank Pembangunan Daerah Papua)',
    cabang: 'KCP Sentani',
    noRekening: '0023489102001',
    atasNama: 'BOS SMP NEGERI 7 SENTANI'
  },
  tahunAnggaran: 2026,
  nomorWhatsAppKepsek: '0812-4829-1082',
  nomorWhatsAppBendahara: '0812-4036-9961',
  nomorWhatsAppKomite: '0813-4421-9988',
  skBendahara: {
    nomorSk: '421.3 / ...... / ...... / 2026',
    tanggalSk: '2026-01-05',
    tmtBerlaku: '2026-01-01',
    pejabatPenetap: 'Kepala SMP Negeri 7 Sentani',
    statusAsn: 'PNS'
  },
  paguAnggaran: {
    tahunAnggaran: 2026,
    jumlahSiswa: 180,
    unitCostPerSiswa: 1160000,
    paguBosReguler: 208800000,
    paguBosKinerja: 0,
    paguBosAfirmasi: 0,
    silpaTahunLalu: 0,
    totalPaguDefinitif: 208800000,
    persentaseTahap1: 50,
    nominalTahap1: 104400000,
    persentaseTahap2: 50,
    nominalTahap2: 104400000,
    nomorSuratKeputusan: '421.3 / 028 / SK-PAGU / DISDIK / 2026',
    tanggalPenetapan: '2026-01-08',
    tempatPenetapan: 'Sentani'
  }
};

export const INITIAL_RKAS_ITEMS: RKASItem[] = [
  // 1. Standar Kompetensi Lulusan (01)
  {
    id: 'RKAS-01',
    kodeStandar: '01',
    namaStandar: 'Standar Kompetensi Lulusan',
    kodeKegiatan: '01.03.02',
    namaKegiatan: 'Pelaksanaan Uji Coba Asesmen Standarisasi Pendidikan Daerah (Try Out)',
    kodeRekening: '5.1.02.01.01.0026',
    namaRekening: 'Belanja Penggandaan Bahan Ujian/Tes',
    uraian: 'Fotocopy Naskah Soal & Lembar Jawab Try Out Kelas IX (180 Siswa x 4 Mapel)',
    volume: 720,
    satuan: 'Set Soal',
    hargaSatuan: 12500,
    total: 9000000,
    distribusiBulan: [0, 4500000, 4500000, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    sumberDana: 'BOS Reguler',
    kategoriBelanja: 'Belanja Barang dan Jasa'
  },

  // 2. Standar Isi (02)
  {
    id: 'RKAS-02',
    kodeStandar: '02',
    namaStandar: 'Standar Isi',
    kodeKegiatan: '02.01.01',
    namaKegiatan: 'Penyusunan Kurikulum Operasional Satuan Pendidikan (KOSP)',
    kodeRekening: '5.1.02.01.01.0052',
    namaRekening: 'Belanja Makanan dan Minuman Rapat',
    uraian: 'Konsumsi Rapat Review & Validasi KOSP (30 Guru x 2 Kali Kegiatan)',
    volume: 60,
    satuan: 'Kotak',
    hargaSatuan: 35000,
    total: 2100000,
    distribusiBulan: [0, 0, 0, 0, 0, 2100000, 0, 0, 0, 0, 0, 0],
    sumberDana: 'BOS Reguler',
    kategoriBelanja: 'Belanja Barang dan Jasa'
  },

  // 3. Standar Proses (03)
  {
    id: 'RKAS-03',
    kodeStandar: '03',
    namaStandar: 'Standar Proses',
    kodeKegiatan: '03.02.04',
    namaKegiatan: 'Pengadaan Bahan Praktik dan Pembelajaran IPA Siswa',
    kodeRekening: '5.1.02.01.01.0036',
    namaRekening: 'Belanja Alat Praktik Siswa',
    uraian: 'Magnet U & Batang Alnico serta KIT Listrik Praktikum Fisika SMP',
    volume: 4,
    satuan: 'Paket Lab',
    hargaSatuan: 2200000,
    total: 8800000,
    distribusiBulan: [0, 0, 8800000, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    sumberDana: 'BOS Reguler',
    kategoriBelanja: 'Belanja Barang dan Jasa'
  },
  {
    id: 'RKAS-04',
    kodeStandar: '03',
    namaStandar: 'Standar Proses',
    kodeKegiatan: '03.05.01',
    namaKegiatan: 'Penyediaan Alat Tulis Kantor dan Bahan Cetak Kegiatan Belajar Mengajar',
    kodeRekening: '5.1.02.01.01.0024',
    namaRekening: 'Belanja Alat Tulis Kantor',
    uraian: 'Kertas HVS A4/F4 75gr PaperOne, Spidol Snowman Boardmarker, Tinta Printer',
    volume: 120,
    satuan: 'Rim/Paket',
    hargaSatuan: 125000,
    total: 15000000,
    distribusiBulan: [3000000, 0, 3000000, 0, 3000000, 0, 3000000, 0, 3000000, 0, 0, 0],
    sumberDana: 'BOS Reguler',
    kategoriBelanja: 'Belanja Barang dan Jasa'
  },

  // 4. Standar Pendidik dan Tenaga Kependidikan (PTK) (05) - Honorarium (<50%)
  {
    id: 'RKAS-05',
    kodeStandar: '05',
    namaStandar: 'Standar Pendidik dan Tenaga Kependidikan',
    kodeKegiatan: '05.02.01',
    namaKegiatan: 'Pembayaran Honorarium Guru Honorer / Non-ASN Terdaftar Dapodik',
    kodeRekening: '5.1.02.02.01.0003',
    namaRekening: 'Belanja Honorarium Guru Tidak Tetap (GTT)',
    uraian: 'Honorarium 4 Orang Guru Non-ASN @ Rp 1.250.000 per bulan selama 12 bulan',
    volume: 48,
    satuan: 'Orang / Bulan',
    hargaSatuan: 1250000,
    total: 60000000,
    distribusiBulan: [5000000, 5000000, 5000000, 5000000, 5000000, 5000000, 5000000, 5000000, 5000000, 5000000, 5000000, 5000000],
    sumberDana: 'BOS Reguler',
    kategoriBelanja: 'Belanja Pegawai'
  },
  {
    id: 'RKAS-06',
    kodeStandar: '05',
    namaStandar: 'Standar Pendidik dan Tenaga Kependidikan',
    kodeKegiatan: '05.02.02',
    namaKegiatan: 'Pembayaran Honorarium Petugas Kebersihan & Tenaga Kependidikan Honorer',
    kodeRekening: '5.1.02.02.01.0005',
    namaRekening: 'Belanja Jasa Tenaga Kebersihan & Keamanan Sekolah',
    uraian: 'Honorarium 2 Orang Penjaga Sekolah & Kebersihan @ Rp 850.000 x 12 bulan',
    volume: 24,
    satuan: 'Orang / Bulan',
    hargaSatuan: 850000,
    total: 20400000,
    distribusiBulan: [1700000, 1700000, 1700000, 1700000, 1700000, 1700000, 1700000, 1700000, 1700000, 1700000, 1700000, 1700000],
    sumberDana: 'BOS Reguler',
    kategoriBelanja: 'Belanja Pegawai'
  },

  // 5. Standar Sarana dan Prasarana (06) - Modal & Pemeliharaan
  {
    id: 'RKAS-07',
    kodeStandar: '06',
    namaStandar: 'Standar Sarana dan Prasarana',
    kodeKegiatan: '06.03.01',
    namaKegiatan: 'Pengadaan Laptop Chromebook untuk Mendukung Asesmen Nasional (ANBK)',
    kodeRekening: '5.2.02.05.01.0005',
    namaRekening: 'Belanja Modal Peralatan Komputer - Laptop Chromebook',
    uraian: 'Pengadaan 4 Unit Laptop Chromebook 14" Siswa Spek Kemendikbudristek',
    volume: 4,
    satuan: 'Unit',
    hargaSatuan: 7200000,
    total: 28800000,
    distribusiBulan: [0, 28800000, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    sumberDana: 'BOS Reguler',
    kategoriBelanja: 'Belanja Modal'
  },
  {
    id: 'RKAS-08',
    kodeStandar: '06',
    namaStandar: 'Standar Sarana dan Prasarana',
    kodeKegiatan: '06.03.02',
    namaKegiatan: 'Pengadaan LCD Proyektor HDMI Ruang Multimedia',
    kodeRekening: '5.2.02.08.01.0001',
    namaRekening: 'Belanja Modal Pengadaan Proyektor / Infocus',
    uraian: 'LCD Proyektor 3800 Lumens HDMI + Layar Tripod Screen 70 inch',
    volume: 2,
    satuan: 'Unit',
    hargaSatuan: 6150000,
    total: 12300000,
    distribusiBulan: [0, 0, 12300000, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    sumberDana: 'BOS Reguler',
    kategoriBelanja: 'Belanja Modal'
  },
  {
    id: 'RKAS-09',
    kodeStandar: '06',
    namaStandar: 'Standar Sarana dan Prasarana',
    kodeKegiatan: '06.01.02',
    namaKegiatan: 'Pemeliharaan Ringan Ruang Kelas dan Pengecatan Dinding',
    kodeRekening: '5.1.02.01.01.0031',
    namaRekening: 'Belanja Bahan Material Pemeliharaan Gedung',
    uraian: 'Pembelian Cat Tembok 25kg, Kuas Roll, Amplas, dan Semen Tambal Retak',
    volume: 1,
    satuan: 'Paket Pekerjaan',
    hargaSatuan: 5500000,
    total: 5500000,
    distribusiBulan: [0, 0, 0, 0, 5500000, 0, 0, 0, 0, 0, 0, 0],
    sumberDana: 'BOS Reguler',
    kategoriBelanja: 'Belanja Barang dan Jasa'
  },

  // 6. Standar Pengelolaan (07) - Operasional Langganan Daya & Jasa
  {
    id: 'RKAS-10',
    kodeStandar: '07',
    namaStandar: 'Standar Pengelolaan',
    kodeKegiatan: '07.02.01',
    namaKegiatan: 'Langganan Akses Internet Sekolah Fiber Optik Dedicated 50 Mbps',
    kodeRekening: '5.1.02.02.01.0063',
    namaRekening: 'Belanja Kawat/Faksimili/Internet/TV Berlangganan',
    uraian: 'Biaya Berlangganan Internet Sekolah Rp 650.000 per bulan selama 12 bulan',
    volume: 12,
    satuan: 'Bulan',
    hargaSatuan: 650000,
    total: 7800000,
    distribusiBulan: [650000, 650000, 650000, 650000, 650000, 650000, 650000, 650000, 650000, 650000, 650000, 650000],
    sumberDana: 'BOS Reguler',
    kategoriBelanja: 'Belanja Barang dan Jasa'
  },
  {
    id: 'RKAS-11',
    kodeStandar: '07',
    namaStandar: 'Standar Pengelolaan',
    kodeKegiatan: '07.03.01',
    namaKegiatan: 'Pengadaan Bahan Pembersih dan Sanitasi Toilet Siswa',
    kodeRekening: '5.1.02.01.01.0030',
    namaRekening: 'Belanja Bahan Pembersih dan Alat Kebersihan',
    uraian: 'Karbol 4L, Sabun Cuci Tangan Jerigen, Sapu Ijuk, Tempat Sampah',
    volume: 4,
    satuan: 'Triwulan',
    hargaSatuan: 1400000,
    total: 5600000,
    distribusiBulan: [1400000, 0, 0, 1400000, 0, 0, 1400000, 0, 0, 1400000, 0, 0],
    sumberDana: 'BOS Reguler',
    kategoriBelanja: 'Belanja Barang dan Jasa'
  },

  // 7. BOS Kinerja (Program Peningkatan Mutu Digital)
  {
    id: 'RKAS-12',
    kodeStandar: '03',
    namaStandar: 'Standar Proses (BOS Kinerja)',
    kodeKegiatan: '03.09.01',
    namaKegiatan: 'Pelatihan Literasi Digital & Pembuatan Media Ajar Berbasis Canva Pro Guru',
    kodeRekening: '5.1.02.02.01.0026',
    namaRekening: 'Belanja Jasa Narasumber / Tenaga Ahli Pelatihan',
    uraian: 'Honorarium Narasumber Nasional & Modul Pelatihan Interaktif',
    volume: 1,
    satuan: 'Paket Kegiatan',
    hargaSatuan: 25000000,
    total: 25000000,
    distribusiBulan: [0, 0, 0, 0, 0, 0, 0, 0, 25000000, 0, 0, 0],
    sumberDana: 'BOS Kinerja',
    kategoriBelanja: 'Belanja Barang dan Jasa'
  }
];

export const INITIAL_MERGED_GROUPS: MergedGroup[] = [
  {
    id: 'GRP-BPU-04',
    noBukti: 'BPU-04/III/2026',
    tanggal: '2026-03-18',
    bulan: 3,
    uraianGabungan: 'Belanja Gabungan Pengadaan Alat Praktik IPA & KIT Listrik Laboratorium (Toko Media Edukasi)',
    totalKredit: 8800000,
    sumberDana: 'BOS Reguler',
    childTransactionIds: ['BKU-11', 'BKU-12', 'BKU-13'],
    createdAt: '2026-03-18T10:30:00.000Z'
  }
];

export const INITIAL_BKU_TRANSACTIONS: BKUTransaction[] = [
  // 1. Salur Tahap 1 BOS Reguler ke Bank
  {
    id: 'BKU-01',
    noBukti: 'KASDA-01/I/2026',
    tanggal: '2026-01-12',
    bulan: 1,
    kodeRekening: '4.1.04.01.01.0001',
    namaRekening: 'Pendapatan DAK Non Fisik - BOSP Reguler Tahap I',
    uraian: 'Penerimaan Penyaluran Dana BOS Reguler Tahap I Tahun 2026 dari RKUD Kas Daerah Provinsi',
    debet: 110000000,
    kredit: 0,
    saldo: 110000000,
    bukuType: 'Bank',
    sumberDana: 'BOS Reguler',
    keterangan: 'Transfer SPM No. 00492/BOSP/2026'
  },
  // 2. Tarik Tunai Bank ke Kas Brankas
  {
    id: 'BKU-02',
    noBukti: 'TARIK-01/I/2026',
    tanggal: '2026-01-15',
    bulan: 1,
    kodeRekening: '1.1.01.01.01.0001',
    namaRekening: 'Kas di Bendahara Pengeluaran (Tarik Tunai)',
    uraian: 'Penarikan Uang Tunai dari Rekening Bank BJB untuk Operasional Kas Kecil Sekolah',
    debet: 0,
    kredit: 15000000,
    saldo: 95000000,
    bukuType: 'Pindah Kas',
    sumberDana: 'BOS Reguler',
    keterangan: 'Cek No. BJB-981023'
  },
  // 3. Penerimaan Kas Tunai dari Penarikan Bank
  {
    id: 'BKU-03',
    noBukti: 'TARIK-01/I/2026',
    tanggal: '2026-01-15',
    bulan: 1,
    kodeRekening: '1.1.01.01.01.0001',
    namaRekening: 'Kas di Bendahara Pengeluaran (Penerimaan Tunai)',
    uraian: 'Penerimaan Uang Tunai di Brankas dari Penarikan Cek Bank BJB No. BJB-981023',
    debet: 15000000,
    kredit: 0,
    saldo: 15000000,
    bukuType: 'Tunai',
    sumberDana: 'BOS Reguler'
  },
  // 4. Belanja ATK & Kertas HVS (Tunai)
  {
    id: 'BKU-04',
    noBukti: 'BPU-01/I/2026',
    tanggal: '2026-01-20',
    bulan: 1,
    kodeKegiatan: '03.05.01',
    kodeRekening: '5.1.02.01.01.0024',
    namaRekening: 'Belanja Alat Tulis Kantor',
    uraian: 'Pembelian 25 Rim Kertas HVS A4 & 10 Rim F4 75gr Toko Buku Cahaya Mandiri',
    debet: 0,
    kredit: 2080000,
    saldo: 12920000,
    bukuType: 'Tunai',
    sumberDana: 'BOS Reguler',
    penerima: 'Toko Cahaya Mandiri (H. Sudrajat)',
    pajakList: [
      {
        jenisPajak: 'PPN',
        dpp: 1873874,
        persen: 11,
        nominal: 206126,
        status: 'Sudah Disetor',
        idBilling: '012948219034',
        ntpn: '98C4F1A882901B34',
        tanggalSetor: '2026-01-25'
      }
    ]
  },
  // 5. Belanja Bahan Pembersih & Sanitasi (Tunai)
  {
    id: 'BKU-05',
    noBukti: 'BPU-02/I/2026',
    tanggal: '2026-01-25',
    bulan: 1,
    kodeKegiatan: '07.03.01',
    kodeRekening: '5.1.02.01.01.0030',
    namaRekening: 'Belanja Bahan Pembersih dan Alat Kebersihan',
    uraian: 'Pembelian Karbol Wangi 4L, Sabun Cuci Tangan, dan Sapu Ijuk Toilet Siswa',
    debet: 0,
    kredit: 1400000,
    saldo: 11520000,
    bukuType: 'Tunai',
    sumberDana: 'BOS Reguler',
    penerima: 'UD Berkah Bersih'
  },
  // 6. Belanja Internet Januari (Transfer Bank CMS)
  {
    id: 'BKU-06',
    noBukti: 'TRF-01/I/2026',
    tanggal: '2026-01-28',
    bulan: 1,
    kodeKegiatan: '07.02.01',
    kodeRekening: '5.1.02.02.01.0063',
    namaRekening: 'Belanja Kawat/Faksimili/Internet/TV Berlangganan',
    uraian: 'Pembayaran Tagihan Langganan Internet Sekolah Fiber Optik Bulan Januari 2026 (PT Telkom)',
    debet: 0,
    kredit: 650000,
    saldo: 94350000,
    bukuType: 'Bank',
    sumberDana: 'BOS Reguler',
    penerima: 'PT Telkom Indonesia'
  },
  // 7. Honor Guru Non-ASN Bulan Januari (Tunai)
  {
    id: 'BKU-07',
    noBukti: 'HONOR-01/I/2026',
    tanggal: '2026-01-31',
    bulan: 1,
    kodeKegiatan: '05.02.01',
    kodeRekening: '5.1.02.02.01.0003',
    namaRekening: 'Belanja Honorarium Guru Tidak Tetap (GTT)',
    uraian: 'Pembayaran Honorarium 4 Orang Guru Non-ASN Terdaftar Dapodik Bulan Januari 2026',
    debet: 0,
    kredit: 5000000,
    saldo: 6520000,
    bukuType: 'Tunai',
    sumberDana: 'BOS Reguler',
    penerima: 'Daftar Terlampir (4 Guru Non-ASN)',
    pajakList: [
      {
        jenisPajak: 'PPh 21',
        dpp: 2500000,
        persen: 2.5,
        nominal: 125000,
        status: 'Sudah Disetor',
        idBilling: '992019482103',
        ntpn: '09AB238910482CF1',
        tanggalSetor: '2026-02-05'
      }
    ]
  },
  // 8. Bunga Bank & Pajak Bunga Januari
  {
    id: 'BKU-08',
    noBukti: 'BUNGA-01/I/2026',
    tanggal: '2026-01-31',
    bulan: 1,
    kodeRekening: '4.1.04.16.01.0001',
    namaRekening: 'Pendapatan Bunga Kas di Bank',
    uraian: 'Penerimaan Pendapatan Jasa Giro / Bunga Bank Bulan Januari 2026',
    debet: 48500,
    kredit: 0,
    saldo: 94398500,
    bukuType: 'Bank',
    sumberDana: 'BOS Reguler'
  },
  {
    id: 'BKU-09',
    noBukti: 'ADM-01/I/2026',
    tanggal: '2026-01-31',
    bulan: 1,
    kodeRekening: '5.1.02.02.01.0067',
    namaRekening: 'Belanja Pajak Bunga / Jasa Giro Bank',
    uraian: 'Pemotongan Pajak Bunga Bank (PPh Final 20%) Bulan Januari 2026',
    debet: 0,
    kredit: 9700,
    saldo: 94388800,
    bukuType: 'Bank',
    sumberDana: 'BOS Reguler'
  },

  // 9. Belanja Modal Laptop Chromebook (Februari - Transfer Bank CMS)
  {
    id: 'BKU-10',
    noBukti: 'BPU-03/II/2026',
    tanggal: '2026-02-14',
    bulan: 2,
    kodeKegiatan: '06.03.01',
    kodeRekening: '5.2.02.05.01.0005',
    namaRekening: 'Belanja Modal Peralatan Komputer - Laptop Chromebook',
    uraian: 'Pengadaan 4 Unit Laptop Chromebook 14" Touchscreen untuk ANBK (CV Mandiri Jaya Tech SIPLah)',
    debet: 0,
    kredit: 28800000,
    saldo: 65588800,
    bukuType: 'Bank',
    sumberDana: 'BOS Reguler',
    penerima: 'CV Mandiri Jaya Tech',
    pajakList: [
      {
        jenisPajak: 'PPN',
        dpp: 25945946,
        persen: 11,
        nominal: 2854054,
        status: 'Sudah Disetor',
        idBilling: '882019481023',
        ntpn: '88FF01A9482103B2',
        tanggalSetor: '2026-02-18'
      },
      {
        jenisPajak: 'PPh 22',
        dpp: 25945946,
        persen: 1.5,
        nominal: 389189,
        status: 'Sudah Disetor',
        idBilling: '882019481024',
        ntpn: '31BC904812038AA1',
        tanggalSetor: '2026-02-18'
      }
    ]
  },

  // 10. Fitur Gabung Transaksi BKU (Maret): BPU-04/III/2026 3 rincian
  {
    id: 'BKU-11',
    noBukti: 'BPU-04/III/2026',
    tanggal: '2026-03-18',
    bulan: 3,
    kodeKegiatan: '03.02.04',
    kodeRekening: '5.1.02.01.01.0036',
    namaRekening: 'Belanja Alat Praktik Siswa',
    uraian: 'Pembelian 12 Set Magnet U & Batang Alnico Praktik IPA (Toko Media Edukasi)',
    debet: 0,
    kredit: 1020000,
    saldo: 5500000,
    bukuType: 'Tunai',
    sumberDana: 'BOS Reguler',
    penerima: 'Toko Media Edukasi',
    isMerged: true,
    mergedGroupId: 'GRP-BPU-04',
    mergedUraian: 'Belanja Gabungan Pengadaan Alat Praktik IPA & KIT Listrik Laboratorium (Toko Media Edukasi)'
  },
  {
    id: 'BKU-12',
    noBukti: 'BPU-04/III/2026',
    tanggal: '2026-03-18',
    bulan: 3,
    kodeKegiatan: '03.02.04',
    kodeRekening: '5.1.02.01.01.0036',
    namaRekening: 'Belanja Alat Praktik Siswa',
    uraian: 'Pembelian 2 Unit Mikroskop Monokuler Siswa 500x (Toko Media Edukasi)',
    debet: 0,
    kredit: 2900000,
    saldo: 2600000,
    bukuType: 'Tunai',
    sumberDana: 'BOS Reguler',
    penerima: 'Toko Media Edukasi',
    isMerged: true,
    mergedGroupId: 'GRP-BPU-04',
    mergedUraian: 'Belanja Gabungan Pengadaan Alat Praktik IPA & KIT Listrik Laboratorium (Toko Media Edukasi)'
  },
  {
    id: 'BKU-13',
    noBukti: 'BPU-04/III/2026',
    tanggal: '2026-03-18',
    bulan: 3,
    kodeKegiatan: '03.02.04',
    kodeRekening: '5.1.02.01.01.0036',
    namaRekening: 'Belanja Alat Praktik Siswa',
    uraian: 'Pembelian 1 Paket KIT Listrik dan Magnet SMP Lengkap (Toko Media Edukasi)',
    debet: 0,
    kredit: 4880000,
    saldo: 0,
    bukuType: 'Tunai',
    sumberDana: 'BOS Reguler',
    penerima: 'Toko Media Edukasi',
    isMerged: true,
    mergedGroupId: 'GRP-BPU-04',
    mergedUraian: 'Belanja Gabungan Pengadaan Alat Praktik IPA & KIT Listrik Laboratorium (Toko Media Edukasi)',
    pajakList: [
      {
        jenisPajak: 'PPN',
        dpp: 7927928,
        persen: 11,
        nominal: 872072,
        status: 'Belum Disetor', // Showcase v3.0.5 tax status consistency
        idBilling: '772091480192'
      }
    ]
  },

  // 11. Honor GTT Bulan Maret (dibayar di awal April) -> Tests v3.0.5 duplicate proof warning exemption
  {
    id: 'BKU-14',
    noBukti: 'HONOR-01/I/2026', // Same format no bukti as Jan
    tanggal: '2026-04-02',
    bulan: 4,
    kodeKegiatan: '05.02.01',
    kodeRekening: '5.1.02.02.01.0003',
    namaRekening: 'Belanja Honorarium Guru Tidak Tetap (GTT)',
    uraian: 'Pembayaran Honorarium 4 Guru Non-ASN Bulan Maret 2026 (Dibayarkan April)',
    debet: 0,
    kredit: 5000000,
    saldo: 60588800,
    bukuType: 'Bank',
    sumberDana: 'BOS Reguler',
    isHonorNextMonth: true,
    pajakList: [
      {
        jenisPajak: 'PPh 21',
        dpp: 2500000,
        persen: 2.5,
        nominal: 125000,
        status: 'Belum Disetor',
        idBilling: '773091002341'
      }
    ]
  }
];

export const INITIAL_CASH_DENOMINATION = {
  kertas100k: 12, // 1.200.000
  kertas50k: 14,  //   700.000
  kertas20k: 5,   //   100.000
  kertas10k: 6,   //    60.000
  kertas5k: 3,    //    15.000
  kertas2k: 2,    //     4.000
  kertas1k: 1,    //     1.000
  logam1k: 0,
  logam500: 0,
  logam200: 0,
  logam100: 0
  // Total: Rp 2.080.000
};
