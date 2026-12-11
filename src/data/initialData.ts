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

export const INITIAL_RKAS_ITEMS: RKASItem[] = [];

export const INITIAL_MERGED_GROUPS: MergedGroup[] = [];

export const INITIAL_BKU_TRANSACTIONS: BKUTransaction[] = [];

export const INITIAL_CASH_DENOMINATION = {
  kertas100k: 0,
  kertas50k: 0,
  kertas20k: 0,
  kertas10k: 0,
  kertas5k: 0,
  kertas2k: 0,
  kertas1k: 0,
  logam1k: 0,
  logam500: 0,
  logam200: 0,
  logam100: 0
};
