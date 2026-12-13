/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { RaporPendidikanItem, RapbsSebelumnyaItem, RKASItem } from '../../types';
import { formatRupiah, formatAngka, exportToExcel } from '../../utils/formatters';
import {
  downloadTemplateRaporPendidikan,
  downloadTemplateRapbsSebelumnya,
  parseUniversalRaporFileWithMeta,
  parseUniversalRapbsFileWithMeta,
  parsePastedTextRapor,
  parsePastedTextRapbs,
  RaporParseResult,
  RapbsParseResult
} from '../../data/pbdInitialData';
import { KopSurat } from '../common/KopSurat';
import { JayapuraHimbauanView } from './JayapuraHimbauanView';
import { RaporItemModal } from './RaporItemModal';
import { RapbsItemModal } from './RapbsItemModal';
import {
  Sparkles,
  Upload,
  Download,
  Printer,
  CheckCircle2,
  AlertCircle,
  FileSpreadsheet,
  ArrowRight,
  TrendingUp,
  RefreshCw,
  Sliders,
  Check,
  Plus,
  Trash2,
  Edit2,
  Layers,
  HelpCircle,
  Award,
  FileText,
  ClipboardList,
  ShieldCheck,
  X,
  FileType,
  Wallet
} from 'lucide-react';

