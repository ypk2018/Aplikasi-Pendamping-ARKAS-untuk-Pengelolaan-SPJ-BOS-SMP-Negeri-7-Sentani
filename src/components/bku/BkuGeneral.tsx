/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { BKUTransaction, SumberDana } from '../../types';
import { formatRupiah, formatAngka, exportToExcel, NAMA_BULAN, formatTanggalIndo } from '../../utils/formatters';
import { BkuModal } from './BkuModal';
import { CetakBuktiModal } from './CetakBuktiModal';
import { GabungTransaksiModal } from './GabungTransaksiModal';
import { KopSurat } from '../common/KopSurat';
import {
  Plus,
  Download,
  Printer,
  Search,
  Filter,
  Layers,
  FileText,
  Edit2,
  Trash2,
  ArrowUpRight,
  ArrowDownLeft,
  AlertCircle,
  Receipt,
  ShieldCheck
} from 'lucide-react';
import { DigitalSignaturePdfModal } from '../common/DigitalSignaturePdfModal';

export const BkuGeneral: React.FC = () => {
  const {
    bkuTransactions,
    addBkuTransaction,
    updateBkuTransaction,
    deleteBkuTransaction,
    schoolProfile,
    selectedSumberDana,
    setSelectedSumberDana,
    selectedBulan,
    setSelectedBulan
  } = useApp();

  const [filterBuku, setFilterBuku] = useState<'all' | 'Tunai' | 'Bank' | 'Pajak'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCetakOpen, setIsCetakOpen] = useState(false);
  const [isGabungOpen, setIsGabungOpen] = useState(false);
  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);
  const [activeTrx, setActiveTrx] = useState<BKUTransaction | null>(null);

  // Filtered & Sorted Transactions with accurate running balance computation (v3.0.5 fix)
  const processedTransactions = useMemo(() => {
    // 1. Sort all transactions chronologically
    const sorted = [...bkuTransactions].sort((a, b) => a.tanggal.localeCompare(b.tanggal));

    // 2. Compute accurate overall running balance
    let runningSaldo = 0;
    const withRunningBalance = sorted.map((trx) => {
      // In General BKU:
      // Debet (Penerimaan dana dari kasda, jasa giro, dll) menambah kas
      // Kredit (Belanja, biaya bank, pemotongan) mengurangi kas
      // Internal transfers (Pindah Kas tarik tunai dari bank ke brankas) net-effect on total cash is 0,
      // but in standard Arkas BKU, TARIK-01 debit record appears in cash vault and credit in bank.
      if (trx.bukuType !== 'Pindah Kas') {
        runningSaldo = runningSaldo + trx.debet - trx.kredit;
      }
      return { ...trx, calculatedSaldo: runningSaldo };
    });

    // 3. Filter by Sumber Dana, Bulan, and Search
    return withRunningBalance.filter((t) => {
      const matchSumber = selectedSumberDana === 'all' || t.sumberDana === selectedSumberDana;
      const matchBulan = selectedBulan === 'all' || t.bulan === selectedBulan;
      const matchBuku = filterBuku === 'all' || t.bukuType === filterBuku;
      const matchSearch =
        searchTerm === '' ||
        t.noBukti.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.uraian.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (t.kodeRekening && t.kodeRekening.includes(searchTerm)) ||
        (t.penerima && t.penerima.toLowerCase().includes(searchTerm.toLowerCase()));

      return matchSumber && matchBulan && matchBuku && matchSearch;
    });
  }, [bkuTransactions, selectedSumberDana, selectedBulan, filterBuku, searchTerm]);

  // Aggregate totals for the filtered view
  const totals = useMemo(() => {
    let debet = 0;
    let kredit = 0;

    processedTransactions.forEach((t) => {
      if (t.bukuType !== 'Pindah Kas') {
        debet += t.debet;
        kredit += t.kredit;
      }
    });

    const saldoAkhir = debet - kredit;

    return { debet, kredit, saldoAkhir };
  }, [processedTransactions]);

  // Export BKU to Excel (.xlsx)
  const handleExportExcel = () => {
    const exportData = processedTransactions.map((t, idx) => ({
      'No. Urut': idx + 1,
      'Tanggal': t.tanggal,
      'No. Bukti': t.noBukti,
      'Kode Rekening': t.kodeRekening || '-',
      'Uraian': t.isMerged ? `[GABUNGAN] ${t.mergedUraian}` : t.uraian,
      'Buku': t.bukuType,
      'Sumber Dana': t.sumberDana,
      'Penerimaan (Debet)': t.debet,
      'Pengeluaran (Kredit)': t.kredit,
      'Saldo (Rp)': t.calculatedSaldo,
      'Penerima': t.penerima || '-'
    }));

    const bulanLabel = selectedBulan === 'all' ? 'Semua_Bulan' : NAMA_BULAN[selectedBulan - 1];
    exportToExcel(
      [{ name: `BKU_${bulanLabel}`, data: exportData }],
      `BKU_${schoolProfile.namaSekolah.replace(/\s+/g, '_')}_${bulanLabel}_2026`
    );
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Title */}
      <div className="bg-gradient-to-r from-emerald-100 via-teal-100 to-green-200 p-5 rounded-xl border border-emerald-300 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4 no-print">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-black text-emerald-950 tracking-tight drop-shadow-xs">
              Buku Kas Umum (BKU)
            </h1>
            <span className="text-xs font-black px-2.5 py-0.5 rounded bg-emerald-600 text-white shadow-sm border border-emerald-700">
              Tahun Anggaran {schoolProfile.tahunAnggaran}
            </span>
          </div>
          <p className="text-xs font-bold text-emerald-950/80 mt-1">
            Pencatatan saldo berjalan kas umum terintegrasi database ARKAS (Tunai, Bank, Pajak)
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setIsGabungOpen(true)}
            className="px-3.5 py-2 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-lg transition-colors flex items-center gap-1.5 shadow-xs whitespace-nowrap"
          >
            <Layers className="w-3.5 h-3.5" /> Gabung Transaksi (Baru!)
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
            <Printer className="w-3.5 h-3.5" /> Cetak BKU
          </button>
          <button
            onClick={() => {
              setActiveTrx(null);
              setIsModalOpen(true);
            }}
            className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 active:scale-95 rounded-lg transition-all shadow-xs flex items-center gap-1.5 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" /> Tambah Transaksi
          </button>
        </div>
      </div>

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 no-print">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Total Penerimaan (Debet)
          </span>
          <div className="text-xl font-bold text-blue-600 font-mono mt-1">
            {formatRupiah(totals.debet)}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            Penyaluran BOS Kasda &amp; Bunga Bank
          </p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Total Pengeluaran (Kredit)
          </span>
          <div className="text-xl font-bold text-slate-900 font-mono mt-1">
            {formatRupiah(totals.kredit)}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            Realisasi belanja barang, jasa &amp; modal
          </p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Saldo Kas Akhir Periode
          </span>
          <div className="text-xl font-bold text-emerald-600 font-mono mt-1">
            {formatRupiah(totals.saldoAkhir)}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            Saldo riil Bank + Kas Tunai di Brankas
          </p>
        </div>
      </div>

      {/* Filter Toolbar: Bulan, Sumber Dana, Buku, Search */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3 no-print">
        {/* Row 1: Month Selector Bar */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1">
          <span className="text-xs font-semibold text-slate-500 mr-2 whitespace-nowrap">
            Pilih Bulan:
          </span>
          <button
            onClick={() => setSelectedBulan('all')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap transition-all ${
              selectedBulan === 'all'
                ? 'bg-blue-600 text-white font-semibold shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Semua Bulan (Jan - Des)
          </button>
          {NAMA_BULAN.map((bulan, idx) => (
            <button
              key={bulan}
              onClick={() => setSelectedBulan(idx + 1)}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap transition-all ${
                selectedBulan === idx + 1
                  ? 'bg-blue-600 text-white font-semibold shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {bulan.substring(0, 3)}
            </button>
          ))}
        </div>

        {/* Row 2: Search, Sumber Dana, and Buku filter */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100 text-xs">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Cari nomor bukti, uraian, rekanan..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 border border-slate-300 rounded-lg focus:outline-blue-600 bg-slate-50/50"
            />
          </div>

          <div className="flex items-center gap-2">
            <span className="text-slate-500 whitespace-nowrap">Sumber Dana:</span>
            <select
              value={selectedSumberDana}
              onChange={(e) => setSelectedSumberDana(e.target.value as SumberDana | 'all')}
              className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-lg"
            >
              <option value="all">Semua Sumber Dana</option>
              <option value="BOS Reguler">BOS Reguler</option>
              <option value="BOS Kinerja">BOS Kinerja</option>
              <option value="BOS Afirmasi">BOS Afirmasi</option>
              <option value="SiLPA BOS">SiLPA BOS</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-slate-500 whitespace-nowrap">Jenis Buku:</span>
            <select
              value={filterBuku}
              onChange={(e) => setFilterBuku(e.target.value as any)}
              className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-lg"
            >
              <option value="all">Semua Jenis Buku</option>
              <option value="Tunai">Buku Kas Tunai</option>
              <option value="Bank">Buku Kas Bank</option>
              <option value="Pajak">Buku Pajak</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main BKU Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden print-container">
        {/* Printable Official Kop (Directly at top of printed page) */}
        <div className="hidden print:block p-6">
          <KopSurat
            schoolProfile={schoolProfile}
            judulDokumen="BUKU KAS UMUM (BKU)"
            periodeDokumen={`Bulan ${selectedBulan === 'all' ? 'Januari s.d. Desember' : NAMA_BULAN[selectedBulan - 1]} Tahun ${schoolProfile.tahunAnggaran}`}
            sumberDana={selectedSumberDana === 'all' ? 'Semua Sumber Dana (BOSP)' : selectedSumberDana}
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100 text-slate-600 uppercase text-[10px] tracking-wider border-b border-slate-200 font-bold">
              <tr>
                <th className="px-3 py-3 text-center w-12">No</th>
                <th className="px-3 py-3 whitespace-nowrap">Tanggal</th>
                <th className="px-3 py-3 whitespace-nowrap">No. Bukti</th>
                <th className="px-3 py-3">Kode Rekening</th>
                <th className="px-4 py-3">Uraian Transaksi</th>
                <th className="px-3 py-3 text-right">Penerimaan (Debet)</th>
                <th className="px-3 py-3 text-right">Pengeluaran (Kredit)</th>
                <th className="px-3 py-3 text-right">Saldo Kas</th>
                <th className="px-3 py-3 text-center no-print">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {processedTransactions.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-8 text-center text-slate-400">
                    Tidak ada transaksi BKU yang sesuai dengan filter pencarian.
                  </td>
                </tr>
              ) : (
                processedTransactions.map((trx, idx) => (
                  <tr key={trx.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-3 py-2.5 text-center font-mono text-slate-400">
                      {idx + 1}
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap font-medium text-slate-700">
                      {trx.tanggal}
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap font-mono font-semibold text-slate-900">
                      {trx.noBukti}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                      {trx.kodeRekening || '-'}
                    </td>
                    <td className="px-4 py-2.5">
                      <div className="font-medium text-slate-800">
                        {trx.isMerged ? (
                          <span className="text-indigo-900 font-semibold">
                            {trx.mergedUraian}
                          </span>
                        ) : (
                          trx.uraian
                        )}
                      </div>
                      <div className="text-[10px] text-slate-400 flex items-center gap-2 mt-0.5">
                        <span className="font-semibold text-slate-600">{trx.bukuType}</span>
                        <span>·</span>
                        <span>{trx.sumberDana}</span>
                        {trx.isMerged && (
                          <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-indigo-100 text-indigo-700">
                            Nota Gabungan
                          </span>
                        )}
                        {trx.pajakList && trx.pajakList.length > 0 && (
                          <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-amber-100 text-amber-800 flex items-center gap-0.5">
                            <Receipt className="w-2.5 h-2.5" />
                            {trx.pajakList.map((p) => p.jenisPajak).join(', ')}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono font-medium text-blue-600 whitespace-nowrap">
                      {trx.debet > 0 ? formatRupiah(trx.debet) : '-'}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono font-medium text-slate-900 whitespace-nowrap">
                      {trx.kredit > 0 ? formatRupiah(trx.kredit) : '-'}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono font-bold text-slate-900 whitespace-nowrap">
                      {formatRupiah(trx.calculatedSaldo)}
                    </td>
                    <td className="px-3 py-2.5 text-center no-print whitespace-nowrap">
                      <div className="flex items-center justify-center gap-1">
                        {trx.kredit > 0 && (
                          <button
                            onClick={() => {
                              setActiveTrx(trx);
                              setIsCetakOpen(true);
                            }}
                            className="p-1 text-slate-500 hover:text-blue-600 hover:bg-slate-100 rounded"
                            title="Cetak Kuitansi / Formulir A2 & BPU"
                          >
                            <FileText className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          onClick={() => {
                            setActiveTrx(trx);
                            setIsModalOpen(true);
                          }}
                          className="p-1 text-slate-500 hover:text-blue-600 hover:bg-slate-100 rounded"
                          title="Ubah Transaksi"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => deleteBkuTransaction(trx.id)}
                          className="p-1 text-slate-500 hover:text-rose-600 hover:bg-slate-100 rounded"
                          title="Hapus"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
            {/* Total Footer Row */}
            <tfoot className="bg-slate-50 font-bold text-slate-900 border-t-2 border-slate-300">
              <tr>
                <td colSpan={5} className="px-4 py-3 text-right uppercase tracking-wider text-[11px]">
                  Total Penerimaan &amp; Pengeluaran Periode Ini:
                </td>
                <td className="px-3 py-3 text-right font-mono text-blue-700">
                  {formatRupiah(totals.debet)}
                </td>
                <td className="px-3 py-3 text-right font-mono text-slate-900">
                  {formatRupiah(totals.kredit)}
                </td>
                <td className="px-3 py-3 text-right font-mono font-extrabold text-emerald-700">
                  {formatRupiah(totals.saldoAkhir)}
                </td>
                <td className="no-print"></td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Printable Official Signatures */}
        <div className="hidden print:grid grid-cols-2 gap-8 pt-8 px-8 pb-12 text-center text-xs">
          <div>
            <p>Mengetahui,</p>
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

      {/* Modals */}
      <BkuModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setActiveTrx(null);
        }}
        initialData={activeTrx}
        onSave={(data) => {
          if (activeTrx) {
            updateBkuTransaction(activeTrx.id, data);
          } else {
            addBkuTransaction(data);
          }
        }}
      />

      <CetakBuktiModal
        isOpen={isCetakOpen}
        onClose={() => {
          setIsCetakOpen(false);
          setActiveTrx(null);
        }}
        transaction={activeTrx}
        schoolProfile={schoolProfile}
      />

      <GabungTransaksiModal
        isOpen={isGabungOpen}
        onClose={() => setIsGabungOpen(false)}
      />

      {/* TTE Official Digital Signature PDF Modal for BKU */}
      <DigitalSignaturePdfModal
        isOpen={isPdfModalOpen}
        onClose={() => setIsPdfModalOpen(false)}
        schoolProfile={schoolProfile}
        title="BUKU KAS UMUM (BKU) REKAPITULASI TRANSAKSI BOSP"
        subtitle="Laporan Penatausahaan Keuangan Sekolah Berdasarkan Sumber Dana & Periode"
        sumberDana={selectedSumberDana === 'all' ? 'Semua Sumber Dana BOSP' : selectedSumberDana}
        periodLabel={selectedBulan === 'all' ? 'Tahun Anggaran 2026' : `Bulan Ke-${selectedBulan} Tahun 2026`}
        totalNominal={totals.saldoAkhir}
        itemCount={processedTransactions.length}
        tableHeaders={['No', 'Tanggal', 'No. Bukti', 'Uraian Transaksi', 'Penerimaan (Debet)', 'Pengeluaran (Kredit)', 'Saldo (Rp)']}
        tableRows={processedTransactions.map((trx, idx) => [
          idx + 1,
          trx.tanggal,
          trx.noBukti,
          `${trx.uraian}${trx.penerima ? ` (${trx.penerima})` : ''}`,
          trx.debet > 0 ? formatRupiah(trx.debet) : '-',
          trx.kredit > 0 ? formatRupiah(trx.kredit) : '-',
          formatRupiah(trx.calculatedSaldo)
        ])}
        summaryFooter={[
          { label: 'Total Penerimaan (Debet)', value: formatRupiah(totals.debet) },
          { label: 'Total Pengeluaran (Kredit)', value: formatRupiah(totals.kredit) },
          { label: 'Saldo Kas Akhir BKU', value: formatRupiah(totals.saldoAkhir) }
        ]}
      />
    </div>
  );
};
