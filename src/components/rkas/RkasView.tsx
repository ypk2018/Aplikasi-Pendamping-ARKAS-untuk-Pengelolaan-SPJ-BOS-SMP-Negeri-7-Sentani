/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { RKASItem, ModeRKAS, SumberDana } from '../../types';
import { formatRupiah, formatAngka, exportToExcel, NAMA_BULAN } from '../../utils/formatters';
import { RkasModal } from './RkasModal';
import { KopSurat } from '../common/KopSurat';
import {
  Plus,
  FileSpreadsheet,
  Sparkles,
  Download,
  Printer,
  Search,
  Filter,
  Edit2,
  Trash2,
  PieChart,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  CheckSquare,
  Square,
  Layers,
  ArrowRight
} from 'lucide-react';
import { DigitalSignaturePdfModal } from '../common/DigitalSignaturePdfModal';

type FormatTampilan = 'snp' | 'rekening' | 'distribusi' | 'rekap_triwulan';
type StageRKAS = 'konsep' | 'final';

export const RkasView: React.FC = () => {
  const {
    rkasItems,
    addRkasItem,
    updateRkasItem,
    deleteRkasItem,
    deleteBatchRkasItems,
    clearRkasFinal,
    revertFinalToKonsep,
    konsepRkasItems,
    addKonsepItem,
    updateKonsepItem,
    deleteKonsepItem,
    deleteBatchKonsepItems,
    deleteUnselectedKonsepItems,
    approveKonsepToFinal,
    approveAllKonsepToFinal,
    clearKonsepRkas,
    modeRkas,
    setModeRkas,
    schoolProfile,
    syncPbdToKonsep,
    raporPendidikanItems,
    rapbsSebelumnyaItems,
    setCurrentTab
  } = useApp();

  const [activeStage, setActiveStage] = useState<StageRKAS>(() =>
    konsepRkasItems.length > 0 ? 'konsep' : 'final'
  );

  const [selectedKonsepIds, setSelectedKonsepIds] = useState<string[]>([]);
  const [selectedFinalIds, setSelectedFinalIds] = useState<string[]>([]);

  // Auto-switch to konsep if konsep has items and final is empty
  useEffect(() => {
    if (konsepRkasItems.length > 0 && rkasItems.length === 0) {
      setActiveStage('konsep');
    }
  }, [konsepRkasItems.length, rkasItems.length]);

  // Keep selectedKonsepIds in sync when konsepRkasItems changes
  useEffect(() => {
    setSelectedKonsepIds(konsepRkasItems.map((i) => i.id));
  }, [konsepRkasItems]);

  const [formatTampilan, setFormatTampilan] = useState<FormatTampilan>('snp');
  const [filterSumber, setFilterSumber] = useState<SumberDana | 'all'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<RKASItem | null>(null);
  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);

  // Filtered Konsep Items
  const filteredKonsepItems = useMemo(() => {
    return konsepRkasItems.filter((item) => {
      const matchSumber = filterSumber === 'all' || item.sumberDana === filterSumber;
      const matchSearch =
        searchTerm === '' ||
        item.namaKegiatan.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.uraian.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.kodeRekening.includes(searchTerm) ||
        item.namaStandar.toLowerCase().includes(searchTerm.toLowerCase());
      return matchSumber && matchSearch;
    });
  }, [konsepRkasItems, filterSumber, searchTerm]);

  // Filtered Final RKAS Items
  const filteredItems = useMemo(() => {
    return rkasItems.filter((item) => {
      const matchSumber = filterSumber === 'all' || item.sumberDana === filterSumber;
      const matchSearch =
        searchTerm === '' ||
        item.namaKegiatan.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.uraian.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.kodeRekening.includes(searchTerm) ||
        item.namaStandar.toLowerCase().includes(searchTerm.toLowerCase());
      return matchSumber && matchSearch;
    });
  }, [rkasItems, filterSumber, searchTerm]);

  // Active items based on stage
  const activeItems = activeStage === 'konsep' ? filteredKonsepItems : filteredItems;

  // Aggregated Totals
  const totals = useMemo(() => {
    const itemsToSum = activeItems;
    const totalPagu = itemsToSum.reduce((acc, curr) => acc + curr.total, 0);
    const totalPegawai = itemsToSum
      .filter((i) => i.kategoriBelanja === 'Belanja Pegawai')
      .reduce((acc, curr) => acc + curr.total, 0);
    const totalBarangJasa = itemsToSum
      .filter((i) => i.kategoriBelanja === 'Belanja Barang dan Jasa')
      .reduce((acc, curr) => acc + curr.total, 0);
    const totalModal = itemsToSum
      .filter((i) => i.kategoriBelanja === 'Belanja Modal')
      .reduce((acc, curr) => acc + curr.total, 0);

    const pctPegawai = totalPagu > 0 ? (totalPegawai / totalPagu) * 100 : 0;
    const isPegawaiCompliant = pctPegawai <= 50;

    return {
      totalPagu,
      totalPegawai,
      totalBarangJasa,
      totalModal,
      pctPegawai,
      isPegawaiCompliant
    };
  }, [activeItems]);

  // Grouped by Standar SNP
  const groupedBySNP = useMemo(() => {
    const groups: { [key: string]: { nama: string; items: RKASItem[]; subtotal: number } } = {};
    activeItems.forEach((item) => {
      if (!groups[item.kodeStandar]) {
        groups[item.kodeStandar] = {
          nama: item.namaStandar,
          items: [],
          subtotal: 0
        };
      }
      groups[item.kodeStandar].items.push(item);
      groups[item.kodeStandar].subtotal += item.total;
    });
    return Object.entries(groups).sort(([a], [b]) => a.localeCompare(b));
  }, [activeItems]);

  // Grouped by Kode Rekening
  const groupedByRekening = useMemo(() => {
    const groups: { [key: string]: { nama: string; items: RKASItem[]; subtotal: number } } = {};
    activeItems.forEach((item) => {
      if (!groups[item.kodeRekening]) {
        groups[item.kodeRekening] = {
          nama: item.namaRekening,
          items: [],
          subtotal: 0
        };
      }
      groups[item.kodeRekening].items.push(item);
      groups[item.kodeRekening].subtotal += item.total;
    });
    return Object.entries(groups).sort(([a], [b]) => a.localeCompare(b));
  }, [activeItems]);

  const toggleSelectKonsep = (id: string) => {
    setSelectedKonsepIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const toggleSelectAllKonsep = () => {
    if (selectedKonsepIds.length === filteredKonsepItems.length && filteredKonsepItems.length > 0) {
      setSelectedKonsepIds([]);
    } else {
      setSelectedKonsepIds(filteredKonsepItems.map((i) => i.id));
    }
  };

  const toggleSelectFinal = (id: string) => {
    setSelectedFinalIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const toggleSelectAllFinal = () => {
    if (selectedFinalIds.length === filteredItems.length && filteredItems.length > 0) {
      setSelectedFinalIds([]);
    } else {
      setSelectedFinalIds(filteredItems.map((i) => i.id));
    }
  };

  const handleApproveSelected = () => {
    if (selectedKonsepIds.length === 0) {
      alert('Pilih minimal satu item konsep RKAS untuk dipindahkan ke RKAS Final.');
      return;
    }
    approveKonsepToFinal(selectedKonsepIds);
    setActiveStage('final');
  };

  // Export Excel
  const handleExportExcel = () => {
    const dataForExport = filteredItems.map((item, index) => {
      const tw1 = (item.distribusiBulan[0] || 0) + (item.distribusiBulan[1] || 0) + (item.distribusiBulan[2] || 0);
      const tw2 = (item.distribusiBulan[3] || 0) + (item.distribusiBulan[4] || 0) + (item.distribusiBulan[5] || 0);
      const tw3 = (item.distribusiBulan[6] || 0) + (item.distribusiBulan[7] || 0) + (item.distribusiBulan[8] || 0);
      const tw4 = (item.distribusiBulan[9] || 0) + (item.distribusiBulan[10] || 0) + (item.distribusiBulan[11] || 0);

      return {
        'No': index + 1,
        'Standar SNP': item.namaStandar,
        'Kode Kegiatan': item.kodeKegiatan,
        'Nama Kegiatan': item.namaKegiatan,
        'Kode Rekening': item.kodeRekening,
        'Nama Rekening': item.namaRekening,
        'Uraian': item.uraian,
        'Volume': item.volume,
        'Satuan': item.satuan,
        'Harga Satuan': item.hargaSatuan,
        'Total Pagu (Rp)': item.total,
        'TW 1': tw1,
        'TW 2': tw2,
        'TW 3': tw3,
        'TW 4': tw4,
        'Sumber Dana': item.sumberDana,
        'Kategori': item.kategoriBelanja
      };
    });

    exportToExcel(
      [{ name: `RKAS_FINAL_${modeRkas}_2026`, data: dataForExport }],
      `RKAS_FINAL_${schoolProfile.namaSekolah.replace(/\s+/g, '_')}_${modeRkas}_2026`
    );
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Mode Selector */}
      <div className="bg-gradient-to-r from-blue-100 via-indigo-100 to-sky-200 p-5 rounded-xl border border-blue-300 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4 no-print">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-black text-blue-950 tracking-tight drop-shadow-xs">
              Rencana Kegiatan dan Anggaran Sekolah (RKAS)
            </h1>
            <span className="text-xs font-black px-2.5 py-0.5 rounded bg-blue-600 text-white shadow-sm border border-blue-700">
              Tahun Anggaran {schoolProfile.tahunAnggaran}
            </span>
          </div>
          <p className="text-xs font-bold text-blue-950/80 mt-1">
            Format resmi kertas kerja penganggaran BOSP ARKAS Kemendikbudristek &amp; Konsep Verifikasi PBD
          </p>
        </div>

        {/* Mode RKAS Selector (Murni / Pergeseran / Perubahan) */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-blue-950">Mode RKAS:</span>
          <div className="p-1.5 bg-blue-200/80 rounded-xl flex items-center gap-1 border border-blue-300 shadow-inner">
            {(['Murni', 'Pergeseran', 'Perubahan'] as ModeRKAS[]).map((mode) => (
              <button
                key={mode}
                onClick={() => setModeRkas(mode)}
                className={`px-3.5 py-1.5 text-xs font-black uppercase tracking-wide rounded-lg transition-all shadow-sm ${
                  modeRkas === mode
                    ? 'bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 text-white ring-2 ring-blue-300 shadow-blue-500/50 font-black'
                    : 'bg-white/80 text-blue-950 hover:bg-white border border-blue-300 font-bold'
                }`}
              >
                RKAS {mode}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Stage Switcher Tabs: Konsep RKAS vs RKAS Final */}
      <div className="flex items-center justify-between bg-white p-2 rounded-xl border border-slate-200 shadow-xs no-print">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveStage('konsep')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all flex items-center gap-2 ${
              activeStage === 'konsep'
                ? 'bg-amber-500 text-slate-950 shadow-md ring-2 ring-amber-300'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>1. Konsep RKAS (Draft &amp; Verifikasi PBD)</span>
            <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-black ${activeStage === 'konsep' ? 'bg-slate-950 text-amber-300' : 'bg-amber-100 text-amber-800'}`}>
              {konsepRkasItems.length}
            </span>
          </button>

          <button
            onClick={() => setActiveStage('final')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all flex items-center gap-2 ${
              activeStage === 'final'
                ? 'bg-blue-600 text-white shadow-md ring-2 ring-blue-300'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>2. RKAS Final (Siap Cetak &amp; Digunakan)</span>
            <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-black ${activeStage === 'final' ? 'bg-white text-blue-900' : 'bg-blue-100 text-blue-800'}`}>
              {rkasItems.length}
            </span>
          </button>
        </div>

        {/* Quick action for Stage */}
        <div className="flex flex-wrap items-center gap-2 pr-2">
          {activeStage === 'konsep' ? (
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={handleApproveSelected}
                disabled={konsepRkasItems.length === 0 || selectedKonsepIds.length === 0}
                className="px-3 py-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 rounded-lg transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
                title="Pindahkan item yang dicentang ke RKAS Final"
              >
                <CheckCircle2 className="w-3.5 h-3.5" /> Pindahkan Dicentang ke RKAS Final ({selectedKonsepIds.length})
              </button>
              <button
                onClick={approveAllKonsepToFinal}
                disabled={konsepRkasItems.length === 0}
                className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 disabled:opacity-50 rounded-lg transition-colors cursor-pointer"
                title="Setujui seluruh konsep ke RKAS Final"
              >
                Setuju Semua
              </button>
              <button
                onClick={() => {
                  if (selectedKonsepIds.length === 0) {
                    alert('Pilih item konsep yang ingin dihapus.');
                    return;
                  }
                  if (confirm(`Hapus ${selectedKonsepIds.length} item konsep RKAS terpilih?`)) {
                    deleteBatchKonsepItems(selectedKonsepIds);
                    setSelectedKonsepIds([]);
                  }
                }}
                disabled={selectedKonsepIds.length === 0}
                className="px-3 py-1.5 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 disabled:opacity-50 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                title="Hapus item yang dicentang dari Konsep"
              >
                <Trash2 className="w-3.5 h-3.5" /> Hapus Dicentang
              </button>
              <button
                onClick={() => {
                  if (confirm('Hapus item konsep yang TIDAK dicentang (data yang tidak sesuai)?')) {
                    deleteUnselectedKonsepItems(selectedKonsepIds);
                  }
                }}
                disabled={konsepRkasItems.length === 0}
                className="px-3 py-1.5 text-xs font-semibold text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 disabled:opacity-50 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                title="Hapus item yang tidak dipilih / tidak sesuai"
              >
                <Filter className="w-3.5 h-3.5" /> Hapus Yang Tidak Sesuai
              </button>
              <button
                onClick={() => {
                  if (confirm('Yakin ingin MENGOSONGKAN seluruh Konsep RKAS? Seluruh item draft akan dihapus.')) {
                    clearKonsepRkas();
                    setSelectedKonsepIds([]);
                  }
                }}
                disabled={konsepRkasItems.length === 0}
                className="px-3 py-1.5 text-xs font-semibold text-rose-800 bg-rose-100 hover:bg-rose-200 disabled:opacity-50 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                title="Kosongkan seluruh Konsep RKAS"
              >
                <Trash2 className="w-3.5 h-3.5" /> Kosongkan Konsep
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setIsPdfModalOpen(true)}
                disabled={rkasItems.length === 0}
                className="px-3.5 py-1.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg shadow-xs flex items-center gap-1.5 cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5" /> Cetak RKAS Resmi (TTE)
              </button>
              <button
                onClick={handleExportExcel}
                disabled={rkasItems.length === 0}
                className="px-3.5 py-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 disabled:opacity-50 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> Export Excel
              </button>
              <button
                onClick={handlePrint}
                disabled={rkasItems.length === 0}
                className="px-3.5 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 disabled:opacity-50 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" /> Cetak
              </button>
              <button
                onClick={() => {
                  if (selectedFinalIds.length === 0) {
                    alert('Pilih minimal satu item RKAS Final untuk dikembalikan ke Konsep RKAS.');
                    return;
                  }
                  if (confirm(`Kembalikan ${selectedFinalIds.length} item dari RKAS Final ke Konsep RKAS untuk verifikasi ulang?`)) {
                    revertFinalToKonsep(selectedFinalIds);
                    setSelectedFinalIds([]);
                    setActiveStage('konsep');
                  }
                }}
                disabled={selectedFinalIds.length === 0}
                className="px-3 py-1.5 text-xs font-semibold text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 disabled:opacity-50 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                title="Kembalikan item terpilih ke tahap Konsep RKAS"
              >
                <Layers className="w-3.5 h-3.5" /> Kembalikan ke Konsep ({selectedFinalIds.length})
              </button>
              <button
                onClick={() => {
                  if (selectedFinalIds.length === 0) {
                    alert('Pilih item RKAS Final yang akan dihapus.');
                    return;
                  }
                  if (confirm(`Hapus ${selectedFinalIds.length} item dari RKAS Final?`)) {
                    deleteBatchRkasItems(selectedFinalIds);
                    setSelectedFinalIds([]);
                  }
                }}
                disabled={selectedFinalIds.length === 0}
                className="px-3 py-1.5 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 disabled:opacity-50 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                title="Hapus item terpilih dari RKAS Final"
              >
                <Trash2 className="w-3.5 h-3.5" /> Hapus Dicentang
              </button>
              <button
                onClick={() => {
                  if (confirm('Yakin ingin MENGOSONGKAN seluruh RKAS Final? Seluruh item final akan dihapus.')) {
                    clearRkasFinal();
                    setSelectedFinalIds([]);
                  }
                }}
                disabled={rkasItems.length === 0}
                className="px-3 py-1.5 text-xs font-semibold text-rose-800 bg-rose-100 hover:bg-rose-200 disabled:opacity-50 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                title="Kosongkan seluruh RKAS Final"
              >
                <Trash2 className="w-3.5 h-3.5" /> Kosongkan Final
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Konsep RKAS Explanation Banner if in konsep stage */}
      {activeStage === 'konsep' && (
        <div className="p-4 bg-amber-50 border border-amber-300 rounded-xl flex items-start gap-3 text-xs text-amber-950 no-print shadow-xs">
          <Sparkles className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="font-bold text-sm text-amber-900">Workflow Konsep RKAS (Verifikasi &amp; Filter PBD)</div>
            <p className="text-amber-900/90 leading-relaxed">
              Dokumen RAPBS &amp; Rapor Pendidikan yang diunggah otomatis tersimpan di <strong>Konsep RKAS</strong> dengan nilai pagu yang didistribusikan secara proporsional. Anda dapat melakukan verifikasi, edit, hapus, atau mencentang item yang ingin disetujui, kemudian klik tombol <strong>"Pindahkan Dicentang ke RKAS Final"</strong> agar data masuk ke RKAS Final yang siap digunakan dan dicetak resmi.
            </p>
          </div>
        </div>
      )}

      {/* RKAS Summary Cards with 50% Rule Indicator */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 no-print">
        {/* Total Pagu */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Total Pagu {activeStage === 'konsep' ? 'Konsep RKAS' : 'RKAS Final'}
          </span>
          <div className="text-xl font-bold text-slate-900 font-mono mt-2">
            {formatRupiah(totals.totalPagu)}
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            {activeItems.length} Rincian Kegiatan Anggaran
          </p>
        </div>

        {/* Belanja Pegawai (Honor) with 50% Compliance */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Belanja Pegawai (Honor)
            </span>
            {totals.isPegawaiCompliant ? (
              <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> Patuh (&lt;50%)
              </span>
            ) : (
              <span className="text-[10px] font-semibold text-rose-700 bg-rose-50 px-1.5 py-0.5 rounded flex items-center gap-1">
                <AlertCircle className="w-3 h-3" /> Melebihi 50%
              </span>
            )}
          </div>
          <div className="text-xl font-bold text-amber-700 font-mono mt-2">
            {formatRupiah(totals.totalPegawai)}
            <span className="text-xs font-normal text-slate-500 ml-1.5 font-sans">
              ({totals.pctPegawai.toFixed(1)}%)
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            Batas maksimal juknis BOS 50% pagu
          </p>
        </div>

        {/* Belanja Barang & Jasa */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Belanja Barang &amp; Jasa
          </span>
          <div className="text-xl font-bold text-blue-700 font-mono mt-2">
            {formatRupiah(totals.totalBarangJasa)}
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            Operasional KBM, ATK, &amp; Pemeliharaan
          </p>
        </div>

        {/* Belanja Modal */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Belanja Modal (Aset)
          </span>
          <div className="text-xl font-bold text-purple-700 font-mono mt-2">
            {formatRupiah(totals.totalModal)}
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            Pengadaan Chromebook &amp; Proyektor
          </p>
        </div>
      </div>

      {/* Control Bar: Format Views, Filter, Search, Action Buttons */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-4 no-print">
        {/* Top Row: 4 Format Tampilan Buttons */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1.5">
              Pilih Format Tampilan Kertas Kerja (4 Format):
            </span>
            <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-lg overflow-x-auto max-w-full">
              {[
                { id: 'snp', label: '1. Berdasarkan 8 Standar SNP' },
                { id: 'rekening', label: '2. Kode Rekening Belanja' },
                { id: 'distribusi', label: '3. Distribusi 12 Bulan' },
                { id: 'rekap_triwulan', label: '4. Rekapitulasi Triwulan' }
              ].map((fmt) => (
                <button
                  key={fmt.id}
                  onClick={() => setFormatTampilan(fmt.id as FormatTampilan)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap transition-all ${
                    formatTampilan === fmt.id
                      ? 'bg-white text-slate-900 font-semibold shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {fmt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2 self-start lg:self-end">
            <button
              onClick={() => {
                setEditingItem(null);
                setIsModalOpen(true);
              }}
              className="px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors flex items-center gap-1.5 shadow-xs whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Tambah Manual Pagu
            </button>
          </div>
        </div>

        {/* Bottom Row: Search & Sumber Dana Filter */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari kegiatan, uraian, kode rekening..."
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-medium focus:outline-blue-600"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Filter className="w-4 h-4 text-slate-500 shrink-0" />
            <span className="text-xs text-slate-500 whitespace-nowrap">Sumber Dana:</span>
            <select
              value={filterSumber}
              onChange={(e) => setFilterSumber(e.target.value as SumberDana | 'all')}
              className="px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-semibold text-slate-800"
            >
              <option value="all">Semua Sumber Dana</option>
              <option value="BOS Reguler">BOS Reguler</option>
              <option value="BOS Kinerja">BOS Kinerja</option>
              <option value="BOS Afirmasi">BOS Afirmasi</option>
              <option value="SiLPA BOS">SiLPA BOS</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Table: Rendered based on selected Format Tampilan */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden print-container">
        {/* Printable Official Kop (Prints directly at the top) */}
        <div className="hidden print:block p-6">
          <KopSurat
            schoolProfile={schoolProfile}
            judulDokumen={`RENCANA KEGIATAN DAN ANGGARAN SEKOLAH (${activeStage === 'konsep' ? 'KONSEP' : 'FINAL'} RKAS ${modeRkas.toUpperCase()})`}
            periodeDokumen={`Tahun Anggaran ${schoolProfile.tahunAnggaran}`}
            sumberDana={filterSumber === 'all' ? 'Semua Sumber Dana (BOSP)' : filterSumber}
          />
        </div>

        {/* View 1: Format 8 Standar SNP */}
        {formatTampilan === 'snp' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse border border-slate-300 print:border-black">
              <thead className="bg-slate-100 text-slate-700 uppercase text-[10px] tracking-wider border-b border-slate-300 print:border-black font-bold">
                <tr>
                  <th className="px-3 py-2.5 text-center w-12 border border-slate-300 no-print">
                    <input
                      type="checkbox"
                      checked={
                        activeStage === 'konsep'
                          ? selectedKonsepIds.length === filteredKonsepItems.length && filteredKonsepItems.length > 0
                          : selectedFinalIds.length === filteredItems.length && filteredItems.length > 0
                      }
                      onChange={activeStage === 'konsep' ? toggleSelectAllKonsep : toggleSelectAllFinal}
                      className="rounded border-slate-300 cursor-pointer"
                      title={activeStage === 'konsep' ? 'Pilih Semua Konsep' : 'Pilih Semua Final'}
                    />
                  </th>
                  <th className="px-3 py-2.5 border border-slate-300 print:border-black">Kode</th>
                  <th className="px-3 py-2.5 border border-slate-300 print:border-black">Uraian Kegiatan &amp; Belanja</th>
                  <th className="px-3 py-2.5 border border-slate-300 print:border-black">Kode Rekening</th>
                  <th className="px-3 py-2.5 text-center border border-slate-300 print:border-black">Vol</th>
                  <th className="px-3 py-2.5 border border-slate-300 print:border-black">Satuan</th>
                  <th className="px-3 py-2.5 text-right border border-slate-300 print:border-black">Harga Satuan</th>
                  <th className="px-3 py-2.5 text-right border border-slate-300 print:border-black">Total Anggaran</th>
                  <th className="px-3 py-2.5 text-center no-print border border-slate-300">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-300 print:divide-black">
                {activeItems.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="px-4 py-10 text-center text-slate-500">
                      <div className="flex flex-col items-center justify-center gap-2">
                        <div className="p-3 bg-amber-50 text-amber-600 rounded-full">
                          <Sparkles className="w-6 h-6" />
                        </div>
                        <div className="font-bold text-slate-800 text-sm">
                          {activeStage === 'konsep' ? 'Belum ada kegiatan di Konsep RKAS' : 'Belum ada kegiatan di RKAS Final'}
                        </div>
                        <p className="text-xs text-slate-500 max-w-md">
                          {activeStage === 'konsep'
                            ? 'Setiap file RAPBS atau Rapor Pendidikan yang diupload otomatis tersimpan di Konsep RKAS ini untuk diverifikasi, diedit, dan difilter sebelum difinalisasi.'
                            : 'Centang item yang sesuai di Tahap 1: Konsep RKAS lalu klik "Pindahkan Dicentang ke RKAS Final" untuk finalisasi dokumen cetak resmi dan TTE.'}
                        </p>
                        {activeStage === 'konsep' && (
                          <div className="flex flex-wrap items-center justify-center gap-2 mt-2">
                            {(raporPendidikanItems.length > 0 || rapbsSebelumnyaItems.length > 0) && (
                              <button
                                onClick={() => {
                                  syncPbdToKonsep(undefined, undefined, false);
                                }}
                                className="px-3.5 py-1.5 text-xs font-bold text-slate-900 bg-amber-400 hover:bg-amber-500 rounded-lg shadow-xs flex items-center gap-1.5 cursor-pointer"
                              >
                                <Sparkles className="w-3.5 h-3.5" />
                                Sinkronkan dari Data PBD ({raporPendidikanItems.length + rapbsSebelumnyaItems.length} berkas)
                              </button>
                            )}
                            <button
                              onClick={() => setCurrentTab('rkas_pbd')}
                              className="px-3.5 py-1.5 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg flex items-center gap-1.5 cursor-pointer"
                            >
                              <ArrowRight className="w-3.5 h-3.5" />
                              Buka Menu Upload PBD (Rapor &amp; RAPBS)
                            </button>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ) : (
                  groupedBySNP.map(([kodeSNP, group]) => (
                    <React.Fragment key={kodeSNP}>
                      {/* Standar Header Row */}
                      <tr className="bg-slate-100 font-bold text-slate-900 border-t border-b border-slate-300 print:border-black">
                        <td className="border border-slate-300 no-print"></td>
                        <td className="px-3 py-2 font-mono text-blue-800 border border-slate-300 print:border-black">{kodeSNP}</td>
                        <td colSpan={5} className="px-3 py-2 uppercase border border-slate-300 print:border-black">
                          {group.nama}
                        </td>
                        <td className="px-3 py-2 text-right font-mono text-blue-800 border border-slate-300 print:border-black">
                          {formatRupiah(group.subtotal)}
                        </td>
                        <td className="no-print border border-slate-300"></td>
                      </tr>

                      {/* Standar Item Rows */}
                      {group.items.map((item) => {
                        const isChecked = activeStage === 'konsep'
                          ? selectedKonsepIds.includes(item.id)
                          : selectedFinalIds.includes(item.id);

                        return (
                          <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                            <td className="px-3 py-2 text-center border border-slate-300 no-print">
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => (activeStage === 'konsep' ? toggleSelectKonsep(item.id) : toggleSelectFinal(item.id))}
                                className="rounded border-slate-300 cursor-pointer"
                              />
                            </td>
                            <td className="px-3 py-2 font-mono text-slate-600 pl-5 border border-slate-300 print:border-black">
                              {item.kodeKegiatan}
                            </td>
                            <td className="px-3 py-2 border border-slate-300 print:border-black">
                              <div className="font-semibold text-slate-900">{item.namaKegiatan}</div>
                              <div className="text-[11px] text-slate-700 mt-0.5">{item.uraian}</div>
                              <div className="text-[10px] text-slate-500 mt-0.5 flex items-center gap-2">
                                <span>{item.sumberDana}</span>
                                <span>·</span>
                                <span>{item.kategoriBelanja}</span>
                              </div>
                            </td>
                            <td className="px-3 py-2 font-mono text-slate-700 border border-slate-300 print:border-black">
                              <div>{item.kodeRekening}</div>
                              <div className="text-[10px] text-slate-500 truncate max-w-xs">{item.namaRekening}</div>
                            </td>
                            <td className="px-3 py-2 text-center font-mono font-medium border border-slate-300 print:border-black">{item.volume}</td>
                            <td className="px-3 py-2 text-slate-700 border border-slate-300 print:border-black">{item.satuan}</td>
                            <td className="px-3 py-2 text-right font-mono text-slate-800 border border-slate-300 print:border-black">
                              {formatRupiah(item.hargaSatuan)}
                            </td>
                            <td className="px-3 py-2 text-right font-mono font-bold text-slate-900 border border-slate-300 print:border-black">
                              {formatRupiah(item.total)}
                            </td>
                            <td className="px-3 py-2 text-center no-print whitespace-nowrap border border-slate-300">
                              <div className="flex items-center justify-center gap-1.5">
                                <button
                                  onClick={() => {
                                    setEditingItem(item);
                                    setIsModalOpen(true);
                                  }}
                                  className="p-1 text-slate-600 hover:text-blue-600 hover:bg-slate-100 rounded cursor-pointer"
                                  title="Ubah Anggaran"
                                >
                                  <Edit2 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => {
                                    if (confirm(`Hapus anggaran "${item.uraian}"?`)) {
                                      if (activeStage === 'konsep') {
                                        deleteKonsepItem(item.id);
                                      } else {
                                        deleteRkasItem(item.id);
                                      }
                                    }
                                  }}
                                  className="p-1 text-slate-600 hover:text-rose-600 hover:bg-slate-100 rounded cursor-pointer"
                                  title="Hapus"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </React.Fragment>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* View 2: Format Kode Rekening */}
        {formatTampilan === 'rekening' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse border border-slate-300 print:border-black">
              <thead className="bg-slate-100 text-slate-700 uppercase text-[10px] tracking-wider border-b border-slate-300 print:border-black font-bold">
                <tr>
                  <th className="px-3 py-2.5 text-center w-12 border border-slate-300 no-print">
                    <input
                      type="checkbox"
                      checked={
                        activeStage === 'konsep'
                          ? selectedKonsepIds.length === filteredKonsepItems.length && filteredKonsepItems.length > 0
                          : selectedFinalIds.length === filteredItems.length && filteredItems.length > 0
                      }
                      onChange={activeStage === 'konsep' ? toggleSelectAllKonsep : toggleSelectAllFinal}
                      className="rounded border-slate-300 cursor-pointer"
                      title={activeStage === 'konsep' ? 'Pilih Semua Konsep' : 'Pilih Semua Final'}
                    />
                  </th>
                  <th className="px-3 py-2.5 border border-slate-300 print:border-black">Kode Rekening</th>
                  <th className="px-3 py-2.5 border border-slate-300 print:border-black">Uraian Objek Belanja</th>
                  <th className="px-3 py-2.5 border border-slate-300 print:border-black">Kegiatan / Program</th>
                  <th className="px-3 py-2.5 text-center border border-slate-300 print:border-black">Vol</th>
                  <th className="px-3 py-2.5 text-right border border-slate-300 print:border-black">Harga Satuan</th>
                  <th className="px-3 py-2.5 text-right border border-slate-300 print:border-black">Total Anggaran</th>
                  <th className="px-3 py-2.5 text-center no-print border border-slate-300">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-300 print:divide-black">
                {groupedByRekening.map(([kodeRek, group]) => (
                  <React.Fragment key={kodeRek}>
                    <tr className="bg-slate-100 font-bold text-slate-900 border-t border-b border-slate-300 print:border-black">
                      <td className="border border-slate-300 no-print"></td>
                      <td className="px-3 py-2 font-mono text-purple-800 border border-slate-300 print:border-black">{kodeRek}</td>
                      <td colSpan={4} className="px-3 py-2 border border-slate-300 print:border-black">
                        {group.nama}
                      </td>
                      <td className="px-3 py-2 text-right font-mono text-purple-800 border border-slate-300 print:border-black">
                        {formatRupiah(group.subtotal)}
                      </td>
                      <td className="no-print border border-slate-300"></td>
                    </tr>

                    {group.items.map((item) => {
                      const isChecked = activeStage === 'konsep'
                        ? selectedKonsepIds.includes(item.id)
                        : selectedFinalIds.includes(item.id);

                      return (
                        <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                          <td className="px-3 py-2 text-center border border-slate-300 no-print">
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => (activeStage === 'konsep' ? toggleSelectKonsep(item.id) : toggleSelectFinal(item.id))}
                              className="rounded border-slate-300 cursor-pointer"
                            />
                          </td>
                          <td className="px-3 py-2 font-mono text-slate-600 pl-5 text-[11px] border border-slate-300 print:border-black">
                            {item.kodeKegiatan}
                          </td>
                          <td className="px-3 py-2 border border-slate-300 print:border-black">
                            <div className="font-semibold text-slate-900">{item.uraian}</div>
                            <div className="text-[10px] text-slate-500">{item.sumberDana}</div>
                          </td>
                          <td className="px-3 py-2 text-slate-700 border border-slate-300 print:border-black">{item.namaKegiatan}</td>
                          <td className="px-3 py-2 text-center font-mono border border-slate-300 print:border-black">
                            {item.volume} {item.satuan}
                          </td>
                          <td className="px-3 py-2 text-right font-mono border border-slate-300 print:border-black">
                            {formatRupiah(item.hargaSatuan)}
                          </td>
                          <td className="px-3 py-2 text-right font-mono font-bold text-slate-900 border border-slate-300 print:border-black">
                            {formatRupiah(item.total)}
                          </td>
                          <td className="px-3 py-2 text-center no-print whitespace-nowrap border border-slate-300">
                            <div className="flex items-center justify-center gap-1.5">
                              <button
                                onClick={() => {
                                  setEditingItem(item);
                                  setIsModalOpen(true);
                                }}
                                className="p-1 text-slate-600 hover:text-blue-600 hover:bg-slate-100 rounded cursor-pointer"
                                title="Ubah Anggaran"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => {
                                  if (confirm(`Hapus anggaran "${item.uraian}"?`)) {
                                    if (activeStage === 'konsep') {
                                      deleteKonsepItem(item.id);
                                    } else {
                                      deleteRkasItem(item.id);
                                    }
                                  }
                                }}
                                className="p-1 text-slate-600 hover:text-rose-600 hover:bg-slate-100 rounded cursor-pointer"
                                title="Hapus"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* View 3: Format Distribusi 12 Bulan */}
        {formatTampilan === 'distribusi' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse border border-slate-300 print:border-black">
              <thead className="bg-slate-100 text-slate-700 uppercase text-[10px] tracking-wider border-b border-slate-300 print:border-black font-bold">
                <tr>
                  <th className="px-3 py-2.5 sticky left-0 bg-slate-100 z-10 border border-slate-300 print:border-black">Uraian Kegiatan</th>
                  <th className="px-3 py-2.5 text-right border border-slate-300 print:border-black">Pagu</th>
                  {NAMA_BULAN.map((b) => (
                    <th key={b} className="px-2 py-2.5 text-right font-mono text-[9px] border border-slate-300 print:border-black">
                      {b.substring(0, 3)}
                    </th>
                  ))}
                  <th className="px-2 py-2.5 text-center no-print border border-slate-300">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-300 print:divide-black">
                {activeItems.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-3 py-2 sticky left-0 bg-white z-10 font-medium text-slate-900 max-w-xs truncate border border-slate-300 print:border-black">
                      {item.uraian}
                    </td>
                    <td className="px-3 py-2 text-right font-mono font-bold text-blue-800 whitespace-nowrap border border-slate-300 print:border-black">
                      {formatRupiah(item.total)}
                    </td>
                    {item.distribusiBulan.map((val, bIdx) => (
                      <td
                        key={bIdx}
                        className={`px-2 py-2 text-right font-mono text-[11px] whitespace-nowrap border border-slate-300 print:border-black ${
                          val > 0 ? 'text-slate-900 font-medium bg-blue-50/40' : 'text-slate-400'
                        }`}
                      >
                        {val > 0 ? formatAngka(val) : '-'}
                      </td>
                    ))}
                    <td className="px-2 py-2 text-center no-print whitespace-nowrap border border-slate-300">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => {
                            setEditingItem(item);
                            setIsModalOpen(true);
                          }}
                          className="p-1 text-slate-500 hover:text-blue-600 rounded cursor-pointer"
                          title="Ubah Anggaran & Distribusi"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Hapus anggaran "${item.uraian}"?`)) {
                              if (activeStage === 'konsep') deleteKonsepItem(item.id);
                              else deleteRkasItem(item.id);
                            }
                          }}
                          className="p-1 text-slate-500 hover:text-rose-600 rounded cursor-pointer"
                          title="Hapus"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* View 4: Format Rekapitulasi Triwulan */}
        {formatTampilan === 'rekap_triwulan' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse border border-slate-300 print:border-black">
              <thead className="bg-slate-100 text-slate-700 uppercase text-[10px] tracking-wider border-b border-slate-300 print:border-black font-bold">
                <tr>
                  <th className="px-3 py-2.5 border border-slate-300 print:border-black">Uraian Kegiatan</th>
                  <th className="px-3 py-2.5 border border-slate-300 print:border-black">Kode Rekening</th>
                  <th className="px-3 py-2.5 text-right border border-slate-300 print:border-black">Triwulan 1</th>
                  <th className="px-3 py-2.5 text-right border border-slate-300 print:border-black">Triwulan 2</th>
                  <th className="px-3 py-2.5 text-right border border-slate-300 print:border-black">Triwulan 3</th>
                  <th className="px-3 py-2.5 text-right border border-slate-300 print:border-black">Triwulan 4</th>
                  <th className="px-3 py-2.5 text-right font-bold border border-slate-300 print:border-black">Total Tahunan</th>
                  <th className="px-3 py-2.5 text-center no-print border border-slate-300">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-300 print:divide-black">
                {activeItems.map((item) => {
                  const tw1 = (item.distribusiBulan[0] || 0) + (item.distribusiBulan[1] || 0) + (item.distribusiBulan[2] || 0);
                  const tw2 = (item.distribusiBulan[3] || 0) + (item.distribusiBulan[4] || 0) + (item.distribusiBulan[5] || 0);
                  const tw3 = (item.distribusiBulan[6] || 0) + (item.distribusiBulan[7] || 0) + (item.distribusiBulan[8] || 0);
                  const tw4 = (item.distribusiBulan[9] || 0) + (item.distribusiBulan[10] || 0) + (item.distribusiBulan[11] || 0);

                  return (
                    <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-3 py-2 font-medium text-slate-900 border border-slate-300 print:border-black">
                        <div>{item.uraian}</div>
                        <div className="text-[10px] text-slate-500">{item.namaKegiatan}</div>
                      </td>
                      <td className="px-3 py-2 font-mono text-slate-600 border border-slate-300 print:border-black">{item.kodeRekening}</td>
                      <td className="px-3 py-2 text-right font-mono text-slate-800 border border-slate-300 print:border-black">{formatRupiah(tw1)}</td>
                      <td className="px-3 py-2 text-right font-mono text-slate-800 border border-slate-300 print:border-black">{formatRupiah(tw2)}</td>
                      <td className="px-3 py-2 text-right font-mono text-slate-800 border border-slate-300 print:border-black">{formatRupiah(tw3)}</td>
                      <td className="px-3 py-2 text-right font-mono text-slate-800 border border-slate-300 print:border-black">{formatRupiah(tw4)}</td>
                      <td className="px-3 py-2 text-right font-mono font-bold text-blue-800 border border-slate-300 print:border-black">
                        {formatRupiah(item.total)}
                      </td>
                      <td className="px-3 py-2 text-center no-print whitespace-nowrap border border-slate-300">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => {
                              setEditingItem(item);
                              setIsModalOpen(true);
                            }}
                            className="p-1 text-slate-500 hover:text-blue-600 rounded cursor-pointer"
                            title="Ubah Anggaran"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm(`Hapus anggaran "${item.uraian}"?`)) {
                                if (activeStage === 'konsep') deleteKonsepItem(item.id);
                                else deleteRkasItem(item.id);
                              }
                            }}
                            className="p-1 text-slate-500 hover:text-rose-600 rounded cursor-pointer"
                            title="Hapus"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Printable Official Signatures Footer */}
        <div className="hidden print:grid grid-cols-2 gap-8 pt-8 px-8 pb-12 text-center text-xs">
          <div>
            <p>Menyetujui,</p>
            <p className="font-semibold">Kepala {schoolProfile.namaSekolah}</p>
            <div className="h-20"></div>
            <p className="font-bold underline">{schoolProfile.kepalaSekolah.nama}</p>
            <p>NIP. {schoolProfile.kepalaSekolah.nip}</p>
          </div>
          <div>
            <p>{schoolProfile.kabupaten || 'Sentani'}, {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
            <p className="font-semibold">Bendahara BOSP</p>
            <div className="h-20"></div>
            <p className="font-bold underline">{schoolProfile.bendaharaBos.nama}</p>
            <p>NIP. {schoolProfile.bendaharaBos.nip}</p>
          </div>
        </div>
      </div>

      {/* Add / Edit Modal */}
      <RkasModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingItem(null);
        }}
        onSave={(itemData) => {
          if (editingItem) {
            if (activeStage === 'konsep') {
              updateKonsepItem(editingItem.id, itemData);
            } else {
              updateRkasItem(editingItem.id, itemData);
            }
          } else {
            if (activeStage === 'konsep') {
              addKonsepItem(itemData);
            } else {
              addRkasItem(itemData);
            }
          }
          setIsModalOpen(false);
          setEditingItem(null);
        }}
        initialData={editingItem}
        currentMode={modeRkas}
      />

      {/* Digital Signature PDF Export Modal */}
      <DigitalSignaturePdfModal
        isOpen={isPdfModalOpen}
        onClose={() => setIsPdfModalOpen(false)}
        title={`RKAS FINAL (${modeRkas.toUpperCase()})`}
        subtitle={`TAHUN ANGGARAN ${schoolProfile.tahunAnggaran}`}
        schoolProfile={schoolProfile}
        tableHeaders={['No', 'Standar SNP', 'Kode Kegiatan', 'Uraian Kegiatan / Rekening', 'Jumlah (Rp)']}
        tableRows={rkasItems.map((item, idx) => [
          String(idx + 1),
          item.namaStandar,
          item.kodeKegiatan,
          `${item.namaKegiatan} — ${item.uraian} (${item.kodeRekening})`,
          formatRupiah(item.total)
        ])}
        totalNominal={totals.totalPagu}
        itemCount={rkasItems.length}
        summaryFooter={[
          { label: 'Total Anggaran RKAS Final', value: formatRupiah(totals.totalPagu) }
        ]}
      />
    </div>
  );
};
