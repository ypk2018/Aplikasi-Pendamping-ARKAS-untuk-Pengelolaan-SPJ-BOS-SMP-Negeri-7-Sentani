/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { RapbsSebelumnyaItem, SumberDana } from '../../types';
import { formatRupiah } from '../../utils/formatters';
import { X, Check, FileSpreadsheet } from 'lucide-react';

interface RapbsItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (item: Omit<RapbsSebelumnyaItem, 'id'>) => void;
  initialData?: RapbsSebelumnyaItem | null;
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
  { kategori: 'Belanja Pegawai' as const, kode: '5.1.02.02.01.0005', nama: 'Belanja Jasa Tenaga Kebersihan & Keamanan Sekolah' },
  { kategori: 'Belanja Barang dan Jasa' as const, kode: '5.1.02.01.01.0024', nama: 'Belanja Alat Tulis Kantor' },
  { kategori: 'Belanja Barang dan Jasa' as const, kode: '5.1.02.01.01.0026', nama: 'Belanja Penggandaan Bahan Ujian/Tes' },
  { kategori: 'Belanja Barang dan Jasa' as const, kode: '5.1.02.01.01.0030', nama: 'Belanja Bahan Pembersih dan Alat Kebersihan' },
  { kategori: 'Belanja Barang dan Jasa' as const, kode: '5.1.02.01.01.0031', nama: 'Belanja Bahan Pemeliharaan Gedung Sekolah' },
  { kategori: 'Belanja Barang dan Jasa' as const, kode: '5.1.02.01.01.0052', nama: 'Belanja Makanan dan Minuman Rapat Dinas' },
  { kategori: 'Belanja Barang dan Jasa' as const, kode: '5.1.02.02.01.0063', nama: 'Belanja Internet & Telepon Sekolah' },
  { kategori: 'Belanja Modal' as const, kode: '5.2.02.05.01.0005', nama: 'Belanja Modal Komputer Laptop Chromebook' },
  { kategori: 'Belanja Modal' as const, kode: '5.2.02.08.01.0001', nama: 'Belanja Modal Proyektor / LCD Infocus' }
];

