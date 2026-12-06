/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { formatRupiah, exportToExcel, formatTanggalIndo } from '../../utils/formatters';
import { Download, Printer, Receipt, CheckCircle2, Clock, Check, X, ShieldCheck } from 'lucide-react';
import { KopSurat } from '../common/KopSurat';

interface TaxRow {
  transactionId: string;
  taxIndex: number;
  tanggal: string;
  noBukti: string;
  uraian: string;
  jenisPajak: 'PPN' | 'PPh 21' | 'PPh 22' | 'PPh 23';
  dpp: number;
  persen: number;
  nominal: number;
  status: 'Belum Disetor' | 'Sudah Disetor';
  idBilling?: string;
  ntpn?: string;
  tanggalSetor?: string;
}

export const BukuPembantuPajak: React.FC = () => {
  const {
    bkuTransactions,
    setorPajak,
    schoolProfile,
    selectedBulan
  } = useApp();

  const [filterJenis, setFilterJenis] = useState<'all' | 'PPN' | 'PPh 21' | 'PPh 22' | 'PPh 23'>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'Belum Disetor' | 'Sudah Disetor'>('all');
  const [activeSetorRow, setActiveSetorRow] = useState<TaxRow | null>(null);
  const [inputNtpn, setInputNtpn] = useState('');
  const [inputTanggalSetor, setInputTanggalSetor] = useState(new Date().toISOString().slice(0, 10));

  // Extract all tax items from transactions
  const taxRows = useMemo(() => {
    const rows: TaxRow[] = [];

    bkuTransactions.forEach((trx) => {
      if (trx.pajakList && trx.pajakList.length > 0) {
        trx.pajakList.forEach((tax, taxIdx) => {
          rows.push({
            transactionId: trx.id,
            taxIndex: taxIdx,
            tanggal: trx.tanggal,
            noBukti: trx.noBukti,
            uraian: trx.uraian,
            jenisPajak: tax.jenisPajak,
            dpp: tax.dpp,
            persen: tax.persen,
            nominal: tax.nominal,
            status: tax.status,
            idBilling: tax.idBilling,
            ntpn: tax.ntpn,
            tanggalSetor: tax.tanggalSetor
          });
        });
      }
    });

    return rows.filter((r) => {
      const matchJenis = filterJenis === 'all' || r.jenisPajak === filterJenis;
      const matchStatus = filterStatus === 'all' || r.status === filterStatus;
      return matchJenis && matchStatus;
    });
  }, [bkuTransactions, filterJenis, filterStatus]);

  // Summaries
  const totals = useMemo(() => {
    let totalPungutan = 0;
    let totalDisetor = 0;
    let totalBelumDisetor = 0;

    taxRows.forEach((r) => {
      totalPungutan += r.nominal;
      if (r.status === 'Sudah Disetor') {
        totalDisetor += r.nominal;
      } else {
        totalBelumDisetor += r.nominal;
      }
    });

    return { totalPungutan, totalDisetor, totalBelumDisetor };
  }, [taxRows]);

  // Handle Setor Pajak submission
  const handleConfirmSetor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSetorRow || !inputNtpn.trim()) return;

    setorPajak(
      activeSetorRow.transactionId,
      activeSetorRow.taxIndex,
      inputNtpn.trim(),
      inputTanggalSetor
    );

    setActiveSetorRow(null);
    setInputNtpn('');
  };

  // Quick auto-generate demo NTPN
  const handleAutoGenerateNtpn = () => {
    const chars = '0123456789ABCDEF';
    let res = '';
    for (let i = 0; i < 16; i++) {
      res += chars[Math.floor(Math.random() * chars.length)];
    }
    setInputNtpn(res);
  };

  const handleExportExcel = () => {
    const data = taxRows.map((r, idx) => ({
      'No': idx + 1,
      'Tanggal Belanja': r.tanggal,
      'No. Bukti': r.noBukti,
      'Uraian': r.uraian,
      'Jenis Pajak': r.jenisPajak,
      'DPP (Rp)': r.dpp,
      'Tarif': `${r.persen}%`,
      'Pemotongan Pajak (Rp)': r.nominal,
      'Status Setor': r.status,
      'Kode Billing': r.idBilling || '-',
      'NTPN Kas Negara': r.ntpn || '-',
      'Tanggal Setor': r.tanggalSetor || '-'
    }));

    exportToExcel(
      [{ name: 'Buku_Pembantu_Pajak', data }],
      `Buku_Pembantu_Pajak_${schoolProfile.namaSekolah.replace(/\s+/g, '_')}_2026`
    );
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4 no-print">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Buku Pembantu Pajak
            </h1>
            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-amber-100 text-amber-800">
              PPN &amp; PPh BOS
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Rekapitulasi pemotongan dan penyetoran pajak ke Kas Negara dengan bukti NTPN (SSPD)
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportExcel}
            className="px-3.5 py-2 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" /> Export Excel (.xlsx)
          </button>
          <button
            onClick={() => window.print()}
            className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors flex items-center gap-1.5"
          >
            <Printer className="w-3.5 h-3.5" /> Cetak Buku Pajak
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 no-print">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 uppercase">Total Pemotongan Pajak</span>
          <div className="text-xl font-bold text-slate-900 font-mono mt-1">{formatRupiah(totals.totalPungutan)}</div>
          <p className="text-[11px] text-slate-400 mt-1">{taxRows.length} item pajak terdaftar</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase">Sudah Disetor (NTPN Sah)</span>
            <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 rounded flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" /> Beres
            </span>
          </div>
          <div className="text-xl font-bold text-emerald-600 font-mono mt-1">{formatRupiah(totals.totalDisetor)}</div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase">Belum Disetor (Hutang Pajak)</span>
            {totals.totalBelumDisetor > 0 && (
              <span className="text-[10px] font-semibold text-amber-700 bg-amber-50 px-1.5 rounded flex items-center gap-1">
                <Clock className="w-3 h-3" /> Perlu Disetor
              </span>
            )}
          </div>
          <div className="text-xl font-bold text-amber-600 font-mono mt-1">{formatRupiah(totals.totalBelumDisetor)}</div>
        </div>
      </div>

      {/* Filter toolbar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs no-print">
        <div className="flex items-center gap-2">
          <span className="text-slate-500">Filter Jenis Pajak:</span>
          {(['all', 'PPN', 'PPh 21', 'PPh 22', 'PPh 23'] as const).map((j) => (
            <button
              key={j}
              onClick={() => setFilterJenis(j)}
              className={`px-2.5 py-1 rounded font-medium transition-all ${
                filterJenis === j
                  ? 'bg-blue-600 text-white font-semibold'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {j === 'all' ? 'Semua' : j}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-slate-500">Status Penyetoran:</span>
          {(['all', 'Belum Disetor', 'Sudah Disetor'] as const).map((s) => (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              className={`px-2.5 py-1 rounded font-medium transition-all ${
                filterStatus === s
                  ? 'bg-blue-600 text-white font-semibold'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {s === 'all' ? 'Semua Status' : s}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden print-container">
        {/* Printable Official Kop */}
        <div className="hidden print:block p-6">
          <KopSurat
            schoolProfile={schoolProfile}
            judulDokumen="BUKU PEMBANTU PAJAK"
            periodeDokumen="Tahun Anggaran 2026"
            sumberDana="BOSP Reguler"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100 text-slate-600 uppercase text-[10px] tracking-wider border-b border-slate-200 font-bold">
              <tr>
                <th className="px-3 py-3 w-10 text-center">No</th>
                <th className="px-3 py-3">Tanggal</th>
                <th className="px-3 py-3">No. Bukti</th>
                <th className="px-3 py-3">Uraian Belanja</th>
                <th className="px-3 py-3">Jenis Pajak</th>
                <th className="px-3 py-3 text-right">DPP (Rp)</th>
                <th className="px-3 py-3 text-right font-bold">Potongan Pajak</th>
                <th className="px-3 py-3">Status / NTPN</th>
                <th className="px-3 py-3 text-center no-print">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {taxRows.map((row, idx) => (
                <tr key={`${row.transactionId}-${row.taxIndex}`} className="hover:bg-slate-50/70">
                  <td className="px-3 py-2.5 text-center font-mono text-slate-400">{idx + 1}</td>
                  <td className="px-3 py-2.5 whitespace-nowrap text-slate-700">{row.tanggal}</td>
                  <td className="px-3 py-2.5 font-mono font-semibold text-slate-900 whitespace-nowrap">
                    {row.noBukti}
                  </td>
                  <td className="px-3 py-2.5 max-w-xs truncate text-slate-800">{row.uraian}</td>
                  <td className="px-3 py-2.5">
                    <span className="font-bold text-amber-900 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                      {row.jenisPajak} ({row.persen}%)
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono text-slate-600">
                    {formatRupiah(row.dpp)}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono font-bold text-slate-900">
                    {formatRupiah(row.nominal)}
                  </td>
                  <td className="px-3 py-2.5">
                    {row.status === 'Sudah Disetor' ? (
                      <div>
                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200 inline-flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Sudah Disetor
                        </span>
                        <div className="font-mono text-[10px] text-slate-500 mt-0.5">
                          NTPN: {row.ntpn}
                        </div>
                      </div>
                    ) : (
                      <div>
                        <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200 inline-flex items-center gap-1">
                          <Clock className="w-3 h-3" /> Belum Disetor
                        </span>
                        <div className="text-[10px] text-slate-400 mt-0.5 font-mono">
                          Billing: {row.idBilling}
                        </div>
                      </div>
                    )}
                  </td>
                  <td className="px-3 py-2.5 text-center no-print whitespace-nowrap">
                    {row.status === 'Belum Disetor' ? (
                      <button
                        onClick={() => {
                          setActiveSetorRow(row);
                          setInputNtpn('');
                          setInputTanggalSetor(new Date().toISOString().slice(0, 10));
                        }}
                        className="px-2.5 py-1 text-[11px] font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded transition-colors shadow-xs"
                      >
                        Setor Pajak
                      </button>
                    ) : (
                      <span className="text-[11px] text-emerald-600 font-semibold flex items-center justify-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5" /> Lunas
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-slate-50 font-bold border-t border-slate-300">
              <tr>
                <td colSpan={6} className="px-3 py-3 text-right uppercase text-[11px]">
                  Total Pungutan Pajak:
                </td>
                <td className="px-3 py-3 text-right font-mono font-bold text-slate-900">
                  {formatRupiah(totals.totalPungutan)}
                </td>
                <td colSpan={2} className="px-3 py-3 text-xs">
                  <span className="text-emerald-700">Disetor: {formatRupiah(totals.totalDisetor)}</span> ·{' '}
                  <span className="text-amber-700">Sisa: {formatRupiah(totals.totalBelumDisetor)}</span>
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Printable Signatures */}
        <div className="hidden print:grid grid-cols-2 gap-8 text-center text-xs p-6 pt-10 font-sans">
          <div>
            <p>Mengetahui,</p>
            <p className="font-semibold">Kepala Sekolah</p>
            <div className="h-16"></div>
            <p className="font-bold underline">{schoolProfile.kepalaSekolah?.nama || 'Maikel Paul Wally, S.Pd'}</p>
            <p className="text-slate-600 font-mono text-[10px]">NIP. {schoolProfile.kepalaSekolah?.nip || '19781223 200312 1 006'}</p>
          </div>
          <div>
            <p>{schoolProfile.kabupaten}, {new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
            <p className="font-semibold">Bendahara BOSP</p>
            <div className="h-16"></div>
            <p className="font-bold underline">{schoolProfile.bendaharaBos?.nama || 'Rahel Natalia Done, S.Pd'}</p>
            <p className="text-slate-600 font-mono text-[10px]">NIP. {schoolProfile.bendaharaBos?.nip || '19881227 2024190 2 036'}</p>
          </div>
        </div>
      </div>

      {/* Modal Input NTPN Setor Pajak */}
      {activeSetorRow && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Validasi Penyetoran Pajak ke Kas Negara</h3>
                <p className="text-xs text-slate-500 mt-0.5">Input NTPN (Nomor Transaksi Penerimaan Negara)</p>
              </div>
              <button
                onClick={() => setActiveSetorRow(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmSetor} className="p-6 space-y-4 text-xs text-slate-700">
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-500">Jenis Pajak:</span>
                  <span className="font-bold text-slate-900">{activeSetorRow.jenisPajak}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Nominal Pajak:</span>
                  <span className="font-mono font-bold text-slate-900">
                    {formatRupiah(activeSetorRow.nominal)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">No. Bukti / Belanja:</span>
                  <span className="font-mono text-slate-800">{activeSetorRow.noBukti}</span>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-semibold text-slate-800">
                    Nomor NTPN (16 Karakter Alfanumerik):
                  </label>
                  <button
                    type="button"
                    onClick={handleAutoGenerateNtpn}
                    className="text-[10px] text-blue-600 hover:underline"
                  >
                    Simulasikan NTPN
                  </button>
                </div>
                <input
                  type="text"
                  required
                  maxLength={16}
                  value={inputNtpn}
                  onChange={(e) => setInputNtpn(e.target.value.toUpperCase())}
                  placeholder="Contoh: 98AB2049103C8912"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono font-bold text-slate-900 uppercase focus:outline-blue-600"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-800 mb-1">
                  Tanggal Penyetoran ke Bank Persepsi / Pos:
                </label>
                <input
                  type="date"
                  required
                  value={inputTanggalSetor}
                  onChange={(e) => setInputTanggalSetor(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-blue-600"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setActiveSetorRow(null)}
                  className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 font-medium"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={!inputNtpn.trim()}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold flex items-center gap-1.5 shadow-xs"
                >
                  <Check className="w-4 h-4" /> Simpan Bukti Setor
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
