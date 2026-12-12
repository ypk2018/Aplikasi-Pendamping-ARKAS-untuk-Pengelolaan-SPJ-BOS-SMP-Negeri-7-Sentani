/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { formatRupiah, NAMA_BULAN } from '../../utils/formatters';
import { SumberDana } from '../../types';
import {
  TrendingUp,
  Wallet,
  Landmark,
  PiggyBank,
  AlertTriangle,
  Receipt,
  Layers,
  ArrowUpRight,
  ArrowDownLeft,
  CheckCircle2,
  FileText
} from 'lucide-react';

export const Dashboard: React.FC = () => {
  const {
    schoolProfile,
    financialSummary,
    selectedSumberDana,
    setSelectedSumberDana,
    bkuTransactions,
    rkasItems,
    setCurrentTab
  } = useApp();

  // Filtered transactions for Monthly Cash Flow chart based on selected fund source
  const monthlyCashFlow = useMemo(() => {
    const months = Array.from({ length: 12 }, (_, i) => ({
      bulan: i + 1,
      namaBulan: NAMA_BULAN[i].substring(0, 3),
      penerimaan: 0,
      pengeluaran: 0
    }));

    const filtered =
      selectedSumberDana === 'all'
        ? bkuTransactions
        : bkuTransactions.filter((t) => t.sumberDana === selectedSumberDana);

    filtered.forEach((t) => {
      if (t.bukuType === 'Pindah Kas') return;
      if (t.bulan >= 1 && t.bulan <= 12) {
        months[t.bulan - 1].penerimaan += t.debet;
        months[t.bulan - 1].pengeluaran += t.kredit;
      }
    });

    const maxVal = Math.max(...months.map((m) => Math.max(m.penerimaan, m.pengeluaran)), 1000000);

    return { months, maxVal };
  }, [bkuTransactions, selectedSumberDana]);

  // Expenditure Proportion (Belanja Pegawai, Barang Jasa, Modal)
  const proporsiBelanja = useMemo(() => {
    const filteredRkas =
      selectedSumberDana === 'all'
        ? rkasItems
        : rkasItems.filter((i) => i.sumberDana === selectedSumberDana);

    let pegawai = 0;
    let barangJasa = 0;
    let modal = 0;

    filteredRkas.forEach((item) => {
      if (item.kategoriBelanja === 'Belanja Pegawai') pegawai += item.total;
      else if (item.kategoriBelanja === 'Belanja Modal') modal += item.total;
      else barangJasa += item.total;
    });

    const total = pegawai + barangJasa + modal || 1;
    const pctPegawai = (pegawai / total) * 100;
    const pctBarangJasa = (barangJasa / total) * 100;
    const pctModal = (modal / total) * 100;

    return {
      pegawai,
      barangJasa,
      modal,
      pctPegawai,
      pctBarangJasa,
      pctModal,
      total
    };
  }, [rkasItems, selectedSumberDana]);

  // Recent 6 transactions
  const recentTransactions = useMemo(() => {
    return [...bkuTransactions]
      .sort((a, b) => b.tanggal.localeCompare(a.tanggal))
      .slice(0, 6);
  }, [bkuTransactions]);

  const sumberDanaOptions: (SumberDana | 'all')[] = [
    'BOS Reguler',
    'BOS Kinerja',
    'BOS Afirmasi',
    'SiLPA BOS',
    'all'
  ];

  return (
    <div className="space-y-6">
      {/* Top Banner & Fund Source Filter */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-amber-100 via-yellow-100 to-amber-200 p-5 rounded-xl border border-amber-300 shadow-lg">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-black text-amber-950 tracking-tight drop-shadow-xs">
              Dashboard Pengelolaan SPJ BOS
            </h1>
            <span className="text-xs font-black px-2.5 py-0.5 rounded bg-amber-500 text-slate-950 shadow-sm border border-amber-600">
              TA {schoolProfile.tahunAnggaran}
            </span>
          </div>
          <p className="text-xs font-bold text-amber-950/80 mt-1">
            {schoolProfile.namaSekolah} · NPSN {schoolProfile.npsn} ·{' '}
            {rkasItems.length === 0 && bkuTransactions.length === 0
              ? 'Belum ada data aktif (Unggah dokumen atau input baru)'
              : `${rkasItems.length} Program RKAS · ${bkuTransactions.length} Transaksi BKU`}
          </p>
        </div>

        {/* Fund Source Selector */}
        <div className="flex items-center gap-1.5 p-1.5 bg-amber-200/80 rounded-xl self-start md:self-auto overflow-x-auto max-w-full border border-amber-300 shadow-inner">
          {sumberDanaOptions.map((sumber) => (
            <button
              key={sumber}
              onClick={() => setSelectedSumberDana(sumber)}
              className={`px-3.5 py-1.5 text-xs font-black uppercase tracking-wide rounded-lg whitespace-nowrap transition-all shadow-sm ${
                selectedSumberDana === sumber
                  ? 'bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600 text-slate-950 ring-2 ring-yellow-300 shadow-amber-500/50 font-black'
                  : 'bg-white/80 text-amber-950 hover:bg-white border border-amber-300 font-bold'
              }`}
            >
              {sumber === 'all' ? 'Semua Sumber' : sumber}
            </button>
          ))}
        </div>
      </div>

      {/* Alert Banners if any */}
      <div className="space-y-2">
        {/* Unpaid Tax Alert Banner */}
        {financialSummary.unpaidTaxCount > 0 && (
          <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl flex items-center justify-between text-xs text-amber-900">
            <div className="flex items-center gap-2.5">
              <Receipt className="w-4 h-4 text-amber-600 shrink-0" />
              <span>
                <strong>Perhatian Pajak:</strong> Terdapat{' '}
                <strong>{financialSummary.unpaidTaxCount} pungutan pajak</strong> sebesar{' '}
                <strong className="font-mono">{formatRupiah(financialSummary.unpaidTaxNominal)}</strong>{' '}
                yang berstatus <em>Belum Disetor</em> ke Kas Negara (NTPN kosong).
              </span>
            </div>
            <button
              onClick={() => setCurrentTab('bku_pajak')}
              className="px-3 py-1 bg-amber-600 text-white font-medium rounded-md hover:bg-amber-700 transition-colors shrink-0 whitespace-nowrap"
            >
              Setor Pajak
            </button>
          </div>
        )}

        {/* Duplicate Proof Warning */}
        {financialSummary.duplicateProofWarnings.length > 0 && (
          <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl flex items-center justify-between text-xs text-rose-900">
            <div className="flex items-center gap-2.5">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>
                <strong>Peringatan Validasi BKU:</strong> Ditemukan{' '}
                {financialSummary.duplicateProofWarnings.length} transaksi dengan No. Bukti duplikat (
                {financialSummary.duplicateProofWarnings.map((w) => w.noBukti).join(', ')}).
              </span>
            </div>
            <button
              onClick={() => setCurrentTab('bku_umum')}
              className="px-3 py-1 bg-rose-600 text-white font-medium rounded-md hover:bg-rose-700 transition-colors shrink-0 whitespace-nowrap"
            >
              Periksa BKU
            </button>
          </div>
        )}

        {/* Empty State Onboarding Banner */}
        {rkasItems.length === 0 && bkuTransactions.length === 0 && (
          <div className="p-4 bg-blue-50/80 border border-blue-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-blue-950">
            <div className="flex items-start sm:items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-100 text-blue-700 shrink-0">
                <Layers className="w-4 h-4" />
              </div>
              <div>
                <div className="font-bold text-slate-900">Dashboard Bersih — Belum Ada Data Anggaran atau Transaksi</div>
                <p className="text-slate-600 mt-0.5">
                  Silakan unggah dokumen <strong>RAPBS &amp; Rapor Pendidikan</strong>, buat anggaran <strong>RKAS</strong>, atau catat transaksi <strong>BKU</strong> agar data langsung tampil di dashboard.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                onClick={() => setCurrentTab('rkas_pbd')}
                className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors cursor-pointer"
              >
                Upload RAPBS &amp; Rapor
              </button>
              <button
                onClick={() => setCurrentTab('rkas')}
                className="px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 font-semibold rounded-lg transition-colors cursor-pointer"
              >
                Kelola RKAS
              </button>
              <button
                onClick={() => setCurrentTab('bku_umum')}
                className="px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 font-semibold rounded-lg transition-colors cursor-pointer"
              >
                Catat BKU
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 4 Main KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* 1. Total Anggaran */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Total Pagu Anggaran
            </span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <PiggyBank className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-xl font-bold text-slate-900 font-mono tracking-tight">
              {formatRupiah(financialSummary.totalAnggaran)}
            </h3>
            <p className="text-[11px] text-slate-500 mt-1">
              Sumber: {selectedSumberDana === 'all' ? 'Gabungan BOSP' : selectedSumberDana}
            </p>
          </div>
        </div>

        {/* 2. Realisasi Belanja */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Realisasi Belanja (SPJ)
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="flex items-baseline justify-between">
              <h3 className="text-xl font-bold text-slate-900 font-mono tracking-tight">
                {formatRupiah(financialSummary.realisasiBelanja)}
              </h3>
              <span className="text-xs font-bold text-emerald-700 font-mono">
                {financialSummary.persentaseSerapan.toFixed(1)}%
              </span>
            </div>
            {/* Progress bar */}
            <div className="w-full bg-slate-100 rounded-full h-1.5 mt-2 overflow-hidden">
              <div
                className="bg-emerald-500 h-1.5 rounded-full transition-all duration-500"
                style={{ width: `${Math.min(financialSummary.persentaseSerapan, 100)}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* 3. Sisa Anggaran */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Sisa Anggaran RKAS
            </span>
            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-xl font-bold text-slate-900 font-mono tracking-tight">
              {formatRupiah(financialSummary.sisaAnggaran)}
            </h3>
            <p className="text-[11px] text-slate-500 mt-1">
              Alokasi belum terealisasi dalam BKU
            </p>
          </div>
        </div>

        {/* 4. Posisi Saldo Kas (Bank & Tunai) */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Posisi Kas Riil
            </span>
            <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
              <Landmark className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500">Saldo Bank:</span>
              <span className="font-semibold text-slate-900 font-mono">
                {formatRupiah(financialSummary.saldoBank)}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500">Kas Tunai:</span>
              <span className="font-semibold text-slate-900 font-mono">
                {formatRupiah(financialSummary.saldoTunai)}
              </span>
            </div>
            <div className="pt-1.5 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="font-medium text-slate-700">Total Kas:</span>
              <span className="font-bold text-blue-600 font-mono">
                {formatRupiah(financialSummary.totalSaldoKas)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Section: Arus Kas Bulanan & Proporsi Belanja */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Arus Kas Bulanan (2 Cols) */}
        <div className="lg:col-span-2 bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">
                Grafik Arus Kas Bulanan (Januari – Desember)
              </h3>
              <p className="text-xs text-slate-500">
                Penerimaan dana transfer vs pengeluaran belanja real-time ({selectedSumberDana === 'all' ? 'Semua Sumber' : selectedSumberDana})
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs font-medium">
              <span className="flex items-center gap-1.5 text-blue-600">
                <span className="w-3 h-3 rounded-xs bg-blue-600 inline-block"></span> Penerimaan
              </span>
              <span className="flex items-center gap-1.5 text-rose-500">
                <span className="w-3 h-3 rounded-xs bg-rose-500 inline-block"></span> Pengeluaran
              </span>
            </div>
          </div>

          {/* Bar Chart Bars */}
          <div className="h-56 flex items-end justify-between gap-2 pt-6 pb-2 border-b border-slate-200">
            {monthlyCashFlow.months.map((m) => {
              const inHeightPct = Math.max(4, (m.penerimaan / monthlyCashFlow.maxVal) * 100);
              const outHeightPct = Math.max(4, (m.pengeluaran / monthlyCashFlow.maxVal) * 100);
              const hasActivity = m.penerimaan > 0 || m.pengeluaran > 0;

              return (
                <div key={m.bulan} className="flex-1 flex flex-col items-center h-full justify-end group relative">
                  {/* Tooltip */}
                  {hasActivity && (
                    <div className="absolute -top-12 z-20 hidden group-hover:flex flex-col items-center pointer-events-none">
                      <div className="bg-slate-900 text-white text-[10px] px-2 py-1 rounded shadow-md whitespace-nowrap">
                        <div>Masuk: {formatRupiah(m.penerimaan)}</div>
                        <div>Keluar: {formatRupiah(m.pengeluaran)}</div>
                      </div>
                      <div className="w-2 h-1 bg-slate-900 clip-triangle"></div>
                    </div>
                  )}

                  <div className="w-full flex items-end justify-center gap-1 h-44">
                    {/* In Bar */}
                    <div
                      className={`w-2.5 rounded-t transition-all ${
                        m.penerimaan > 0 ? 'bg-blue-600' : 'bg-slate-100'
                      }`}
                      style={{ height: `${m.penerimaan > 0 ? inHeightPct : 4}%` }}
                    ></div>
                    {/* Out Bar */}
                    <div
                      className={`w-2.5 rounded-t transition-all ${
                        m.pengeluaran > 0 ? 'bg-rose-500' : 'bg-slate-100'
                      }`}
                      style={{ height: `${m.pengeluaran > 0 ? outHeightPct : 4}%` }}
                    ></div>
                  </div>

                  <span className="text-[11px] text-slate-500 mt-2 font-medium">
                    {m.namaBulan}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
            <span>*Arus kas disinkronkan langsung dengan BKU dan filter sumber dana aktif.</span>
            <button
              onClick={() => setCurrentTab('bku_umum')}
              className="text-blue-600 hover:text-blue-700 font-medium inline-flex items-center gap-1"
            >
              Lihat Rincian BKU <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Proporsi Belanja (1 Col) */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-sm">Proporsi Belanja RKAS</h3>
              <span className="text-[11px] font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
                Standar BOS
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Komposisi alokasi anggaran sesuai juknis BOS 2026
            </p>

            {/* Visual Bars Breakdown */}
            <div className="mt-6 space-y-4">
              {/* Belanja Pegawai (Honor) */}
              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-medium text-slate-700 flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                    Belanja Pegawai (Honor)
                  </span>
                  <span className="font-mono text-slate-900 font-semibold">
                    {proporsiBelanja.pctPegawai.toFixed(1)}%
                  </span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2">
                  <div
                    className="bg-amber-500 h-2 rounded-full"
                    style={{ width: `${Math.min(proporsiBelanja.pctPegawai, 100)}%` }}
                  ></div>
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-500 mt-0.5">
                  <span className="font-mono">{formatRupiah(proporsiBelanja.pegawai)}</span>
                  <span className="text-amber-700">Maksimal 50% juknis</span>
                </div>
              </div>

              {/* Belanja Barang & Jasa */}
              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-medium text-slate-700 flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-blue-600"></span>
                    Belanja Barang &amp; Jasa
                  </span>
                  <span className="font-mono text-slate-900 font-semibold">
                    {proporsiBelanja.pctBarangJasa.toFixed(1)}%
                  </span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full"
                    style={{ width: `${Math.min(proporsiBelanja.pctBarangJasa, 100)}%` }}
                  ></div>
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5 font-mono">
                  {formatRupiah(proporsiBelanja.barangJasa)}
                </div>
              </div>

              {/* Belanja Modal */}
              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-medium text-slate-700 flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-purple-600"></span>
                    Belanja Modal (Aset)
                  </span>
                  <span className="font-mono text-slate-900 font-semibold">
                    {proporsiBelanja.pctModal.toFixed(1)}%
                  </span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2">
                  <div
                    className="bg-purple-600 h-2 rounded-full"
                    style={{ width: `${Math.min(proporsiBelanja.pctModal, 100)}%` }}
                  ></div>
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5 font-mono">
                  {formatRupiah(proporsiBelanja.modal)}
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 mt-4 flex items-center justify-between text-xs">
            {proporsiBelanja.pegawai + proporsiBelanja.barangJasa + proporsiBelanja.modal === 0 ? (
              <span className="text-slate-500 flex items-center gap-1">
                Belum ada alokasi RKAS
              </span>
            ) : proporsiBelanja.pctPegawai <= 50 ? (
              <span className="text-emerald-700 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Proporsi honorer patuh aturan
              </span>
            ) : (
              <span className="text-rose-700 flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5" /> Honor melebihi 50% pagu
              </span>
            )}
            <button
              onClick={() => setCurrentTab('rkas')}
              className="text-blue-600 hover:text-blue-700 font-semibold inline-flex items-center gap-1"
            >
              {rkasItems.length === 0 ? 'Isi RKAS' : 'Ubah RKAS'} <ArrowUpRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>

      {/* Recent Transactions & Quick Action Hub */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Transactions List (2 Cols) */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/50">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Transaksi Terakhir di BKU</h3>
              <p className="text-xs text-slate-500">Mutasi kas, bukti kuitansi, dan pemotongan pajak</p>
            </div>
            <button
              onClick={() => setCurrentTab('bku_umum')}
              className="text-xs font-semibold text-blue-600 hover:text-blue-800 transition-colors"
            >
              Buka BKU Lengkap →
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="px-4 py-2.5">No. Bukti / Tgl</th>
                  <th className="px-4 py-2.5">Uraian Transaksi</th>
                  <th className="px-4 py-2.5">Buku</th>
                  <th className="px-4 py-2.5 text-right">Nominal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentTransactions.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-10 text-center text-slate-500">
                      <div className="font-medium text-slate-700">Belum ada transaksi BKU tercatat</div>
                      <p className="text-[11px] text-slate-400 mt-1">
                        Tambahkan penerimaan atau pengeluaran di menu BKU untuk melihat riwayat transaksi di sini.
                      </p>
                    </td>
                  </tr>
                ) : (
                  recentTransactions.map((trx) => (
                    <tr key={trx.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="font-semibold text-slate-800 font-mono">{trx.noBukti}</div>
                        <div className="text-[11px] text-slate-400">{trx.tanggal}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-slate-800 line-clamp-1">{trx.uraian}</div>
                        <div className="text-[11px] text-slate-500 flex items-center gap-2 mt-0.5">
                          <span>{trx.sumberDana}</span>
                          {trx.isMerged && (
                            <span className="text-[10px] font-semibold text-indigo-700 bg-indigo-50 px-1.5 rounded">
                              Gabungan
                            </span>
                          )}
                          {trx.pajakList && trx.pajakList.length > 0 && (
                            <span className="text-[10px] font-semibold text-amber-700 bg-amber-50 px-1.5 rounded">
                              Ada Pajak
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="inline-block text-[11px] font-medium text-slate-600">
                          {trx.bukuType}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap font-mono font-medium">
                        {trx.debet > 0 ? (
                          <span className="text-blue-600 flex items-center justify-end gap-1">
                            +{formatRupiah(trx.debet)}
                            <ArrowDownLeft className="w-3 h-3 text-blue-500" />
                          </span>
                        ) : (
                          <span className="text-slate-900 flex items-center justify-end gap-1">
                            -{formatRupiah(trx.kredit)}
                            <ArrowUpRight className="w-3 h-3 text-rose-500" />
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Quick Action Shortcuts (1 Col) */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-4">
          <h3 className="font-bold text-slate-900 text-sm">Aksi Cepat SPJ</h3>
          <p className="text-xs text-slate-500">Pintasan modul pelaporan dan penatausahaan</p>

          <div className="space-y-2 pt-1">
            <button
              onClick={() => setCurrentTab('gabung_transaksi')}
              className="w-full p-3 rounded-lg border border-slate-200 hover:border-blue-400 hover:bg-blue-50/50 transition-all text-left flex items-start gap-3 group"
            >
              <div className="p-2 rounded-md bg-blue-100 text-blue-700 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                <Layers className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  Gabung Transaksi BKU
                  <span className="text-[10px] bg-emerald-100 text-emerald-700 px-1.5 rounded font-semibold">
                    Fitur Baru
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Satukan beberapa kuitansi sama no bukti menjadi 1 baris BKU rapi.
                </p>
              </div>
            </button>

            <button
              onClick={() => setCurrentTab('katalog')}
              className="w-full p-3 rounded-lg border border-slate-200 hover:border-blue-400 hover:bg-blue-50/50 transition-all text-left flex items-start gap-3 group"
            >
              <div className="p-2 rounded-md bg-purple-100 text-purple-700 group-hover:bg-purple-600 group-hover:text-white transition-colors">
                <Layers className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  Cari Barang &amp; Kode Rekening
                  <span className="text-[10px] bg-purple-100 text-purple-700 px-1.5 rounded font-semibold">
                    Katalog
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Ketik nama barang standar harga ARKAS, temukan kodenya seketika.
                </p>
              </div>
            </button>

            <button
              onClick={() => setCurrentTab('laporan_ba_rekonsiliasi')}
              className="w-full p-3 rounded-lg border border-slate-200 hover:border-blue-400 hover:bg-blue-50/50 transition-all text-left flex items-start gap-3 group"
            >
              <div className="p-2 rounded-md bg-emerald-100 text-emerald-700 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                <FileText className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-slate-800">
                  Cetak BA Rekonsiliasi BOSP
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Berita acara per triwulan/semester dengan formula saldo akurat.
                </p>
              </div>
            </button>

            <button
              onClick={() => setCurrentTab('kalkulator_pajak')}
              className="w-full p-3 rounded-lg border border-slate-200 hover:border-blue-400 hover:bg-blue-50/50 transition-all text-left flex items-start gap-3 group"
            >
              <div className="p-2 rounded-md bg-amber-100 text-amber-700 group-hover:bg-amber-600 group-hover:text-white transition-colors">
                <Receipt className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-slate-800">
                  Kalkulator Pajak BOS (PPN &amp; PPh)
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Hitung otomatis PPN 11%, PPh 21, PPh 22, dan buat kode billing SSPD.
                </p>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
