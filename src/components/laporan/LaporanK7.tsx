/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { formatRupiah, exportToExcel } from '../../utils/formatters';
import { BarChart3, Printer, Download, CheckCircle2 } from 'lucide-react';

const DAFTAR_SNP = [
  { kode: '01', nama: 'Standar Kompetensi Lulusan' },
  { kode: '02', nama: 'Standar Isi' },
  { kode: '03', nama: 'Standar Proses' },
  { kode: '04', nama: 'Standar Penilaian Pendidikan' },
  { kode: '05', nama: 'Standar Pendidik dan Tenaga Kependidikan' },
  { kode: '06', nama: 'Standar Sarana dan Prasarana' },
  { kode: '07', nama: 'Standar Pengelolaan' },
  { kode: '08', nama: 'Standar Pembiayaan' }
];

export const LaporanK7: React.FC = () => {
  const { schoolProfile, rkasItems, bkuTransactions } = useApp();
  const [periodeTW, setPeriodeTW] = useState<1 | 2 | 3 | 4>(1);

  // Group real expenses by SNP component for K7
  const k7Data = useMemo(() => {
    return DAFTAR_SNP.map((snp) => {
      // 1. Total Anggaran in RKAS for this standard
      const rkasMatching = rkasItems.filter((i) => i.kodeStandar === snp.kode);
      const totalPagu = rkasMatching.reduce((acc, curr) => acc + curr.total, 0);

      // 2. Realization in BKU matching this standard's activities
      // We match via kodeKegiatan or standard prefix
      const bkuMatching = bkuTransactions.filter(
        (t) =>
          t.kredit > 0 &&
          t.bukuType !== 'Pindah Kas' &&
          (t.kodeKegiatan?.startsWith(snp.kode) ||
            rkasMatching.some((r) => r.kodeRekening === t.kodeRekening))
      );

      // Past realization (before current TW)
      const pastMonths = Array.from({ length: (periodeTW - 1) * 3 }, (_, i) => i + 1);
      const curMonths = [(periodeTW - 1) * 3 + 1, (periodeTW - 1) * 3 + 2, (periodeTW - 1) * 3 + 3];

      const realisasiLalu = bkuMatching
        .filter((t) => pastMonths.includes(t.bulan))
        .reduce((acc, curr) => acc + curr.kredit, 0);

      const realisasiIni = bkuMatching
        .filter((t) => curMonths.includes(t.bulan))
        .reduce((acc, curr) => acc + curr.kredit, 0);

      const totalRealisasi = realisasiLalu + realisasiIni;
      const sisa = Math.max(0, totalPagu - totalRealisasi);
      const persen = totalPagu > 0 ? (totalRealisasi / totalPagu) * 100 : 0;

      return {
        kode: snp.kode,
        nama: snp.nama,
        totalPagu,
        realisasiLalu,
        realisasiIni,
        totalRealisasi,
        sisa,
        persen
      };
    });
  }, [rkasItems, bkuTransactions, periodeTW]);

  const grandTotals = useMemo(() => {
    let pagu = 0;
    let lalu = 0;
    let ini = 0;
    let total = 0;
    let sisa = 0;

    k7Data.forEach((row) => {
      pagu += row.totalPagu;
      lalu += row.realisasiLalu;
      ini += row.realisasiIni;
      total += row.totalRealisasi;
      sisa += row.sisa;
    });

    const persen = pagu > 0 ? (total / pagu) * 100 : 0;

    return { pagu, lalu, ini, total, sisa, persen };
  }, [k7Data]);

  const handleExportExcel = () => {
    const data = k7Data.map((row, idx) => ({
      'No': idx + 1,
      'Kode SNP': row.kode,
      'Komponen Standar Nasional Pendidikan': row.nama,
      'Pagu Anggaran RKAS (Rp)': row.totalPagu,
      'Realisasi Periode Lalu (Rp)': row.realisasiLalu,
      'Realisasi Triwulan Ini (Rp)': row.realisasiIni,
      'Total Realisasi (Rp)': row.totalRealisasi,
      'Sisa Anggaran (Rp)': row.sisa,
      'Serapan (%)': `${row.persen.toFixed(1)}%`
    }));

    exportToExcel(
      [{ name: `Laporan_K7_TW${periodeTW}`, data }],
      `Laporan_K7_${schoolProfile.namaSekolah.replace(/\s+/g, '_')}_TW${periodeTW}_2026`
    );
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4 no-print">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Laporan Realisasi Penggunaan Dana BOSP (Formulir K7)
            </h1>
            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-blue-100 text-blue-800">
              Formulir BOS-K7
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Rekapitulasi realisasi penggunaan dana BOSP berdasarkan 8 Komponen Standar Nasional Pendidikan
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="p-1 bg-slate-100 rounded-lg flex gap-1">
            {([1, 2, 3, 4] as const).map((tw) => (
              <button
                key={tw}
                onClick={() => setPeriodeTW(tw)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
                  periodeTW === tw ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Triwulan {tw}
              </button>
            ))}
          </div>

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
            <Printer className="w-3.5 h-3.5" /> Cetak K7
          </button>
        </div>
      </div>

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 no-print">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 uppercase">Pagu Total RKAS 8 SNP</span>
          <div className="text-xl font-bold text-slate-900 font-mono mt-1">{formatRupiah(grandTotals.pagu)}</div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase">Realisasi s.d. TW {periodeTW}</span>
            <span className="text-xs font-bold font-mono text-emerald-700">{grandTotals.persen.toFixed(1)}%</span>
          </div>
          <div className="text-xl font-bold text-emerald-600 font-mono mt-1">{formatRupiah(grandTotals.total)}</div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 uppercase">Sisa Anggaran Belum Terserap</span>
          <div className="text-xl font-bold text-blue-700 font-mono mt-1">{formatRupiah(grandTotals.sisa)}</div>
        </div>
      </div>

      {/* Printable Document K7 */}
      <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-xs print-container font-serif text-slate-900 text-xs space-y-4">
        {/* Kop */}
        <div className="text-center border-b-2 border-black pb-3">
          <h4 className="font-bold text-xs uppercase tracking-wider">{schoolProfile.kopSuratDinas}</h4>
          <h3 className="font-black text-sm uppercase tracking-wide">{schoolProfile.namaSekolah}</h3>
          <p className="text-[10px] font-sans text-slate-700">
            {schoolProfile.alamat}, {schoolProfile.kecamatan}, {schoolProfile.kabupaten} - NPSN: {schoolProfile.npsn}
          </p>
        </div>

        {/* Title */}
        <div className="text-center my-4">
          <span className="border border-black px-2 py-0.5 font-bold font-mono text-xs inline-block mb-1">
            FORMULIR BOS-K7
          </span>
          <h2 className="font-black text-sm uppercase underline decoration-2">
            LAPORAN REALISASI PENGGUNAAN DANA BOSP MENURUT 8 STANDAR NASIONAL PENDIDIKAN
          </h2>
          <p className="font-sans text-xs mt-1">
            Periode: <strong>Triwulan {periodeTW}</strong> Tahun Anggaran <strong>{schoolProfile.tahunAnggaran}</strong>
          </p>
        </div>

        {/* Table */}
        <div className="overflow-x-auto font-sans">
          <table className="w-full text-left text-xs border border-black border-collapse">
            <thead>
              <tr className="bg-slate-100 border-b border-black text-center font-bold text-[10px]">
                <th className="p-2 border-r border-black w-8">NO</th>
                <th className="p-2 border-r border-black">KOMPONEN STANDAR NASIONAL PENDIDIKAN (SNP)</th>
                <th className="p-2 border-r border-black text-right w-28">PAGU ANGGARAN (RP)</th>
                <th className="p-2 border-r border-black text-right w-28">REALISASI S.D. TW LALU (RP)</th>
                <th className="p-2 border-r border-black text-right w-28">REALISASI TW INI (RP)</th>
                <th className="p-2 border-r border-black text-right w-28 font-bold">TOTAL REALISASI (RP)</th>
                <th className="p-2 border-r border-black text-right w-28">SISA ANGGARAN (RP)</th>
                <th className="p-2 text-center w-16">%</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black">
              {k7Data.map((row, idx) => (
                <tr key={row.kode} className="hover:bg-slate-50/50">
                  <td className="p-2 text-center border-r border-black font-mono">{idx + 1}</td>
                  <td className="p-2 border-r border-black font-medium">
                    <span className="font-mono font-bold text-slate-600 mr-2">{row.kode}.</span>
                    {row.nama}
                  </td>
                  <td className="p-2 text-right border-r border-black font-mono">{formatRupiah(row.totalPagu)}</td>
                  <td className="p-2 text-right border-r border-black font-mono text-slate-600">{formatRupiah(row.realisasiLalu)}</td>
                  <td className="p-2 text-right border-r border-black font-mono text-slate-900 font-semibold">{formatRupiah(row.realisasiIni)}</td>
                  <td className="p-2 text-right border-r border-black font-mono font-bold text-blue-900">{formatRupiah(row.totalRealisasi)}</td>
                  <td className="p-2 text-right border-r border-black font-mono text-slate-700">{formatRupiah(row.sisa)}</td>
                  <td className="p-2 text-center font-mono font-bold text-[11px]">{row.persen.toFixed(1)}%</td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-slate-100 font-black border-t-2 border-black">
              <tr>
                <td colSpan={2} className="p-2 text-right uppercase border-r border-black text-[11px]">
                  JUMLAH TOTAL:
                </td>
                <td className="p-2 text-right font-mono border-r border-black">{formatRupiah(grandTotals.pagu)}</td>
                <td className="p-2 text-right font-mono border-r border-black">{formatRupiah(grandTotals.lalu)}</td>
                <td className="p-2 text-right font-mono border-r border-black">{formatRupiah(grandTotals.ini)}</td>
                <td className="p-2 text-right font-mono border-r border-black text-blue-900">{formatRupiah(grandTotals.total)}</td>
                <td className="p-2 text-right font-mono border-r border-black">{formatRupiah(grandTotals.sisa)}</td>
                <td className="p-2 text-center font-mono text-emerald-900">{grandTotals.persen.toFixed(1)}%</td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Signatures */}
        <div className="grid grid-cols-2 gap-8 pt-6 text-center text-xs font-sans">
          <div>
            <p>Mengetahui,</p>
            <p className="font-semibold">Kepala {schoolProfile.namaSekolah}</p>
            <div className="h-16"></div>
            <p className="font-bold underline">{schoolProfile.kepalaSekolah.nama}</p>
            <p>NIP. {schoolProfile.kepalaSekolah.nip}</p>
          </div>
          <div>
            <p>{schoolProfile.kabupaten}, {new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
            <p className="font-semibold">Bendahara BOSP</p>
            <div className="h-16"></div>
            <p className="font-bold underline">{schoolProfile.bendaharaBos.nama}</p>
            <p>NIP. {schoolProfile.bendaharaBos.nip}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
