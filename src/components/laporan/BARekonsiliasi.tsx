/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { formatRupiah, terbilang, formatTanggalIndo } from '../../utils/formatters';
import { SumberDana } from '../../types';
import { Printer, Download, CheckCircle2, ShieldCheck } from 'lucide-react';

export const BARekonsiliasi: React.FC = () => {
  const {
    schoolProfile,
    bkuTransactions,
    selectedSumberDana,
    setSelectedSumberDana
  } = useApp();

  const [periode, setPeriode] = useState<'tw1' | 'tw2' | 'tw3' | 'tw4' | 'sem1' | 'sem2'>('tw1');

  // Month range based on selected period
  const monthRange = useMemo(() => {
    switch (periode) {
      case 'tw1': return [1, 2, 3];
      case 'tw2': return [4, 5, 6];
      case 'tw3': return [7, 8, 9];
      case 'tw4': return [10, 11, 12];
      case 'sem1': return [1, 2, 3, 4, 5, 6];
      case 'sem2': return [7, 8, 9, 10, 11, 12];
    }
  }, [periode]);

  // Verified BOSP Reconciliation Formula (Fix v2.0.4 without double count)
  const rekonData = useMemo(() => {
    const filtered =
      selectedSumberDana === 'all'
        ? bkuTransactions
        : bkuTransactions.filter((t) => t.sumberDana === selectedSumberDana);

    // Filtered by selected period
    const inPeriod = filtered.filter((t) => monthRange.includes(t.bulan));

    // Saldo Awal (cumulative transactions before this period)
    const startMonth = monthRange[0];
    const beforePeriod = filtered.filter((t) => t.bulan < startMonth);

    let saldoAwalBank = 0;
    let saldoAwalTunai = 0;
    beforePeriod.forEach((t) => {
      if (t.bukuType === 'Bank') saldoAwalBank += t.debet - t.kredit;
      else if (t.bukuType === 'Tunai') saldoAwalTunai += t.debet - t.kredit;
      else if (t.bukuType === 'Pindah Kas') {
        saldoAwalBank -= t.kredit;
        saldoAwalBank += t.debet;
      }
    });
    const saldoAwal = saldoAwalBank + saldoAwalTunai;

    // Penerimaan Periode Ini: Penyaluran Kasda + Pendapatan Bunga
    let penyaluranBOS = 0;
    let bungaBank = 0;
    inPeriod.forEach((t) => {
      if (t.debet > 0 && t.bukuType === 'Bank') {
        if (t.kodeRekening?.startsWith('4.1.04.01')) {
          penyaluranBOS += t.debet;
        } else if (t.kodeRekening?.startsWith('4.1.04.16')) {
          bungaBank += t.debet;
        } else {
          penyaluranBOS += t.debet;
        }
      }
    });
    const totalPenerimaan = penyaluranBOS + bungaBank;

    // Pengeluaran Realisasi Belanja: Belanja Operasi (Barang & Jasa, Pegawai) + Belanja Modal
    let belanjaPegawai = 0;
    let belanjaBarangJasa = 0;
    let belanjaModal = 0;
    let pajakBunga = 0;

    inPeriod.forEach((t) => {
      if (t.kredit > 0 && t.bukuType !== 'Pindah Kas') {
        if (t.kodeRekening?.startsWith('5.1.02.02.01.0067')) {
          pajakBunga += t.kredit;
        } else if (t.kodeRekening?.startsWith('5.1.02.02')) {
          belanjaPegawai += t.kredit;
        } else if (t.kodeRekening?.startsWith('5.2')) {
          belanjaModal += t.kredit;
        } else {
          belanjaBarangJasa += t.kredit;
        }
      }
    });

    const belanjaOperasi = belanjaPegawai + belanjaBarangJasa + pajakBunga;
    const totalPengeluaran = belanjaOperasi + belanjaModal;

    // Saldo Akhir Buku = Saldo Awal + Total Penerimaan - Total Pengeluaran
    const saldoAkhirBuku = saldoAwal + totalPenerimaan - totalPengeluaran;

    // Posisi Saldo Kas Fisik: Saldo Bank + Saldo Kas Tunai
    let saldoBank = saldoAwalBank;
    let saldoTunai = saldoAwalTunai;

    inPeriod.forEach((t) => {
      if (t.bukuType === 'Bank') saldoBank += t.debet - t.kredit;
      else if (t.bukuType === 'Tunai') saldoTunai += t.debet - t.kredit;
      else if (t.bukuType === 'Pindah Kas') {
        saldoBank -= t.kredit;
        saldoBank += t.debet;
      }
    });

    const totalKasFisik = saldoBank + saldoTunai;
    const selisih = saldoAkhirBuku - totalKasFisik;
    const isKlop = selisih === 0;

    return {
      saldoAwal,
      penyaluranBOS,
      bungaBank,
      totalPenerimaan,
      belanjaPegawai,
      belanjaBarangJasa,
      pajakBunga,
      belanjaOperasi,
      belanjaModal,
      totalPengeluaran,
      saldoAkhirBuku,
      saldoBank,
      saldoTunai,
      totalKasFisik,
      selisih,
      isKlop
    };
  }, [bkuTransactions, selectedSumberDana, monthRange]);

  const periodeLabel = {
    tw1: 'Triwulan I (Januari - Maret)',
    tw2: 'Triwulan II (April - Juni)',
    tw3: 'Triwulan III (Juli - September)',
    tw4: 'Triwulan IV (Oktober - Desember)',
    sem1: 'Semester I (Januari - Juni)',
    sem2: 'Semester II (Juli - Desember)'
  }[periode];

  return (
    <div className="space-y-6">
      {/* Header Controls */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4 no-print">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Berita Acara Rekonsiliasi BOSP
            </h1>
            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-blue-100 text-blue-800">
              Formulir Rekon Dinas
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Rekonsiliasi saldo kas buku dan saldo riil bank per sumber dana dan triwulan/semester
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Periode selector */}
          <select
            value={periode}
            onChange={(e) => setPeriode(e.target.value as any)}
            className="px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-semibold text-slate-800"
          >
            <option value="tw1">Triwulan I (Jan - Mar)</option>
            <option value="tw2">Triwulan II (Apr - Jun)</option>
            <option value="tw3">Triwulan III (Jul - Sep)</option>
            <option value="tw4">Triwulan IV (Okt - Des)</option>
            <option value="sem1">Semester I</option>
            <option value="sem2">Semester II</option>
          </select>

          {/* Sumber Dana selector */}
          <select
            value={selectedSumberDana}
            onChange={(e) => setSelectedSumberDana(e.target.value as SumberDana | 'all')}
            className="px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-semibold text-slate-800"
          >
            <option value="BOS Reguler">BOS Reguler</option>
            <option value="BOS Kinerja">BOS Kinerja</option>
            <option value="all">Semua Sumber Dana</option>
          </select>

          <button
            onClick={() => window.print()}
            className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors flex items-center gap-1.5 shadow-xs"
          >
            <Printer className="w-3.5 h-3.5" /> Cetak Berita Acara
          </button>
        </div>
      </div>

      {/* Klop / Balance Verification Card */}
      <div className={`p-4 rounded-xl border flex items-center justify-between no-print ${
        rekonData.isKlop
          ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
          : 'bg-rose-50 border-rose-200 text-rose-900'
      }`}>
        <div className="flex items-center gap-3">
          <CheckCircle2 className={`w-5 h-5 ${rekonData.isKlop ? 'text-emerald-600' : 'text-rose-600'}`} />
          <div>
            <h4 className="font-bold text-xs">
              {rekonData.isKlop ? 'Rekonsiliasi BOSP KLOP / COCOK 100%' : 'Terdapat Selisih Rekonsiliasi'}
            </h4>
            <p className="text-[11px] opacity-80 mt-0.5">
              Saldo Akhir Kas Buku ({formatRupiah(rekonData.saldoAkhirBuku)}) sama dengan Total Saldo Fisik Bank &amp; Tunai ({formatRupiah(rekonData.totalKasFisik)}). Selisih: {formatRupiah(rekonData.selisih)}.
            </p>
          </div>
        </div>
        <span className="font-mono text-xs font-bold px-2.5 py-1 rounded bg-white border border-current">
          Selisih: {formatRupiah(rekonData.selisih)}
        </span>
      </div>

      {/* Official Printable BA Rekonsiliasi Document */}
      <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-xs print-container font-serif text-slate-900 text-xs space-y-4">
        {/* Kop Surat Resmi */}
        <div className="text-center border-b-2 border-black pb-3">
          <h4 className="font-bold text-xs uppercase tracking-wider">{schoolProfile.kopSuratDinas}</h4>
          <h3 className="font-black text-sm uppercase tracking-wide">{schoolProfile.namaSekolah}</h3>
          <p className="text-[10px] font-sans text-slate-700">
            {schoolProfile.alamat}, {schoolProfile.kecamatan}, {schoolProfile.kabupaten} - NPSN: {schoolProfile.npsn}
          </p>
        </div>

        {/* Title */}
        <div className="text-center my-4">
          <h2 className="font-black text-sm uppercase underline decoration-2">
            BERITA ACARA REKONSILIASI KEUANGAN DANA BOSP
          </h2>
          <p className="font-sans text-xs mt-1">
            Periode: <strong>{periodeLabel}</strong> Tahun Anggaran <strong>{schoolProfile.tahunAnggaran}</strong>
          </p>
          <p className="font-sans text-[11px] text-slate-600">
            Sumber Dana: <strong>{selectedSumberDana === 'all' ? 'Gabungan BOSP' : selectedSumberDana}</strong>
          </p>
        </div>

        <p className="font-sans text-xs leading-relaxed text-justify">
          Pada hari ini, telah dilakukan rekonsiliasi penatausahaan kas dan pertanggungjawaban realisasi dana Bantuan Operasional Satuan Pendidikan (BOSP) pada {schoolProfile.namaSekolah} dengan rincian perhitungan sebagai berikut:
        </p>

        {/* Official Reconciliation Table */}
        <table className="w-full font-sans text-xs border border-black border-collapse">
          <thead>
            <tr className="bg-slate-100 border-b border-black text-center font-bold text-[11px]">
              <th className="p-2 border-r border-black w-12">NO</th>
              <th className="p-2 border-r border-black text-left">URAIAN REKONSILIASI</th>
              <th className="p-2 text-right w-48">JUMLAH (RP)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black">
            {/* 1. Saldo Awal */}
            <tr>
              <td className="p-2 text-center font-bold border-r border-black">I</td>
              <td className="p-2 font-bold border-r border-black">SALDO AWAL PERIODE</td>
              <td className="p-2 text-right font-mono font-bold">{formatRupiah(rekonData.saldoAwal)}</td>
            </tr>

            {/* 2. Penerimaan */}
            <tr>
              <td className="p-2 text-center font-bold border-r border-black">II</td>
              <td className="p-2 font-bold border-r border-black">PENERIMAAN DANA PERIODE INI:</td>
              <td className="p-2 text-right font-mono font-bold text-blue-800">
                {formatRupiah(rekonData.totalPenerimaan)}
              </td>
            </tr>
            <tr className="text-slate-700 bg-slate-50/50">
              <td className="p-1.5 border-r border-black"></td>
              <td className="p-1.5 pl-6 border-r border-black">a. Penyaluran Dana BOS dari RKUD Kas Daerah</td>
              <td className="p-1.5 text-right font-mono">{formatRupiah(rekonData.penyaluranBOS)}</td>
            </tr>
            <tr className="text-slate-700 bg-slate-50/50">
              <td className="p-1.5 border-r border-black"></td>
              <td className="p-1.5 pl-6 border-r border-black">b. Pendapatan Bunga Kas di Bank / Jasa Giro</td>
              <td className="p-1.5 text-right font-mono">{formatRupiah(rekonData.bungaBank)}</td>
            </tr>

            {/* 3. Pengeluaran Belanja */}
            <tr>
              <td className="p-2 text-center font-bold border-r border-black">III</td>
              <td className="p-2 font-bold border-r border-black">PENGELUARAN REALISASI BELANJA (SPJ):</td>
              <td className="p-2 text-right font-mono font-bold text-rose-800">
                {formatRupiah(rekonData.totalPengeluaran)}
              </td>
            </tr>
            <tr className="text-slate-700 bg-slate-50/50">
              <td className="p-1.5 border-r border-black"></td>
              <td className="p-1.5 pl-6 border-r border-black">a. Belanja Operasi - Pegawai / Honorarium Non-ASN</td>
              <td className="p-1.5 text-right font-mono">{formatRupiah(rekonData.belanjaPegawai)}</td>
            </tr>
            <tr className="text-slate-700 bg-slate-50/50">
              <td className="p-1.5 border-r border-black"></td>
              <td className="p-1.5 pl-6 border-r border-black">b. Belanja Operasi - Barang dan Jasa</td>
              <td className="p-1.5 text-right font-mono">{formatRupiah(rekonData.belanjaBarangJasa)}</td>
            </tr>
            <tr className="text-slate-700 bg-slate-50/50">
              <td className="p-1.5 border-r border-black"></td>
              <td className="p-1.5 pl-6 border-r border-black">c. Belanja Operasi - Pajak Bunga Bank</td>
              <td className="p-1.5 text-right font-mono">{formatRupiah(rekonData.pajakBunga)}</td>
            </tr>
            <tr className="text-slate-700 bg-slate-50/50">
              <td className="p-1.5 border-r border-black"></td>
              <td className="p-1.5 pl-6 border-r border-black">d. Belanja Modal - Pengadaan Komputer / Aset</td>
              <td className="p-1.5 text-right font-mono">{formatRupiah(rekonData.belanjaModal)}</td>
            </tr>

            {/* 4. Saldo Akhir Kas Buku */}
            <tr className="bg-blue-50/60 font-black">
              <td className="p-2 text-center border-r border-black">IV</td>
              <td className="p-2 border-r border-black uppercase">
                SALDO AKHIR BUKU KAS UMUM (I + II - III)
              </td>
              <td className="p-2 text-right font-mono text-blue-900">{formatRupiah(rekonData.saldoAkhirBuku)}</td>
            </tr>

            {/* 5. Posisi Kas Riil */}
            <tr>
              <td className="p-2 text-center font-bold border-r border-black">V</td>
              <td className="p-2 font-bold border-r border-black">POSISI FISIK KAS AKHIR PERIODE:</td>
              <td className="p-2 text-right font-mono font-bold">{formatRupiah(rekonData.totalKasFisik)}</td>
            </tr>
            <tr className="text-slate-700 bg-slate-50/50">
              <td className="p-1.5 border-r border-black"></td>
              <td className="p-1.5 pl-6 border-r border-black">a. Saldo Kas di Bank (Rekening BJB)</td>
              <td className="p-1.5 text-right font-mono">{formatRupiah(rekonData.saldoBank)}</td>
            </tr>
            <tr className="text-slate-700 bg-slate-50/50">
              <td className="p-1.5 border-r border-black"></td>
              <td className="p-1.5 pl-6 border-r border-black">b. Saldo Kas Tunai di Brankas Sekolah</td>
              <td className="p-1.5 text-right font-mono">{formatRupiah(rekonData.saldoTunai)}</td>
            </tr>

            {/* 6. Selisih Rekon */}
            <tr className="bg-slate-100 font-bold">
              <td className="p-2 text-center border-r border-black">VI</td>
              <td className="p-2 border-r border-black">SELISIH SALDO BUKU DENGAN FISIK KAS (IV - V)</td>
              <td className="p-2 text-right font-mono font-black">{formatRupiah(rekonData.selisih)}</td>
            </tr>
          </tbody>
        </table>

        {/* Terbilang */}
        <div className="font-sans text-xs p-3 bg-slate-50 border border-slate-200 rounded">
          <span className="font-semibold text-slate-500">Saldo Akhir Terbilang:</span>
          <p className="font-serif italic font-bold mt-0.5">
            &quot;{terbilang(rekonData.saldoAkhirBuku)}&quot;
          </p>
        </div>

        {/* Signatures */}
        <div className="grid grid-cols-2 gap-8 pt-6 text-center text-xs font-sans">
          <div>
            <p>Menyetujui,</p>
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
