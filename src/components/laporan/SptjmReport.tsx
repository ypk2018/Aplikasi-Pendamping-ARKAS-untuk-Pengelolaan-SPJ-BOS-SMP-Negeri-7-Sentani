/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { formatRupiah, terbilang, NAMA_BULAN } from '../../utils/formatters';
import { Printer, ShieldCheck } from 'lucide-react';

export const SptjmReport: React.FC = () => {
  const { schoolProfile, bkuTransactions, rkasItems } = useApp();

  const [modeSptjm, setModeSptjm] = useState<'bulanan' | 'semester'>('semester');
  const [selectedBulan, setSelectedBulan] = useState<number>(3); // Maret
  const [selectedSemester, setSelectedSemester] = useState<1 | 2>(1);

  // Financial figures for SPTJM
  const sptjmData = useMemo(() => {
    let filteredTrx = bkuTransactions;

    if (modeSptjm === 'bulanan') {
      filteredTrx = bkuTransactions.filter((t) => t.bulan <= selectedBulan);
    } else {
      const semMonths = selectedSemester === 1 ? [1, 2, 3, 4, 5, 6] : [7, 8, 9, 10, 11, 12];
      filteredTrx = bkuTransactions.filter((t) => semMonths.includes(t.bulan));
    }

    let penerimaan = 0;
    let realisasi = 0;

    filteredTrx.forEach((t) => {
      if (t.bukuType !== 'Pindah Kas') {
        penerimaan += t.debet;
        realisasi += t.kredit;
      }
    });

    const sisa = penerimaan - realisasi;

    return { penerimaan, realisasi, sisa };
  }, [bkuTransactions, modeSptjm, selectedBulan, selectedSemester]);

  const periodeText =
    modeSptjm === 'bulanan'
      ? `Bulan ${NAMA_BULAN[selectedBulan - 1]} Tahun ${schoolProfile.tahunAnggaran}`
      : `Semester ${selectedSemester === 1 ? 'I (Satu)' : 'II (Dua)'} Tahun Anggaran ${schoolProfile.tahunAnggaran}`;

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4 no-print">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Surat Pernyataan Tanggung Jawab Mutlak (SPTJM)
            </h1>
            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-blue-100 text-blue-800">
              Permendikbudristek BOSP
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Surat pertanggungjawaban hukum mutlak atas kebenaran penggunaan dana BOS oleh Kepala Sekolah
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Mode Switcher */}
          <div className="p-1 bg-slate-100 rounded-lg flex gap-1">
            <button
              onClick={() => setModeSptjm('bulanan')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
                modeSptjm === 'bulanan' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              Bulanan
            </button>
            <button
              onClick={() => setModeSptjm('semester')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
                modeSptjm === 'semester' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              Semester
            </button>
          </div>

          {modeSptjm === 'bulanan' ? (
            <select
              value={selectedBulan}
              onChange={(e) => setSelectedBulan(parseInt(e.target.value))}
              className="px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-medium text-slate-800"
            >
              {NAMA_BULAN.map((b, idx) => (
                <option key={b} value={idx + 1}>
                  Bulan {b}
                </option>
              ))}
            </select>
          ) : (
            <select
              value={selectedSemester}
              onChange={(e) => setSelectedSemester(parseInt(e.target.value) as any)}
              className="px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-medium text-slate-800"
            >
              <option value={1}>Semester I (Jan - Jun)</option>
              <option value={2}>Semester II (Jul - Des)</option>
            </select>
          )}

          <button
            onClick={() => window.print()}
            className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors flex items-center gap-1.5 shadow-xs"
          >
            <Printer className="w-3.5 h-3.5" /> Cetak SPTJM
          </button>
        </div>
      </div>

      {/* Official Printable SPTJM Document */}
      <div className="bg-white p-10 rounded-xl border border-slate-200 shadow-xs print-container font-serif text-slate-900 text-xs space-y-5 max-w-4xl mx-auto">
        {/* Kop */}
        <div className="text-center border-b-2 border-black pb-3">
          <h4 className="font-bold text-xs uppercase tracking-wider">{schoolProfile.kopSuratDinas}</h4>
          <h3 className="font-black text-sm uppercase tracking-wide">{schoolProfile.namaSekolah}</h3>
          <p className="text-[10px] font-sans text-slate-700">
            {schoolProfile.alamat}, {schoolProfile.kecamatan}, {schoolProfile.kabupaten} - Telp: {schoolProfile.telepon}
          </p>
        </div>

        {/* Title */}
        <div className="text-center my-4">
          <h2 className="font-black text-sm uppercase underline decoration-2">
            SURAT PERNYATAAN TANGGUNG JAWAB MUTLAK (SPTJM)
          </h2>
          <p className="font-sans text-xs mt-1">Periode: <strong>{periodeText}</strong></p>
        </div>

        <p className="font-sans text-xs leading-relaxed text-justify">
          Yang bertanda tangan di bawah ini:
        </p>

        <div className="font-sans text-xs space-y-1.5 pl-6">
          <div className="flex">
            <span className="w-44 text-slate-600">Nama</span>
            <span className="w-4">:</span>
            <span className="font-bold">{schoolProfile.kepalaSekolah.nama}</span>
          </div>
          <div className="flex">
            <span className="w-44 text-slate-600">NIP</span>
            <span className="w-4">:</span>
            <span className="font-mono">{schoolProfile.kepalaSekolah.nip}</span>
          </div>
          <div className="flex">
            <span className="w-44 text-slate-600">Jabatan</span>
            <span className="w-4">:</span>
            <span>Kepala Satuan Pendidikan</span>
          </div>
          <div className="flex">
            <span className="w-44 text-slate-600">Nama Satuan Pendidikan</span>
            <span className="w-4">:</span>
            <span className="font-bold">{schoolProfile.namaSekolah}</span>
          </div>
          <div className="flex">
            <span className="w-44 text-slate-600">NPSN</span>
            <span className="w-4">:</span>
            <span className="font-mono">{schoolProfile.npsn}</span>
          </div>
          <div className="flex">
            <span className="w-44 text-slate-600">Alamat Satuan Pendidikan</span>
            <span className="w-4">:</span>
            <span>{schoolProfile.alamat}, {schoolProfile.kecamatan}, {schoolProfile.kabupaten}</span>
          </div>
        </div>

        <p className="font-sans text-xs leading-relaxed text-justify pt-2">
          Dengan ini menyatakan dengan sesungguhnya bahwa saya bertanggung jawab penuh atas penggunaan Dana Bantuan Operasional Satuan Pendidikan (BOSP) untuk periode <strong>{periodeText}</strong> dengan rincian perhitungan sebagai berikut:
        </p>

        {/* Financial Recap Table */}
        <table className="w-full font-sans text-xs border border-black border-collapse">
          <thead>
            <tr className="bg-slate-100 border-b border-black text-center font-bold text-[11px]">
              <th className="p-2 border-r border-black w-12">NO</th>
              <th className="p-2 border-r border-black text-left">URAIAN PERTANGGUNGJAWABAN BOSP</th>
              <th className="p-2 text-right w-48">JUMLAH (RP)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black">
            <tr>
              <td className="p-2 text-center font-bold border-r border-black">1</td>
              <td className="p-2 border-r border-black">Penerimaan Dana BOS (Tahap Berjalan &amp; Bunga Bank)</td>
              <td className="p-2 text-right font-mono font-bold text-blue-900">{formatRupiah(sptjmData.penerimaan)}</td>
            </tr>
            <tr>
              <td className="p-2 text-center font-bold border-r border-black">2</td>
              <td className="p-2 border-r border-black">Realisasi Pengeluaran Belanja (SPJ Sesuai BKU)</td>
              <td className="p-2 text-right font-mono font-bold text-rose-900">{formatRupiah(sptjmData.realisasi)}</td>
            </tr>
            <tr className="bg-slate-50 font-black">
              <td className="p-2 text-center border-r border-black">3</td>
              <td className="p-2 border-r border-black uppercase">Sisa Dana BOS di Kas Sekolah (1 - 2)</td>
              <td className="p-2 text-right font-mono text-emerald-900">{formatRupiah(sptjmData.sisa)}</td>
            </tr>
          </tbody>
        </table>

        {/* Declaration Paragraphs */}
        <div className="font-sans text-xs space-y-2 leading-relaxed text-justify pt-2">
          <p>
            1. Perhitungan penerimaan dan pengeluaran belanja sebagaimana tersebut di atas telah dilakukan sesuai dengan Rencana Kegiatan dan Anggaran Sekolah (RKAS) yang telah disetujui serta ketentuan peraturan perundang-undangan.
          </p>
          <p>
            2. Bukti-bukti pengeluaran yang sah dan lengkap telah disimpan secara tertib dan aman di satuan pendidikan untuk kelengkapan administrasi pemeriksaan oleh pihak yang berwenang (Inspektorat / BPKP / BPK).
          </p>
          <p>
            3. Apabila di kemudian hari terbukti terdapat kekeliruan, penyimpangan, atau ketidaksesuaian atas penggunaan dana tersebut, saya bersedia bertanggung jawab sepenuhnya secara administratif maupun hukum dan bersedia mengembalikan kerugian negara ke Kas Daerah.
          </p>
        </div>

        <p className="font-sans text-xs pt-1">
          Demikian Surat Pernyataan Tanggung Jawab Mutlak ini saya buat dengan sadar dan penuh rasa tanggung jawab.
        </p>

        {/* Signature with Materai 10.000 */}
        <div className="grid grid-cols-2 gap-8 pt-8 font-sans text-xs">
          <div></div>
          <div className="text-center space-y-1">
            <p>{schoolProfile.kabupaten}, {new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
            <p className="font-semibold">Kepala {schoolProfile.namaSekolah}</p>

            <div className="h-24 flex items-center justify-center my-2">
              <div className="border border-dashed border-slate-500 w-32 h-16 flex flex-col items-center justify-center text-[10px] text-slate-500 bg-slate-50">
                <span className="font-bold">MATERAI</span>
                <span>Rp 10.000</span>
              </div>
            </div>

            <p className="font-bold underline text-sm">{schoolProfile.kepalaSekolah.nama}</p>
            <p className="font-mono">NIP. {schoolProfile.kepalaSekolah.nip}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
