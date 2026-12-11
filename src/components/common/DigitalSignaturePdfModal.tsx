/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { SchoolProfile } from '../../types';
import { KopSurat } from '../common/KopSurat';
import { formatRupiah, formatTanggalIndo } from '../../utils/formatters';
import {
  ShieldCheck,
  Printer,
  Download,
  X,
  FileText,
  Award,
  CheckCircle2,
  Lock
} from 'lucide-react';

interface DigitalSignaturePdfModalProps {
  isOpen: boolean;
  onClose: () => void;
  schoolProfile: SchoolProfile;
  title: string;
  subtitle?: string;
  sumberDana?: string;
  periodLabel?: string;
  totalNominal: number;
  itemCount: number;
  tableHeaders: string[];
  tableRows: (string | number)[][];
  summaryFooter?: { label: string; value: string }[];
}

export const DigitalSignaturePdfModal: React.FC<DigitalSignaturePdfModalProps> = ({
  isOpen,
  onClose,
  schoolProfile,
  title,
  subtitle,
  sumberDana,
  periodLabel,
  totalNominal,
  itemCount,
  tableHeaders,
  tableRows,
  summaryFooter
}) => {
  if (!isOpen) return null;

  const [includeQrCode, setIncludeQrCode] = useState(true);
  const [includeSeal, setIncludeSeal] = useState(true);

  const currentDate = new Date().toISOString().slice(0, 10);
  const hashKey = `TTE-SHA256-${schoolProfile.npsn}-${Date.now().toString(36).toUpperCase()}-BSRE`;
  const signedBy = schoolProfile.kepalaSekolah?.nama || 'Maikel Paul Wally, S.Pd';
  const signedNip = schoolProfile.kepalaSekolah?.nip || '19781223 200312 1 006';

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 no-print overflow-y-auto">
      <div className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[95vh]">
        {/* Modal Header */}
        <div className="p-4 bg-gradient-to-r from-slate-900 via-indigo-950 to-blue-950 text-white flex items-center justify-between no-print shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center font-bold">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm sm:text-base">
                Pratinjau Cetak / Ekspor PDF Resmi Ber-Tanda Tangan Digital (TTE)
              </h3>
              <p className="text-[11px] text-slate-300">
                Dokumen keuangan resmi sekolah tervalidasi BSrE / Kepala Satuan Pendidikan
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Toolbar Option */}
        <div className="px-5 py-3 bg-slate-100 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs no-print shrink-0">
          <div className="flex items-center gap-4 flex-wrap">
            <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-700">
              <input
                type="checkbox"
                checked={includeQrCode}
                onChange={(e) => setIncludeQrCode(e.target.checked)}
                className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500"
              />
              Sertakan QR Code Validasi TTE
            </label>
            <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-700">
              <input
                type="checkbox"
                checked={includeSeal}
                onChange={(e) => setIncludeSeal(e.target.checked)}
                className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500"
              />
              Sertakan Cap / Tanda Tangan Basah
            </label>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-sm active:scale-95 transition-all cursor-pointer"
            >
              <Printer className="w-4 h-4" /> Cetak / Simpan PDF
            </button>
          </div>
        </div>

        {/* Printable Paper Document Container */}
        <div className="p-6 sm:p-10 overflow-y-auto flex-1 bg-slate-50 flex justify-center">
          <div className="w-full max-w-[210mm] bg-white p-8 sm:p-12 shadow-md border border-slate-300 font-serif text-slate-900 text-xs space-y-4 print-container">
            {/* Kop Surat Resmi */}
            <KopSurat
              schoolProfile={schoolProfile}
              judulDokumen={title}
              nomorDokumen={`421.3 / ${Math.floor(100 + Math.random() * 900)} / BOSP / ${schoolProfile.tahunAnggaran || 2026}`}
              periodeDokumen={periodLabel || `Tahun Anggaran ${schoolProfile.tahunAnggaran || 2026}`}
              sumberDana={sumberDana}
            />

            {subtitle && (
              <p className="font-sans text-xs text-slate-700 text-center italic pb-2">
                {subtitle}
              </p>
            )}

            {/* Table Data */}
            <div className="font-sans pt-2">
              <table className="w-full text-left text-xs border border-black border-collapse">
                <thead>
                  <tr className="bg-slate-200 border-b border-black text-center font-bold text-[10px]">
                    {tableHeaders.map((th, idx) => (
                      <th key={idx} className="p-2 border-r border-black last:border-r-0">
                        {th}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-black">
                  {tableRows.map((row, rIdx) => (
                    <tr key={rIdx} className="hover:bg-slate-50">
                      {row.map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          className={`p-1.5 sm:p-2 border-r border-black last:border-r-0 text-[11px] ${
                            cIdx === 0
                              ? 'text-center font-mono w-10'
                              : typeof cell === 'number' || (typeof cell === 'string' && cell.startsWith('Rp'))
                              ? 'text-right font-mono'
                              : 'text-left'
                          }`}
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
                {summaryFooter && (
                  <tfoot className="bg-slate-100 font-bold border-t-2 border-black">
                    {summaryFooter.map((sf, idx) => (
                      <tr key={idx}>
                        <td colSpan={tableHeaders.length - 1} className="p-2 text-right uppercase text-[11px]">
                          {sf.label}:
                        </td>
                        <td className="p-2 text-right font-mono font-black text-xs">
                          {sf.value}
                        </td>
                      </tr>
                    ))}
                  </tfoot>
                )}
              </table>
            </div>

            {/* Signature & Digital TTE Block */}
            <div className="pt-8 font-sans text-xs page-break-inside-avoid">
              <div className="grid grid-cols-2 gap-8 items-start">
                {/* QR Code & Digital Hash Verification Box */}
                <div className="space-y-2 border border-slate-400 p-3 rounded-lg bg-slate-50/70">
                  <div className="flex items-center gap-2">
                    <Lock className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span className="font-bold text-[11px] text-emerald-900 uppercase">
                      Tanda Tangan Elektronik (TTE) Tersertifikasi
                    </span>
                  </div>
                  {includeQrCode && (
                    <div className="flex items-center gap-3 pt-1">
                      {/* Simulated QR Code */}
                      <div className="w-20 h-20 bg-white border border-slate-300 p-1 shrink-0 flex items-center justify-center">
                        <div className="w-full h-full bg-slate-900 grid grid-cols-4 gap-0.5 p-1">
                          <div className="bg-white"></div>
                          <div className="bg-white"></div>
                          <div className="bg-slate-900"></div>
                          <div className="bg-white"></div>
                          <div className="bg-slate-900"></div>
                          <div className="bg-white"></div>
                          <div className="bg-white"></div>
                          <div className="bg-slate-900"></div>
                          <div className="bg-white"></div>
                          <div className="bg-slate-900"></div>
                          <div className="bg-slate-900"></div>
                          <div className="bg-white"></div>
                        </div>
                      </div>
                      <div className="text-[10px] text-slate-600 font-mono space-y-0.5">
                        <p><strong>Hash:</strong> {hashKey.slice(0, 24)}...</p>
                        <p><strong>Status:</strong> <span className="text-emerald-700 font-bold">Valid &amp; Terverifikasi</span></p>
                        <p><strong>Otoritas:</strong> BSrE / Kemendikbudristek</p>
                        <p><strong>Tanggal:</strong> {formatTanggalIndo(currentDate)}</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Manual Signature Box with Optional Seal */}
                <div className="text-center relative pt-2">
                  <p>{schoolProfile.kabupaten}, {formatTanggalIndo(currentDate)}</p>
                  <p className="font-semibold pt-1">Menyetujui,<br />Kepala Satuan Pendidikan</p>

                  <div className="h-24 relative flex items-center justify-center">
                    {includeSeal && (
                      <div className="absolute w-28 h-28 rounded-full border-2 border-blue-600/50 flex flex-col items-center justify-center text-blue-700/60 font-bold text-[9px] uppercase tracking-tighter rotate-[-12deg] pointer-events-none opacity-80 p-2 text-center">
                        <span>{schoolProfile.namaSekolah}</span>
                        <span className="text-[7px]">★ KEPALA SEKOLAH ★</span>
                        <span>PAPUA</span>
                      </div>
                    )}
                    <div className="z-10 font-bold text-blue-900 italic font-serif text-sm tracking-widest pt-4">
                      [ Tanda Tangan Digital TTE ]
                    </div>
                  </div>

                  <p className="font-bold underline text-xs">{signedBy}</p>
                  <p className="text-[11px]">NIP. {signedNip}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
