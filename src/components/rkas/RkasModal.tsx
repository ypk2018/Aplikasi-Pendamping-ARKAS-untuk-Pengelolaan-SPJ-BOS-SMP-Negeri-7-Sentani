/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { RKASItem, SumberDana, ModeRKAS } from '../../types';
import { formatRupiah, NAMA_BULAN } from '../../utils/formatters';
import { X, Check, Calculator, Sparkles } from 'lucide-react';

interface RkasModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (item: Omit<RKASItem, 'id'>) => void;
  initialData?: RKASItem | null;
  currentMode: ModeRKAS;
}

const STANDAR_SNP = [
  { kode: '01', nama: 'Standar Kompetensi Lulusan' },
  { kode: '02', nama: 'Standar Isi' },
  { kode: '03', nama: 'Standar Proses' },
  { kode: '04', nama: 'Standar Penilaian Pendidikan' },
  { kode: '05', nama: 'Standar Pendidik dan Tenaga Kependidikan' },
  { kode: '06', nama: 'Standar Sarana dan Prasarana' },
  { kode: '07', nama: 'Standar Pengelolaan' },
  { kode: '08', nama: 'Standar Pembiayaan' }
];

const KODE_REKENING_OPTIONS = [
  // Belanja Pegawai
  {
    kategori: 'Belanja Pegawai' as const,
    kode: '5.1.02.02.01.0003',
    nama: 'Belanja Honorarium Guru Tidak Tetap (GTT)'
  },
  {
    kategori: 'Belanja Pegawai' as const,
    kode: '5.1.02.02.01.0004',
    nama: 'Belanja Honorarium Pegawai Tidak Tetap (PTT)'
  },
  {
    kategori: 'Belanja Pegawai' as const,
    kode: '5.1.02.02.01.0005',
    nama: 'Belanja Jasa Tenaga Kebersihan & Keamanan Sekolah'
  },
  // Belanja Barang dan Jasa
  {
    kategori: 'Belanja Barang dan Jasa' as const,
    kode: '5.1.02.01.01.0024',
    nama: 'Belanja Alat Tulis Kantor'
  },
  {
    kategori: 'Belanja Barang dan Jasa' as const,
    kode: '5.1.02.01.01.0026',
    nama: 'Belanja Penggandaan Bahan Ujian/Tes'
  },
  {
    kategori: 'Belanja Barang dan Jasa' as const,
    kode: '5.1.02.01.01.0030',
    nama: 'Belanja Bahan Pembersih dan Alat Kebersihan'
  },
  {
    kategori: 'Belanja Barang dan Jasa' as const,
    kode: '5.1.02.01.01.0036',
    nama: 'Belanja Alat Praktik Siswa'
  },
  {
    kategori: 'Belanja Barang dan Jasa' as const,
    kode: '5.1.02.01.01.0052',
    nama: 'Belanja Makanan dan Minuman Rapat'
  },
  {
    kategori: 'Belanja Barang dan Jasa' as const,
    kode: '5.1.02.02.01.0063',
    nama: 'Belanja Kawat/Faksimili/Internet/TV Berlangganan'
  },
  {
    kategori: 'Belanja Barang dan Jasa' as const,
    kode: '5.1.02.01.01.0031',
    nama: 'Belanja Bahan Material Pemeliharaan Gedung'
  },
  // Belanja Modal
  {
    kategori: 'Belanja Modal' as const,
    kode: '5.2.02.05.01.0005',
    nama: 'Belanja Modal Peralatan Komputer - Laptop Chromebook'
  },
  {
    kategori: 'Belanja Modal' as const,
    kode: '5.2.02.08.01.0001',
    nama: 'Belanja Modal Pengadaan Proyektor / Infocus'
  }
];

