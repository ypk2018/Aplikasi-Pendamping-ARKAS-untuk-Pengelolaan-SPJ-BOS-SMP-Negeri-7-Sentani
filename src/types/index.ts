/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type SumberDana = 'BOS Reguler' | 'BOS Kinerja' | 'BOS Afirmasi' | 'SiLPA BOS';

export type ModeRKAS = 'Murni' | 'Pergeseran' | 'Perubahan';

export interface Pejabat {
  nama: string;
  nip: string;
  jabatan?: string;
  pangkat?: string;
  noHpWa?: string;
  statusKepegawaian?: 'PNS' | 'PPPK' | 'Non-ASN';
}

export interface BankAccount {
  namaBank: string;
  cabang: string;
  noRekening: string;
  atasNama: string;
}

export interface SkBendaharaBos {
  nomorSk: string;
  tanggalSk: string;
  tmtBerlaku: string;
  pejabatPenetap: string;
  statusAsn: 'PNS' | 'PPPK' | 'Non-ASN';
}

export interface KomiteSekolah {
  nama: string;
  jabatan: string; // e.g. "Ketua Komite Sekolah"
  pekerjaan?: string;
  alamat?: string;
  noHpWa?: string;
}

export interface PaguAnggaran1Tahun {
  tahunAnggaran: number;
  jumlahSiswa: number;
  unitCostPerSiswa: number;
  paguBosReguler: number;
  paguBosKinerja: number;
  paguBosAfirmasi: number;
  silpaTahunLalu: number;
  totalPaguDefinitif: number;
  persentaseTahap1: number;
  nominalTahap1: number;
  persentaseTahap2: number;
  nominalTahap2: number;
  nomorSuratKeputusan: string;
  tanggalPenetapan: string;
  tempatPenetapan: string;
}

export interface SchoolProfile {
  npsn: string;
  namaSekolah: string;
  jenjang: 'PAUD' | 'SD' | 'SMP' | 'SMA' | 'SMK' | 'PKBM';
  alamat: string;
  kelurahan: string;
  kecamatan: string;
  kabupaten: string;
  provinsi: string;
  kodePos: string;
  telepon: string;
  email: string;
  kopSuratDinas: string;
  kopSuratSekolah: string;
  logoUrl?: string;
  kepalaSekolah: Pejabat;
  bendaharaBos: Pejabat;
  komiteSekolah?: KomiteSekolah; // Ketua Komite Sekolah
  pemegangBarang: Pejabat; // Added in v2.0.4
  rekeningBank: BankAccount;
  tahunAnggaran: number;
  // Himbauan Kemendikdasmen & Dinas Jayapura 2026/2027
  nomorWhatsAppKepsek?: string;
  nomorWhatsAppBendahara?: string;
  nomorWhatsAppKomite?: string;
  skBendahara?: SkBendaharaBos;
  paguAnggaran?: PaguAnggaran1Tahun;
}

export interface RKASItem {
  id: string;
  kodeStandar: string; // e.g. "03" (Standar Proses)
  namaStandar: string;
  kodeKegiatan: string; // e.g. "03.02.01"
  namaKegiatan: string;
  kodeRekening: string; // e.g. "5.1.02.01.01.0024"
  namaRekening: string;
  uraian: string;
  volume: number;
  satuan: string;
  hargaSatuan: number;
  total: number;
  distribusiBulan: number[]; // 12 numbers for Jan - Dec
  sumberDana: SumberDana;
  kategoriBelanja: 'Belanja Pegawai' | 'Belanja Barang dan Jasa' | 'Belanja Modal';
  version?: ModeRKAS;
  alasanPerubahan?: string;
}

export interface PajakDetail {
  jenisPajak: 'PPN' | 'PPh 21' | 'PPh 22' | 'PPh 23';
  dpp: number;
  persen: number;
  nominal: number;
  status: 'Belum Disetor' | 'Sudah Disetor';
  idBilling?: string;
  ntpn?: string;
  tanggalSetor?: string;
}

export interface BKUTransaction {
  id: string;
  noBukti: string; // e.g. "BPU-01/I/2026", "TRF-02", "SETOR-01"
  tanggal: string; // YYYY-MM-DD
  bulan: number; // 1 - 12
  kodeKegiatan?: string;
  kodeRekening?: string;
  namaRekening?: string;
  uraian: string;
  debet: number; // Penerimaan
  kredit: number; // Pengeluaran
  saldo: number;
  bukuType: 'Tunai' | 'Bank' | 'Pajak' | 'Pindah Kas';
  sumberDana: SumberDana;
  penerima?: string;
  pajakList?: PajakDetail[];
  isMerged?: boolean;
  mergedGroupId?: string;
  mergedUraian?: string;
  childTransactionIds?: string[];
  keterangan?: string;
  isHonorNextMonth?: boolean; // For v3.0.5 duplicate proof warning exemption
}

export interface MergedGroup {
  id: string;
  noBukti: string;
  tanggal: string;
  bulan: number;
  uraianGabungan: string;
  totalKredit: number;
  sumberDana: SumberDana;
  childTransactionIds: string[];
  createdAt: string;
}

export interface KatalogItem {
  id: string;
  namaBarang: string;
  kategori: string;
  spesifikasi: string;
  satuan: string;
  standarHarga: number;
  kodeRekening: string;
  namaRekening: string;
  kataKunci: string[];
}

export interface CashDenomination {
  kertas100k: number;
  kertas50k: number;
  kertas20k: number;
  kertas10k: number;
  kertas5k: number;
  kertas2k: number;
  kertas1k: number;
  logam1k: number;
  logam500: number;
  logam200: number;
  logam100: number;
}

export interface BankReconciliationAdjustment {
  id: string;
  keterangan: string;
  nominal: number;
  tipe: 'tambah_buku' | 'kurang_buku' | 'tambah_bank' | 'kurang_bank';
}

export type JenisDokumenRapor = 'laporan_rapor' | 'rekom_keseluruhan' | 'rekom_prioritas';

export interface RaporPendidikanItem {
  id: string;
  jenisDokumen?: JenisDokumenRapor; // 'laporan_rapor' | 'rekom_keseluruhan' | 'rekom_prioritas'
  kodeIndikator: string; // e.g. "A.1"
  namaIndikator: string; // e.g. "Kemampuan Literasi"
  subDimensi?: string;
  skor: number;
  capaian: 'Kurang' | 'Sedang' | 'Baik';
  akarMasalah: string;
  inspirasiBenahi: string;
  kegiatanArkas: {
    kodeStandar: string;
    namaStandar: string;
    kodeKegiatan: string;
    namaKegiatan: string;
    kodeRekening: string;
    namaRekening: string;
    uraian: string;
    volume: number;
    satuan: string;
    hargaSatuan: number;
    total: number;
    kategoriBelanja: 'Belanja Pegawai' | 'Belanja Barang dan Jasa' | 'Belanja Modal';
    distribusiBulan: number[];
  };
  isSelected: boolean;
}

export interface RapbsSebelumnyaItem {
  id: string;
  tahun: number; // e.g. 2025
  posBelanja: string;
  kodeStandar: string;
  namaStandar: string;
  kodeKegiatan: string;
  namaKegiatan: string;
  kodeRekening: string;
  namaRekening: string;
  uraian: string;
  volume: number;
  satuan: string;
  hargaSatuan: number;
  total: number;
  kategoriBelanja: 'Belanja Pegawai' | 'Belanja Barang dan Jasa' | 'Belanja Modal';
  sumberDana: SumberDana;
  distribusiBulan: number[];
  penyesuaianPersen: number; // 0, 5, 10
  isSelected: boolean;
}

