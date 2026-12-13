/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { RaporPendidikanItem } from '../../types';
import { formatRupiah } from '../../utils/formatters';
import { X, Check, Sparkles, Award } from 'lucide-react';

interface RaporItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (item: Omit<RaporPendidikanItem, 'id'>) => void;
  initialData?: RaporPendidikanItem | null;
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
  { kategori: 'Belanja Pegawai' as const, kode: '5.1.02.02.01.0003', nama: 'Belanja Honorarium Guru Tidak Tetap (GTT)' },
  { kategori: 'Belanja Pegawai' as const, kode: '5.1.02.02.01.0004', nama: 'Belanja Honorarium Pegawai Tidak Tetap (PTT)' },
  { kategori: 'Belanja Barang dan Jasa' as const, kode: '5.1.02.01.01.0024', nama: 'Belanja Alat Tulis Kantor' },
  { kategori: 'Belanja Barang dan Jasa' as const, kode: '5.1.02.01.01.0026', nama: 'Belanja Penggandaan Bahan Ujian/Tes' },
  { kategori: 'Belanja Barang dan Jasa' as const, kode: '5.1.02.01.01.0036', nama: 'Belanja Alat Praktik & Peraga Siswa' },
  { kategori: 'Belanja Barang dan Jasa' as const, kode: '5.1.02.01.01.0052', nama: 'Belanja Makanan dan Minuman Workshop/Rapat' },
  { kategori: 'Belanja Barang dan Jasa' as const, kode: '5.1.02.02.01.0063', nama: 'Belanja Internet & TV Langganan' },
  { kategori: 'Belanja Modal' as const, kode: '5.2.02.05.01.0005', nama: 'Belanja Modal Peralatan Komputer - Laptop Chromebook' },
  { kategori: 'Belanja Modal' as const, kode: '5.2.02.08.01.0001', nama: 'Belanja Modal Pengadaan Proyektor / Infocus' }
];

