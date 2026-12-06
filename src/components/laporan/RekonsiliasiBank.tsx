/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { formatRupiah, terbilang } from '../../utils/formatters';
import { Scale, Printer, Plus, Trash2, CheckCircle2, AlertTriangle, ShieldCheck } from 'lucide-react';

export const RekonsiliasiBank: React.FC = () => {
  const {
    schoolProfile,
    financialSummary,
    bankStatementBalance,
    setBankStatementBalance,
    bankAdjustments,
    addBankAdjustment,
    deleteBankAdjustment
  } = useApp();

  const [newDesc, setNewDesc] = useState('');
  const [newAmount, setNewAmount] = useState<number>(0);
  const [newType, setNewType] = useState<'tambah_buku' | 'kurang_buku' | 'tambah_bank' | 'kurang_bank'>('tambah_buku');

  // Book balance according to SpenjuSPJ
  const saldoBukuBank = financialSummary.saldoBank;

  // Compute adjusted balances
  const reconciliation = useMemo(() => {
    let tambahBuku = 0;
    let kurangBuku = 0;
    let tambahBank = 0;
    let kurangBank = 0;

    bankAdjustments.forEach((adj) => {
      if (adj.tipe === 'tambah_buku') tambahBuku += adj.nominal;
      else if (adj.tipe === 'kurang_buku') kurangBuku += adj.nominal;
      else if (adj.tipe === 'tambah_bank') tambahBank += adj.nominal;
      else if (adj.tipe === 'kurang_bank') kurangBank += adj.nominal;
    });

    const saldoBukuDisesuaikan = saldoBukuBank + tambahBuku - kurangBuku;
    const saldoBankDisesuaikan = bankStatementBalance + tambahBank - kurangBank;
    const selisih = saldoBukuDisesuaikan - saldoBankDisesuaikan;
    const isKlop = selisih === 0;

    return {
      tambahBuku,
      kurangBuku,
      tambahBank,
      kurangBank,
      saldoBukuDisesuaikan,
      saldoBankDisesuaikan,
      selisih,
      isKlop
    };
  }, [saldoBukuBank, bankStatementBalance, bankAdjustments]);

  const handleAddAdjustment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDesc.trim() || newAmount <= 0) return;

    addBankAdjustment({
      keterangan: newDesc.trim(),
      nominal: newAmount,
      tipe: newType
    });

    setNewDesc('');
    setNewAmount(0);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4 no-print">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Rekonsiliasi Bank
            </h1>
            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-blue-100 text-blue-800">
              {schoolProfile.rekeningBank.namaBank}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Penyesuaian saldo rekening koran bank dengan saldo Buku Pembantu Bank SpenjuSPJ
          </p>
        </div>

        <button
          onClick={() => window.print()}
          className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors flex items-center gap-1.5 shadow-xs self-start md:self-auto"
        >
          <Printer className="w-3.5 h-3.5" /> Cetak Lembar Rekonsiliasi Bank
        </button>
      </div>

      {/* Top Comparison Cards (Changelog v2.0.3 fix: Top card Rekonsiliasi Bank) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 no-print">
        {/* Card 1: Saldo Buku SpenjuSPJ */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 uppercase">
            Saldo Buku Pembantu Bank (SpenjuSPJ)
          </span>
          <div className="text-xl font-bold text-blue-700 font-mono mt-2">
            {formatRupiah(saldoBukuBank)}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            Disesuaikan:{' '}
            <strong className="font-mono">{formatRupiah(reconciliation.saldoBukuDisesuaikan)}</strong>
          </p>
        </div>

        {/* Card 2: Saldo Rekening Koran Bank */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase">
              Saldo Rekening Koran Bank
            </span>
            <span className="text-[10px] text-blue-600 bg-blue-50 px-1.5 rounded">Bank BJB</span>
          </div>
          <div className="mt-1">
            <input
              type="number"
              value={bankStatementBalance}
              onChange={(e) => setBankStatementBalance(parseInt(e.target.value) || 0)}
              className="w-full px-2 py-1 bg-slate-50 border border-slate-300 rounded font-mono font-bold text-lg text-slate-900"
            />
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            Disesuaikan:{' '}
            <strong className="font-mono">{formatRupiah(reconciliation.saldoBankDisesuaikan)}</strong>
          </p>
        </div>

        {/* Card 3: Selisih Rekon & Status */}
        <div className={`p-4 rounded-xl border shadow-xs flex flex-col justify-between ${
          reconciliation.isKlop
            ? 'bg-emerald-50/70 border-emerald-300 text-emerald-950'
            : 'bg-rose-50 border-rose-300 text-rose-950'
        }`}>
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider">
              Status Kesesuaian
            </span>
            {reconciliation.isKlop ? (
              <span className="text-xs font-bold text-emerald-700 flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" /> KLOP (Rp 0)
              </span>
            ) : (
              <span className="text-xs font-bold text-rose-700 flex items-center gap-1">
                <AlertTriangle className="w-4 h-4" /> Beda Saldo
              </span>
            )}
          </div>
          <div className="mt-2">
            <div className="text-xl font-black font-mono">
              Selisih: {formatRupiah(reconciliation.selisih)}
            </div>
            <p className="text-[11px] opacity-80 mt-1">
              {reconciliation.isKlop
                ? 'Saldo buku dan rekening koran cocok sempurna.'
                : 'Periksa penyesuaian bunga, biaya adm, atau cek belum kliring.'}
            </p>
          </div>
        </div>
      </div>

      {/* Adjustments Form (No-print) */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-4 no-print">
        <h3 className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
          <Plus className="w-4 h-4 text-blue-600" /> Tambah Pos Penyesuaian Rekonsiliasi (Jurnal Koreksi)
        </h3>
        <form onSubmit={handleAddAdjustment} className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
          <div className="sm:col-span-2">
            <input
              type="text"
              required
              placeholder="Keterangan (misal: Bunga bank belum catat, Biaya Adm Bank, Setoran Kliring)"
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <select
              value={newType}
              onChange={(e) => setNewType(e.target.value as any)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50 font-medium"
            >
              <option value="tambah_buku">(+) Tambah Saldo Buku (Bunga)</option>
              <option value="kurang_buku">(-) Kurang Saldo Buku (Adm Bank)</option>
              <option value="tambah_bank">(+) Tambah Rekening Bank (Setoran Jalan)</option>
              <option value="kurang_bank">(-) Kurang Rekening Bank (Cek Beredar)</option>
            </select>
          </div>
          <div className="flex gap-2">
            <input
              type="number"
              min="1"
              required
              placeholder="Nominal (Rp)"
              value={newAmount || ''}
              onChange={(e) => setNewAmount(Math.max(0, parseInt(e.target.value) || 0))}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold shrink-0"
            >
              Simpan
            </button>
          </div>
        </form>

        {bankAdjustments.length > 0 && (
          <div className="pt-2">
            <span className="text-[11px] font-bold text-slate-600 uppercase block mb-1">
              Daftar Penyesuaian Aktif:
            </span>
            <div className="space-y-1">
              {bankAdjustments.map((adj) => (
                <div
                  key={adj.id}
                  className="p-2 bg-slate-50 border border-slate-200 rounded flex items-center justify-between text-xs"
                >
                  <span className="text-slate-800">{adj.keterangan}</span>
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-bold text-slate-900">
                      {formatRupiah(adj.nominal)}
                    </span>
                    <button
                      onClick={() => deleteBankAdjustment(adj.id)}
                      className="text-slate-400 hover:text-rose-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Official Printable Bank Reconciliation Statement */}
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
          <h2 className="font-black text-sm uppercase underline decoration-2">
            LAPORAN REKONSILIASI BANK
          </h2>
          <p className="font-sans text-xs mt-1">
            Rekening: <strong>{schoolProfile.rekeningBank.noRekening}</strong> pada <strong>{schoolProfile.rekeningBank.namaBank}</strong>
          </p>
        </div>

        {/* Statement Table */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 font-sans">
          {/* Sisi Buku */}
          <div className="border border-black p-4 space-y-2">
            <h4 className="font-bold border-b border-black pb-1 uppercase text-[11px]">
              A. SISI BUKU PEMBANTU KAS BANK (SEKOLAH)
            </h4>
            <div className="flex justify-between font-mono font-bold">
              <span>Saldo Buku Menurut SpenjuSPJ:</span>
              <span>{formatRupiah(saldoBukuBank)}</span>
            </div>
            <div className="pt-2 text-[11px] text-slate-600">
              <span className="font-semibold block text-slate-800">Ditambah:</span>
              <div className="flex justify-between pl-3 font-mono">
                <span>Jasa Giro / Bunga Bank belum dicatat:</span>
                <span>+{formatRupiah(reconciliation.tambahBuku)}</span>
              </div>
            </div>
            <div className="pt-1 text-[11px] text-slate-600">
              <span className="font-semibold block text-slate-800">Dikurangi:</span>
              <div className="flex justify-between pl-3 font-mono">
                <span>Biaya Administrasi Bank belum dibukukan:</span>
                <span>-{formatRupiah(reconciliation.kurangBuku)}</span>
              </div>
            </div>
            <div className="border-t border-black pt-2 flex justify-between font-mono font-black bg-slate-50 p-1">
              <span>Saldo Buku Disesuaikan:</span>
              <span className="text-blue-900">{formatRupiah(reconciliation.saldoBukuDisesuaikan)}</span>
            </div>
          </div>

          {/* Sisi Rekening Koran */}
          <div className="border border-black p-4 space-y-2">
            <h4 className="font-bold border-b border-black pb-1 uppercase text-[11px]">
              B. SISI REKENING KORAN BANK
            </h4>
            <div className="flex justify-between font-mono font-bold">
              <span>Saldo Menurut Rekening Koran:</span>
              <span>{formatRupiah(bankStatementBalance)}</span>
            </div>
            <div className="pt-2 text-[11px] text-slate-600">
              <span className="font-semibold block text-slate-800">Ditambah:</span>
              <div className="flex justify-between pl-3 font-mono">
                <span>Setoran Dalam Perjalanan (Deposit in Transit):</span>
                <span>+{formatRupiah(reconciliation.tambahBank)}</span>
              </div>
            </div>
            <div className="pt-1 text-[11px] text-slate-600">
              <span className="font-semibold block text-slate-800">Dikurangi:</span>
              <div className="flex justify-between pl-3 font-mono">
                <span>Cek/Bilyet Beredar (Outstanding Checks):</span>
                <span>-{formatRupiah(reconciliation.kurangBank)}</span>
              </div>
            </div>
            <div className="border-t border-black pt-2 flex justify-between font-mono font-black bg-slate-50 p-1">
              <span>Saldo Bank Disesuaikan:</span>
              <span className="text-blue-900">{formatRupiah(reconciliation.saldoBankDisesuaikan)}</span>
            </div>
          </div>
        </div>

        {/* Conclusion */}
        <div className="p-3 bg-slate-100 border border-black font-sans text-xs flex justify-between items-center font-bold">
          <span>KESIMPULAN: Saldo Buku Telah Sesuai Dengan Rekening Koran</span>
          <span className="font-mono">SELISIH: {formatRupiah(reconciliation.selisih)}</span>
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
