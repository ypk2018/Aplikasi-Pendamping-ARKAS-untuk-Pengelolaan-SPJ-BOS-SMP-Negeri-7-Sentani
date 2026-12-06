/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { formatRupiah, exportToExcel, NAMA_BULAN } from '../../utils/formatters';
import { Download, Printer, Wallet, ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import { KopSurat } from '../common/KopSurat';

export const BukuPembantuTunai: React.FC = () => {
  const {
    bkuTransactions,
    schoolProfile,
    selectedSumberDana,
    setSelectedSumberDana,
    selectedBulan,
    setSelectedBulan
  } = useApp();

  // Transactions affecting Cash Vault (Tunai)
  const tunaiTransactions = useMemo(() => {
    let runningSaldo = 0;
    const sorted = [...bkuTransactions].sort((a, b) => a.tanggal.localeCompare(b.tanggal));

    const records: (typeof sorted[0] & { saldoTunai: number })[] = [];

    sorted.forEach((trx) => {
      // Tunai is affected when bukuType === 'Tunai'
      if (trx.bukuType === 'Tunai') {
        runningSaldo = runningSaldo + trx.debet - trx.kredit;
        records.push({ ...trx, saldoTunai: runningSaldo });
      }
    });

    return records.filter((t) => {
      const matchSumber = selectedSumberDana === 'all' || t.sumberDana === selectedSumberDana;
      const matchBulan = selectedBulan === 'all' || t.bulan === selectedBulan;
      return matchSumber && matchBulan;
    });
  }, [bkuTransactions, selectedSumberDana, selectedBulan]);

  const totals = useMemo(() => {
    const debet = tunaiTransactions.reduce((acc, curr) => acc + curr.debet, 0);
    const kredit = tunaiTransactions.reduce((acc, curr) => acc + curr.kredit, 0);
    const saldoAkhir = debet - kredit;
    return { debet, kredit, saldoAkhir };
  }, [tunaiTransactions]);

  const handleExportExcel = () => {
    const data = tunaiTransactions.map((t, idx) => ({
      'No': idx + 1,
      'Tanggal': t.tanggal,
      'No. Bukti': t.noBukti,
      'Uraian': t.uraian,
      'Penerimaan Tunai (Rp)': t.debet,
      'Pengeluaran Tunai (Rp)': t.kredit,
      'Saldo Tunai (Rp)': t.saldoTunai,
      'Penerima': t.penerima || '-'
    }));

    exportToExcel(
      [{ name: 'Buku_Pembantu_Tunai', data }],
      `Buku_Pembantu_Tunai_${schoolProfile.namaSekolah.replace(/\s+/g, '_')}_2026`
    );
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4 no-print">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Buku Pembantu Kas Tunai
            </h1>
            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-blue-100 text-blue-800">
              Kas di Brankas Sekolah
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Mutasi penarikan uang dari bank dan pembayaran tunai belanja operasional sekolah
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportExcel}
            className="px-3.5 py-2 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" /> Export Excel
          </button>
          <button
            onClick={() => window.print()}
            className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors flex items-center gap-1.5"
          >
            <Printer className="w-3.5 h-3.5" /> Cetak
          </button>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 no-print">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 uppercase">Penerimaan Tunai (Tarik Bank)</span>
          <div className="text-xl font-bold text-blue-600 font-mono mt-1">{formatRupiah(totals.debet)}</div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 uppercase">Pengeluaran Tunai</span>
          <div className="text-xl font-bold text-slate-900 font-mono mt-1">{formatRupiah(totals.kredit)}</div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 uppercase">Saldo Fisik Kas Tunai</span>
          <div className="text-xl font-bold text-emerald-600 font-mono mt-1">{formatRupiah(totals.saldoAkhir)}</div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden print-container">
        {/* Printable Official Kop (Directly at top of printed page) */}
        <div className="hidden print:block p-6">
          <KopSurat
            schoolProfile={schoolProfile}
            judulDokumen="BUKU PEMBANTU KAS TUNAI"
            periodeDokumen={`Bulan ${selectedBulan === 'all' ? 'Januari s.d. Desember' : NAMA_BULAN[selectedBulan - 1]} Tahun ${schoolProfile.tahunAnggaran}`}
            sumberDana={selectedSumberDana === 'all' ? 'Semua Sumber Dana (BOSP)' : selectedSumberDana}
          />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100 text-slate-600 uppercase text-[10px] tracking-wider border-b border-slate-200 font-bold">
              <tr>
                <th className="px-4 py-3 w-12 text-center">No</th>
                <th className="px-4 py-3">Tanggal</th>
                <th className="px-4 py-3">No. Bukti</th>
                <th className="px-4 py-3">Uraian Transaksi Tunai</th>
                <th className="px-4 py-3 text-right">Penerimaan (Rp)</th>
                <th className="px-4 py-3 text-right">Pengeluaran (Rp)</th>
                <th className="px-4 py-3 text-right">Saldo Kas Tunai (Rp)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {tunaiTransactions.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-400">
                    Tidak ada transaksi kas tunai pada periode ini.
                  </td>
                </tr>
              ) : (
                tunaiTransactions.map((trx, idx) => (
                  <tr key={trx.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-2.5 text-center font-mono text-slate-400">{idx + 1}</td>
                    <td className="px-4 py-2.5 font-medium">{trx.tanggal}</td>
                    <td className="px-4 py-2.5 font-mono font-semibold text-slate-900">{trx.noBukti}</td>
                    <td className="px-4 py-2.5">
                      <div className="font-medium text-slate-800">{trx.uraian}</div>
                      <div className="text-[10px] text-slate-400">{trx.sumberDana}</div>
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono text-blue-600">
                      {trx.debet > 0 ? formatRupiah(trx.debet) : '-'}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono text-slate-900">
                      {trx.kredit > 0 ? formatRupiah(trx.kredit) : '-'}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono font-bold text-slate-900">
                      {formatRupiah(trx.saldoTunai)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
            <tfoot className="bg-slate-50 font-bold border-t border-slate-300">
              <tr>
                <td colSpan={4} className="px-4 py-3 text-right uppercase text-[11px]">
                  Total Kas Tunai:
                </td>
                <td className="px-4 py-3 text-right font-mono text-blue-700">{formatRupiah(totals.debet)}</td>
                <td className="px-4 py-3 text-right font-mono text-slate-900">{formatRupiah(totals.kredit)}</td>
                <td className="px-4 py-3 text-right font-mono text-emerald-700 font-extrabold">{formatRupiah(totals.saldoAkhir)}</td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Printable Official Signatures */}
        <div className="hidden print:grid grid-cols-2 gap-8 pt-8 px-8 pb-12 text-center text-xs font-sans">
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
    </div>
  );
};