export const PbdRkasView: React.FC = () => {
  const {
    schoolProfile,
    raporPendidikanItems,
    setRaporPendidikanItems,
    addRaporItem,
    updateRaporItem,
    deleteRaporItem,
    deleteBatchRaporItems,
    deleteUnselectedRaporItems,
    clearRaporItems,
    rapbsSebelumnyaItems,
    setRapbsSebelumnyaItems,
    addRapbsItem,
    updateRapbsItem,
    deleteRapbsItem,
    deleteBatchRapbsItems,
    deleteUnselectedRapbsItems,
    clearRapbsItems,
    applyPbdToRkas,
    syncPbdToKonsep,
    clearPbdData,
    konsepRkasItems,
    setCurrentTab
  } = useApp();

  const [autoSyncNotice, setAutoSyncNotice] = useState<{
    show: boolean;
    message: string;
    count: number;
  } | null>(null);

  const [activeTab, setActiveTab] = useState<'rapor' | 'rapbs' | 'integrasi' | 'himbauan_jayapura'>('integrasi');
  const [isRaporModalOpen, setIsRaporModalOpen] = useState(false);
  const [editingRaporItem, setEditingRaporItem] = useState<RaporPendidikanItem | null>(null);
  const [isRapbsModalOpen, setIsRapbsModalOpen] = useState(false);
  const [editingRapbsItem, setEditingRapbsItem] = useState<RapbsSebelumnyaItem | null>(null);
  const [globalInflation, setGlobalInflation] = useState<number>(0);
  const [isUploadingRapor, setIsUploadingRapor] = useState(false);
  const [isUploadingRapbs, setIsUploadingRapbs] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [replaceExisting, setReplaceExisting] = useState<boolean>(true);
  const [filterCapaian, setFilterCapaian] = useState<'all' | 'Kurang' | 'Sedang' | 'Baik'>('all');
  const [filterJenisDokumen, setFilterJenisDokumen] = useState<'all' | 'laporan_rapor' | 'rekom_keseluruhan' | 'rekom_prioritas'>('all');
  const [isPasteModalOpen, setIsPasteModalOpen] = useState(false);
  const [pasteTarget, setPasteTarget] = useState<'rapor' | 'rapbs'>('rapor');
  const [pastedRawText, setPastedRawText] = useState('');
  const [raporUploadMeta, setRaporUploadMeta] = useState<Omit<RaporParseResult, 'items'> | null>(null);
  const [rapbsUploadMeta, setRapbsUploadMeta] = useState<Omit<RapbsParseResult, 'items'> | null>(null);

  // Filtered Rapor Items by Capaian & Jenis Dokumen
  const filteredRapor = useMemo(() => {
    return raporPendidikanItems.filter((item) => {
      const matchCapaian = filterCapaian === 'all' || item.capaian === filterCapaian;
      const itemJenis = item.jenisDokumen || 'rekom_prioritas';
      const matchJenis = filterJenisDokumen === 'all' || itemJenis === filterJenisDokumen;
      return matchCapaian && matchJenis;
    });
  }, [raporPendidikanItems, filterCapaian, filterJenisDokumen]);

  // Statistics per Category (Laporan Rapor, Rekom Keseluruhan, Rekom Prioritas)
  const categoryStats = useMemo(() => {
    const getStats = (jenis: 'laporan_rapor' | 'rekom_keseluruhan' | 'rekom_prioritas') => {
      const items = raporPendidikanItems.filter((i) => (i.jenisDokumen || 'rekom_prioritas') === jenis);
      const selected = items.filter((i) => i.isSelected);
      const totalPagu = selected.reduce((sum, i) => sum + i.kegiatanArkas.total, 0);
      return {
        total: items.length,
        selected: selected.length,
        totalPagu,
        allSelected: items.length > 0 && selected.length === items.length,
        noneSelected: selected.length === 0
      };
    };

    return {
      laporan: getStats('laporan_rapor'),
      keseluruhan: getStats('rekom_keseluruhan'),
      prioritas: getStats('rekom_prioritas')
    };
  }, [raporPendidikanItems]);

  // Toggle all items in a specific category
  const toggleCategorySelection = (jenis: 'laporan_rapor' | 'rekom_keseluruhan' | 'rekom_prioritas') => {
    const stats = categoryStats[jenis === 'laporan_rapor' ? 'laporan' : jenis === 'rekom_keseluruhan' ? 'keseluruhan' : 'prioritas'];
    const targetState = !stats.allSelected;
    setRaporPendidikanItems((prev) =>
      prev.map((item) => {
        const itemCat = item.jenisDokumen || 'rekom_prioritas';
        if (itemCat === jenis) {
          return { ...item, isSelected: targetState };
        }
        return item;
      })
    );
  };

  // Totals for Rapor Mutu Items
  const raporStats = useMemo(() => {
    const selected = raporPendidikanItems.filter((i) => i.isSelected);
    const totalPaguMutu = selected.reduce((sum, item) => sum + item.kegiatanArkas.total, 0);
    const kurangCount = raporPendidikanItems.filter((i) => i.capaian === 'Kurang').length;
    const sedangCount = raporPendidikanItems.filter((i) => i.capaian === 'Sedang').length;
    const baikCount = raporPendidikanItems.filter((i) => i.capaian === 'Baik').length;
    return {
      totalCount: raporPendidikanItems.length,
      selectedCount: selected.length,
      totalPaguMutu,
      kurangCount,
      sedangCount,
      baikCount
    };
  }, [raporPendidikanItems]);

  // Totals for RAPBS Rutin Items
  const rapbsStats = useMemo(() => {
    const selected = rapbsSebelumnyaItems.filter((i) => i.isSelected);
    let totalPaguRutin = 0;
    let totalPegawai = 0;
    let totalBarangJasa = 0;

    selected.forEach((item) => {
      const factor = 1 + (item.penyesuaianPersen || 0) / 100;
      const nominal = Math.round(item.total * factor);
      totalPaguRutin += nominal;
      if (item.kategoriBelanja === 'Belanja Pegawai') {
        totalPegawai += nominal;
      } else {
        totalBarangJasa += nominal;
      }
    });

    return {
      totalCount: rapbsSebelumnyaItems.length,
      selectedCount: selected.length,
      totalPaguRutin,
      totalPegawai,
      totalBarangJasa
    };
  }, [rapbsSebelumnyaItems]);

  // Combined Synergy Calculations
  const combinedStats = useMemo(() => {
    const totalGabungan = rapbsStats.totalPaguRutin + raporStats.totalPaguMutu;
    const totalPegawai = rapbsStats.totalPegawai;
    const pctPegawai = totalGabungan > 0 ? (totalPegawai / totalGabungan) * 100 : 0;
    const isPegawaiCompliant = pctPegawai <= 50;

    return {
      totalGabungan,
      totalPegawai,
      totalBarangJasa: totalGabungan - totalPegawai,
      pctPegawai,
      isPegawaiCompliant,
      porsiRutin: totalGabungan > 0 ? (rapbsStats.totalPaguRutin / totalGabungan) * 100 : 0,
      porsiMutu: totalGabungan > 0 ? (raporStats.totalPaguMutu / totalGabungan) * 100 : 0
    };
  }, [rapbsStats, raporStats]);

  // Handle Universal Rapor File Upload (.xlsx, .xls, .csv, .docx, .doc, .pdf, .txt)
  const handleRaporUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingRapor(true);
    setUploadError(null);
    try {
      const result = await parseUniversalRaporFileWithMeta(file);
      setRaporPendidikanItems(result.items);
      setRaporUploadMeta({
        totalSheetsInFile: result.totalSheetsInFile,
        allSheetNames: result.allSheetNames,
        sheetSummaries: result.sheetSummaries,
        fileName: result.fileName
      });
      // Sinkronkan otomatis ke Konsep RKAS
      const activeRapbs = rapbsSebelumnyaItems.filter((i) => i.isSelected);
      const activeRapor = result.items.filter((i) => i.isSelected);
      const harmonized = applyPbdToRkas(activeRapor, activeRapbs, true, false);

      setAutoSyncNotice({
        show: true,
        message: `File Rapor "${result.fileName}" berhasil diunggah (${result.items.length} kegiatan). Data langsung diselaraskan & disimpan ke Konsep RKAS (${harmonized.length} kegiatan draft).`,
        count: harmonized.length
      });
      setActiveTab('rapor');
    } catch (err: any) {
      setUploadError(`Gagal membaca file Rapor Pendidikan: ${err?.message || 'Format tidak valid'}`);
    } finally {
      setIsUploadingRapor(false);
      e.target.value = '';
    }
  };

  // Handle Universal RAPBS File Upload (.xlsx, .xls, .csv, .docx, .doc, .pdf, .txt)
  const handleRapbsUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingRapbs(true);
    setUploadError(null);
    try {
      const result = await parseUniversalRapbsFileWithMeta(file);
      setRapbsSebelumnyaItems(result.items);
      setRapbsUploadMeta({
        totalSheetsInFile: result.totalSheetsInFile,
        allSheetNames: result.allSheetNames,
        sheetSummaries: result.sheetSummaries,
        fileName: result.fileName
      });
      // Sinkronkan otomatis ke Konsep RKAS
      const activeRapor = raporPendidikanItems.filter((i) => i.isSelected);
      const activeRapbs = result.items.filter((i) => i.isSelected);
      const harmonized = applyPbdToRkas(activeRapor, activeRapbs, true, false);

      setAutoSyncNotice({
        show: true,
        message: `File RAPBS "${result.fileName}" berhasil diunggah (${result.items.length} kegiatan). Data langsung diselaraskan & disimpan ke Konsep RKAS (${harmonized.length} kegiatan draft).`,
        count: harmonized.length
      });
      setActiveTab('rapbs');
    } catch (err: any) {
      setUploadError(`Gagal membaca file RAPBS: ${err?.message || 'Format tidak valid'}`);
    } finally {
      setIsUploadingRapbs(false);
      e.target.value = '';
    }
  };

  // Update inline budget on Rapor item
  const updateRaporBudget = (id: string, newTotal: number) => {
    const clean = Math.max(0, Math.round(newTotal || 0));
    const half = Math.round(clean / 2);
    setRaporPendidikanItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              kegiatanArkas: {
                ...item.kegiatanArkas,
                hargaSatuan: Math.round(clean / Math.max(1, item.kegiatanArkas.volume)),
                total: clean,
                distribusiBulan: [0, 0, half, 0, 0, clean - half, 0, 0, 0, 0, 0, 0]
              }
            }
          : item
      )
    );
  };

  // Update inline budget on RAPBS item
  const updateRapbsBudget = (id: string, newTotal: number) => {
    const clean = Math.max(0, Math.round(newTotal || 0));
    const perBulan = Math.round(clean / 12);
    setRapbsSebelumnyaItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              hargaSatuan: Math.round(clean / Math.max(1, item.volume)),
              total: clean,
              distribusiBulan: [
                perBulan, perBulan, perBulan, perBulan, perBulan, perBulan,
                perBulan, perBulan, perBulan, perBulan, perBulan, clean - perBulan * 11
              ]
            }
          : item
      )
    );
  };

  // Open Paste Modal for user copying from Word / PDF / Web
  const handleOpenPasteModal = (target: 'rapor' | 'rapbs') => {
    setPasteTarget(target);
    setPastedRawText('');
    setUploadError(null);
    setIsPasteModalOpen(true);
  };

  // Process Pasted Text
  const handleProcessPastedText = () => {
    if (!pastedRawText.trim()) {
      setUploadError('Teks yang ditempel masih kosong. Silakan salin tabel atau teks dari Word / PDF / Excel terlebih dahulu.');
      return;
    }

    try {
      if (pasteTarget === 'rapor') {
        const parsed = parsePastedTextRapor(pastedRawText);
        setRaporPendidikanItems(parsed);
        const activeRapbs = rapbsSebelumnyaItems.filter((i) => i.isSelected);
        const activeRapor = parsed.filter((i) => i.isSelected);
        const harmonized = applyPbdToRkas(activeRapor, activeRapbs, true, false);

        setAutoSyncNotice({
          show: true,
          message: `Teks Rapor Pendidikan berhasil diproses (${parsed.length} kegiatan). Data langsung disimpan ke Konsep RKAS (${harmonized.length} kegiatan draft).`,
          count: harmonized.length
        });
        setActiveTab('rapor');
      } else {
        const parsed = parsePastedTextRapbs(pastedRawText);
        setRapbsSebelumnyaItems(parsed);
        const activeRapor = raporPendidikanItems.filter((i) => i.isSelected);
        const activeRapbs = parsed.filter((i) => i.isSelected);
        const harmonized = applyPbdToRkas(activeRapor, activeRapbs, true, false);

        setAutoSyncNotice({
          show: true,
          message: `Teks RAPBS berhasil diproses (${parsed.length} kegiatan). Data langsung disimpan ke Konsep RKAS (${harmonized.length} kegiatan draft).`,
          count: harmonized.length
        });
        setActiveTab('rapbs');
      }
      setIsPasteModalOpen(false);
      setPastedRawText('');
    } catch (err: any) {
      setUploadError(`Gagal memproses teks: ${err?.message || 'Format tidak dikenali'}`);
    }
  };

  // Toggle Rapor Item
  const toggleRaporItem = (id: string) => {
    setRaporPendidikanItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, isSelected: !item.isSelected } : item))
    );
  };

  // Toggle RAPBS Item
  const toggleRapbsItem = (id: string) => {
    setRapbsSebelumnyaItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, isSelected: !item.isSelected } : item))
    );
  };

  // Apply Global Inflation to RAPBS
  const handleApplyGlobalInflation = (percent: number) => {
    setGlobalInflation(percent);
    setRapbsSebelumnyaItems((prev) =>
      prev.map((item) => ({ ...item, penyesuaianPersen: percent }))
    );
  };

  // Apply PBD to RKAS
  const handleApplyToRkas = () => {
    const selectedRapor = raporPendidikanItems.filter((i) => i.isSelected);
    const selectedRapbs = rapbsSebelumnyaItems.filter((i) => i.isSelected);

    if (selectedRapor.length === 0 && selectedRapbs.length === 0) {
      alert('Pilih minimal satu kegiatan dari Rapor Pendidikan atau RAPBS.');
      return;
    }

    applyPbdToRkas(selectedRapor, selectedRapbs, replaceExisting);
  };

  // Export Combined Draft to Excel
  const handleExportDraftExcel = () => {
    const selectedRapor = raporPendidikanItems.filter((i) => i.isSelected);
    const selectedRapbs = rapbsSebelumnyaItems.filter((i) => i.isSelected);

    const rapbsRows = selectedRapbs.map((item, idx) => {
      const factor = 1 + (item.penyesuaianPersen || 0) / 100;
      return {
        'No': idx + 1,
        'Sumber': 'RAPBS Sebelumnya (Rutin)',
        'Pos Belanja': item.posBelanja,
        'Kode Standar SNP': item.kodeStandar,
        'Kode Kegiatan': item.kodeKegiatan,
        'Nama Kegiatan': item.namaKegiatan,
        'Kode Rekening': item.kodeRekening,
        'Uraian': item.uraian,
        'Volume': item.volume,
        'Satuan': item.satuan,
        'Harga Satuan (Rp)': Math.round(item.hargaSatuan * factor),
        'Total (Rp)': Math.round(item.total * factor),
        'Kategori': item.kategoriBelanja
      };
    });

    const raporRows = selectedRapor.map((item, idx) => ({
      'No': idx + 1,
      'Sumber': `Rapor Mutu (${item.kodeIndikator})`,
      'Indikator Prioritas': item.namaIndikator,
      'Akar Masalah': item.akarMasalah,
      'Inspirasi Benahi': item.inspirasiBenahi,
      'Kode Standar SNP': item.kegiatanArkas.kodeStandar,
      'Kode Kegiatan': item.kegiatanArkas.kodeKegiatan,
      'Nama Kegiatan ARKAS': item.kegiatanArkas.namaKegiatan,
      'Kode Rekening': item.kegiatanArkas.kodeRekening,
      'Uraian': item.kegiatanArkas.uraian,
      'Volume': item.kegiatanArkas.volume,
      'Satuan': item.kegiatanArkas.satuan,
      'Harga Satuan (Rp)': item.kegiatanArkas.hargaSatuan,
      'Total (Rp)': item.kegiatanArkas.total,
      'Kategori': item.kegiatanArkas.kategoriBelanja
    }));

    exportToExcel(
      [
        { name: 'Belanja_Rutin_RAPBS', data: rapbsRows },
        { name: 'Intervensi_Mutu_Rapor', data: raporRows }
      ],
      `Draft_PBD_ARKAS_${schoolProfile.namaSekolah.replace(/\s+/g, '_')}_2026`
    );
  };

  return (
    <div className="space-y-6">
      {/* Top Banner (Hidden in print) */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white p-6 rounded-2xl shadow-md border border-blue-800 no-print">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-1 rounded-md bg-blue-500/20 text-blue-300 border border-blue-400/30 text-[11px] font-bold tracking-wide flex items-center gap-1.5 uppercase">
                <Sparkles className="w-3.5 h-3.5 text-blue-400" />
                Perencanaan Berbasis Data (PBD)
              </span>
              <span className="px-2.5 py-1 rounded-md bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-[11px] font-bold">
                Kemendikbudristek ARKAS 2026
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">
              Penyusunan ARKAS dari RAPBS &amp; Rapor Pendidikan
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
              Otomasi penyusunan Kertas Kerja ARKAS menggabungkan kebutuhan <strong>Operasional Rutin (RAPBS Sebelumnya)</strong> dengan <strong>Intervensi Mutu Prioritas (Rapor Pendidikan)</strong> sesuai Standar Nasional Pendidikan.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {(raporPendidikanItems.length > 0 || rapbsSebelumnyaItems.length > 0) && (
              <button
                onClick={() => {
                  clearPbdData();
                  setRaporUploadMeta(null);
                  setRapbsUploadMeta(null);
                }}
                className="px-3.5 py-2 text-xs font-semibold bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 border border-rose-400/30 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
                title="Hapus seluruh data Rapor Pendidikan & RAPBS yang dimuat"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Kosongkan PBD
              </button>
            )}
            <button
              onClick={() => window.print()}
              className="px-3.5 py-2 text-xs font-semibold bg-white/10 hover:bg-white/20 text-white border border-white/20 rounded-xl transition-all flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" />
              Cetak Dokumen PBD
            </button>
            <button
              onClick={handleApplyToRkas}
              className="px-4 py-2.5 text-xs font-bold bg-amber-400 hover:bg-amber-300 active:scale-95 text-slate-950 rounded-xl shadow-lg transition-all flex items-center gap-2 cursor-pointer"
              title="Buka dan verifikasi seluruh draft di Konsep RKAS"
            >
              <Sparkles className="w-4 h-4" />
              Buka Konsep RKAS ({konsepRkasItems.length} Kegiatan)
            </button>
          </div>
        </div>

        {uploadError && (
          <div className="mt-4 p-3 bg-rose-500/20 border border-rose-500/40 rounded-xl text-xs text-rose-200 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
            <span>{uploadError}</span>
          </div>
        )}

        {(raporUploadMeta || rapbsUploadMeta) && (
          <div className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-3 text-xs">
            {raporUploadMeta && (
              <div className="p-3 bg-emerald-500/15 border border-emerald-400/35 rounded-xl text-emerald-100 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold flex items-center gap-1.5 text-emerald-300">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    Rapor Diupload: {raporUploadMeta.fileName}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-emerald-400/20 text-emerald-200 font-mono text-[10px] font-bold">
                    Total {raporUploadMeta.totalSheetsInFile} Sheet
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {raporUploadMeta.sheetSummaries.map((s) => (
                    <span
                      key={s.sheetName}
                      className={`px-2 py-0.5 rounded text-[10px] font-medium border ${
                        s.skipped
                          ? 'bg-slate-800/60 border-slate-600 text-slate-300'
                          : 'bg-emerald-950/60 border-emerald-400/40 text-emerald-200'
                      }`}
                      title={s.skipReason || `Header baris ke-${s.headerRowIndex}`}
                    >
                      {s.sheetName}: {s.skipped ? 'Dilewati' : `${s.rowCount} baris`}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {rapbsUploadMeta && (
              <div className="p-3 bg-blue-500/15 border border-blue-400/35 rounded-xl text-blue-100 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold flex items-center gap-1.5 text-blue-200">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    RAPBS Diupload: {rapbsUploadMeta.fileName}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-blue-400/20 text-blue-200 font-mono text-[10px] font-bold">
                    Total {rapbsUploadMeta.totalSheetsInFile} Sheet
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {rapbsUploadMeta.sheetSummaries.map((s) => (
                    <span
                      key={s.sheetName}
                      className={`px-2 py-0.5 rounded text-[10px] font-medium border ${
                        s.skipped
                          ? 'bg-slate-800/60 border-slate-600 text-slate-300'
                          : 'bg-blue-950/60 border-blue-400/40 text-blue-200'
                      }`}
                    >
                      {s.sheetName}: {s.skipped ? 'Dilewati' : `${s.rowCount} pos`}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Auto-Sync Notification Banner upon Upload / Paste */}
      {autoSyncNotice?.show && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-950 p-3.5 rounded-xl flex flex-wrap items-center justify-between gap-3 shadow-xs animate-in fade-in slide-in-from-top-2 duration-200 no-print">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-emerald-600 text-white rounded-lg shrink-0">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <div>
              <div className="font-bold text-xs text-emerald-900">
                Data Otomatis Tersimpan di Konsep RKAS
              </div>
              <div className="text-[11px] text-emerald-800">
                {autoSyncNotice.message}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setCurrentTab('rkas')}
              className="px-3 py-1.5 text-xs font-bold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg shadow-xs flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              Buka Konsep RKAS ({autoSyncNotice.count}) <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setAutoSyncNotice(null)}
              className="p-1.5 text-emerald-700 hover:bg-emerald-200 rounded-lg cursor-pointer transition-colors"
              title="Tutup pemberitahuan"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Persistent Konsep RKAS Auto-Sync Bar */}
      <div className="bg-gradient-to-r from-amber-500/15 via-blue-500/10 to-indigo-500/10 border border-amber-300/80 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3 shadow-xs no-print">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-amber-500 text-slate-950 shadow-xs shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-black uppercase tracking-wider text-amber-900 bg-amber-200/90 px-2 py-0.5 rounded">
                SINKRONISASI KONSEP OTOMATIS: AKTIF
              </span>
              <span className="text-xs font-bold text-slate-800">
                {konsepRkasItems.length > 0
                  ? `${konsepRkasItems.length} kegiatan tersimpan di Tahap 1: Konsep RKAS`
                  : 'Belum ada kegiatan di Konsep RKAS'}
              </span>
            </div>
            <p className="text-[11px] text-slate-600 mt-0.5">
              Setiap kali Anda upload file RAPBS atau Rapor Pendidikan, anggaran otomatis dihitung dan langsung tersimpan di <strong>Konsep RKAS</strong> untuk verifikasi, filter, edit, dan eliminasi sebelum finalisasi.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => {
              const res = syncPbdToKonsep(undefined, undefined, false);
              setAutoSyncNotice({
                show: true,
                message: `Berhasil menyinkronkan ulang data PBD ke Konsep RKAS (${res.length} kegiatan).`,
                count: res.length
              });
            }}
            className="px-3 py-1.5 text-xs font-semibold text-amber-900 bg-amber-100 hover:bg-amber-200 border border-amber-300 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Sinkronkan ulang data tercentang ke Konsep RKAS"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Sinkronkan Ulang
          </button>
          <button
            onClick={() => setCurrentTab('rkas')}
            className="px-3.5 py-1.5 text-xs font-bold text-slate-950 bg-amber-400 hover:bg-amber-500 rounded-lg shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            Buka Konsep RKAS ({konsepRkasItems.length}) <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Workflow Tabs (Hidden in print) */}
      <div className="bg-white p-2 rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-2 no-print">
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg flex-wrap">
          <button
            onClick={() => setActiveTab('integrasi')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-all flex items-center gap-2 ${
              activeTab === 'integrasi'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Layers className="w-4 h-4" />
            1. Sinergi &amp; Simulasi Anggaran ({formatRupiah(combinedStats.totalGabungan)})
          </button>
          <button
            onClick={() => setActiveTab('rapor')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-all flex items-center gap-2 ${
              activeTab === 'rapor'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Award className="w-4 h-4" />
            2. Rapor Pendidikan: Rekomendasi Prioritas ({raporStats.selectedCount}/{raporStats.totalCount})
          </button>
          <button
            onClick={() => setActiveTab('rapbs')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-all flex items-center gap-2 ${
              activeTab === 'rapbs'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileSpreadsheet className="w-4 h-4" />
            3. RAPBS Sebelumnya: Operasional Rutin ({rapbsStats.selectedCount}/{rapbsStats.totalCount})
          </button>
          <button
            onClick={() => setActiveTab('himbauan_jayapura')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-all flex items-center gap-2 ${
              activeTab === 'himbauan_jayapura'
                ? 'bg-amber-600 text-white shadow-xs font-bold'
                : 'text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200'
            }`}
          >
            <ShieldCheck className="w-4 h-4 text-amber-500" />
            4. Berkas Himbauan Dinas Jayapura (6 Dokumen Wajib)
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-500 text-white">
              Wajib 2027
            </span>
          </button>
        </div>

        <div className="flex items-center gap-2 px-2">
          <label className="text-xs text-slate-600 flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={replaceExisting}
              onChange={(e) => setReplaceExisting(e.target.checked)}
              className="rounded text-blue-600 focus:ring-blue-500"
            />
            <span className="font-medium text-slate-700">Perbarui Kertas Kerja Utama (Ganti Penuh)</span>
          </label>
        </div>
      </div>

      {/* ============================================================== */}
      {/* TAB 1: INTEGRASI & SIMULASI ANGGARAN                           */}
      {/* ============================================================== */}
      {activeTab === 'integrasi' && (
        <div className="space-y-6 no-print">
          {/* Quick Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Metric 1: Total Anggaran Gabungan */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                Total RKAS PBD Terproyeksi
              </span>
              <div className="text-2xl font-black text-slate-900 font-mono mt-1">
                {formatRupiah(combinedStats.totalGabungan)}
              </div>
              <p className="text-xs text-slate-500 mt-1">
                {raporStats.selectedCount + rapbsStats.selectedCount} Kegiatan Terintegrasi
              </p>
            </div>

            {/* Metric 2: Porsi Rutin vs Mutu */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                Komposisi Rutin &amp; Mutu
              </span>
              <div className="flex items-center gap-2 mt-2">
                <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                  Rutin: {combinedStats.porsiRutin.toFixed(0)}%
                </span>
                <span className="text-xs font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded border border-purple-200">
                  Mutu: {combinedStats.porsiMutu.toFixed(0)}%
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-2">
                Rutin: {formatRupiah(rapbsStats.totalPaguRutin)} · Mutu: {formatRupiah(raporStats.totalPaguMutu)}
              </p>
            </div>

            {/* Metric 3: Kepatuhan Honor Pegawai (50% Permendikbud) */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  Belanja Pegawai (Honor)
                </span>
                {combinedStats.isPegawaiCompliant ? (
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Patuh (&lt;50%)
                  </span>
                ) : (
                  <span className="text-[10px] font-bold text-rose-700 bg-rose-50 px-1.5 py-0.5 rounded border border-rose-200 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> &gt;50% BOS
                  </span>
                )}
              </div>
              <div className="text-2xl font-bold text-amber-700 font-mono mt-1">
                {formatRupiah(combinedStats.totalPegawai)}
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                Porsi Honor: <strong>{combinedStats.pctPegawai.toFixed(1)}%</strong> dari total BOS
              </p>
            </div>

            {/* Metric 4: Belanja Barang, Jasa & Modal */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                Barang, Jasa &amp; Sarpras
              </span>
              <div className="text-2xl font-bold text-indigo-700 font-mono mt-1">
                {formatRupiah(combinedStats.totalBarangJasa)}
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                Buku, ATK, Listrik, Pelatihan, P5 &amp; TPPK
              </p>
            </div>
          </div>

          {/* Action Callout & Quick Upload Shortcuts */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Box Sumber 1: Rapor Pendidikan */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-purple-100 text-purple-700 flex items-center justify-center font-bold">
                    1
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">Sumber: Rapor Pendidikan</h3>
                    <p className="text-xs text-slate-500">Lembar Rekomendasi Prioritas Mutu</p>
                  </div>
                </div>
                <span className="text-xs font-semibold text-purple-700 bg-purple-50 px-2.5 py-1 rounded-lg border border-purple-200">
                  {raporStats.selectedCount} Terpilih
                </span>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">
                Memuat prioritas capaian Asesmen Nasional (Literasi, Numerasi, Karakter, Iklim Keamanan TPPK, Kualitas Pembelajaran).
              </p>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <label className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-semibold cursor-pointer transition-colors flex items-center gap-1.5 shadow-xs">
                  <Upload className="w-3.5 h-3.5" />
                  {isUploadingRapor ? 'Membaca File...' : 'Upload File Rapor (Excel/Word/PDF)'}
                  <input
                    type="file"
                    accept=".xlsx,.xls,.csv,.doc,.docx,.pdf,.txt"
                    onChange={handleRaporUpload}
                    className="hidden"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => handleOpenPasteModal('rapor')}
                  className="px-3 py-1.5 bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5"
                  title="Salin dan tempel teks dari Word / PDF"
                >
                  <FileType className="w-3.5 h-3.5" />
                  Tempel Teks (Word/PDF)
                </button>
                <button
                  onClick={downloadTemplateRaporPendidikan}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  Format
                </button>
                <button
                  onClick={() => setActiveTab('rapor')}
                  className="px-3 py-1.5 text-purple-700 hover:bg-purple-50 rounded-lg text-xs font-semibold ml-auto flex items-center gap-1"
                >
                  Kelola Detail <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Box Sumber 2: RAPBS Sebelumnya */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
                    2
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">Sumber: RAPBS Sebelumnya</h3>
                    <p className="text-xs text-slate-500">Mata Anggaran Operasional Rutin Sekolah</p>
                  </div>
                </div>
                <span className="text-xs font-semibold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-200">
                  {rapbsStats.selectedCount} Terpilih
                </span>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">
                Memuat belanja rutin wajib (Honor Guru &amp; Tendik Non-ASN, Listrik, Internet, ATK, Kebersihan, Pemeliharaan Gedung).
              </p>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <label className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold cursor-pointer transition-colors flex items-center gap-1.5 shadow-xs">
                  <Upload className="w-3.5 h-3.5" />
                  {isUploadingRapbs ? 'Membaca File...' : 'Upload RAPBS (Excel/Word/PDF)'}
                  <input
                    type="file"
                    accept=".xlsx,.xls,.csv,.doc,.docx,.pdf,.txt"
                    onChange={handleRapbsUpload}
                    className="hidden"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => handleOpenPasteModal('rapbs')}
                  className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5"
                  title="Salin dan tempel teks dari Word / PDF"
                >
                  <FileType className="w-3.5 h-3.5" />
                  Tempel Teks (Word/PDF)
                </button>
                <button
                  onClick={downloadTemplateRapbsSebelumnya}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  Format
                </button>
                <button
                  onClick={() => setActiveTab('rapbs')}
                  className="px-3 py-1.5 text-blue-700 hover:bg-blue-50 rounded-lg text-xs font-semibold ml-auto flex items-center gap-1"
                >
                  Kelola Detail <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Integrated Preview Table */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/70">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">
                  Pratinjau Kertas Kerja Gabungan (Siap Disinkronkan ke ARKAS)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Daftar seluruh pos belanja rutin dan intervensi rekomendasi prioritas
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => {
                    if (confirm('Yakin ingin MENGOSONGKAN seluruh dokumen Rapor Pendidikan dan RAPBS Sebelumnya? Data yang telah diunggah akan direset.')) {
                      clearPbdData();
                    }
                  }}
                  disabled={rapbsSebelumnyaItems.length === 0 && raporPendidikanItems.length === 0}
                  className="px-3 py-1.5 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg transition-colors flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                  title="Hapus / Reset semua dokumen PBD yang diunggah"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Reset Dokumen PBD
                </button>
                <button
                  onClick={handleExportDraftExcel}
                  className="px-3 py-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" /> Export Excel Draft (.xlsx)
                </button>
                <button
                  onClick={handleApplyToRkas}
                  className="px-4 py-1.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors shadow-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" /> Simpan ke RKAS
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-600 uppercase text-[10px] tracking-wider border-b border-slate-200 font-bold">
                  <tr>
                    <th className="px-3 py-3 w-10 text-center">No</th>
                    <th className="px-3 py-3">Sumber Data</th>
                    <th className="px-3 py-3">Kode &amp; Nama Kegiatan ARKAS</th>
                    <th className="px-3 py-3">Kode Rekening</th>
                    <th className="px-3 py-3">Uraian / Spesifikasi Belanja</th>
                    <th className="px-3 py-3 text-center">Volume</th>
                    <th className="px-3 py-3 text-right">Harga Satuan</th>
                    <th className="px-3 py-3 text-right font-bold">Total Anggaran</th>
                    <th className="px-3 py-3 text-center">Kategori</th>
                    <th className="px-3 py-3 text-center no-print">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rapbsStats.selectedCount === 0 && raporStats.selectedCount === 0 && (
                    <tr>
                      <td colSpan={10} className="px-4 py-12 text-center text-slate-500">
                        <div className="font-semibold text-slate-700 text-sm">
                          Belum ada data program &amp; biaya PBD yang dimuat
                        </div>
                        <p className="text-xs text-slate-400 mt-1 max-w-lg mx-auto">
                          Silakan unggah file <strong>Rapor Pendidikan</strong> dan/atau <strong>RAPBS Sebelumnya</strong> di atas (Excel/Word/PDF) lalu centang item yang akan diselaraskan ke RKAS.
                        </p>
                      </td>
                    </tr>
                  )}
                  {/* RAPBS Items */}
                  {rapbsSebelumnyaItems
                    .filter((i) => i.isSelected)
                    .map((item, idx) => {
                      const factor = 1 + (item.penyesuaianPersen || 0) / 100;
                      const adjustedHarga = Math.round(item.hargaSatuan * factor);
                      const adjustedTotal = Math.round(item.total * factor);

                      return (
                        <tr key={item.id} className="hover:bg-slate-50/70">
                          <td className="px-3 py-2.5 text-center font-mono text-slate-400">{idx + 1}</td>
                          <td className="px-3 py-2.5 whitespace-nowrap">
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-800 border border-blue-200">
                              RAPBS Rutin
                            </span>
                          </td>
                          <td className="px-3 py-2.5">
                            <div className="font-semibold text-slate-900">{item.namaKegiatan}</div>
                            <div className="text-[10px] font-mono text-slate-500">{item.kodeKegiatan} · SNP {item.kodeStandar}</div>
                          </td>
                          <td className="px-3 py-2.5 font-mono text-[11px] text-slate-600">
                            {item.kodeRekening}
                          </td>
                          <td className="px-3 py-2.5 text-slate-700 max-w-xs">{item.uraian}</td>
                          <td className="px-3 py-2.5 text-center font-mono">{item.volume} {item.satuan}</td>
                          <td className="px-3 py-2.5 text-right font-mono text-slate-600">{formatRupiah(adjustedHarga)}</td>
                          <td className="px-3 py-2.5 text-right font-mono font-bold text-slate-900">{formatRupiah(adjustedTotal)}</td>
                          <td className="px-3 py-2.5 text-center">
                            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                              item.kategoriBelanja === 'Belanja Pegawai'
                                ? 'bg-amber-50 text-amber-800 border border-amber-200'
                                : 'bg-slate-100 text-slate-700'
                            }`}>
                              {item.kategoriBelanja}
                            </span>
                          </td>
                          <td className="px-3 py-2.5 text-center no-print whitespace-nowrap">
                            <div className="flex items-center justify-center gap-1">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingRapbsItem(item);
                                  setIsRapbsModalOpen(true);
                                }}
                                className="p-1 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded"
                                title="Edit item RAPBS"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  if (confirm(`Hapus pos belanja "${item.posBelanja}"?`)) {
                                    deleteRapbsItem(item.id);
                                  }
                                }}
                                className="p-1 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded"
                                title="Hapus data tidak sesuai"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}

                  {/* Rapor Pendidikan Items */}
                  {raporPendidikanItems
                    .filter((i) => i.isSelected)
                    .map((item, idx) => {
                      const arkas = item.kegiatanArkas;
                      const globalIdx = rapbsStats.selectedCount + idx + 1;

                      return (
                        <tr key={item.id} className="hover:bg-purple-50/40 bg-purple-50/10">
                          <td className="px-3 py-2.5 text-center font-mono text-slate-400">{globalIdx}</td>
                          <td className="px-3 py-2.5 whitespace-nowrap">
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-100 text-purple-800 border border-purple-200">
                              Rapor {item.kodeIndikator}
                            </span>
                          </td>
                          <td className="px-3 py-2.5">
                            <div className="font-semibold text-purple-950">{arkas.namaKegiatan}</div>
                            <div className="text-[10px] text-purple-700 font-mono">
                              {arkas.kodeKegiatan} · {arkas.namaStandar}
                            </div>
                          </td>
                          <td className="px-3 py-2.5 font-mono text-[11px] text-slate-600">
                            {arkas.kodeRekening}
                          </td>
                          <td className="px-3 py-2.5 text-slate-700 max-w-xs">{arkas.uraian}</td>
                          <td className="px-3 py-2.5 text-center font-mono">{arkas.volume} {arkas.satuan}</td>
                          <td className="px-3 py-2.5 text-right font-mono text-slate-600">{formatRupiah(arkas.hargaSatuan)}</td>
                          <td className="px-3 py-2.5 text-right font-mono font-bold text-purple-900">{formatRupiah(arkas.total)}</td>
                          <td className="px-3 py-2.5 text-center">
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
                              {arkas.kategoriBelanja}
                            </span>
                          </td>
                          <td className="px-3 py-2.5 text-center no-print whitespace-nowrap">
                            <div className="flex items-center justify-center gap-1">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingRaporItem(item);
                                  setIsRaporModalOpen(true);
                                }}
                                className="p-1 text-slate-500 hover:text-purple-600 hover:bg-purple-50 rounded"
                                title="Edit item Rapor"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  if (confirm(`Hapus indikator "${item.namaIndikator}"?`)) {
                                    deleteRaporItem(item.id);
                                  }
                                }}
                                className="p-1 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded"
                                title="Hapus data tidak sesuai"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
                <tfoot className="bg-slate-100 font-bold border-t-2 border-slate-300">
                  <tr>
                    <td colSpan={7} className="px-4 py-3 text-right uppercase text-[11px] text-slate-700">
                      Total Pagu Kertas Kerja Gabungan (PBD):
                    </td>
                    <td className="px-3 py-3 text-right font-mono font-black text-sm text-blue-900">
                      {formatRupiah(combinedStats.totalGabungan)}
                    </td>
                    <td colSpan={2} className="px-3 py-3 text-center text-xs text-slate-500">
                      {raporStats.selectedCount + rapbsStats.selectedCount} Item
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 2: RAPOR PENDIDIKAN - REKOMENDASI PRIORITAS                */}
      {/* ============================================================== */}
      {activeTab === 'rapor' && (
        <div className="space-y-5 no-print">
          {/* Header Controls */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-slate-900">
                  Rekomendasi Prioritas Rapor Pendidikan
                </h2>
                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-purple-100 text-purple-800">
                  Kemendikbudristek PBD
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Indikator capaian rendah dan sedang yang wajib diprioritaskan dalam program BOS 2026
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setEditingRaporItem(null);
                  setIsRaporModalOpen(true);
                }}
                className="px-3.5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Tambah Rapor Manual
              </button>

              <label className="px-3.5 py-2 text-xs font-semibold text-white bg-purple-600 hover:bg-purple-700 rounded-lg cursor-pointer transition-colors flex items-center gap-1.5 shadow-xs">
                <Upload className="w-3.5 h-3.5" />
                {isUploadingRapor ? 'Memproses File...' : 'Upload File Rapor (Excel/Word/PDF)'}
                <input
                  type="file"
                  accept=".xlsx,.xls,.csv,.doc,.docx,.pdf,.txt"
                  onChange={handleRaporUpload}
                  className="hidden"
                />
              </label>

              <button
                type="button"
                onClick={() => handleOpenPasteModal('rapor')}
                className="px-3 py-2 text-xs font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-200 rounded-lg transition-colors flex items-center gap-1.5"
                title="Salin dan tempel teks dari Word / PDF"
              >
                <FileType className="w-3.5 h-3.5" />
                Tempel Teks (Word/PDF)
              </button>

              <button
                onClick={downloadTemplateRaporPendidikan}
                className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" /> Download Template
              </button>

              <button
                onClick={() => {
                  setRaporPendidikanItems((prev) => prev.map((i) => ({ ...i, isSelected: true })));
                }}
                className="px-3 py-2 text-xs font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100 rounded-lg cursor-pointer"
              >
                Pilih Semua
              </button>

              <button
                type="button"
                onClick={() => {
                  if (confirm('Hapus seluruh indikator Rapor yang TIDAK dicentang (data yang tidak sesuai/tidak dipilih)?')) {
                    deleteUnselectedRaporItems();
                  }
                }}
                disabled={raporPendidikanItems.length === 0}
                className="px-3 py-2 text-xs font-semibold text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                title="Hapus indikator yang tidak dipilih / tidak sesuai"
              >
                <Trash2 className="w-3.5 h-3.5" /> Hapus Yang Tidak Sesuai
              </button>

              <button
                type="button"
                onClick={() => {
                  if (confirm('Yakin ingin MENGHAPUS / MENGOSONGKAN seluruh data dokumen Rapor Pendidikan?')) {
                    clearRaporItems();
                  }
                }}
                disabled={raporPendidikanItems.length === 0}
                className="px-3 py-2 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                title="Kosongkan seluruh data dokumen Rapor"
              >
                <Trash2 className="w-3.5 h-3.5" /> Kosongkan Rapor
              </button>
            </div>
          </div>

          {/* Centangan 3 Bagian Dokumen Rapor Pendidikan */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-xs uppercase tracking-wider text-slate-700">
                  Pilihan Dokumen Rapor Pendidikan untuk Masuk ke ARKAS:
                </h3>
                <p className="text-[11px] text-slate-500">
                  Gunakan centangan untuk menentukan bagian mana yang akan disinkronkan ke Kertas Kerja ARKAS
                </p>
              </div>
              <span className="text-xs font-bold text-purple-800 bg-purple-50 px-2.5 py-1 rounded-lg border border-purple-200">
                {raporStats.selectedCount} / {raporStats.totalCount} Kegiatan Terpilih
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* 1. Laporan Rapor */}
              <div
                onClick={() => toggleCategorySelection('laporan_rapor')}
                className={`p-4 rounded-xl border-2 transition-all cursor-pointer ${
                  categoryStats.laporan.allSelected
                    ? 'bg-blue-50/80 border-blue-500 shadow-xs ring-1 ring-blue-300'
                    : categoryStats.laporan.selected > 0
                    ? 'bg-blue-50/40 border-blue-300'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={categoryStats.laporan.allSelected}
                      onChange={() => {}}
                      className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 cursor-pointer pointer-events-none"
                    />
                    <h4 className="font-bold text-xs text-slate-900 uppercase tracking-wide">
                      1. Laporan Rapor
                    </h4>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800">
                    {categoryStats.laporan.selected} / {categoryStats.laporan.total} Dipilih
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 mt-2 leading-relaxed">
                  Indikator capaian Asesmen Nasional (A.1 s.d E.3) untuk dimasukkan ke kegiatan ARKAS.
                </p>
                <div className="mt-3 pt-2 border-t border-slate-200/80 flex items-center justify-between text-[11px]">
                  <span className="text-slate-500 font-medium">Pagu Terpilih:</span>
                  <span className="font-mono font-bold text-blue-700">{formatRupiah(categoryStats.laporan.totalPagu)}</span>
                </div>
              </div>

              {/* 2. Rekomendasi Keseluruhan */}
              <div
                onClick={() => toggleCategorySelection('rekom_keseluruhan')}
                className={`p-4 rounded-xl border-2 transition-all cursor-pointer ${
                  categoryStats.keseluruhan.allSelected
                    ? 'bg-indigo-50/80 border-indigo-500 shadow-xs ring-1 ring-indigo-300'
                    : categoryStats.keseluruhan.selected > 0
                    ? 'bg-indigo-50/40 border-indigo-300'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={categoryStats.keseluruhan.allSelected}
                      onChange={() => {}}
                      className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer pointer-events-none"
                    />
                    <h4 className="font-bold text-xs text-slate-900 uppercase tracking-wide">
                      2. Rekom Keseluruhan
                    </h4>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-100 text-indigo-800">
                    {categoryStats.keseluruhan.selected} / {categoryStats.keseluruhan.total} Dipilih
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 mt-2 leading-relaxed">
                  Seluruh program pembenahan mutu (Kombel guru, alat peraga, P5, TPPK, dan digitalisasi).
                </p>
                <div className="mt-3 pt-2 border-t border-slate-200/80 flex items-center justify-between text-[11px]">
                  <span className="text-slate-500 font-medium">Pagu Terpilih:</span>
                  <span className="font-mono font-bold text-indigo-700">{formatRupiah(categoryStats.keseluruhan.totalPagu)}</span>
                </div>
              </div>

              {/* 3. Rekomendasi Prioritas */}
              <div
                onClick={() => toggleCategorySelection('rekom_prioritas')}
                className={`p-4 rounded-xl border-2 transition-all cursor-pointer ${
                  categoryStats.prioritas.allSelected
                    ? 'bg-purple-50/80 border-purple-500 shadow-xs ring-1 ring-purple-300'
                    : categoryStats.prioritas.selected > 0
                    ? 'bg-purple-50/40 border-purple-300'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={categoryStats.prioritas.allSelected}
                      onChange={() => {}}
                      className="w-4 h-4 rounded text-purple-600 focus:ring-purple-500 cursor-pointer pointer-events-none"
                    />
                    <h4 className="font-bold text-xs text-slate-900 uppercase tracking-wide">
                      3. Rekom Prioritas
                    </h4>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-100 text-purple-800">
                    {categoryStats.prioritas.selected} / {categoryStats.prioritas.total} Dipilih
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 mt-2 leading-relaxed">
                  Intervensi prioritas utama mendesak (Buku literasi, workshop numerasi, ramah anak).
                </p>
                <div className="mt-3 pt-2 border-t border-slate-200/80 flex items-center justify-between text-[11px]">
                  <span className="text-slate-500 font-medium">Pagu Terpilih:</span>
                  <span className="font-mono font-bold text-purple-700">{formatRupiah(categoryStats.prioritas.totalPagu)}</span>
                </div>
              </div>
            </div>

            {/* Notification and Quick Link to Pagu 1 Tahun */}
            <div className="p-3 bg-gradient-to-r from-purple-50 via-indigo-50 to-emerald-50 border border-purple-200/80 rounded-xl text-xs text-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-2xs">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-600 shrink-0" />
                <span className="leading-relaxed">
                  <strong>Penyelarasan Cerdas:</strong> Pilih salah satu atau centang seluruhnya dari Rapor Pendidikan. Saat diterapkan, sistem otomatis menyortirnya secara berurutan dengan <strong>RAPBS Sebelumnya</strong> berdasarkan 8 Standar SNP (01-08) dan Kode Rekening.
                </span>
              </div>
              <button
                onClick={() => setCurrentTab('pagu_anggaran')}
                className="px-3.5 py-1.5 text-xs font-bold text-emerald-950 bg-emerald-300 hover:bg-emerald-200 border border-emerald-400 rounded-lg shrink-0 flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
              >
                <Wallet className="w-3.5 h-3.5 text-emerald-900" />
                Atur Pagu Anggaran 1 Tahun &rarr;
              </button>
            </div>
          </div>

          {/* Filter Bar (Jenis Dokumen & Capaian) */}
          <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-slate-500 font-semibold">Tampilkan Bagian:</span>
              <button
                onClick={() => setFilterJenisDokumen('all')}
                className={`px-3 py-1 rounded-md font-medium transition-all cursor-pointer ${
                  filterJenisDokumen === 'all'
                    ? 'bg-slate-900 text-white font-semibold'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                Semua ({raporPendidikanItems.length})
              </button>
              <button
                onClick={() => setFilterJenisDokumen('rekom_prioritas')}
                className={`px-3 py-1 rounded-md font-medium transition-all cursor-pointer ${
                  filterJenisDokumen === 'rekom_prioritas'
                    ? 'bg-purple-600 text-white font-semibold'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                Rekom Prioritas ({categoryStats.prioritas.total})
              </button>
              <button
                onClick={() => setFilterJenisDokumen('rekom_keseluruhan')}
                className={`px-3 py-1 rounded-md font-medium transition-all cursor-pointer ${
                  filterJenisDokumen === 'rekom_keseluruhan'
                    ? 'bg-indigo-600 text-white font-semibold'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                Rekom Keseluruhan ({categoryStats.keseluruhan.total})
              </button>
              <button
                onClick={() => setFilterJenisDokumen('laporan_rapor')}
                className={`px-3 py-1 rounded-md font-medium transition-all cursor-pointer ${
                  filterJenisDokumen === 'laporan_rapor'
                    ? 'bg-blue-600 text-white font-semibold'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                Laporan Rapor ({categoryStats.laporan.total})
              </button>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-slate-500 font-semibold">Filter Capaian:</span>
              {(['all', 'Kurang', 'Sedang', 'Baik'] as const).map((cap) => (
                <button
                  key={cap}
                  onClick={() => setFilterCapaian(cap)}
                  className={`px-2.5 py-1 rounded-md font-medium transition-all cursor-pointer ${
                    filterCapaian === cap
                      ? 'bg-purple-600 text-white font-semibold'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {cap === 'all' ? 'Semua' : cap}
                </button>
              ))}
            </div>
          </div>

          {/* Cards of Rapor Prioritas */}
          <div className="grid grid-cols-1 gap-4">
            {filteredRapor.length === 0 ? (
              <div className="bg-white p-10 rounded-xl border border-dashed border-slate-300 text-center space-y-2">
                <Award className="w-8 h-8 text-purple-300 mx-auto" />
                <div className="font-bold text-slate-700 text-sm">
                  {raporPendidikanItems.length === 0
                    ? 'Belum ada data Rapor Pendidikan yang diunggah'
                    : 'Tidak ada indikator yang sesuai filter'}
                </div>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  {raporPendidikanItems.length === 0
                    ? 'Unggah file Excel/Word/PDF Rapor Pendidikan Anda atau tempel teks rinciannya untuk mulai memilih Laporan Rapor, Rekomendasi Keseluruhan, dan Rekomendasi Prioritas.'
                    : 'Ubah filter kategori dokumen atau capaian untuk melihat indikator lainnya.'}
                </p>
              </div>
            ) : filteredRapor.map((item) => {
              const arkas = item.kegiatanArkas;

              const badgeColor =
                item.capaian === 'Kurang'
                  ? 'bg-rose-100 text-rose-800 border-rose-300'
                  : item.capaian === 'Sedang'
                  ? 'bg-amber-100 text-amber-800 border-amber-300'
                  : 'bg-emerald-100 text-emerald-800 border-emerald-300';

              return (
                <div
                  key={item.id}
                  className={`p-5 rounded-xl border transition-all ${
                    item.isSelected
                      ? 'bg-white border-purple-300 shadow-xs ring-1 ring-purple-200'
                      : 'bg-slate-50/60 border-slate-200 opacity-75'
                  }`}
                >
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <input
                        type="checkbox"
                        checked={item.isSelected}
                        onChange={() => toggleRaporItem(item.id)}
                        className="mt-1 w-4 h-4 rounded text-purple-600 focus:ring-purple-500 cursor-pointer"
                      />
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono text-xs font-black px-2 py-0.5 rounded bg-slate-900 text-white">
                            {item.kodeIndikator}
                          </span>
                          <h3 className="font-bold text-slate-900 text-sm">{item.namaIndikator}</h3>
                          {item.jenisDokumen === 'laporan_rapor' && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800 border border-blue-200">
                              Laporan Rapor
                            </span>
                          )}
                          {item.jenisDokumen === 'rekom_keseluruhan' && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-100 text-indigo-800 border border-indigo-200">
                              Rekom Keseluruhan
                            </span>
                          )}
                          {(!item.jenisDokumen || item.jenisDokumen === 'rekom_prioritas') && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-100 text-purple-800 border border-purple-200">
                              Rekom Prioritas
                            </span>
                          )}
                          <span className={`text-[11px] font-bold px-2 py-0.5 rounded border ${badgeColor}`}>
                            Capaian: {item.capaian} ({item.skor}/100)
                          </span>
                        </div>

                        <div className="text-xs text-slate-600 pt-1 space-y-1">
                          <p>
                            <span className="font-semibold text-rose-700">Akar Masalah:</span> {item.akarMasalah}
                          </p>
                          <p>
                            <span className="font-semibold text-purple-700">Inspirasi Benahi:</span> {item.inspirasiBenahi}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="lg:text-right shrink-0 space-y-1">
                      <span className="text-[11px] text-slate-400 block">Pagu Kegiatan ARKAS (Rp)</span>
                      <div className="flex items-center lg:justify-end gap-1.5">
                        <input
                          type="number"
                          min={0}
                          step={50000}
                          value={arkas.total}
                          onChange={(e) => updateRaporBudget(item.id, Number(e.target.value))}
                          className="w-36 px-2.5 py-1 text-right font-mono font-black text-sm text-purple-800 bg-purple-50/70 border border-purple-200 rounded-lg focus:ring-2 focus:ring-purple-500 outline-hidden"
                          title="Sesuaikan anggaran riil untuk kegiatan Rapor ini"
                        />
                      </div>
                      <span className="text-[10px] text-slate-400 block font-mono">
                        {formatRupiah(arkas.total)}
                      </span>
                    </div>
                  </div>

                  {/* Kegiatan ARKAS Breakdown */}
                  <div className="mt-4 pt-3 border-t border-slate-100 bg-slate-50/80 -mx-5 -mb-5 p-4 rounded-b-xl flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
                    <div className="space-y-0.5">
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                        Kegiatan ARKAS yang Diusulkan:
                      </span>
                      <p className="font-semibold text-slate-800">{arkas.namaKegiatan}</p>
                      <p className="text-slate-600 text-[11px]">{arkas.uraian}</p>
                      <p className="text-[10px] text-slate-400 font-mono">
                        Kode: {arkas.kodeKegiatan} · Rekening: {arkas.kodeRekening} ({arkas.namaRekening})
                      </p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <div className="text-right">
                        <span className="text-[11px] font-mono text-slate-600">
                          {arkas.volume} {arkas.satuan} x {formatRupiah(arkas.hargaSatuan)}
                        </span>
                        <span className="block text-[10px] font-semibold text-slate-500">
                          {arkas.kategoriBelanja}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 ml-2 border-l border-slate-200 pl-3">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingRaporItem(item);
                            setIsRaporModalOpen(true);
                          }}
                          className="px-2.5 py-1 text-xs font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-200 rounded-lg flex items-center gap-1 transition-colors cursor-pointer"
                          title="Edit indikator dan kegiatan ARKAS"
                        >
                          <Edit2 className="w-3.5 h-3.5" /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (confirm(`Hapus indikator "${item.namaIndikator}" dari Rapor Pendidikan?`)) {
                              deleteRaporItem(item.id);
                            }
                          }}
                          className="px-2.5 py-1 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg flex items-center gap-1 transition-colors cursor-pointer"
                          title="Hapus indikator ini"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Hapus
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 3: RAPBS SEBELUMNYA - OPERASIONAL RUTIN                    */}
      {/* ============================================================== */}
      {activeTab === 'rapbs' && (
        <div className="space-y-5 no-print">
          {/* Header Controls */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-slate-900">
                  RAPBS Tahun Sebelumnya (Operasional Rutin)
                </h2>
                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-blue-100 text-blue-800">
                  Basis Kebutuhan Rutin
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Gaji honorarium pendidik, langganan daya dan jasa, pemeliharaan berkala, dan ATK kantor
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setEditingRapbsItem(null);
                  setIsRapbsModalOpen(true);
                }}
                className="px-3.5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Tambah Belanja Manual
              </button>

              <label className="px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer transition-colors flex items-center gap-1.5 shadow-xs">
                <Upload className="w-3.5 h-3.5" />
                {isUploadingRapbs ? 'Memproses RAPBS...' : 'Upload RAPBS (Excel/Word/PDF)'}
                <input
                  type="file"
                  accept=".xlsx,.xls,.csv,.doc,.docx,.pdf,.txt"
                  onChange={handleRapbsUpload}
                  className="hidden"
                />
              </label>

              <button
                type="button"
                onClick={() => handleOpenPasteModal('rapbs')}
                className="px-3 py-2 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg transition-colors flex items-center gap-1.5"
                title="Salin dan tempel teks dari Word / PDF"
              >
                <FileType className="w-3.5 h-3.5" />
                Tempel Teks (Word/PDF)
              </button>

              <button
                onClick={downloadTemplateRapbsSebelumnya}
                className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" /> Download Template
              </button>

              <button
                onClick={() => {
                  setRapbsSebelumnyaItems((prev) => prev.map((i) => ({ ...i, isSelected: true })));
                }}
                className="px-3 py-2 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg cursor-pointer"
              >
                Pilih Semua
              </button>

              <button
                type="button"
                onClick={() => {
                  if (confirm('Hapus seluruh item RAPBS yang TIDAK dicentang (data yang tidak sesuai/tidak dipilih)?')) {
                    deleteUnselectedRapbsItems();
                  }
                }}
                disabled={rapbsSebelumnyaItems.length === 0}
                className="px-3 py-2 text-xs font-semibold text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                title="Hapus baris yang tidak dicentang / tidak sesuai"
              >
                <Trash2 className="w-3.5 h-3.5" /> Hapus Yang Tidak Sesuai
              </button>

              <button
                type="button"
                onClick={() => {
                  if (confirm('Yakin ingin MENGHAPUS / MENGOSONGKAN seluruh dokumen RAPBS Sebelumnya?')) {
                    clearRapbsItems();
                  }
                }}
                disabled={rapbsSebelumnyaItems.length === 0}
                className="px-3 py-2 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                title="Kosongkan seluruh data dokumen RAPBS"
              >
                <Trash2 className="w-3.5 h-3.5" /> Kosongkan RAPBS
              </button>
            </div>
          </div>

          {/* Inflation Adjuster Bar */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-blue-600" />
              <span className="font-semibold text-slate-700">Penyesuaian Biaya Inflasi / Kenaikan Tarif:</span>
              {[0, 5, 10, 15].map((pct) => (
                <button
                  key={pct}
                  onClick={() => handleApplyGlobalInflation(pct)}
                  className={`px-2.5 py-1 rounded font-medium transition-all ${
                    globalInflation === pct
                      ? 'bg-blue-600 text-white font-semibold'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  +{pct}%
                </button>
              ))}
            </div>

            <div className="text-slate-500">
              Total Rutin Terpilih: <strong className="text-blue-700 font-mono">{formatRupiah(rapbsStats.totalPaguRutin)}</strong>
            </div>
          </div>

          {/* Table of RAPBS Rutin */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-600 uppercase text-[10px] tracking-wider border-b border-slate-200 font-bold">
                  <tr>
                    <th className="px-3 py-3 w-10 text-center">Pilih</th>
                    <th className="px-3 py-3">Pos Belanja Rutin</th>
                    <th className="px-3 py-3">Nama Kegiatan &amp; Rekening</th>
                    <th className="px-3 py-3">Uraian Kebutuhan</th>
                    <th className="px-3 py-3 text-center">Volume</th>
                    <th className="px-3 py-3 text-right">Harga Awal</th>
                    <th className="px-3 py-3 text-center">Kenaikan</th>
                    <th className="px-3 py-3 text-right font-bold">Total Proyeksi 2026</th>
                    <th className="px-3 py-3 text-center no-print">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rapbsSebelumnyaItems.length === 0 && (
                    <tr>
                      <td colSpan={9} className="px-4 py-12 text-center text-slate-500">
                        <FileSpreadsheet className="w-8 h-8 text-blue-300 mx-auto mb-2" />
                        <div className="font-bold text-slate-700 text-sm">
                          Belum ada data RAPBS yang diunggah
                        </div>
                        <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
                          Unggah file RAPBS / RAPDB sekolah Anda (Excel/Word/PDF) atau tempel teks untuk menampilkan rincian program operasional rutin dan biayanya.
                        </p>
                      </td>
                    </tr>
                  )}
                  {rapbsSebelumnyaItems.map((item) => {
                    const factor = 1 + (item.penyesuaianPersen || 0) / 100;
                    const adjustedHarga = Math.round(item.hargaSatuan * factor);
                    const adjustedTotal = Math.round(item.total * factor);

                    return (
                      <tr key={item.id} className={`hover:bg-slate-50/70 ${!item.isSelected ? 'opacity-50 bg-slate-50/30' : ''}`}>
                        <td className="px-3 py-3 text-center">
                          <input
                            type="checkbox"
                            checked={item.isSelected}
                            onChange={() => toggleRapbsItem(item.id)}
                            className="rounded text-blue-600 focus:ring-blue-500 cursor-pointer"
                          />
                        </td>
                        <td className="px-3 py-3">
                          <div className="font-bold text-slate-900">{item.posBelanja}</div>
                          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded inline-block mt-0.5 ${
                            item.kategoriBelanja === 'Belanja Pegawai'
                              ? 'bg-amber-50 text-amber-800 border border-amber-200'
                              : 'bg-blue-50 text-blue-800 border border-blue-200'
                          }`}>
                            {item.kategoriBelanja}
                          </span>
                        </td>
                        <td className="px-3 py-3">
                          <div className="font-semibold text-slate-800">{item.namaKegiatan}</div>
                          <div className="text-[10px] font-mono text-slate-500">{item.kodeRekening} · {item.namaRekening}</div>
                        </td>
                        <td className="px-3 py-3 max-w-xs text-slate-700">{item.uraian}</td>
                        <td className="px-3 py-3 text-center font-mono whitespace-nowrap">{item.volume} {item.satuan}</td>
                        <td className="px-3 py-3 text-right font-mono text-slate-500">{formatRupiah(item.hargaSatuan)}</td>
                        <td className="px-3 py-3 text-center">
                          <span className="font-mono text-xs font-bold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">
                            +{item.penyesuaianPersen || 0}%
                          </span>
                        </td>
                        <td className="px-3 py-3 text-right">
                          <input
                            type="number"
                            min={0}
                            step={50000}
                            value={item.total}
                            onChange={(e) => updateRapbsBudget(item.id, Number(e.target.value))}
                            className="w-32 px-2 py-1 text-right font-mono font-bold text-slate-900 bg-slate-50 border border-slate-200 rounded-md focus:ring-2 focus:ring-blue-500 outline-hidden"
                          />
                          {(item.penyesuaianPersen || 0) !== 0 && (
                            <div className="text-[10px] font-mono text-blue-700 mt-0.5">
                              Proyeksi: {formatRupiah(adjustedTotal)}
                            </div>
                          )}
                        </td>
                        <td className="px-3 py-3 text-center no-print whitespace-nowrap">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingRapbsItem(item);
                                setIsRapbsModalOpen(true);
                              }}
                              className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded"
                              title="Edit rincian pos belanja"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                if (confirm(`Hapus pos belanja "${item.posBelanja}"?`)) {
                                  deleteRapbsItem(item.id);
                                }
                              }}
                              className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded"
                              title="Hapus pos belanja ini"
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
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 4: BERKAS HIMBAUAN DINAS JAYAPURA (6 DOKUMEN WAJIB)        */}
      {/* ============================================================== */}
      {activeTab === 'himbauan_jayapura' && (
        <JayapuraHimbauanView />
      )}

      {/* ============================================================== */}
      {/* OFFICIAL PRINTABLE DOCUMENT (Directly Starts with Kop Surat)   */}
      {/* ============================================================== */}
      {activeTab !== 'himbauan_jayapura' && (
        <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-xs print-container font-serif text-slate-900 text-xs space-y-4">
          {/* Printable Official Kop */}
          <KopSurat
            schoolProfile={schoolProfile}
            judulDokumen="LEMBAR PERENCANAAN BERBASIS DATA (PBD) DAN REKOMENDASI PRIORITAS RAPOR PENDIDIKAN"
            periodeDokumen={`Tahun Anggaran ${schoolProfile.tahunAnggaran}`}
            sumberDana="BOSP Reguler (Sinkronisasi RAPBS & Rapor Pendidikan)"
          />

        <div className="font-sans text-xs space-y-3 pt-2">
          <p className="leading-relaxed text-justify">
            Berdasarkan hasil evaluasi capaian Rapor Pendidikan Satuan Pendidikan dan rekapitulasi kebutuhan operasional pada {schoolProfile.namaSekolah}, telah disusun matriks program Perencanaan Berbasis Data (PBD) untuk diintegrasikan ke dalam Kertas Kerja ARKAS sebagai berikut:
          </p>

          {/* Official Summary Table */}
          <table className="w-full text-left text-xs border border-black border-collapse font-sans">
            <thead>
              <tr className="bg-slate-100 border-b border-black text-center font-bold text-[10px]">
                <th className="p-2 border-r border-black w-8">NO</th>
                <th className="p-2 border-r border-black">INDIKATOR / SUMBER PBD</th>
                <th className="p-2 border-r border-black">IDENTIFIKASI MASALAH &amp; INSPIRASI BENAHI</th>
                <th className="p-2 border-r border-black">KEGIATAN ARKAS / KODE REKENING</th>
                <th className="p-2 text-right w-36">PAGU ANGGARAN (RP)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black">
              {/* 1. Bagian Mutu: Rapor Pendidikan */}
              <tr className="bg-slate-50 font-bold">
                <td colSpan={5} className="p-1.5 uppercase tracking-wide text-[11px]">
                  A. INTERVENSI PENINGKATAN MUTU PRIORITAS (RAPOR PENDIDIKAN)
                </td>
              </tr>
              {raporPendidikanItems
                .filter((i) => i.isSelected)
                .map((item, idx) => (
                  <tr key={item.id}>
                    <td className="p-2 text-center border-r border-black font-mono">{idx + 1}</td>
                    <td className="p-2 border-r border-black">
                      <strong>[{item.kodeIndikator}] {item.namaIndikator}</strong>
                      <div className="text-[10px] text-slate-600">Capaian: {item.capaian} ({item.skor})</div>
                    </td>
                    <td className="p-2 border-r border-black text-[11px]">
                      <div><strong>Akar:</strong> {item.akarMasalah}</div>
                      <div className="mt-0.5"><strong>Benahi:</strong> {item.inspirasiBenahi}</div>
                    </td>
                    <td className="p-2 border-r border-black text-[11px]">
                      <div className="font-semibold">{item.kegiatanArkas.namaKegiatan}</div>
                      <div className="font-mono text-[10px] text-slate-600">{item.kegiatanArkas.kodeRekening}</div>
                    </td>
                    <td className="p-2 text-right font-mono font-bold">
                      {formatRupiah(item.kegiatanArkas.total)}
                    </td>
                  </tr>
                ))}

              {/* 2. Bagian Rutin: RAPBS Sebelumnya */}
              <tr className="bg-slate-50 font-bold border-t border-black">
                <td colSpan={5} className="p-1.5 uppercase tracking-wide text-[11px]">
                  B. OPERASIONAL RUTIN SEKOLAH (RAPBS SEBELUMNYA)
                </td>
              </tr>
              {rapbsSebelumnyaItems
                .filter((i) => i.isSelected)
                .map((item, idx) => {
                  const factor = 1 + (item.penyesuaianPersen || 0) / 100;
                  const adjustedTotal = Math.round(item.total * factor);

                  return (
                    <tr key={item.id}>
                      <td className="p-2 text-center border-r border-black font-mono">{idx + 1}</td>
                      <td className="p-2 border-r border-black">
                        <strong>{item.posBelanja}</strong>
                        <div className="text-[10px] text-slate-600">{item.kategoriBelanja}</div>
                      </td>
                      <td className="p-2 border-r border-black text-[11px]">
                        {item.uraian}
                      </td>
                      <td className="p-2 border-r border-black text-[11px]">
                        <div className="font-semibold">{item.namaKegiatan}</div>
                        <div className="font-mono text-[10px] text-slate-600">{item.kodeRekening}</div>
                      </td>
                      <td className="p-2 text-right font-mono font-bold">
                        {formatRupiah(adjustedTotal)}
                      </td>
                    </tr>
                  );
                })}
            </tbody>
            <tfoot className="bg-slate-100 font-bold border-t-2 border-black">
              <tr>
                <td colSpan={4} className="p-2.5 text-right uppercase text-[11px]">
                  TOTAL KEBUTUHAN ANGGARAN BOSP TAHUN 2026 (A + B):
                </td>
                <td className="p-2.5 text-right font-mono font-black text-sm">
                  {formatRupiah(combinedStats.totalGabungan)}
                </td>
              </tr>
            </tfoot>
          </table>

          {/* Official Signatures */}
          <div className="grid grid-cols-2 gap-8 pt-6 text-center text-xs font-sans">
            <div>
              <p>Mengetahui,</p>
              <p className="font-semibold">Kepala Sekolah</p>
              <div className="h-16"></div>
              <p className="font-bold underline">{schoolProfile.kepalaSekolah?.nama || 'Maikel Paul Wally, S.Pd'}</p>
              <p>NIP. {schoolProfile.kepalaSekolah?.nip || '19781223 200312 1 006'}</p>
            </div>
            <div>
              <p>{schoolProfile.kabupaten}, {new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
              <p className="font-semibold">Bendahara BOSP</p>
              <div className="h-16"></div>
              <p className="font-bold underline">{schoolProfile.bendaharaBos?.nama || 'Rahel Natalia Done, S.Pd'}</p>
              <p>NIP. {schoolProfile.bendaharaBos?.nip || '19881227 2024190 2 036'}</p>
            </div>
          </div>
        </div>
      </div>
    )}

      {/* Modal Tempel Teks (Salin langsung dari Word / PDF / Excel / Web) */}
      {isPasteModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 no-print">
          <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-4 bg-gradient-to-r from-slate-900 to-indigo-950 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileType className="w-5 h-5 text-indigo-400" />
                <div>
                  <h3 className="font-bold text-sm">
                    Tempel Teks {pasteTarget === 'rapor' ? 'Rekomendasi Rapor Pendidikan' : 'RAPBS / RAPDB Sebelumnya'}
                  </h3>
                  <p className="text-[11px] text-slate-300">
                    Salin teks atau tabel langsung dari Word (.docx), PDF, Excel, atau Web lalu tempel di sini
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsPasteModalOpen(false)}
                className="p-1 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4 overflow-y-auto flex-1">
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 space-y-1">
                <p className="font-bold flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 text-amber-600" />
                  Petunjuk Penggunaan:
                </p>
                <p className="leading-relaxed">
                  1. Buka dokumen Word / PDF / Excel Anda ({pasteTarget === 'rapor' ? 'Lembar Rekomendasi Prioritas Rapor Pendidikan' : 'RAPBS / RAPDB Anggaran Sebelumnya'}).<br />
                  2. Blok baris teks atau tabel kegiatan, lalu tekan <strong>Ctrl + C</strong> (Salin).<br />
                  3. Klik kolom di bawah ini dan tekan <strong>Ctrl + V</strong> (Tempel). Sistem otomatis mengekstrak uraian, indikator, dan nominal pagu.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Kolom Penempelan Teks / Data Mentah:
                </label>
                <textarea
                  value={pastedRawText}
                  onChange={(e) => setPastedRawText(e.target.value)}
                  placeholder={
                    pasteTarget === 'rapor'
                      ? 'Contoh:\nA.1 Kemampuan Literasi | Skor 56.4 Sedang | Buku bacaan fiksi nonfiksi Rp 12.500.000\nA.2 Kemampuan Numerasi | Skor 48.2 Kurang | Pelatihan MGMP Guru Matematika Rp 11.200.000\nD.4 Iklim Keamanan Satuan Pendidikan | TPPK & Pembentukan Satgas Anti Perundungan Rp 8.400.000'
                      : 'Contoh:\nBelanja Pegawai | Gaji Guru Honorer & Tenaga Kependidikan | Rp 48.000.000\nBelanja Barang Jasa | Langganan Listrik PLN & Internet Indihome | Rp 16.200.000\nBelanja Pemeliharaan | Pengecatan Ruang Kelas & Perbaikan Atap Bocor | Rp 18.500.000'
                  }
                  rows={8}
                  className="w-full p-3 font-mono text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-hidden bg-slate-50 text-slate-800"
                />
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsPasteModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 rounded-xl"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleProcessPastedText}
                className="px-5 py-2 text-xs font-bold bg-blue-600 hover:bg-blue-700 active:scale-95 text-white rounded-xl shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                Ekstrak &amp; Masukkan ke Sistem
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit / Add Rapor Item Modal */}
      <RaporItemModal
        isOpen={isRaporModalOpen}
        onClose={() => {
          setIsRaporModalOpen(false);
          setEditingRaporItem(null);
        }}
        onSave={(itemData) => {
          if (editingRaporItem) {
            updateRaporItem(editingRaporItem.id, itemData);
          } else {
            addRaporItem(itemData);
          }
          setIsRaporModalOpen(false);
          setEditingRaporItem(null);
        }}
        initialData={editingRaporItem}
      />

      {/* Edit / Add RAPBS Item Modal */}
      <RapbsItemModal
        isOpen={isRapbsModalOpen}
        onClose={() => {
          setIsRapbsModalOpen(false);
          setEditingRapbsItem(null);
        }}
        onSave={(itemData) => {
          if (editingRapbsItem) {
            updateRapbsItem(editingRapbsItem.id, itemData);
          } else {
            addRapbsItem(itemData);
          }
          setIsRapbsModalOpen(false);
          setEditingRapbsItem(null);
        }}
        initialData={editingRapbsItem}
      />
    </div>
  );
};