export const RapbsItemModal: React.FC<RapbsItemModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialData
}) => {
  const [posBelanja, setPosBelanja] = useState('');
  const [kodeStandar, setKodeStandar] = useState('08');
  const [kodeKegiatan, setKodeKegiatan] = useState('08.01.01');
  const [namaKegiatan, setNamaKegiatan] = useState('');
  const [kodeRekening, setKodeRekening] = useState('5.1.02.01.01.0024');
  const [namaRekening, setNamaRekening] = useState('Belanja Alat Tulis Kantor');
  const [uraian, setUraian] = useState('');
  const [volume, setVolume] = useState(1);
  const [satuan, setSatuan] = useState('Tahun');
  const [hargaSatuan, setHargaSatuan] = useState(1200000);
  const [total, setTotal] = useState(1200000);
  const [kategoriBelanja, setKategoriBelanja] = useState<'Belanja Pegawai' | 'Belanja Barang dan Jasa' | 'Belanja Modal'>('Belanja Barang dan Jasa');
  const [sumberDana, setSumberDana] = useState<SumberDana>('BOS Reguler');
  const [penyesuaianPersen, setPenyesuaianPersen] = useState(0);

  useEffect(() => {
    if (initialData) {
      setPosBelanja(initialData.posBelanja);
      setKodeStandar(initialData.kodeStandar);
      setKodeKegiatan(initialData.kodeKegiatan);
      setNamaKegiatan(initialData.namaKegiatan);
      setKodeRekening(initialData.kodeRekening);
      setNamaRekening(initialData.namaRekening);
      setUraian(initialData.uraian);
      setVolume(initialData.volume);
      setSatuan(initialData.satuan);
      setHargaSatuan(initialData.hargaSatuan);
      setTotal(initialData.total);
      setKategoriBelanja(initialData.kategoriBelanja);
      setSumberDana(initialData.sumberDana || 'BOS Reguler');
      setPenyesuaianPersen(initialData.penyesuaianPersen || 0);
    } else {
      setPosBelanja('Operasional Rutin Kantor');
      setKodeStandar('08');
      setKodeKegiatan('08.01.01');
      setNamaKegiatan('Penyediaan Kebutuhan Operasional Sekolah');
      setKodeRekening('5.1.02.01.01.0024');
      setNamaRekening('Belanja Alat Tulis Kantor');
      setUraian('Belanja kebutuhan ATK, kertas HVS dan perlengkapan administrasi');
      setVolume(12);
      setSatuan('Bulan');
      setHargaSatuan(350000);
      setTotal(4200000);
      setKategoriBelanja('Belanja Barang dan Jasa');
      setSumberDana('BOS Reguler');
      setPenyesuaianPersen(0);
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
    if (!posBelanja.trim() || !namaKegiatan.trim() || total <= 0) return;

    const std = STANDAR_SNP.find((s) => s.kode === kodeStandar);
    const perBulan = Math.round(total / 12);
    const distBulan = [
      perBulan, perBulan, perBulan, perBulan, perBulan, perBulan,
      perBulan, perBulan, perBulan, perBulan, perBulan, total - perBulan * 11
    ];

    onSave({
      tahun: 2025,
      posBelanja,
      kodeStandar,
      namaStandar: std ? std.nama : 'Standar Pembiayaan',
      kodeKegiatan,
      namaKegiatan,
      kodeRekening,
      namaRekening,
      uraian: uraian || posBelanja,
      volume,
      satuan,
      hargaSatuan,
      total,
      kategoriBelanja,
      sumberDana,
      distribusiBulan: initialData?.distribusiBulan || distBulan,
      penyesuaianPersen,
      isSelected: initialData ? initialData.isSelected : true
    });

    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto no-print">
      <div className="bg-white w-full max-w-3xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="p-4 bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-500/20 text-blue-300 border border-blue-400/30 flex items-center justify-center font-bold">
              <FileSpreadsheet className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm sm:text-base">
                {initialData ? 'Edit Pos Belanja RAPBS Sebelumnya' : 'Tambah Pos Belanja Rutin RAPBS Baru'}
              </h3>
              <p className="text-[11px] text-blue-200">
                Penyelarasan pos belanja operasional rutin sekolah untuk kertas kerja ARKAS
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
          <div className="bg-blue-50/60 p-4 rounded-xl border border-blue-200 space-y-3">
            <div className="font-bold text-blue-950 text-xs uppercase tracking-wide">
              📋 1. Identifikasi Pos Belanja Rutin
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Pos Belanja Rutin</label>
                <input
                  type="text"
                  value={posBelanja}
                  onChange={(e) => setPosBelanja(e.target.value)}
                  placeholder="Contoh: Honor GTT / Langganan Internet / Pemeliharaan AC"
                  className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg font-semibold text-slate-900"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Sumber Dana</label>
                <select
                  value={sumberDana}
                  onChange={(e) => setSumberDana(e.target.value as any)}
                  className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg font-bold"
                >
                  <option value="BOS Reguler">BOS Reguler</option>
                  <option value="BOS Kinerja">BOS Kinerja</option>
                  <option value="BOS Afirmasi">BOS Afirmasi</option>
                  <option value="SiLPA BOS">SiLPA BOS</option>
                </select>
              </div>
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
                  placeholder="Contoh: 08.01.01"
                  className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg font-mono"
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
                  <option value="Belanja Pegawai">Belanja Pegawai (Honor)</option>
                  <option value="Belanja Modal">Belanja Modal (Aset)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1">Nama Kegiatan ARKAS</label>
              <input
                type="text"
                value={namaKegiatan}
                onChange={(e) => setNamaKegiatan(e.target.value)}
                placeholder="Nama kegiatan operasional"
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
                <label className="block text-slate-700 font-semibold mb-1">Nama Rekening</label>
                <input
                  type="text"
                  value={namaRekening}
                  onChange={(e) => setNamaRekening(e.target.value)}
                  className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1">Uraian / Spesifikasi Belanja</label>
              <textarea
                rows={2}
                value={uraian}
                onChange={(e) => setUraian(e.target.value)}
                placeholder="Rincian kebutuhan operasional rutin"
                className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          {/* Section 2: Anggaran & Volume */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
            <div className="font-bold text-slate-900 text-xs uppercase tracking-wide">
              💰 2. Rincian Volume &amp; Biaya
            </div>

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
                  placeholder="Bulan / Orang / Paket"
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
                <label className="block text-blue-900 font-bold mb-1">Total Anggaran (Rp)</label>
                <input
                  type="number"
                  min={0}
                  step={50000}
                  value={total}
                  onChange={(e) => handleTotalChange(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 bg-blue-50 border border-blue-300 rounded-lg text-right font-mono font-black text-blue-900"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-slate-600">Penyesuaian Kenaikan Inflasi:</span>
                <input
                  type="number"
                  value={penyesuaianPersen}
                  onChange={(e) => setPenyesuaianPersen(Number(e.target.value))}
                  className="w-20 px-2 py-1 text-center font-mono font-bold border border-slate-300 rounded-lg"
                />
                <span className="font-bold text-slate-600">%</span>
              </div>
              <div className="font-mono font-bold text-blue-800">
                Terbaca: {formatRupiah(total)}
              </div>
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
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold flex items-center gap-1.5 shadow-sm active:scale-95 transition-all cursor-pointer"
            >
              <Check className="w-4 h-4" /> Simpan Pos Belanja
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