export const RkasModal: React.FC<RkasModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialData,
  currentMode
}) => {
  const [kodeStandar, setKodeStandar] = useState('03');
  const [kodeKegiatan, setKodeKegiatan] = useState('03.02.01');
  const [namaKegiatan, setNamaKegiatan] = useState('');
  const [kategoriBelanja, setKategoriBelanja] = useState<'Belanja Pegawai' | 'Belanja Barang dan Jasa' | 'Belanja Modal'>('Belanja Barang dan Jasa');
  const [kodeRekening, setKodeRekening] = useState('5.1.02.01.01.0024');
  const [namaRekening, setNamaRekening] = useState('Belanja Alat Tulis Kantor');
  const [uraian, setUraian] = useState('');
  const [volume, setVolume] = useState<number>(1);
  const [satuan, setSatuan] = useState('Paket');
  const [hargaSatuan, setHargaSatuan] = useState<number>(500000);
  const [sumberDana, setSumberDana] = useState<SumberDana>('BOS Reguler');
  const [distribusiBulan, setDistribusiBulan] = useState<number[]>(Array(12).fill(0));
  const [alasanPerubahan, setAlasanPerubahan] = useState('');

  const total = volume * hargaSatuan;
  const totalTerdistribusi = distribusiBulan.reduce((a, b) => a + b, 0);
  const selisihDistribusi = total - totalTerdistribusi;

  useEffect(() => {
    if (initialData) {
      setKodeStandar(initialData.kodeStandar);
      setKodeKegiatan(initialData.kodeKegiatan);
      setNamaKegiatan(initialData.namaKegiatan);
      setKategoriBelanja(initialData.kategoriBelanja);
      setKodeRekening(initialData.kodeRekening);
      setNamaRekening(initialData.namaRekening);
      setUraian(initialData.uraian);
      setVolume(initialData.volume);
      setSatuan(initialData.satuan);
      setHargaSatuan(initialData.hargaSatuan);
      setSumberDana(initialData.sumberDana);
      setDistribusiBulan(initialData.distribusiBulan || Array(12).fill(0));
      setAlasanPerubahan(initialData.alasanPerubahan || '');
    } else {
      setKodeStandar('03');
      setKodeKegiatan('03.02.01');
      setNamaKegiatan('Pengadaan Kebutuhan Belajar Mengajar');
      setKategoriBelanja('Belanja Barang dan Jasa');
      setKodeRekening('5.1.02.01.01.0024');
      setNamaRekening('Belanja Alat Tulis Kantor');
      setUraian('');
      setVolume(10);
      setSatuan('Rim');
      setHargaSatuan(65000);
      setSumberDana('BOS Reguler');
      setDistribusiBulan([650000, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
      setAlasanPerubahan('');
    }
  }, [initialData, isOpen]);

  // Handle category change -> auto update account code options (Conditional Kode Rekening - v2.0.4)
  const handleKategoriChange = (newKat: 'Belanja Pegawai' | 'Belanja Barang dan Jasa' | 'Belanja Modal') => {
    setKategoriBelanja(newKat);
    const firstMatch = KODE_REKENING_OPTIONS.find((k) => k.kategori === newKat);
    if (firstMatch) {
      setKodeRekening(firstMatch.kode);
      setNamaRekening(firstMatch.nama);
    }
  };

  // Quick Distribution Helpers
  const handleDistribusiRata12 = () => {
    const perBulan = Math.floor(total / 12);
    const sisa = total - perBulan * 12;
    const dist = Array(12).fill(perBulan);
    dist[11] += sisa;
    setDistribusiBulan(dist);
  };

  const handleDistribusiTriwulan = () => {
    const perTW = Math.floor(total / 4);
    const sisa = total - perTW * 4;
    const dist = Array(12).fill(0);
    dist[2] = perTW; // Mar
    dist[5] = perTW; // Jun
    dist[8] = perTW; // Sep
    dist[11] = perTW + sisa; // Dec
    setDistribusiBulan(dist);
  };

  const handleDistribusiBulanTunggal = (bulanIndex: number) => {
    const dist = Array(12).fill(0);
    dist[bulanIndex] = total;
    setDistribusiBulan(dist);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!uraian || volume <= 0 || hargaSatuan <= 0) return;

    const std = STANDAR_SNP.find((s) => s.kode === kodeStandar);

    onSave({
      kodeStandar,
      namaStandar: std ? std.nama : 'Standar Proses',
      kodeKegiatan,
      namaKegiatan: namaKegiatan || 'Kegiatan Belanja Operasional Satuan Pendidikan',
      kodeRekening,
      namaRekening,
      uraian,
      volume,
      satuan,
      hargaSatuan,
      total,
      distribusiBulan,
      sumberDana,
      kategoriBelanja,
      version: currentMode,
      alasanPerubahan: currentMode !== 'Murni' ? alasanPerubahan : undefined
    });

    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-3xl w-full border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              {initialData ? 'Ubah Rincian RKAS' : 'Tambah Kegiatan / Anggaran RKAS'}
              <span className="text-xs px-2 py-0.5 rounded bg-blue-100 text-blue-700 font-semibold">
                RKAS {currentMode}
              </span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Standar ARKAS Kemendikbudristek Tahun Anggaran 2026
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5 text-xs text-slate-700">
          {/* Conditional Note for Pergeseran / Perubahan (v2.0.4) */}
          {currentMode !== 'Murni' && (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg">
              <label className="block text-xs font-semibold text-amber-900 mb-1">
                Catatan Alasan {currentMode} (Diwajibkan Sesuai Juknis BOS):
              </label>
              <input
                type="text"
                required
                value={alasanPerubahan}
                onChange={(e) => setAlasanPerubahan(e.target.value)}
                placeholder="Contoh: Penyesuaian kebutuhan riil ujian ANBK semester ganjil"
                className="w-full px-3 py-1.5 bg-white border border-amber-300 rounded text-xs text-slate-800 focus:outline-blue-500"
              />
            </div>
          )}

          {/* Grid 1: Standar SNP & Sumber Dana */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Standar Nasional Pendidikan (SNP):
              </label>
              <select
                value={kodeStandar}
                onChange={(e) => setKodeStandar(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-800 focus:outline-blue-600"
              >
                {STANDAR_SNP.map((std) => (
                  <option key={std.kode} value={std.kode}>
                    {std.kode} - {std.nama}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Sumber Dana BOSP:</label>
              <select
                value={sumberDana}
                onChange={(e) => setSumberDana(e.target.value as SumberDana)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-800 focus:outline-blue-600"
              >
                <option value="BOS Reguler">BOS Reguler</option>
                <option value="BOS Kinerja">BOS Kinerja</option>
                <option value="BOS Afirmasi">BOS Afirmasi</option>
                <option value="SiLPA BOS">SiLPA BOS</option>
              </select>
            </div>
          </div>

          {/* Grid 2: Kegiatan */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Kode Kegiatan:</label>
              <input
                type="text"
                value={kodeKegiatan}
                onChange={(e) => setKodeKegiatan(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-mono"
                placeholder="03.02.01"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block font-semibold text-slate-700 mb-1">Nama Kegiatan ARKAS:</label>
              <input
                type="text"
                value={namaKegiatan}
                onChange={(e) => setNamaKegiatan(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                placeholder="Pelaksanaan Asesmen / Belanja Operasional KBM"
                required
              />
            </div>
          </div>

          {/* Grid 3: Kategori Belanja & Kode Rekening Conditional (Changelog v2.0.4) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-3.5 bg-slate-50 border border-slate-200 rounded-lg">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Kategori Belanja:
              </label>
              <div className="flex gap-2">
                {(['Belanja Barang dan Jasa', 'Belanja Modal', 'Belanja Pegawai'] as const).map(
                  (kat) => (
                    <button
                      key={kat}
                      type="button"
                      onClick={() => handleKategoriChange(kat)}
                      className={`px-2.5 py-1.5 text-[11px] rounded font-medium transition-all ${
                        kategoriBelanja === kat
                          ? 'bg-blue-600 text-white font-semibold shadow-xs'
                          : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {kat === 'Belanja Barang dan Jasa'
                        ? 'Barang & Jasa'
                        : kat === 'Belanja Modal'
                        ? 'Modal'
                        : 'Pegawai / Honor'}
                    </button>
                  )
                )}
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Kode Rekening Belanja:
              </label>
              <select
                value={kodeRekening}
                onChange={(e) => {
                  const opt = KODE_REKENING_OPTIONS.find((k) => k.kode === e.target.value);
                  setKodeRekening(e.target.value);
                  if (opt) setNamaRekening(opt.nama);
                }}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-800 focus:outline-blue-600"
              >
                {KODE_REKENING_OPTIONS.filter((k) => k.kategori === kategoriBelanja).map((opt) => (
                  <option key={opt.kode} value={opt.kode}>
                    {opt.kode} - {opt.nama}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Uraian Belanja */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Uraian Rincian Belanja Barang / Jasa / Honor:
            </label>
            <input
              type="text"
              required
              value={uraian}
              onChange={(e) => setUraian(e.target.value)}
              placeholder="Contoh: Pengadaan 20 Rim Kertas HVS A4 75gr PaperOne untuk ujian PTS"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
            />
          </div>

          {/* Volume, Satuan, Harga Satuan, Total */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 bg-blue-50/40 p-3.5 rounded-lg border border-blue-100">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Volume:</label>
              <input
                type="number"
                min="1"
                value={volume}
                onChange={(e) => setVolume(Math.max(1, parseInt(e.target.value) || 0))}
                className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded text-xs font-mono"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Satuan:</label>
              <input
                type="text"
                value={satuan}
                onChange={(e) => setSatuan(e.target.value)}
                className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded text-xs"
                placeholder="Rim / Unit / Orang"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Harga Satuan (Rp):</label>
              <input
                type="number"
                min="0"
                step="500"
                value={hargaSatuan}
                onChange={(e) => setHargaSatuan(Math.max(0, parseInt(e.target.value) || 0))}
                className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded text-xs font-mono"
              />
            </div>
            <div>
              <label className="block font-semibold text-blue-900 mb-1">Total Pagu (Rp):</label>
              <div className="w-full px-3 py-1.5 bg-blue-100/60 border border-blue-200 rounded text-xs font-bold text-blue-900 font-mono flex items-center">
                {formatRupiah(total)}
              </div>
            </div>
          </div>

          {/* Distribusi 12 Bulan (Fitur Distribusi Bulanan Otomatis) */}
          <div className="space-y-2 border-t border-slate-200 pt-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h4 className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                  <Calculator className="w-3.5 h-3.5 text-blue-600" />
                  Distribusi Anggaran 12 Bulan (Januari – Desember)
                </h4>
                <p className="text-[11px] text-slate-500">
                  Total terdistribusi: <strong className="font-mono">{formatRupiah(totalTerdistribusi)}</strong>
                  {selisihDistribusi !== 0 && (
                    <span className="text-rose-600 ml-2">
                      (Selisih: {formatRupiah(selisihDistribusi)})
                    </span>
                  )}
                </p>
              </div>

              {/* Quick distribute buttons */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleDistribusiRata12}
                  className="px-2 py-1 text-[11px] bg-slate-100 hover:bg-slate-200 text-slate-700 rounded font-medium transition-colors"
                >
                  Bagi Rata 12 Bln
                </button>
                <button
                  type="button"
                  onClick={handleDistribusiTriwulan}
                  className="px-2 py-1 text-[11px] bg-slate-100 hover:bg-slate-200 text-slate-700 rounded font-medium transition-colors"
                >
                  Per Triwulan
                </button>
                <button
                  type="button"
                  onClick={() => handleDistribusiBulanTunggal(0)}
                  className="px-2 py-1 text-[11px] bg-slate-100 hover:bg-slate-200 text-slate-700 rounded font-medium transition-colors"
                >
                  Bulan 1
                </button>
              </div>
            </div>

            {/* 12 Months Grid Inputs */}
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2 pt-2">
              {NAMA_BULAN.map((bulan, idx) => (
                <div key={bulan} className="bg-slate-50 p-2 rounded border border-slate-200">
                  <span className="block text-[10px] font-semibold text-slate-500 uppercase">
                    {bulan.substring(0, 3)}
                  </span>
                  <input
                    type="number"
                    min="0"
                    value={distribusiBulan[idx] || 0}
                    onChange={(e) => {
                      const val = Math.max(0, parseInt(e.target.value) || 0);
                      const updated = [...distribusiBulan];
                      updated[idx] = val;
                      setDistribusiBulan(updated);
                    }}
                    className="w-full mt-1 px-1.5 py-1 text-[11px] bg-white border border-slate-200 rounded font-mono text-slate-800"
                  />
                </div>
              ))}
            </div>
          </div>
        </form>

        {/* Modal Actions */}
        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg transition-colors"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={selisihDistribusi !== 0}
            className={`px-5 py-2 text-xs font-semibold rounded-lg text-white transition-all flex items-center gap-1.5 ${
              selisihDistribusi === 0
                ? 'bg-blue-600 hover:bg-blue-700 shadow-xs'
                : 'bg-slate-400 cursor-not-allowed'
            }`}
          >
            <Check className="w-3.5 h-3.5" />
            {initialData ? 'Simpan Perubahan' : 'Tambahkan ke RKAS'}
          </button>
        </div>
      </div>
    </div>
  );
};
