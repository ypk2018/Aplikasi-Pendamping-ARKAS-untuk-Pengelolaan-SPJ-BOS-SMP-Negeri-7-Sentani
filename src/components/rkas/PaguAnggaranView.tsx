/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { KopSurat } from '../common/KopSurat';
import { formatRupiah, formatAngka, formatTanggalIndo } from '../../utils/formatters';
import {
  Wallet,
  Users,
  Building,
  CheckCircle2,
  AlertCircle,
  Save,
  Printer,
  FileText,
  Sliders,
  DollarSign,
  ShieldCheck,
  UserCheck,
  Phone,
  Calendar,
  Layers,
  ArrowRight,
  TrendingUp,
  Sparkles
} from 'lucide-react';

export const PaguAnggaranView: React.FC = () => {
  const {
    schoolProfile,
    updateSchoolProfile,
    updatePaguAnggaran,
    rkasItems,
    setCurrentTab
  } = useApp();

  const [activeSubTab, setActiveSubTab] = useState<'form' | 'pejabat' | 'dokumen_cetak'>('form');
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string | null>(null);

  // Form State initialized from schoolProfile
  const pagu = schoolProfile.paguAnggaran || {
    tahunAnggaran: schoolProfile.tahunAnggaran || 2026,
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
    nomorSuratKeputusan: `421.3 / 028 / SK-PAGU / DISDIK / ${schoolProfile.tahunAnggaran || 2026}`,
    tanggalPenetapan: `${schoolProfile.tahunAnggaran || 2026}-01-08`,
    tempatPenetapan: 'Sentani'
  };

  const [formDataPagu, setFormDataPagu] = useState({
    jumlahSiswa: pagu.jumlahSiswa,
    unitCostPerSiswa: pagu.unitCostPerSiswa,
    paguBosReguler: pagu.paguBosReguler,
    paguBosKinerja: pagu.paguBosKinerja,
    paguBosAfirmasi: pagu.paguBosAfirmasi,
    silpaTahunLalu: pagu.silpaTahunLalu,
    nomorSuratKeputusan: pagu.nomorSuratKeputusan,
    tanggalPenetapan: pagu.tanggalPenetapan,
    tempatPenetapan: pagu.tempatPenetapan
  });

  const [formDataKepsek, setFormDataKepsek] = useState({
    nama: schoolProfile.kepalaSekolah?.nama || '',
    nip: schoolProfile.kepalaSekolah?.nip || '',
    pangkat: schoolProfile.kepalaSekolah?.pangkat || 'Pembina / IV.a',
    jabatan: schoolProfile.kepalaSekolah?.jabatan || 'Kepala Sekolah',
    noHpWa: schoolProfile.nomorWhatsAppKepsek || schoolProfile.kepalaSekolah?.noHpWa || ''
  });

  const [formDataBendahara, setFormDataBendahara] = useState({
    nama: schoolProfile.bendaharaBos?.nama || '',
    nip: schoolProfile.bendaharaBos?.nip || '',
    pangkat: schoolProfile.bendaharaBos?.pangkat || 'Penata Muda / III.a',
    statusKepegawaian: schoolProfile.bendaharaBos?.statusKepegawaian || 'PNS',
    nomorSk: schoolProfile.skBendahara?.nomorSk || `421.3 / 014 / SK-BOSP / 2026`,
    noHpWa: schoolProfile.nomorWhatsAppBendahara || schoolProfile.bendaharaBos?.noHpWa || ''
  });

  const [formDataKomite, setFormDataKomite] = useState({
    nama: schoolProfile.komiteSekolah?.nama || 'Simon Suebu, S.Sos',
    jabatan: schoolProfile.komiteSekolah?.jabatan || 'Ketua Komite SMP Negeri 7 Sentani',
    pekerjaan: schoolProfile.komiteSekolah?.pekerjaan || 'Tokoh Masyarakat / Pemerhati Pendidikan',
    alamat: schoolProfile.komiteSekolah?.alamat || 'Sentani, Kab. Jayapura',
    noHpWa: schoolProfile.nomorWhatsAppKomite || schoolProfile.komiteSekolah?.noHpWa || '0813-4421-9988'
  });

  // Calculate live total pagu from form state
  const livePaguReguler = formDataPagu.jumlahSiswa * formDataPagu.unitCostPerSiswa;
  const liveTotalPaguDefinitif =
    livePaguReguler +
    Number(formDataPagu.paguBosKinerja || 0) +
    Number(formDataPagu.paguBosAfirmasi || 0) +
    Number(formDataPagu.silpaTahunLalu || 0);

  const liveTahap1 = Math.round(liveTotalPaguDefinitif * 0.5);
  const liveTahap2 = liveTotalPaguDefinitif - liveTahap1;

  // Realized / allocated in RKAS
  const totalRkasAllocated = rkasItems.reduce((sum, item) => sum + item.total, 0);
  const selisihAlokasi = liveTotalPaguDefinitif - totalRkasAllocated;

  // Honor compliance
  const totalHonor = rkasItems
    .filter((i) => i.kategoriBelanja === 'Belanja Pegawai')
    .reduce((sum, i) => sum + i.total, 0);
  const persentaseHonor = liveTotalPaguDefinitif > 0 ? (totalHonor / liveTotalPaguDefinitif) * 100 : 0;
  const isHonorPatuh = persentaseHonor <= 50;

  // Save changes handler
  const handleSaveChanges = () => {
    // 1. Update Pagu in Context & Storage
    updatePaguAnggaran({
      jumlahSiswa: Number(formDataPagu.jumlahSiswa),
      unitCostPerSiswa: Number(formDataPagu.unitCostPerSiswa),
      paguBosReguler: livePaguReguler,
      paguBosKinerja: Number(formDataPagu.paguBosKinerja),
      paguBosAfirmasi: Number(formDataPagu.paguBosAfirmasi),
      silpaTahunLalu: Number(formDataPagu.silpaTahunLalu),
      totalPaguDefinitif: liveTotalPaguDefinitif,
      nominalTahap1: liveTahap1,
      nominalTahap2: liveTahap2,
      nomorSuratKeputusan: formDataPagu.nomorSuratKeputusan,
      tanggalPenetapan: formDataPagu.tanggalPenetapan,
      tempatPenetapan: formDataPagu.tempatPenetapan
    });

    // 2. Update School Profile (Kepsek, Bendahara, Komite)
    updateSchoolProfile({
      kepalaSekolah: {
        ...schoolProfile.kepalaSekolah,
        nama: formDataKepsek.nama,
        nip: formDataKepsek.nip,
        pangkat: formDataKepsek.pangkat,
        jabatan: formDataKepsek.jabatan,
        noHpWa: formDataKepsek.noHpWa
      },
      bendaharaBos: {
        ...schoolProfile.bendaharaBos,
        nama: formDataBendahara.nama,
        nip: formDataBendahara.nip,
        pangkat: formDataBendahara.pangkat,
        statusKepegawaian: formDataBendahara.statusKepegawaian as any,
        noHpWa: formDataBendahara.noHpWa
      },
      komiteSekolah: {
        nama: formDataKomite.nama,
        jabatan: formDataKomite.jabatan,
        pekerjaan: formDataKomite.pekerjaan,
        alamat: formDataKomite.alamat,
        noHpWa: formDataKomite.noHpWa
      },
      nomorWhatsAppKepsek: formDataKepsek.noHpWa,
      nomorWhatsAppBendahara: formDataBendahara.noHpWa,
      nomorWhatsAppKomite: formDataKomite.noHpWa,
      skBendahara: {
        ...schoolProfile.skBendahara,
        nomorSk: formDataBendahara.nomorSk,
        tanggalSk: schoolProfile.skBendahara?.tanggalSk || '2026-01-05',
        tmtBerlaku: schoolProfile.skBendahara?.tmtBerlaku || '2026-01-01',
        pejabatPenetap: schoolProfile.skBendahara?.pejabatPenetap || schoolProfile.namaSekolah,
        statusAsn: formDataBendahara.statusKepegawaian as any
      }
    });

    setSaveSuccessMsg('Data Pagu Anggaran 1 Tahun serta data Pejabat (Kepsek, Bendahara, Komite) berhasil disimpan!');
    setTimeout(() => {
      setSaveSuccessMsg(null);
    }, 4000);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner (Hidden in print) */}
      <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 text-white p-6 rounded-2xl shadow-md border border-emerald-700/40 no-print">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-1 rounded-md bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 text-[11px] font-bold tracking-wide flex items-center gap-1.5 uppercase">
                <Wallet className="w-3.5 h-3.5 text-emerald-400" />
                Pagu Anggaran 1 Tahun Definitif
              </span>
              <span className="px-2.5 py-1 rounded-md bg-blue-500/20 text-blue-300 border border-blue-400/30 text-[11px] font-bold">
                Tahun Anggaran {schoolProfile.tahunAnggaran || 2026}
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">
              Penetapan Pagu Anggaran BOSP 1 Tahun
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
              Pengelolaan mandiri alokasi pagu dana BOSP tahunan berdasarkan unit cost dan data riil peserta didik, dilengkapi lembar pengesahan bersama <strong>Kepala Sekolah</strong>, <strong>Bendahara BOSP</strong>, dan <strong>Ketua Komite Sekolah</strong>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              onClick={() => {
                setActiveSubTab('dokumen_cetak');
                setTimeout(() => window.print(), 200);
              }}
              className="px-3.5 py-2 text-xs font-semibold bg-white/10 hover:bg-white/20 text-white border border-white/20 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Cetak Pengesahan Pagu
            </button>
            <button
              onClick={handleSaveChanges}
              className="px-4 py-2.5 text-xs font-bold bg-emerald-500 hover:bg-emerald-400 active:scale-95 text-slate-950 rounded-xl shadow-lg transition-all flex items-center gap-2 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              Simpan Data Pagu &amp; Pejabat
            </button>
          </div>
        </div>

        {saveSuccessMsg && (
          <div className="mt-4 p-3 bg-emerald-500/25 border border-emerald-400/50 rounded-xl text-xs text-emerald-200 flex items-center gap-2 animate-fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
            <span className="font-semibold">{saveSuccessMsg}</span>
          </div>
        )}
      </div>

      {/* KPI Cards (Hidden in print) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 no-print">
        {/* Card 1: Total Pagu Definitif */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Total Pagu 1 Tahun
            </span>
            <span className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700">
              <Wallet className="w-4 h-4" />
            </span>
          </div>
          <div className="text-2xl font-black text-slate-900 font-mono mt-1">
            {formatRupiah(liveTotalPaguDefinitif)}
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            {formDataPagu.jumlahSiswa} Siswa x {formatRupiah(formDataPagu.unitCostPerSiswa)}
          </p>
        </div>

        {/* Card 2: Penyaluran Tahap 1 & 2 */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
            Penyaluran Tahap 1 &amp; 2 (50% : 50%)
          </span>
          <div className="grid grid-cols-2 gap-2 mt-2">
            <div className="bg-blue-50/70 p-2 rounded-lg border border-blue-200">
              <span className="text-[10px] font-bold text-blue-700 block">Tahap 1 (50%)</span>
              <span className="text-xs font-mono font-bold text-slate-800">{formatRupiah(liveTahap1)}</span>
            </div>
            <div className="bg-indigo-50/70 p-2 rounded-lg border border-indigo-200">
              <span className="text-[10px] font-bold text-indigo-700 block">Tahap 2 (50%)</span>
              <span className="text-xs font-mono font-bold text-slate-800">{formatRupiah(liveTahap2)}</span>
            </div>
          </div>
        </div>

        {/* Card 3: Status Alokasi RKAS */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Status Kertas Kerja RKAS
            </span>
            {selisihAlokasi === 0 ? (
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                Seimbang
              </span>
            ) : selisihAlokasi > 0 ? (
              <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                Sisa Pagu
              </span>
            ) : (
              <span className="text-[10px] font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                Defisit
              </span>
            )}
          </div>
          <div className={`text-2xl font-black font-mono mt-1 ${selisihAlokasi < 0 ? 'text-rose-600' : 'text-slate-900'}`}>
            {formatRupiah(totalRkasAllocated)}
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            {selisihAlokasi === 0
              ? 'Tepat 100% dialokasikan ke Kertas Kerja'
              : selisihAlokasi > 0
              ? `Tersedia sisa ${formatRupiah(selisihAlokasi)} belum dialokasikan`
              : `Belanja melampaui pagu sebesar ${formatRupiah(Math.abs(selisihAlokasi))}`}
          </p>
        </div>

        {/* Card 4: Kepatuhan Honor Pegawai */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Batas Honor Non-ASN
            </span>
            {isHonorPatuh ? (
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> Patuh
              </span>
            ) : (
              <span className="text-[10px] font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded border border-rose-200 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" /> &gt; 50%
              </span>
            )}
          </div>
          <div className="text-2xl font-bold font-mono text-amber-700 mt-1">
            {formatRupiah(totalHonor)}
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            Porsi: <strong>{persentaseHonor.toFixed(1)}%</strong> dari total pagu BOS
          </p>
        </div>
      </div>

      {/* Sub Tabs (Hidden in print) */}
      <div className="bg-white p-2 rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-2 no-print">
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg flex-wrap">
          <button
            onClick={() => setActiveSubTab('form')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-all flex items-center gap-2 cursor-pointer ${
              activeSubTab === 'form'
                ? 'bg-emerald-600 text-white shadow-xs font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Sliders className="w-4 h-4" />
            1. Perhitungan &amp; Penetapan Pagu
          </button>
          <button
            onClick={() => setActiveSubTab('pejabat')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-all flex items-center gap-2 cursor-pointer ${
              activeSubTab === 'pejabat'
                ? 'bg-emerald-600 text-white shadow-xs font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Users className="w-4 h-4" />
            2. Data Mandiri Pejabat (Kepsek, Bendahara, Komite)
          </button>
          <button
            onClick={() => setActiveSubTab('dokumen_cetak')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-all flex items-center gap-2 cursor-pointer ${
              activeSubTab === 'dokumen_cetak'
                ? 'bg-emerald-600 text-white shadow-xs font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileText className="w-4 h-4" />
            3. Lembar Pengesahan &amp; Berita Acara (Siap Cetak)
          </button>
        </div>

        <div className="flex items-center gap-2 px-2">
          <button
            onClick={() => setCurrentTab('rkas')}
            className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 cursor-pointer"
          >
            Buka Kertas Kerja RKAS <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* ============================================================== */}
      {/* SUB TAB 1: FORMULIR PERHITUNGAN PAGU ANGGARAN                  */}
      {/* ============================================================== */}
      {activeSubTab === 'form' && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-6 no-print">
          <div>
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-emerald-600" />
              Komponen Perhitungan Alokasi Dana BOSP 1 Tahun
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Masukkan data riil jumlah siswa terdaftar di Dapodik dan standar unit cost per jenjang sekolah
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {/* Input 1: Jumlah Siswa */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 block">
                Jumlah Peserta Didik (Siswa Riil Dapodik):
              </label>
              <div className="relative">
                <input
                  type="number"
                  min={1}
                  value={formDataPagu.jumlahSiswa}
                  onChange={(e) => setFormDataPagu({ ...formDataPagu, jumlahSiswa: Number(e.target.value) })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 font-mono font-bold"
                />
                <span className="absolute right-3 top-2 text-xs text-slate-400">Siswa</span>
              </div>
              <p className="text-[11px] text-slate-400">Dasar perhitungan BOS reguler tahun berjalan</p>
            </div>

            {/* Input 2: Unit Cost Standar */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 block">
                Unit Cost per Siswa per Tahun (Rp):
              </label>
              <div className="relative">
                <input
                  type="number"
                  step={10000}
                  value={formDataPagu.unitCostPerSiswa}
                  onChange={(e) => setFormDataPagu({ ...formDataPagu, unitCostPerSiswa: Number(e.target.value) })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 font-mono font-bold"
                />
                <span className="absolute right-3 top-2 text-xs text-slate-400">/Siswa/Thn</span>
              </div>
              <p className="text-[11px] text-slate-400">Standar Kemendikbudristek: SMP Rp 1.160.000, SD Rp 900.000</p>
            </div>

            {/* Display: Hasil Pagu BOS Reguler */}
            <div className="space-y-1.5 bg-emerald-50/70 p-3 rounded-lg border border-emerald-200">
              <label className="text-xs font-bold text-emerald-800 block">
                Pagu BOS Reguler Terhitung (Otomatis):
              </label>
              <div className="text-xl font-black font-mono text-emerald-900">
                {formatRupiah(livePaguReguler)}
              </div>
              <p className="text-[11px] text-emerald-700">Jumlah Siswa x Unit Cost Tahunan</p>
            </div>

            {/* Input 3: BOS Kinerja */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 block">
                Pagu BOS Kinerja (Jika Memperoleh):
              </label>
              <input
                type="number"
                step={500000}
                value={formDataPagu.paguBosKinerja}
                onChange={(e) => setFormDataPagu({ ...formDataPagu, paguBosKinerja: Number(e.target.value) })}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 font-mono"
                placeholder="0"
              />
              <p className="text-[11px] text-slate-400">Diisi jika satuan pendidikan menerima BOS Prestasi/Kemajuan</p>
            </div>

            {/* Input 4: BOS Afirmasi */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 block">
                Pagu BOS Afirmasi:
              </label>
              <input
                type="number"
                step={500000}
                value={formDataPagu.paguBosAfirmasi}
                onChange={(e) => setFormDataPagu({ ...formDataPagu, paguBosAfirmasi: Number(e.target.value) })}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 font-mono"
                placeholder="0"
              />
              <p className="text-[11px] text-slate-400">Bantuan afirmasi daerah khusus / 3T jika ada</p>
            </div>

            {/* Input 5: SiLPA BOS Tahun Lalu */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 block">
                SiLPA BOS Tahun Lalu (Sisa Kas):
              </label>
              <input
                type="number"
                step={100000}
                value={formDataPagu.silpaTahunLalu}
                onChange={(e) => setFormDataPagu({ ...formDataPagu, silpaTahunLalu: Number(e.target.value) })}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 font-mono"
                placeholder="0"
              />
              <p className="text-[11px] text-slate-400">Sisa saldo rekening per 31 Desember tahun sebelumnya</p>
            </div>
          </div>

          <div className="border-t border-slate-200 pt-5">
            <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider mb-3">
              Data Administrasi Penetapan Pagu
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-600">Nomor Berita Acara / SK Penetapan Pagu:</label>
                <input
                  type="text"
                  value={formDataPagu.nomorSuratKeputusan}
                  onChange={(e) => setFormDataPagu({ ...formDataPagu, nomorSuratKeputusan: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 font-mono"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-600">Tanggal Penetapan:</label>
                <input
                  type="date"
                  value={formDataPagu.tanggalPenetapan}
                  onChange={(e) => setFormDataPagu({ ...formDataPagu, tanggalPenetapan: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-600">Tempat Penetapan:</label>
                <input
                  type="text"
                  value={formDataPagu.tempatPenetapan}
                  onChange={(e) => setFormDataPagu({ ...formDataPagu, tempatPenetapan: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              onClick={handleSaveChanges}
              className="px-5 py-2.5 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              Simpan Perhitungan Pagu Anggaran
            </button>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* SUB TAB 2: DATA MANDIRI PEJABAT (KEPSEK, BENDAHARA, KOMITE)    */}
      {/* ============================================================== */}
      {activeSubTab === 'pejabat' && (
        <div className="space-y-5 no-print">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Users className="w-4 h-4 text-emerald-600" />
              Data Mandiri 3 Pejabat Pengesah Penetapan Pagu Anggaran
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Data ini secara otomatis terintegrasi ke dalam seluruh Berita Acara, Lembar Pengesahan ARKAS, K7, BKU, dan Berkas Fisik Dinas Jayapura.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Pejabat 1: Kepala Sekolah */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center gap-2.5 pb-2 border-b border-slate-200">
                <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
                  1
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">Kepala Satuan Pendidikan</h4>
                  <p className="text-[11px] text-slate-500">Pihak Pertama (Menyetujui)</p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Nama Lengkap &amp; Gelar:</label>
                  <input
                    type="text"
                    value={formDataKepsek.nama}
                    onChange={(e) => setFormDataKepsek({ ...formDataKepsek, nama: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 font-semibold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">NIP (Nomor Induk Pegawai):</label>
                  <input
                    type="text"
                    value={formDataKepsek.nip}
                    onChange={(e) => setFormDataKepsek({ ...formDataKepsek, nip: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Pangkat / Golongan Ruang:</label>
                  <input
                    type="text"
                    value={formDataKepsek.pangkat}
                    onChange={(e) => setFormDataKepsek({ ...formDataKepsek, pangkat: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="Contoh: Pembina / IV.a"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Nomor WhatsApp Resmi:</label>
                  <div className="relative">
                    <input
                      type="text"
                      value={formDataKepsek.noHpWa}
                      onChange={(e) => setFormDataKepsek({ ...formDataKepsek, noHpWa: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 font-mono"
                      placeholder="Contoh: 0812-4829-1082"
                    />
                    <Phone className="w-3.5 h-3.5 absolute right-3 top-2.5 text-slate-400" />
                  </div>
                </div>
              </div>
            </div>

            {/* Pejabat 2: Bendahara BOSP */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                    2
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">Bendahara BOSP</h4>
                    <p className="text-[11px] text-slate-500">Pihak Pengelola (Penyusun)</p>
                  </div>
                </div>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                  formDataBendahara.statusKepegawaian === 'PNS' || formDataBendahara.statusKepegawaian === 'PPPK'
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                    : 'bg-rose-100 text-rose-800'
                }`}>
                  {formDataBendahara.statusKepegawaian} (ASN)
                </span>
              </div>

              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Nama Lengkap &amp; Gelar:</label>
                  <input
                    type="text"
                    value={formDataBendahara.nama}
                    onChange={(e) => setFormDataBendahara({ ...formDataBendahara, nama: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 font-semibold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">NIP (Nomor Induk Pegawai):</label>
                  <input
                    type="text"
                    value={formDataBendahara.nip}
                    onChange={(e) => setFormDataBendahara({ ...formDataBendahara, nip: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 font-mono"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">Status Kepegawaian:</label>
                    <select
                      value={formDataBendahara.statusKepegawaian}
                      onChange={(e) => setFormDataBendahara({ ...formDataBendahara, statusKepegawaian: e.target.value as any })}
                      className="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 bg-white"
                    >
                      <option value="PNS">PNS (Wajib Negeri)</option>
                      <option value="PPPK">PPPK (ASN)</option>
                      <option value="Non-ASN">Non-ASN (Swasta)</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">Pangkat/Gol:</label>
                    <input
                      type="text"
                      value={formDataBendahara.pangkat}
                      onChange={(e) => setFormDataBendahara({ ...formDataBendahara, pangkat: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
                      placeholder="Penata Muda / III.a"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Nomor SK Bendahara BOSP:</label>
                  <input
                    type="text"
                    value={formDataBendahara.nomorSk}
                    onChange={(e) => setFormDataBendahara({ ...formDataBendahara, nomorSk: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Nomor WhatsApp Resmi:</label>
                  <div className="relative">
                    <input
                      type="text"
                      value={formDataBendahara.noHpWa}
                      onChange={(e) => setFormDataBendahara({ ...formDataBendahara, noHpWa: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 font-mono"
                      placeholder="Contoh: 0812-4036-9961"
                    />
                    <Phone className="w-3.5 h-3.5 absolute right-3 top-2.5 text-slate-400" />
                  </div>
                </div>
              </div>
            </div>

            {/* Pejabat 3: Ketua Komite Sekolah */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center gap-2.5 pb-2 border-b border-slate-200">
                <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center font-bold">
                  3
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">Ketua Komite Sekolah</h4>
                  <p className="text-[11px] text-slate-500">Perwakilan Masyarakat (Menyepakati)</p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Nama Lengkap &amp; Gelar:</label>
                  <input
                    type="text"
                    value={formDataKomite.nama}
                    onChange={(e) => setFormDataKomite({ ...formDataKomite, nama: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 font-semibold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Jabatan Komite:</label>
                  <input
                    type="text"
                    value={formDataKomite.jabatan}
                    onChange={(e) => setFormDataKomite({ ...formDataKomite, jabatan: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Unsur / Pekerjaan / Profesi:</label>
                  <input
                    type="text"
                    value={formDataKomite.pekerjaan}
                    onChange={(e) => setFormDataKomite({ ...formDataKomite, pekerjaan: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500"
                    placeholder="Contoh: Tokoh Masyarakat / Praktisi"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Alamat / Domisili:</label>
                  <input
                    type="text"
                    value={formDataKomite.alamat}
                    onChange={(e) => setFormDataKomite({ ...formDataKomite, alamat: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500"
                    placeholder="Contoh: Sentani, Kab. Jayapura"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Nomor Kontak / WhatsApp:</label>
                  <div className="relative">
                    <input
                      type="text"
                      value={formDataKomite.noHpWa}
                      onChange={(e) => setFormDataKomite({ ...formDataKomite, noHpWa: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 font-mono"
                      placeholder="Contoh: 0813-4421-9988"
                    />
                    <Phone className="w-3.5 h-3.5 absolute right-3 top-2.5 text-slate-400" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              onClick={handleSaveChanges}
              className="px-6 py-2.5 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              Simpan Data Pejabat (Kepsek, Bendahara, Komite)
            </button>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* SUB TAB 3: OFFICIAL PRINTABLE HARDCOPY DOCUMENT                */}
      {/* ============================================================== */}
      <div className={`bg-white p-8 rounded-xl border border-slate-200 shadow-xs print-container font-serif text-slate-900 text-xs space-y-4 ${
        activeSubTab !== 'dokumen_cetak' ? 'hidden print:block' : ''
      }`}>
        {/* Printable Official Kop Surat */}
          <KopSurat
            schoolProfile={schoolProfile}
            judulDokumen="BERITA ACARA KESEPAKATAN BERSAMA DAN LEMBAR PENGESAHAN PENETAPAN ALOKASI PAGU ANGGARAN BANTUAN OPERASIONAL SATUAN PENDIDIKAN (BOSP)"
            nomorDokumen={formDataPagu.nomorSuratKeputusan}
            periodeDokumen={`Tahun Anggaran ${schoolProfile.tahunAnggaran || 2026}`}
            sumberDana="Dana Bantuan Operasional Satuan Pendidikan (BOSP)"
          />

          <div className="font-sans text-xs space-y-3 pt-2">
            <p className="leading-relaxed text-justify">
              Pada hari ini, <strong>{formatTanggalIndo(formDataPagu.tanggalPenetapan)}</strong>, bertempat di {formDataPagu.tempatPenetapan}, telah diselenggarakan rapat koordinasi dan kesepakatan bersama penetapan alokasi Pagu Anggaran Bantuan Operasional Satuan Pendidikan (BOSP) Tahun Anggaran {schoolProfile.tahunAnggaran || 2026} antara Tim Pengelola BOSP Satuan Pendidikan bersama Komite Sekolah pada <strong>{schoolProfile.namaSekolah}</strong> dengan rincian sebagai berikut:
            </p>

            {/* Tabel 1: Sumber dan Komposisi Pagu Penerimaan 1 Tahun */}
            <div className="space-y-1">
              <span className="font-bold text-[11px] uppercase tracking-wide">
                I. RINCIAN ALOKASI SUMBER PENERIMAAN DANA BOSP TAHUN ANGGARAN {schoolProfile.tahunAnggaran || 2026}
              </span>
              <table className="w-full text-left text-xs border border-black border-collapse font-sans">
                <thead>
                  <tr className="bg-slate-100 border-b border-black text-center font-bold text-[10px]">
                    <th className="p-2 border-r border-black w-8">NO</th>
                    <th className="p-2 border-r border-black">SUMBER PENERIMAAN BOSP</th>
                    <th className="p-2 border-r border-black text-center w-28">VOLUME / SATUAN</th>
                    <th className="p-2 border-r border-black text-right w-32">UNIT COST (RP)</th>
                    <th className="p-2 text-right w-36">TOTAL NOMINAL (RP)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black">
                  <tr>
                    <td className="p-2 text-center border-r border-black font-mono">1</td>
                    <td className="p-2 border-r border-black font-semibold">BOS Reguler (Alokasi Dasar Siswa)</td>
                    <td className="p-2 border-r border-black text-center font-mono">{formDataPagu.jumlahSiswa} Siswa</td>
                    <td className="p-2 border-r border-black text-right font-mono">{formatRupiah(formDataPagu.unitCostPerSiswa)}</td>
                    <td className="p-2 text-right font-mono font-bold">{formatRupiah(livePaguReguler)}</td>
                  </tr>
                  {Number(formDataPagu.paguBosKinerja || 0) > 0 && (
                    <tr>
                      <td className="p-2 text-center border-r border-black font-mono">2</td>
                      <td className="p-2 border-r border-black">BOS Kinerja (Kemajuan / Prestasi Terbaik)</td>
                      <td className="p-2 border-r border-black text-center font-mono">1 Paket</td>
                      <td className="p-2 border-r border-black text-right font-mono">{formatRupiah(formDataPagu.paguBosKinerja)}</td>
                      <td className="p-2 text-right font-mono font-bold">{formatRupiah(formDataPagu.paguBosKinerja)}</td>
                    </tr>
                  )}
                  {Number(formDataPagu.paguBosAfirmasi || 0) > 0 && (
                    <tr>
                      <td className="p-2 text-center border-r border-black font-mono">3</td>
                      <td className="p-2 border-r border-black">BOS Afirmasi (Bantuan Khusus Daerah)</td>
                      <td className="p-2 border-r border-black text-center font-mono">1 Paket</td>
                      <td className="p-2 border-r border-black text-right font-mono">{formatRupiah(formDataPagu.paguBosAfirmasi)}</td>
                      <td className="p-2 text-right font-mono font-bold">{formatRupiah(formDataPagu.paguBosAfirmasi)}</td>
                    </tr>
                  )}
                  {Number(formDataPagu.silpaTahunLalu || 0) > 0 && (
                    <tr>
                      <td className="p-2 text-center border-r border-black font-mono">4</td>
                      <td className="p-2 border-r border-black">SiLPA Dana BOS Tahun Lalu</td>
                      <td className="p-2 border-r border-black text-center font-mono">1 Rekening</td>
                      <td className="p-2 border-r border-black text-right font-mono">{formatRupiah(formDataPagu.silpaTahunLalu)}</td>
                      <td className="p-2 text-right font-mono font-bold">{formatRupiah(formDataPagu.silpaTahunLalu)}</td>
                    </tr>
                  )}
                </tbody>
                <tfoot className="bg-slate-100 font-bold border-t-2 border-black">
                  <tr>
                    <td colSpan={4} className="p-2.5 text-right uppercase text-[10px]">
                      TOTAL PAGU ANGGARAN DEFINITIF 1 TAHUN:
                    </td>
                    <td className="p-2.5 text-right font-mono font-black text-sm">
                      {formatRupiah(liveTotalPaguDefinitif)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

            {/* Tabel 2: Rencana Penyaluran Semester / Tahap */}
            <div className="space-y-1 pt-2">
              <span className="font-bold text-[11px] uppercase tracking-wide">
                II. RENCANA PENYALURAN DANA BOSP PER TAHAP
              </span>
              <table className="w-full text-left text-xs border border-black border-collapse font-sans">
                <thead>
                  <tr className="bg-slate-100 border-b border-black text-center font-bold text-[10px]">
                    <th className="p-2 border-r border-black">TAHAP PENYALURAN</th>
                    <th className="p-2 border-r border-black text-center w-36">PERIODE BULAN</th>
                    <th className="p-2 border-r border-black text-center w-28">PORSI (%)</th>
                    <th className="p-2 text-right w-40">NOMINAL PENYALURAN (RP)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black">
                  <tr>
                    <td className="p-2 border-r border-black font-semibold">Penyaluran Tahap 1</td>
                    <td className="p-2 border-r border-black text-center">Januari s.d Juni</td>
                    <td className="p-2 border-r border-black text-center font-mono">50 %</td>
                    <td className="p-2 text-right font-mono font-bold">{formatRupiah(liveTahap1)}</td>
                  </tr>
                  <tr>
                    <td className="p-2 border-r border-black font-semibold">Penyaluran Tahap 2</td>
                    <td className="p-2 border-r border-black text-center">Juli s.d Desember</td>
                    <td className="p-2 border-r border-black text-center font-mono">50 %</td>
                    <td className="p-2 text-right font-mono font-bold">{formatRupiah(liveTahap2)}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <p className="leading-relaxed text-justify pt-2">
              Demikian Berita Acara Kesepakatan Bersama Penetapan Pagu Anggaran ini dibuat dan ditandatangani dengan penuh tanggung jawab untuk dijadikan dasar penyusunan Kertas Kerja Rencana Kegiatan dan Anggaran Sekolah (RKAS) pada aplikasi ARKAS Kementerian Pendidikan Dasar dan Menengah RI serta verifikasi pada Dinas Pendidikan Kabupaten Jayapura.
            </p>

            {/* 3 Kolom Tanda Tangan Resmi: Kepsek, Komite, Bendahara */}
            <div className="grid grid-cols-3 gap-4 pt-8 text-center text-xs font-sans">
              {/* Kolom 1: Menyetujui, Kepala Satuan Pendidikan */}
              <div>
                <p>Menyetujui,</p>
                <p className="font-semibold">Kepala Satuan Pendidikan</p>
                <div className="h-20"></div>
                <p className="font-bold underline">{formDataKepsek.nama}</p>
                <p>NIP. {formDataKepsek.nip}</p>
                <p className="text-[10px] text-slate-600">{formDataKepsek.pangkat}</p>
              </div>

              {/* Kolom 2: Menyepakati, Ketua Komite Sekolah */}
              <div>
                <p>Menyepakati,</p>
                <p className="font-semibold">Ketua Komite Sekolah</p>
                <div className="h-20"></div>
                <p className="font-bold underline">{formDataKomite.nama}</p>
                <p>{formDataKomite.jabatan}</p>
                <p className="text-[10px] text-slate-600">{formDataKomite.pekerjaan}</p>
              </div>

              {/* Kolom 3: Penyusun / Mengetahui, Bendahara BOSP */}
              <div>
                <p>{formDataPagu.tempatPenetapan}, {formatTanggalIndo(formDataPagu.tanggalPenetapan)}</p>
                <p className="font-semibold">Bendahara BOSP (ASN)</p>
                <div className="h-20"></div>
                <p className="font-bold underline">{formDataBendahara.nama}</p>
                <p>NIP. {formDataBendahara.nip}</p>
                <p className="text-[10px] text-slate-600">Status ASN: {formDataBendahara.statusKepegawaian}</p>
              </div>
            </div>
          </div>
        </div>
    </div>
  );
};
