/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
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
  ShieldCheck
} from 'lucide-react';
import { DigitalSignaturePdfModal } from '../common/DigitalSignaturePdfModal';

type FormatTampilan = 'snp' | 'rekening' | 'distribusi' | 'rekap_triwulan';

export const RkasView: React.FC = () => {
  const {
    rkasItems,
    addRkasItem,
    updateRkasItem,
    deleteRkasItem,
    modeRkas,
    setModeRkas,
    schoolProfile,
    setCurrentTab
  } = useApp();

  const [formatTampilan, setFormatTampilan] = useState<FormatTampilan>('snp');
  const [filterSumber, setFilterSumber] = useState<SumberDana | 'all'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<RKASItem | null>(null);
  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);

  // Filtered RKAS Items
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

  // Aggregated Totals
  const totals = useMemo(() => {
    const totalPagu = filteredItems.reduce((acc, curr) => acc + curr.total, 0);
    const totalPegawai = filteredItems
      .filter((i) => i.kategoriBelanja === 'Belanja Pegawai')
      .reduce((acc, curr) => acc + curr.total, 0);
    const totalBarangJasa = filteredItems
      .filter((i) => i.kategoriBelanja === 'Belanja Barang dan Jasa')
      .reduce((acc, curr) => acc + curr.total, 0);
    const totalModal = filteredItems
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
  }, [filteredItems]);

  // Grouped by Standar SNP
  const groupedBySNP = useMemo(() => {
    const groups: { [key: string]: { nama: string; items: RKASItem[]; subtotal: number } } = {};
    filteredItems.forEach((item) => {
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
  }, [filteredItems]);

  // Grouped by Kode Rekening
  const groupedByRekening = useMemo(() => {
    const groups: { [key: string]: { nama: string; items: RKASItem[]; subtotal: number } } = {};
    filteredItems.forEach((item) => {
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
  }, [filteredItems]);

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
      [{ name: `RKAS_${modeRkas}_2026`, data: dataForExport }],
      `RKAS_${schoolProfile.namaSekolah.replace(/\s+/g, '_')}_${modeRkas}_2026`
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
            Format resmi kertas kerja penganggaran BOSP ARKAS Kemendikbudristek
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

      {/* RKAS Summary Cards with 50% Rule Indicator */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 no-print">
        {/* Total Pagu */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Total Pagu Anggaran
          </span>
          <div className="text-xl font-bold text-slate-900 font-mono mt-2">
            {formatRupiah(totals.totalPagu)}
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            {filteredItems.length} Rincian Kegiatan Anggaran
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
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            Porsi: <strong>{totals.pctPegawai.toFixed(1)}%</strong> dari total BOS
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

      {/* Control Bar: 4 Format Views, Filter, Search, Action Buttons */}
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
              onClick={() => setCurrentTab('rkas_pbd')}
              className="px-3.5 py-2 text-xs font-bold text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-200 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shadow-xs"
              title="Perencanaan Berbasis Data: Impor dari Rapor Pendidikan dan RAPBS"
            >
              <Sparkles className="w-3.5 h-3.5 text-purple-600" /> Tarik RAPBS &amp; Rapor (PBD)
            </button>
            <button
              onClick={handleExportExcel}
              className="px-3.5 py-2 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" /> Export Excel (.xlsx)
            </button>
            <button
              onClick={() => setIsPdfModalOpen(true)}
              className="px-3.5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shadow-xs cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5" /> Export PDF (TTE Kepala Sekolah)
            </button>
            <button
              onClick={handlePrint}
              className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap"
            >
              <Printer className="w-3.5 h-3.5" /> Cetak Kertas Kerja
            </button>
            <button
              onClick={() => {
                setEditingItem(null);
                setIsModalOpen(true);
              }}
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 active:scale-95 rounded-lg transition-all shadow-xs flex items-center gap-1.5 whitespace-nowrap"
            >
              <Plus className="w-4 h-4" /> Tambah Anggaran
            </button>
          </div>
        </div>

        {/* Bottom Row: Search & Sumber Dana Filter */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Cari kegiatan, uraian, atau kode rekening..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg focus:outline-blue-600 bg-slate-50/50"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <span className="text-slate-500 whitespace-nowrap">Sumber Dana:</span>
            <select
              value={filterSumber}
              onChange={(e) => setFilterSumber(e.target.value as SumberDana | 'all')}
              className="px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-medium text-slate-700"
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
            judulDokumen={`RENCANA KEGIATAN DAN ANGGARAN SEKOLAH (RKAS ${modeRkas.toUpperCase()})`}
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
                {groupedBySNP.map(([kodeSNP, group]) => (
                  <React.Fragment key={kodeSNP}>
                    {/* Standar Header Row */}
                    <tr className="bg-slate-100 font-bold text-slate-900 border-t border-b border-slate-300 print:border-black">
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
                    {group.items.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50 transition-colors">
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
                              className="p-1 text-slate-600 hover:text-blue-600 hover:bg-slate-100 rounded"
                              title="Ubah Anggaran"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => deleteRkasItem(item.id)}
                              className="p-1 text-slate-600 hover:text-rose-600 hover:bg-slate-100 rounded"
                              title="Hapus"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* View 2: Format Kode Rekening */}
        {formatTampilan === 'rekening' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 text-slate-600 uppercase text-[10px] tracking-wider border-b border-slate-200 font-bold">
                <tr>
                  <th className="px-4 py-3">Kode Rekening</th>
                  <th className="px-4 py-3">Uraian Objek Belanja</th>
                  <th className="px-4 py-3">Kegiatan / Program</th>
                  <th className="px-4 py-3 text-center">Vol</th>
                  <th className="px-4 py-3 text-right">Harga Satuan</th>
                  <th className="px-4 py-3 text-right">Total Anggaran</th>
                  <th className="px-4 py-3 text-center no-print">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {groupedByRekening.map(([kodeRek, group]) => (
                  <React.Fragment key={kodeRek}>
                    <tr className="bg-slate-50/80 font-bold text-slate-900 border-t border-b border-slate-200">
                      <td className="px-4 py-2 font-mono text-purple-700">{kodeRek}</td>
                      <td colSpan={4} className="px-4 py-2">
                        {group.nama}
                      </td>
                      <td className="px-4 py-2 text-right font-mono text-purple-700">
                        {formatRupiah(group.subtotal)}
                      </td>
                      <td className="no-print"></td>
                    </tr>

                    {group.items.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50/60 transition-colors">
                        <td className="px-4 py-2.5 font-mono text-slate-400 pl-6 text-[11px]">
                          {item.kodeKegiatan}
                        </td>
                        <td className="px-4 py-2.5">
                          <div className="font-semibold text-slate-800">{item.uraian}</div>
                          <div className="text-[10px] text-slate-400">{item.sumberDana}</div>
                        </td>
                        <td className="px-4 py-2.5 text-slate-600">{item.namaKegiatan}</td>
                        <td className="px-4 py-2.5 text-center font-mono">
                          {item.volume} {item.satuan}
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono">
                          {formatRupiah(item.hargaSatuan)}
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono font-bold text-slate-900">
                          {formatRupiah(item.total)}
                        </td>
                        <td className="px-4 py-2.5 text-center no-print">
                          <button
                            onClick={() => {
                              setEditingItem(item);
                              setIsModalOpen(true);
                            }}
                            className="p-1 text-slate-500 hover:text-blue-600 rounded"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* View 3: Format Distribusi 12 Bulan */}
        {formatTampilan === 'distribusi' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 text-slate-600 uppercase text-[10px] tracking-wider border-b border-slate-200 font-bold">
                <tr>
                  <th className="px-3 py-3 sticky left-0 bg-slate-100 z-10">Uraian Kegiatan</th>
                  <th className="px-3 py-3 text-right">Pagu</th>
                  {NAMA_BULAN.map((b) => (
                    <th key={b} className="px-2 py-3 text-right font-mono text-[9px]">
                      {b.substring(0, 3)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredItems.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="px-3 py-2.5 sticky left-0 bg-white z-10 font-medium text-slate-800 max-w-xs truncate">
                      {item.uraian}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono font-bold text-blue-700 whitespace-nowrap">
                      {formatRupiah(item.total)}
                    </td>
                    {item.distribusiBulan.map((val, bIdx) => (
                      <td
                        key={bIdx}
                        className={`px-2 py-2.5 text-right font-mono text-[11px] whitespace-nowrap ${
                          val > 0 ? 'text-slate-900 font-medium bg-blue-50/30' : 'text-slate-300'
                        }`}
                      >
                        {val > 0 ? formatAngka(val) : '-'}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* View 4: Format Rekapitulasi Triwulan */}
        {formatTampilan === 'rekap_triwulan' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 text-slate-600 uppercase text-[10px] tracking-wider border-b border-slate-200 font-bold">
                <tr>
                  <th className="px-4 py-3">Uraian Kegiatan</th>
                  <th className="px-4 py-3">Kode Rekening</th>
                  <th className="px-4 py-3 text-right">Triwulan 1</th>
                  <th className="px-4 py-3 text-right">Triwulan 2</th>
                  <th className="px-4 py-3 text-right">Triwulan 3</th>
                  <th className="px-4 py-3 text-right">Triwulan 4</th>
                  <th className="px-4 py-3 text-right font-bold">Total Tahunan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredItems.map((item) => {
                  const tw1 = (item.distribusiBulan[0] || 0) + (item.distribusiBulan[1] || 0) + (item.distribusiBulan[2] || 0);
                  const tw2 = (item.distribusiBulan[3] || 0) + (item.distribusiBulan[4] || 0) + (item.distribusiBulan[5] || 0);
                  const tw3 = (item.distribusiBulan[6] || 0) + (item.distribusiBulan[7] || 0) + (item.distribusiBulan[8] || 0);
                  const tw4 = (item.distribusiBulan[9] || 0) + (item.distribusiBulan[10] || 0) + (item.distribusiBulan[11] || 0);

                  return (
                    <tr key={item.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="px-4 py-2.5 font-medium text-slate-800">
                        <div>{item.uraian}</div>
                        <div className="text-[10px] text-slate-400">{item.namaKegiatan}</div>
                      </td>
                      <td className="px-4 py-2.5 font-mono text-slate-500">{item.kodeRekening}</td>
                      <td className="px-4 py-2.5 text-right font-mono text-slate-700">{formatRupiah(tw1)}</td>
                      <td className="px-4 py-2.5 text-right font-mono text-slate-700">{formatRupiah(tw2)}</td>
                      <td className="px-4 py-2.5 text-right font-mono text-slate-700">{formatRupiah(tw3)}</td>
                      <td className="px-4 py-2.5 text-right font-mono text-slate-700">{formatRupiah(tw4)}</td>
                      <td className="px-4 py-2.5 text-right font-mono font-bold text-blue-700">
                        {formatRupiah(item.total)}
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
            <p>{schoolProfile.kabupaten}, {new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
            <p className="font-semibold">Bendahara BOSP</p>
            <div className="h-20"></div>
            <p className="font-bold underline">{schoolProfile.bendaharaBos.nama}</p>
            <p>NIP. {schoolProfile.bendaharaBos.nip}</p>
          </div>
        </div>
      </div>

      {/* Modal Add / Edit */}
      <RkasModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingItem(null);
        }}
        initialData={editingItem}
        currentMode={modeRkas}
        onSave={(itemData) => {
          if (editingItem) {
            updateRkasItem(editingItem.id, itemData);
          } else {
            addRkasItem(itemData);
          }
        }}
      />

      {/* TTE Official Digital Signature PDF Modal */}
      <DigitalSignaturePdfModal
        isOpen={isPdfModalOpen}
        onClose={() => setIsPdfModalOpen(false)}
        schoolProfile={schoolProfile}
        title={`RINGKASAN RENCANA KEGIATAN DAN ANGGARAN SEKOLAH (RKAS ${modeRkas})`}
        subtitle="Dokumen Pengesahan Resmi Kertas Kerja Anggaran Satuan Pendidikan BOSP"
        sumberDana={filterSumber === 'all' ? 'Semua Sumber Dana BOSP' : filterSumber}
        periodLabel={`Tahun Anggaran ${schoolProfile.tahunAnggaran || 2026}`}
        totalNominal={totals.totalPagu}
        itemCount={filteredItems.length}
        tableHeaders={['No', 'Standar SNP', 'Kode Kegiatan', 'Uraian Kegiatan / Rekening', 'Jumlah (Rp)']}
        tableRows={filteredItems.map((item, idx) => [
          idx + 1,
          `SNP ${item.kodeStandar} - ${item.namaStandar}`,
          item.kodeKegiatan,
          `${item.namaKegiatan}\nRek: ${item.kodeRekening} - ${item.uraian}`,
          formatRupiah(item.total)
        ])}
        summaryFooter={[
          { label: 'Total Pagu Anggaran RKAS', value: formatRupiah(totals.totalPagu) }
        ]}
      />
    </div>
  );
};
