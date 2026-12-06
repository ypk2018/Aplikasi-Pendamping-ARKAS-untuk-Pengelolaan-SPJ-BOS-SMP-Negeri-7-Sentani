/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import {
  formatRupiah,
  terbilang,
  tanggalTerbilang,
  formatTanggalIndo
} from '../../utils/formatters';
import { Coins, Printer, CheckCircle2, RotateCcw } from 'lucide-react';

export const BAPemeriksaanKas: React.FC = () => {
  const {
    schoolProfile,
    financialSummary,
    cashDenomination,
    setCashDenomination
  } = useApp();

  const [tglPemeriksaan, setTglPemeriksaan] = useState('2026-03-31');

  // Cash Denomination calculations
  const rincianUang = useMemo(() => {
    const k100 = (cashDenomination.kertas100k || 0) * 100000;
    const k50 = (cashDenomination.kertas50k || 0) * 50000;
    const k20 = (cashDenomination.kertas20k || 0) * 20000;
    const k10 = (cashDenomination.kertas10k || 0) * 10000;
    const k5 = (cashDenomination.kertas5k || 0) * 5000;
    const k2 = (cashDenomination.kertas2k || 0) * 2000;
    const k1 = (cashDenomination.kertas1k || 0) * 1000;

    const totalKertas = k100 + k50 + k20 + k10 + k5 + k2 + k1;

    const l1 = (cashDenomination.logam1k || 0) * 1000;
    const l500 = (cashDenomination.logam500 || 0) * 500;
    const l200 = (cashDenomination.logam200 || 0) * 200;
    const l100 = (cashDenomination.logam100 || 0) * 100;

    const totalLogam = l1 + l500 + l200 + l100;
    const totalFisikKas = totalKertas + totalLogam;

    const saldoBukuTunai = financialSummary.saldoTunai;
    const selisih = totalFisikKas - saldoBukuTunai;
    const isKlop = selisih === 0;

    return {
      k100, k50, k20, k10, k5, k2, k1, totalKertas,
      l1, l500, l200, l100, totalLogam,
      totalFisikKas,
      saldoBukuTunai,
      selisih,
      isKlop
    };
  }, [cashDenomination, financialSummary.saldoTunai]);

  const updateCount = (key: keyof typeof cashDenomination, val: number) => {
    setCashDenomination({
      ...cashDenomination,
      [key]: Math.max(0, val)
    });
  };

  // Quick helper to match physical cash with cash book saldo
  const handleAutoMatch = () => {
    // If saldo tunai is 0 or any amount, configure denominations to match
    const target = financialSummary.saldoTunai;
    let remaining = target;

    const k100 = Math.floor(remaining / 100000);
    remaining %= 100000;
    const k50 = Math.floor(remaining / 50000);
    remaining %= 50000;
    const k20 = Math.floor(remaining / 20000);
    remaining %= 20000;
    const k10 = Math.floor(remaining / 10000);
    remaining %= 10000;
    const k5 = Math.floor(remaining / 5000);
    remaining %= 5000;
    const k2 = Math.floor(remaining / 2000);
    remaining %= 2000;
    const k1 = Math.floor(remaining / 1000);

    setCashDenomination({
      kertas100k: k100,
      kertas50k: k50,
      kertas20k: k20,
      kertas10k: k10,
      kertas5k: k5,
      kertas2k: k2,
      kertas1k: k1,
      logam1k: 0,
      logam500: 0,
      logam200: 0,
      logam100: 0
    });
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4 no-print">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Berita Acara Pemeriksaan Kas (Kas Opname)
            </h1>
            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-blue-100 text-blue-800">
              Uang Fisik Brankas
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Pemeriksaan fisik brankas uang tunai sekolah berkala oleh Kepala Sekolah
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <input
            type="date"
            value={tglPemeriksaan}
            onChange={(e) => setTglPemeriksaan(e.target.value)}
            className="px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-semibold"
          />
          <button
            onClick={handleAutoMatch}
            className="px-3 py-1.5 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg transition-colors flex items-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Sesuaikan dengan Saldo Buku
          </button>
          <button
            onClick={() => window.print()}
            className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors flex items-center gap-1.5 shadow-xs"
          >
            <Printer className="w-3.5 h-3.5" /> Cetak Berita Acara
          </button>
        </div>
      </div>

      {/* Interactive Denomination Input Grid (No-Print) */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4 no-print">
        <div className="flex items-center justify-between border-b pb-3">
          <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wider flex items-center gap-2">
            <Coins className="w-4 h-4 text-amber-500" /> Masukkan Lembar / Keping Uang Fisik di Brankas:
          </h3>
          <span className="text-xs font-mono font-bold text-slate-900">
            Total Dihitung: {formatRupiah(rincianUang.totalFisikKas)}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2 text-xs">
          {[
            { key: 'kertas100k', label: 'Rp 100.000', count: cashDenomination.kertas100k },
            { key: 'kertas50k', label: 'Rp 50.000', count: cashDenomination.kertas50k },
            { key: 'kertas20k', label: 'Rp 20.000', count: cashDenomination.kertas20k },
            { key: 'kertas10k', label: 'Rp 10.000', count: cashDenomination.kertas10k },
            { key: 'kertas5k', label: 'Rp 5.000', count: cashDenomination.kertas5k },
            { key: 'kertas2k', label: 'Rp 2.000', count: cashDenomination.kertas2k },
            { key: 'kertas1k', label: 'Rp 1.000', count: cashDenomination.kertas1k }
          ].map((denom) => (
            <div key={denom.key} className="bg-slate-50 p-2.5 rounded-lg border border-slate-200">
              <span className="block font-bold text-slate-800 text-[11px]">{denom.label}</span>
              <input
                type="number"
                min="0"
                value={denom.count || ''}
                placeholder="0"
                onChange={(e) => updateCount(denom.key as any, parseInt(e.target.value) || 0)}
                className="w-full mt-1.5 px-2 py-1 bg-white border border-slate-300 rounded font-mono font-bold text-center text-xs"
              />
              <span className="block text-[10px] text-slate-400 text-center mt-1">Lembar</span>
            </div>
          ))}
        </div>
      </div>

      {/* Official Printable BA Kas Document (Changelog v2.0.2: tanggal terbilang + font besar) */}
      <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-xs print-container font-serif text-slate-900 text-xs space-y-4">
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
          <h2 className="font-black text-base uppercase underline decoration-2">
            BERITA ACARA PEMERIKSAAN KAS
          </h2>
          <p className="font-sans text-xs mt-1">Nomor: 900 / 042 / BOSP-SMPN7 / 2026</p>
        </div>

        {/* Tanggal Terbilang (Highlight Feature v2.0.2) */}
        <div className="p-4 bg-slate-50 border border-black rounded font-serif text-sm leading-relaxed text-slate-900 font-semibold italic">
          &quot;{tanggalTerbilang(tglPemeriksaan)}&quot;, kami yang bertanda tangan di bawah ini:
        </div>

        {/* Pejabat List */}
        <div className="font-sans text-xs space-y-2">
          <div className="flex">
            <span className="w-8 font-bold">1.</span>
            <span className="w-28 text-slate-600">Nama / NIP</span>
            <span className="w-4">:</span>
            <span className="font-bold">{schoolProfile.kepalaSekolah.nama} (NIP. {schoolProfile.kepalaSekolah.nip})</span>
          </div>
          <div className="flex pl-8">
            <span className="w-28 text-slate-600">Jabatan</span>
            <span className="w-4">:</span>
            <span>Kepala {schoolProfile.namaSekolah} (Selaku Pemeriksa Kas)</span>
          </div>

          <div className="flex pt-1">
            <span className="w-8 font-bold">2.</span>
            <span className="w-28 text-slate-600">Nama / NIP</span>
            <span className="w-4">:</span>
            <span className="font-bold">{schoolProfile.bendaharaBos.nama} (NIP. {schoolProfile.bendaharaBos.nip})</span>
          </div>
          <div className="flex pl-8">
            <span className="w-28 text-slate-600">Jabatan</span>
            <span className="w-4">:</span>
            <span>Bendahara BOSP (Selaku Pemegang Kas)</span>
          </div>
        </div>

        <p className="font-sans text-xs leading-relaxed text-justify">
          Berdasarkan Surat Keputusan tentang Penunjukan Tim Manajemen BOS Satuan Pendidikan, kami melakukan pemeriksaan setempat terhadap keadaan kas yang dikelola oleh Bendahara BOSP dengan hasil rincian fisik brankas sebagai berikut:
        </p>

        {/* Denomination Breakdown Table */}
        <div className="font-sans text-xs">
          <table className="w-full border border-black border-collapse text-left">
            <thead>
              <tr className="bg-slate-100 border-b border-black font-bold text-center text-[10px]">
                <th className="p-2 border-r border-black w-10">NO</th>
                <th className="p-2 border-r border-black">PECAHAN MATA UANG</th>
                <th className="p-2 border-r border-black text-center w-28">JUMLAH (KPG/LBR)</th>
                <th className="p-2 text-right w-44">JUMLAH TOTAL (RP)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black">
              {/* Uang Kertas */}
              <tr className="bg-slate-50 font-bold">
                <td className="p-1.5 text-center border-r border-black">A</td>
                <td colSpan={3} className="p-1.5 uppercase">UANG KERTAS</td>
              </tr>
              <tr>
                <td className="p-1.5 text-center border-r border-black">1</td>
                <td className="p-1.5 border-r border-black">Pecahan Rp 100.000</td>
                <td className="p-1.5 text-center border-r border-black font-mono">{cashDenomination.kertas100k} lbr</td>
                <td className="p-1.5 text-right font-mono">{formatRupiah(rincianUang.k100)}</td>
              </tr>
              <tr>
                <td className="p-1.5 text-center border-r border-black">2</td>
                <td className="p-1.5 border-r border-black">Pecahan Rp 50.000</td>
                <td className="p-1.5 text-center border-r border-black font-mono">{cashDenomination.kertas50k} lbr</td>
                <td className="p-1.5 text-right font-mono">{formatRupiah(rincianUang.k50)}</td>
              </tr>
              <tr>
                <td className="p-1.5 text-center border-r border-black">3</td>
                <td className="p-1.5 border-r border-black">Pecahan Rp 20.000</td>
                <td className="p-1.5 text-center border-r border-black font-mono">{cashDenomination.kertas20k} lbr</td>
                <td className="p-1.5 text-right font-mono">{formatRupiah(rincianUang.k20)}</td>
              </tr>
              <tr>
                <td className="p-1.5 text-center border-r border-black">4</td>
                <td className="p-1.5 border-r border-black">Pecahan Rp 10.000</td>
                <td className="p-1.5 text-center border-r border-black font-mono">{cashDenomination.kertas10k} lbr</td>
                <td className="p-1.5 text-right font-mono">{formatRupiah(rincianUang.k10)}</td>
              </tr>
              <tr>
                <td className="p-1.5 text-center border-r border-black">5</td>
                <td className="p-1.5 border-r border-black">Pecahan Rp 5.000</td>
                <td className="p-1.5 text-center border-r border-black font-mono">{cashDenomination.kertas5k} lbr</td>
                <td className="p-1.5 text-right font-mono">{formatRupiah(rincianUang.k5)}</td>
              </tr>
              <tr>
                <td className="p-1.5 text-center border-r border-black">6</td>
                <td className="p-1.5 border-r border-black">Pecahan Rp 2.000</td>
                <td className="p-1.5 text-center border-r border-black font-mono">{cashDenomination.kertas2k} lbr</td>
                <td className="p-1.5 text-right font-mono">{formatRupiah(rincianUang.k2)}</td>
              </tr>
              <tr>
                <td className="p-1.5 text-center border-r border-black">7</td>
                <td className="p-1.5 border-r border-black">Pecahan Rp 1.000</td>
                <td className="p-1.5 text-center border-r border-black font-mono">{cashDenomination.kertas1k} lbr</td>
                <td className="p-1.5 text-right font-mono">{formatRupiah(rincianUang.k1)}</td>
              </tr>
              <tr className="bg-slate-50 font-bold">
                <td colSpan={3} className="p-1.5 text-right border-r border-black">Subtotal Uang Kertas:</td>
                <td className="p-1.5 text-right font-mono">{formatRupiah(rincianUang.totalKertas)}</td>
              </tr>

              {/* Uang Logam */}
              <tr className="bg-slate-50 font-bold">
                <td className="p-1.5 text-center border-r border-black">B</td>
                <td colSpan={3} className="p-1.5 uppercase">UANG LOGAM</td>
              </tr>
              <tr>
                <td className="p-1.5 text-center border-r border-black">1</td>
                <td className="p-1.5 border-r border-black">Pecahan Rp 1.000 Logam</td>
                <td className="p-1.5 text-center border-r border-black font-mono">{cashDenomination.logam1k} kpg</td>
                <td className="p-1.5 text-right font-mono">{formatRupiah(rincianUang.l1)}</td>
              </tr>
              <tr className="bg-slate-50 font-bold">
                <td colSpan={3} className="p-1.5 text-right border-r border-black">Subtotal Uang Logam:</td>
                <td className="p-1.5 text-right font-mono">{formatRupiah(rincianUang.totalLogam)}</td>
              </tr>

              {/* Total Fisik vs Buku */}
              <tr className="font-black bg-blue-50/60">
                <td colSpan={3} className="p-2 text-right border-r border-black uppercase">
                  I. JUMLAH SALDO KAS FISIK DI BRANKAS (A + B):
                </td>
                <td className="p-2 text-right font-mono text-blue-900 text-sm">
                  {formatRupiah(rincianUang.totalFisikKas)}
                </td>
              </tr>
              <tr className="font-bold">
                <td colSpan={3} className="p-2 text-right border-r border-black uppercase">
                  II. SALDO KAS MENURUT BUKU PEMBANTU KAS TUNAI:
                </td>
                <td className="p-2 text-right font-mono text-slate-900">
                  {formatRupiah(rincianUang.saldoBukuTunai)}
                </td>
              </tr>
              <tr className="font-black bg-slate-100">
                <td colSpan={3} className="p-2 text-right border-r border-black uppercase">
                  III. SELISIH KAS (I - II):
                </td>
                <td className="p-2 text-right font-mono text-emerald-800">
                  {formatRupiah(rincianUang.selisih)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Conclusion */}
        <p className="font-sans text-xs italic text-justify leading-relaxed">
          Berdasarkan hasil pemeriksaan fisik uang tunai di brankas tersebut di atas, dinyatakan bahwa keadaan kas tunai adalah <strong>{rincianUang.isKlop ? 'COCOK / TIDAK TERDAPAT SELISIH' : `TERDAPAT SELISIH SEBESAR ${formatRupiah(rincianUang.selisih)}`}</strong> antara catatan Buku Pembantu Kas Tunai dan jumlah uang tunai fisik.
        </p>

        {/* Signatures */}
        <div className="grid grid-cols-2 gap-8 pt-6 text-center text-xs font-sans">
          <div>
            <p className="font-semibold">Yang Memeriksa,</p>
            <p>Kepala {schoolProfile.namaSekolah}</p>
            <div className="h-16"></div>
            <p className="font-bold underline">{schoolProfile.kepalaSekolah.nama}</p>
            <p>NIP. {schoolProfile.kepalaSekolah.nip}</p>
          </div>
          <div>
            <p className="font-semibold">Yang Diperiksa,</p>
            <p>Bendahara BOSP</p>
            <div className="h-16"></div>
            <p className="font-bold underline">{schoolProfile.bendaharaBos.nama}</p>
            <p>NIP. {schoolProfile.bendaharaBos.nip}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
