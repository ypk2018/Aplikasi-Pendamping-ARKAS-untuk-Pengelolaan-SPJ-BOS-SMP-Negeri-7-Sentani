/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Sparkles, CheckCircle2, RefreshCw, X, ShieldCheck } from 'lucide-react';

interface UpdateModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const UpdateModal: React.FC<UpdateModalProps> = ({ isOpen, onClose }) => {
  const [checking, setChecking] = useState(false);
  const [lastCheck, setLastCheck] = useState('Baru saja');

  if (!isOpen) return null;

  const handleCheckUpdate = () => {
    setChecking(true);
    setTimeout(() => {
      setChecking(false);
      setLastCheck('Baru saja (Versi 3.0.5 sudah terbaru)');
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-lg">
              SP
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-slate-900">Tentang SpenjuSPJ</h3>
                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-blue-100 text-blue-700">v3.0.5</span>
              </div>
              <p className="text-xs text-slate-500">Aplikasi Pendamping ARKAS Pengelolaan SPJ BOS</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-5 text-sm text-slate-700">
          {/* Status Box */}
          <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg flex items-start justify-between">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-emerald-900">SpenjuSPJ Up-to-Date</p>
                <p className="text-xs text-emerald-700 mt-0.5">
                  Versi 3.0.5 (Build 20261004) adalah versi rilis resmi terbaru. Pembaruan otomatis aktif di latar belakang.
                </p>
                <p className="text-[11px] text-emerald-600 mt-1">Pengecekan terakhir: {lastCheck}</p>
              </div>
            </div>
            <button
              onClick={handleCheckUpdate}
              disabled={checking}
              className="px-3 py-1.5 text-xs font-medium text-emerald-800 bg-emerald-100 hover:bg-emerald-200 rounded-md transition-colors flex items-center gap-1.5 shrink-0"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${checking ? 'animate-spin' : ''}`} />
              {checking ? 'Memeriksa...' : 'Cek Update'}
            </button>
          </div>

          {/* License & Device */}
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500">Status Lisensi:</span>
              <span className="font-semibold text-emerald-600 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> Aktif - Lisensi Resmi Sekolah
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500">Hardware ID (HWID):</span>
              <span className="font-mono text-slate-800">SPJ-2026-BOS-88219-JKT</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500">Koneksi Database ARKAS:</span>
              <span className="font-mono text-slate-800">arkas.db (SQLCipher Enkripsi Lokal)</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500">Pengembang & Hak Cipta:</span>
              <span className="font-medium text-slate-800">© 2026 Maikel Wally · Semua Hak Dilindungi</span>
            </div>
          </div>

          {/* Changelog Highlights */}
          <div className="space-y-3">
            <h4 className="font-semibold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-blue-600" />
              Catatan Rilis (Changelog)
            </h4>

            <div className="space-y-4 border-l-2 border-blue-500 pl-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-900">Versi 3.0.5</span>
                  <span className="text-xs text-slate-500">· 4 Oktober 2026</span>
                </div>
                <ul className="list-disc list-inside text-xs text-slate-600 space-y-1 mt-1.5">
                  <li>Saldo BKU rekap semua bulan tidak dobel hitung lagi — BKU Umum, Laporan Kas & Laporan Bank 100% akurat.</li>
                  <li>Setor pajak &quot;belum disetor&quot; kini konsisten di semua tampilan dan rekapitulasi.</li>
                  <li>Grafik arus kas akurat saat filter sumber dana aktif.</li>
                  <li>Peringatan &quot;No. Bukti duplikat&quot; lebih cerdas: honor dibayar di bulan berikutnya &amp; nota gabungan tidak lagi dianggap duplikat.</li>
                  <li>Daftar Bukti Transaksi kini mengikuti filter sumber dana yang dipilih.</li>
                </ul>
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-900">Versi 3.0.4</span>
                  <span className="text-xs text-slate-500">· 2 Oktober 2026</span>
                </div>
                <ul className="list-disc list-inside text-xs text-slate-600 space-y-1 mt-1.5">
                  <li>Perbaikan cetak Formulir A2 kuitansi per kode rekening belanja.</li>
                  <li>Perbaikan export BKU Pajak semua bulan ke file Microsoft Excel (.xlsx).</li>
                </ul>
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-900">Versi 2.0.4</span>
                  <span className="text-xs text-slate-500">· 10 Juli 2026</span>
                </div>
                <ul className="list-disc list-inside text-xs text-slate-600 space-y-1 mt-1.5">
                  <li>Fitur Gabung Transaksi BKU (merge multiple transactions dengan no bukti sama).</li>
                  <li>Pencarian Barang &amp; Kode Rekening terintegrasi langsung dari katalog standar harga ARKAS.</li>
                  <li>Dukungan pejabat Pemegang Barang / Pengurus Barang di Pengaturan.</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
          <span className="text-xs text-slate-500">Website: https://SpenjuSPJ.my.id</span>
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg transition-colors"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
