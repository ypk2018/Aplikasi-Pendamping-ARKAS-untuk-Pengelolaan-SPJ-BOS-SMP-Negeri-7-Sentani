/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { formatRupiah, terbilang, NAMA_BULAN } from '../../utils/formatters';
import { FileCheck2, Printer } from 'lucide-react';

export const RegisterKas: React.FC = () => {
  const { schoolProfile, bkuTransactions, financialSummary } = useApp();
  const [selectedBulan, setSelectedBulan] = useState<number>(3); // Maret

  const registerData = useMemo(() => {
    // Cumulative up to selected month
    const upToThisMonth = bkuTransactions.filter((t) => t.bulan <= selectedBulan);

    let penerimaan = 0;
    let pengeluaran = 0;

    upToThisMonth.forEach((t) => {
      if (t.bukuType !== 'Pindah Kas') {
        penerimaan += t.debet;
        pengeluaran += t.kredit;
      }
    });

    const saldoAkhir = penerimaan - pengeluaran;

    // Bank vs Tunai up to this month
    let saldoBank = 0;
    let saldoTunai = 0;

    upToThisMonth.forEach((t) => {
      if (t.bukuType === 'Bank') saldoBank += t.debet - t.kredit;
      else if (t.bukuType === 'Tunai') saldoTunai += t.debet - t.kredit;
      else if (t.bukuType === 'Pindah Kas') {
        saldoBank -= t.kredit;
        saldoBank += t.debet;
      }
    });

    return { penerimaan, pengeluaran, saldoAkhir, saldoBank, saldoTunai };
  }, [bkuTransactions, selectedBulan]);

  return (
    <div className="space-y-6">
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4 no-print">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Register Penutupan Kas
            </h1>
            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-blue-100 text-blue-800">
              Penatausahaan Bulanan
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Rekapitulasi resmi penutupan pembukuan kas bulanan oleh Bendahara dan Kepala Sekolah
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={selectedBulan}
            onChange={(e) => setSelectedBulan(parseInt(e.target.value))}
            className="px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-semibold"
          >
            {NAMA_BULAN.map((b, idx) => (
              <option key={b} value={idx + 1}>
                Bulan {b} {schoolProfile.tahunAnggaran}
              </option>
            ))}
          </select>

          <button
            onClick={() => window.print()}
            className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors flex items-center gap-1.5 shadow-xs"
          >
            <Printer className="w-3.5 h-3.5" /> Cetak Register Kas
          </button>
        </div>
      </div>

      {/* Printable Register Kas Document */}
      <div className="bg-white p-10 rounded-xl border border-slate-200 shadow-xs print-container font-serif text-slate-900 text-xs space-y-5 max-w-4xl mx-auto">
        {/* Kop */}
        <div className="text-center border-b-2 border-black pb-3">
          <h4 className="font-bold text-xs uppercase tracking-wider">{schoolProfile.kopSuratDinas}</h4>
          <h3 className="font-black text-sm uppercase tracking-wide">{schoolProfile.namaSekolah}</h3>
          <p className="text-[10px] font-sans text-slate-700">
            {schoolProfile.alamat}, {schoolProfile.kecamatan}, {schoolProfile.kabupaten}
          </p>
        </div>

        {/* Title */}
        <div className="text-center my-4">
          <h2 className="font-black text-sm uppercase underline decoration-2">
            REGISTER PENUTUPAN KAS
          </h2>
          <p className="font-sans text-xs mt-1">
            Periode Bulan: <strong>{NAMA_BULAN[selectedBulan - 1]} Tahun {schoolProfile.tahunAnggaran}</strong>
          </p>
        </div>

        <p className="font-sans text-xs leading-relaxed text-justify">
          Pada akhir bulan <strong>{NAMA_BULAN[selectedBulan - 1]} {schoolProfile.tahunAnggaran}</strong>, Buku Kas Umum pada {schoolProfile.namaSekolah} ditutup oleh Bendahara BOSP dengan posisi keadaan kas sebagai berikut:
        </p>

        {/* Summary Table */}
        <table className="w-full font-sans text-xs border border-black border-collapse">
          <thead>
            <tr className="bg-slate-100 border-b border-black text-center font-bold text-[11px]">
              <th className="p-2 border-r border-black w-12">NO</th>
              <th className="p-2 border-r border-black text-left">POSISI PEMBUKUAN KAS</th>
              <th className="p-2 text-right w-48">JUMLAH (RP)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black">
            <tr>
              <td className="p-2 text-center font-bold border-r border-black">1</td>
              <td className="p-2 border-r border-black">Total Penerimaan Kas (s.d. Akhir Bulan Ini)</td>
              <td className="p-2 text-right font-mono font-bold text-blue-900">{formatRupiah(registerData.penerimaan)}</td>
            </tr>
            <tr>
              <td className="p-2 text-center font-bold border-r border-black">2</td>
              <td className="p-2 border-r border-black">Total Pengeluaran Belanja (s.d. Akhir Bulan Ini)</td>
              <td className="p-2 text-right font-mono font-bold text-rose-900">{formatRupiah(registerData.pengeluaran)}</td>
            </tr>
            <tr className="bg-blue-50/60 font-black">
              <td className="p-2 text-center border-r border-black">3</td>
              <td className="p-2 border-r border-black uppercase">SALDO BUKU KAS AKHIR PERIODE (1 - 2)</td>
              <td className="p-2 text-right font-mono text-blue-900 text-sm">{formatRupiah(registerData.saldoAkhir)}</td>
            </tr>
            <tr>
              <td className="p-2 text-center font-bold border-r border-black">4</td>
              <td colSpan={2} className="p-2 font-bold uppercase bg-slate-50">RINCIAN SALDO KAS:</td>
            </tr>
            <tr className="text-slate-700 bg-slate-50/50">
              <td className="p-1.5 border-r border-black"></td>
              <td className="p-1.5 pl-6 border-r border-black">a. Saldo di Rekening Bank ({schoolProfile.rekeningBank.namaBank})</td>
              <td className="p-1.5 text-right font-mono">{formatRupiah(registerData.saldoBank)}</td>
            </tr>
            <tr className="text-slate-700 bg-slate-50/50">
              <td className="p-1.5 border-r border-black"></td>
              <td className="p-1.5 pl-6 border-r border-black">b. Saldo Uang Tunai di Brankas Sekolah</td>
              <td className="p-1.5 text-right font-mono">{formatRupiah(registerData.saldoTunai)}</td>
            </tr>
          </tbody>
        </table>

        {/* Terbilang */}
        <div className="font-sans text-xs p-3 bg-slate-50 border border-slate-200 rounded">
          <span className="font-semibold text-slate-500">Saldo Akhir Terbilang:</span>
          <p className="font-serif italic font-bold mt-0.5">
            &quot;{terbilang(registerData.saldoAkhir)}&quot;
          </p>
        </div>

        {/* Signatures */}
        <div className="grid grid-cols-2 gap-8 pt-8 text-center text-xs font-sans">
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