export const RaporItemModal: React.FC<RaporItemModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialData
}) => {
  const [jenisDokumen, setJenisDokumen] = useState<'laporan_rapor' | 'rekom_keseluruhan' | 'rekom_prioritas'>('rekom_prioritas');
  const [kodeIndikator, setKodeIndikator] = useState('A.1');
  const [namaIndikator, setNamaIndikator] = useState('');
  const [capaian, setCapaian] = useState<'Kurang' | 'Sedang' | 'Baik'>('Sedang');
  const [skor, setSkor] = useState(65);
  const [akarMasalah, setAkarMasalah] = useState('');
  const [inspirasiBenahi, setInspirasiBenahi] = useState('');

  // Kegiatan ARKAS
  const [kodeStandar, setKodeStandar] = useState('03');
  const [kodeKegiatan, setKodeKegiatan] = useState('03.02.04');
  const [namaKegiatan, setNamaKegiatan] = useState('');
  const [kodeRekening, setKodeRekening] = useState('5.1.02.01.01.0024');
  const [namaRekening, setNamaRekening] = useState('Belanja Alat Tulis Kantor');
  const [uraian, setUraian] = useState('');
  const [volume, setVolume] = useState(1);
  const [satuan, setSatuan] = useState('Kegiatan');
  const [hargaSatuan, setHargaSatuan] = useState(2500000);
  const [total, setTotal] = useState(2500000);
  const [kategoriBelanja, setKategoriBelanja] = useState<'Belanja Pegawai' | 'Belanja Barang dan Jasa' | 'Belanja Modal'>('Belanja Barang dan Jasa');

  useEffect(() => {
    if (initialData) {
      setJenisDokumen(initialData.jenisDokumen || 'rekom_prioritas');
      setKodeIndikator(initialData.kodeIndikator);
      setNamaIndikator(initialData.namaIndikator);
      setCapaian(initialData.capaian);
      setSkor(initialData.skor);
      setAkarMasalah(initialData.akarMasalah);
      setInspirasiBenahi(initialData.inspirasiBenahi);

      const a = initialData.kegiatanArkas;
      setKodeStandar(a.kodeStandar || '03');
      setKodeKegiatan(a.kodeKegiatan || '03.02.04');
      setNamaKegiatan(a.namaKegiatan);
      setKodeRekening(a.kodeRekening);
      setNamaRekening(a.namaRekening);
      setUraian(a.uraian);
      setVolume(a.volume);
      setSatuan(a.satuan);
      setHargaSatuan(a.hargaSatuan);
      setTotal(a.total);
      setKategoriBelanja(a.kategoriBelanja);
    } else {
      setJenisDokumen('rekom_prioritas');
      setKodeIndikator('A.1');
      setNamaIndikator('Kemampuan Literasi');
      setCapaian('Sedang');
      setSkor(62);
      setAkarMasalah('Sebagian peserta didik belum mencapai kompetensi minimum literasi membaca teks fiksi dan informasi.');
      setInspirasiBenahi('Peningkatan kompetensi GTK dan pengadaan buku bacaan bermutu untuk memperkaya pojok baca kelas.');

      setKodeStandar('03');
      setKodeKegiatan('03.02.04');
      setNamaKegiatan('Peningkatan Kompetensi Guru dalam Pembelajaran Literasi & Numerasi');
      setKodeRekening('5.1.02.01.01.0024');
      setNamaRekening('Belanja Alat Tulis Kantor');
      setUraian('Pengadaan modul ajar literasi & ATK pendukung sudut baca');
      setVolume(1);
      setSatuan('Paket');
      setHargaSatuan(3500000);
      setTotal(3500000);
      setKategoriBelanja('Belanja Barang dan Jasa');
    }
  }, [initialData, isOpen]);

  const handleTotalChange = (val: number) => {
    const clean = Math.max(0, val);
    setTotal(clean);
    setHargaSatuan(Math.round(clean / Math.max(1, volume)));
  };

  const handleVolOrPrice = (vol: number, price: number) => {
    const v = Math.max(1, vol);
    const p = Math.max(0, price);
    setVolume(v);
    setHargaSatuan(p);
    setTotal(v * p);
  };

  const handleKategoriChange = (newKat: 'Belanja Pegawai' | 'Belanja Barang dan Jasa' | 'Belanja Modal') => {
    setKategoriBelanja(newKat);
    const match = KODE_REKENING_OPTIONS.find((k) => k.kategori === newKat);
    if (match) {
      setKodeRekening(match.kode);
      setNamaRekening(match.nama);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!namaIndikator.trim() || !namaKegiatan.trim()) return;

    const std = STANDAR_SNP.find((s) => s.kode === kodeStandar);
    const half = Math.round(total / 2);

    onSave({
      jenisDokumen,
      kodeIndikator,
      namaIndikator,
      skor,
      capaian,
      akarMasalah: akarMasalah || `Penguatan mutu pada indikator ${namaIndikator}`,
      inspirasiBenahi: inspirasiBenahi || `Program intervensi mutu pada ${namaKegiatan}`,
      isSelected: initialData ? initialData.isSelected : true,
      kegiatanArkas: {
        kodeStandar,
        namaStandar: std ? std.nama : 'Standar Proses',
        kodeKegiatan,
        namaKegiatan,
        kodeRekening,
        namaRekening,
        uraian: uraian || namaKegiatan,
        volume,
        satuan,
        hargaSatuan,
        total,
        distribusiBulan: [0, 0, half, 0, 0, total - half, 0, 0, 0, 0, 0, 0],
        kategoriBelanja
      }
    });

    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto no-print">
      <div className="bg-white w-full max-w-3xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="p-4 bg-gradient-to-r from-purple-900 via-indigo-900 to-slate-900 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-purple-500/20 text-purple-300 border border-purple-400/30 flex items-center justify-center font-bold">
              <Award className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm sm:text-base">
                {initialData ? 'Edit Data / Kegiatan Rapor Pendidikan' : 'Tambah Indikator / Intervensi Mutu Rapor Baru'}
              </h3>
              <p className="text-[11px] text-purple-200">
                Penyelarasan indikator profil pendidikan dengan kegiatan penganggaran ARKAS
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-300 hover:text-white rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-4 text-xs">
          {/* Section 1: Rapor Profil */}
          <div className="bg-purple-50/60 p-4 rounded-xl border border-purple-200 space-y-3">
            <div className="font-bold text-purple-950 flex items-center gap-1.5 text-xs uppercase tracking-wide">
              <Sparkles className="w-3.5 h-3.5 text-purple-600" /> 1. Data Indikator &amp; Capaian Rapor Pendidikan
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Bagian Dokumen Rapor</label>
                <select
                  value={jenisDokumen}
                  onChange={(e) => setJenisDokumen(e.target.value as any)}
                  className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg font-medium"
                >
                  <option value="rekom_prioritas">3. Rekomendasi Prioritas</option>
                  <option value="rekom_keseluruhan">2. Rekomendasi Keseluruhan</option>
                  <option value="laporan_rapor">1. Laporan Rapor (Indikator Utama)</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Kode Indikator</label>
                <input
                  type="text"
                  value={kodeIndikator}
                  onChange={(e) => setKodeIndikator(e.target.value)}
                  placeholder="Contoh: A.1 / D.4"
                  className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg font-mono font-bold"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Predikat Capaian &amp; Skor</label>
                <div className="flex gap-2">
                  <select
                    value={capaian}
                    onChange={(e) => setCapaian(e.target.value as any)}
                    className="w-2/3 px-2 py-1.5 bg-white border border-slate-300 rounded-lg font-bold text-slate-800"
                  >
                    <option value="Kurang">Kurang (Merah)</option>
                    <option value="Sedang">Sedang (Kuning)</option>
                    <option value="Baik">Baik (Hijau)</option>
                  </select>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={skor}
                    onChange={(e) => setSkor(Number(e.target.value))}
                    className="w-1/3 px-2 py-1.5 bg-white border border-slate-300 rounded-lg text-center font-mono font-bold"
                    placeholder="Skor"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1">Nama Indikator Rapor</label>
              <input
                type="text"
                value={namaIndikator}
                onChange={(e) => setNamaIndikator(e.target.value)}
                placeholder="Contoh: Kemampuan Literasi / Iklim Keamanan Sekolah"
                className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg font-medium"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Identifikasi Akar Masalah</label>
                <textarea
                  rows={2}
                  value={akarMasalah}
                  onChange={(e) => setAkarMasalah(e.target.value)}
                  className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg"
                  placeholder="Kelemahan atau temuan indikator yang perlu dibenahi"
                />
              </div>
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Inspirasi Benahi / Rekomendasi</label>
                <textarea
                  rows={2}
                  value={inspirasiBenahi}
                  onChange={(e) => setInspirasiBenahi(e.target.value)}
                  className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg"
                  placeholder="Langkah strategis perbaikan mutu yang diusulkan"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Kegiatan ARKAS */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
            <div className="font-bold text-slate-900 flex items-center gap-1.5 text-xs uppercase tracking-wide">
              <span>🎯 2. Pemetaan ke Kegiatan ARKAS &amp; Anggaran</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Standar SNP</label>
                <select
                  value={kodeStandar}
                  onChange={(e) => setKodeStandar(e.target.value)}
                  className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg"
                >
                  {STANDAR_SNP.map((s) => (
                    <option key={s.kode} value={s.kode}>
                      {s.kode} - {s.nama}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Kode Kegiatan ARKAS</label>
                <input
                  type="text"
                  value={kodeKegiatan}
                  onChange={(e) => setKodeKegiatan(e.target.value)}
                  placeholder="Contoh: 03.02.04"
                  className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg font-mono font-medium"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Kategori Belanja</label>
                <select
                  value={kategoriBelanja}
                  onChange={(e) => handleKategoriChange(e.target.value as any)}
                  className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg font-bold"
                >
                  <option value="Belanja Barang dan Jasa">Belanja Barang dan Jasa</option>
                  <option value="Belanja Modal">Belanja Modal (Aset)</option>
                  <option value="Belanja Pegawai">Belanja Pegawai (Honor)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1">Nama Kegiatan ARKAS</label>
              <input
                type="text"
                value={namaKegiatan}
                onChange={(e) => setNamaKegiatan(e.target.value)}
                placeholder="Nama kegiatan resmi pada juknis ARKAS"
                className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg font-medium"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-1">
                <label className="block text-slate-700 font-semibold mb-1">Kode Rekening</label>
                <input
                  type="text"
                  value={kodeRekening}
                  onChange={(e) => setKodeRekening(e.target.value)}
                  className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg font-mono"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-slate-700 font-semibold mb-1">Nama Rekening Belanja</label>
                <input
                  type="text"
                  value={namaRekening}
                  onChange={(e) => setNamaRekening(e.target.value)}
                  className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1">Uraian / Rincian Belanja</label>
              <input
                type="text"
                value={uraian}
                onChange={(e) => setUraian(e.target.value)}
                placeholder="Rincian barang, jasa, atau operasional yang dibelanjakan"
                className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg font-medium"
              />
            </div>

            {/* Volume, Satuan, Harga Satuan, Total */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-white p-3 rounded-lg border border-slate-200">
              <div>
                <label className="block text-slate-600 font-semibold mb-1">Volume</label>
                <input
                  type="number"
                  min={1}
                  value={volume}
                  onChange={(e) => handleVolOrPrice(Number(e.target.value), hargaSatuan)}
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg text-center font-mono font-bold"
                />
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">Satuan</label>
                <input
                  type="text"
                  value={satuan}
                  onChange={(e) => setSatuan(e.target.value)}
                  placeholder="Kegiatan / Rim / Paket"
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg font-medium text-center"
                />
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">Harga Satuan (Rp)</label>
                <input
                  type="number"
                  min={0}
                  step={10000}
                  value={hargaSatuan}
                  onChange={(e) => handleVolOrPrice(volume, Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg text-right font-mono"
                />
              </div>

              <div>
                <label className="block text-purple-900 font-bold mb-1">Total Pagu (Rp)</label>
                <input
                  type="number"
                  min={0}
                  step={50000}
                  value={total}
                  onChange={(e) => handleTotalChange(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 bg-purple-50 border border-purple-300 rounded-lg text-right font-mono font-black text-purple-800"
                />
              </div>
            </div>

            <div className="text-right text-[11px] font-mono font-bold text-slate-500">
              Terbaca: {formatRupiah(total)}
            </div>
          </div>

          {/* Footer Buttons */}
          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl font-semibold cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-bold flex items-center gap-1.5 shadow-sm active:scale-95 transition-all cursor-pointer"
            >
              <Check className="w-4 h-4" /> Simpan Data Rapor
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
