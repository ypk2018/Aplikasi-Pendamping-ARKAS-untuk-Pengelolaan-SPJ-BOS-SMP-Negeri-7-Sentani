/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { BKUTransaction, SchoolProfile } from '../../types';
import { formatRupiah, terbilang, formatTanggalIndo } from '../../utils/formatters';
import { X, Printer } from 'lucide-react';

interface CetakBuktiModalProps {
  isOpen: boolean;
  onClose: () => void;
  transaction: BKUTransaction | null;
  schoolProfile: SchoolProfile;
}

export const CetakBuktiModal: React.FC<CetakBuktiModalProps> = ({
  isOpen,
  onClose,
  transaction,
  schoolProfile
}) => {
  const [activeDoc, setActiveDoc] = useState<'bpu' | 'a2'>('bpu');

  if (!isOpen || !transaction) return null;

  const totalBruto = transaction.kredit || transaction.debet;
  const totalPajak = (transaction.pajakList || []).reduce((acc, curr) => acc + curr.nominal, 0);
  const totalNetto = totalBruto - totalPajak;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-3xl w-full border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50 no-print">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 p-1 bg-slate-200 rounded-lg">
              <button
                onClick={() => setActiveDoc('bpu')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
                  activeDoc === 'bpu' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Bukti Pengeluaran Uang (BPU)
              </button>
              <button
                onClick={() => setActiveDoc('a2')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
                  activeDoc === 'a2' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Kuitansi Pembayaran (Formulir A2)
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-3.5 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors flex items-center gap-1.5 shadow-xs"
            >
              <Printer className="w-3.5 h-3.5" /> Cetak Dokumen
            </button>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-200 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Document Body */}
        <div className="p-8 overflow-y-auto flex-1 font-serif text-slate-900 print-container">
          {/* Document 1: BPU */}
          {activeDoc === 'bpu' && (
            <div className="border-2 border-black p-6 space-y-4 text-xs">
              {/* Kop Header */}
              <div className="text-center border-b-2 border-black pb-3">
                <h4 className="font-bold text-[11px] uppercase tracking-wider">{schoolProfile.kopSuratDinas}</h4>
                <h3 className="font-black text-sm uppercase tracking-wide">{schoolProfile.namaSekolah}</h3>
                <p className="text-[10px] font-sans text-slate-700">
                  {schoolProfile.alamat}, {schoolProfile.kecamatan}, {schoolProfile.kabupaten} - Telp: {schoolProfile.telepon}
                </p>
              </div>

              {/* Title */}
              <div className="text-center my-2">
                <h2 className="font-extrabold text-sm uppercase underline decoration-2">
                  BUKTI PENGELUARAN UANG (BPU)
                </h2>
                <p className="text-xs font-mono font-bold mt-1">Nomor Bukti: {transaction.noBukti}</p>
              </div>

              {/* Data Fields */}
              <table className="w-full text-xs font-sans border-collapse">
                <tbody>
                  <tr className="border-b border-slate-200">
                    <td className="py-1.5 font-semibold w-40">Tahun Anggaran</td>
                    <td className="py-1.5 w-4">:</td>
                    <td className="py-1.5">{schoolProfile.tahunAnggaran}</td>
                  </tr>
                  <tr className="border-b border-slate-200">
                    <td className="py-1.5 font-semibold">Sumber Dana</td>
                    <td className="py-1.5">:</td>
                    <td className="py-1.5">{transaction.sumberDana}</td>
                  </tr>
                  <tr className="border-b border-slate-200">
                    <td className="py-1.5 font-semibold">Kode Rekening Belanja</td>
                    <td className="py-1.5">:</td>
                    <td className="py-1.5 font-mono">
                      {transaction.kodeRekening || '5.1.02.01.01.0024'} - {transaction.namaRekening || 'Belanja Alat Tulis Kantor'}
                    </td>
                  </tr>
                  <tr className="border-b border-slate-200">
                    <td className="py-1.5 font-semibold">Sudah Diterima Dari</td>
                    <td className="py-1.5">:</td>
                    <td className="py-1.5">Bendahara BOSP {schoolProfile.namaSekolah}</td>
                  </tr>
                  <tr className="border-b border-slate-200">
                    <td className="py-1.5 font-semibold">Nama Penerima / Rekanan</td>
                    <td className="py-1.5">:</td>
                    <td className="py-1.5 font-bold">{transaction.penerima || 'Penyedia Barang / Jasa Terlampir'}</td>
                  </tr>
                  <tr className="border-b border-slate-200">
                    <td className="py-1.5 font-semibold">Jumlah Uang (Bruto)</td>
                    <td className="py-1.5">:</td>
                    <td className="py-1.5 font-mono font-bold text-sm">{formatRupiah(totalBruto)}</td>
                  </tr>
                  <tr className="border-b border-slate-200 bg-slate-50">
                    <td className="py-2 font-semibold italic">Terbilang</td>
                    <td className="py-2">:</td>
                    <td className="py-2 italic font-serif">&quot;{terbilang(totalBruto)}&quot;</td>
                  </tr>
                  <tr>
                    <td className="py-2 font-semibold align-top">Untuk Pembayaran</td>
                    <td className="py-2 align-top">:</td>
                    <td className="py-2">{transaction.isMerged ? transaction.mergedUraian : transaction.uraian}</td>
                  </tr>
                </tbody>
              </table>

              {/* Tax Table if available */}
              {transaction.pajakList && transaction.pajakList.length > 0 && (
                <div className="pt-2 font-sans">
                  <span className="font-bold text-[11px] uppercase">Rincian Pemotongan Pajak:</span>
                  <table className="w-full text-xs mt-1 border border-black text-left">
                    <thead className="bg-slate-100 border-b border-black text-[10px]">
                      <tr>
                        <th className="p-1.5 border-r border-black">Jenis Pajak</th>
                        <th className="p-1.5 border-r border-black text-right">DPP (Rp)</th>
                        <th className="p-1.5 border-r border-black text-center">Tarif</th>
                        <th className="p-1.5 border-r border-black text-right">Potongan (Rp)</th>
                        <th className="p-1.5">Keterangan / NTPN</th>
                      </tr>
                    </thead>
                    <tbody>
                      {transaction.pajakList.map((p, idx) => (
                        <tr key={idx} className="border-b border-black">
                          <td className="p-1.5 border-r border-black font-semibold">{p.jenisPajak}</td>
                          <td className="p-1.5 border-r border-black text-right font-mono">{formatRupiah(p.dpp)}</td>
                          <td className="p-1.5 border-r border-black text-center font-mono">{p.persen}%</td>
                          <td className="p-1.5 border-r border-black text-right font-mono font-semibold">
                            {formatRupiah(p.nominal)}
                          </td>
                          <td className="p-1.5 text-[10px]">
                            {p.status === 'Sudah Disetor' ? `NTPN: ${p.ntpn || '-'}` : 'Belum Disetor'}
                          </td>
                        </tr>
                      ))}
                      <tr className="font-bold bg-slate-50">
                        <td colSpan={3} className="p-1.5 border-r border-black text-right">Total Potongan Pajak:</td>
                        <td className="p-1.5 border-r border-black text-right font-mono">{formatRupiah(totalPajak)}</td>
                        <td className="p-1.5"></td>
                      </tr>
                      <tr className="font-black bg-blue-50/50">
                        <td colSpan={3} className="p-1.5 border-r border-black text-right">Jumlah Bersih Diterima (Netto):</td>
                        <td className="p-1.5 border-r border-black text-right font-mono text-blue-900">{formatRupiah(totalNetto)}</td>
                        <td className="p-1.5"></td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}

              {/* 3 Signatures */}
              <div className="grid grid-cols-3 gap-4 pt-8 text-center text-xs font-sans">
                <div>
                  <p>Mengetahui,</p>
                  <p className="font-semibold">Kepala Sekolah</p>
                  <div className="h-16"></div>
                  <p className="font-bold underline">{schoolProfile.kepalaSekolah.nama}</p>
                  <p className="text-[10px]">NIP. {schoolProfile.kepalaSekolah.nip}</p>
                </div>

                <div>
                  <p>Lunas Dibayar,</p>
                  <p className="font-semibold">Bendahara BOSP</p>
                  <div className="h-16"></div>
                  <p className="font-bold underline">{schoolProfile.bendaharaBos.nama}</p>
                  <p className="text-[10px]">NIP. {schoolProfile.bendaharaBos.nip}</p>
                </div>

                <div>
                  <p>{schoolProfile.kabupaten}, {formatTanggalIndo(transaction.tanggal)}</p>
                  <p className="font-semibold">Penerima Uang / Rekanan</p>
                  <div className="h-16"></div>
                  <p className="font-bold underline">{transaction.penerima || '................................'}</p>
                  <p className="text-[10px]">(Tanda Tangan &amp; Cap/Stempel)</p>
                </div>
              </div>
            </div>
          )}

          {/* Document 2: Formulir A2 Kuitansi */}
          {activeDoc === 'a2' && (
            <div className="border border-slate-400 p-6 space-y-4 text-xs font-sans">
              <div className="flex justify-between items-start border-b pb-2">
                <div>
                  <h4 className="font-bold text-xs">{schoolProfile.namaSekolah}</h4>
                  <p className="text-[11px] text-slate-500">{schoolProfile.alamat}</p>
                </div>
                <div className="text-right">
                  <span className="border border-black px-2 py-0.5 font-bold font-mono text-xs">
                    FORMULIR BOS-K2 / A2
                  </span>
                  <p className="text-[10px] text-slate-500 mt-1">No. Bukti: {transaction.noBukti}</p>
                </div>
              </div>

              <div className="text-center my-4">
                <h2 className="font-black text-base uppercase tracking-wider underline">
                  KUITANSI PEMBAYARAN
                </h2>
              </div>

              <div className="space-y-3 text-xs leading-relaxed">
                <div className="flex">
                  <span className="w-36 text-slate-600">Telah terima dari</span>
                  <span className="w-4">:</span>
                  <span className="font-semibold">Bendahara BOSP {schoolProfile.namaSekolah}</span>
                </div>
                <div className="flex">
                  <span className="w-36 text-slate-600">Uang sejumlah</span>
                  <span className="w-4">:</span>
                  <span className="font-serif italic font-bold text-slate-900 bg-slate-100 p-1.5 rounded flex-1">
                    &quot;{terbilang(totalBruto)}&quot;
                  </span>
                </div>
                <div className="flex">
                  <span className="w-36 text-slate-600">Untuk pembayaran</span>
                  <span className="w-4">:</span>
                  <span className="flex-1 font-medium">{transaction.isMerged ? transaction.mergedUraian : transaction.uraian}</span>
                </div>
                <div className="flex">
                  <span className="w-36 text-slate-600">Kode Rekening Belanja</span>
                  <span className="w-4">:</span>
                  <span className="font-mono">{transaction.kodeRekening || '5.1.02.01.01.0024'}</span>
                </div>
              </div>

              {/* Amount Box */}
              <div className="my-6 p-3 bg-slate-100 border border-slate-300 rounded inline-block font-mono font-black text-base text-slate-900">
                Terbilang: {formatRupiah(totalBruto)}
              </div>

              {/* 3 Signatures with Materai Space */}
              <div className="grid grid-cols-3 gap-4 pt-4 text-center text-xs">
                <div>
                  <p>Mengetahui/Menyetujui,</p>
                  <p className="font-semibold">Kepala Sekolah</p>
                  <div className="h-16"></div>
                  <p className="font-bold underline">{schoolProfile.kepalaSekolah.nama}</p>
                  <p className="text-[10px]">NIP. {schoolProfile.kepalaSekolah.nip}</p>
                </div>

                <div>
                  <p>Lunas Dibayar,</p>
                  <p className="font-semibold">Bendahara BOSP</p>
                  <div className="h-16"></div>
                  <p className="font-bold underline">{schoolProfile.bendaharaBos.nama}</p>
                  <p className="text-[10px]">NIP. {schoolProfile.bendaharaBos.nip}</p>
                </div>

                <div className="relative">
                  <p>{schoolProfile.kabupaten}, {formatTanggalIndo(transaction.tanggal)}</p>
                  <p className="font-semibold">Yang Menerima,</p>
                  <div className="h-16 flex items-center justify-center">
                    {totalBruto >= 5000000 && (
                      <span className="border border-dashed border-slate-400 text-[10px] text-slate-500 px-2 py-1">
                        Materai Rp 10.000
                      </span>
                    )}
                  </div>
                  <p className="font-bold underline">{transaction.penerima || '................................'}</p>
                  <p className="text-[10px]">(Tanda Tangan &amp; Cap Toko)</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
