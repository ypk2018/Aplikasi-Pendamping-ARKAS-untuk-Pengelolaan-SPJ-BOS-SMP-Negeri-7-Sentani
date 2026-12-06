/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { formatRupiah, terbilang } from '../../utils/formatters';
import { Calculator, Receipt, Printer, Check, Copy, Sparkles, ShieldCheck } from 'lucide-react';

export const KalkulatorPajak: React.FC = () => {
  const { schoolProfile } = useApp();

  const [totalBelanja, setTotalBelanja] = useState<number>(3500000);
  const [isIncludePPN, setIsIncludePPN] = useState<boolean>(true);
  const [jenisPajakUtama, setJenisPajakUtama] = useState<'PPN' | 'PPh21' | 'PPh22' | 'PPh23'>('PPN');
  const [kategoriPPh21, setKategoriPPh21] = useState<'non_asn_npwp' | 'non_asn_no_npwp' | 'pns_gol3' | 'pns_gol4'>('non_asn_npwp');
  const [copiedBilling, setCopiedBilling] = useState(false);

  // Calculations
  // 1. PPN
  const dppPPN = isIncludePPN ? Math.round((100 / 111) * totalBelanja) : totalBelanja;
  const nilaiPPN = totalBelanja >= 2000000 ? Math.round(dppPPN * 0.11) : 0;

  // 2. PPh 21
  let pph21Rate = 0.025;
  let pph21Label = 'Guru Non-ASN Ber-NPWP (50% x 5% = 2.5% efektif)';
  if (kategoriPPh21 === 'non_asn_no_npwp') {
    pph21Rate = 0.03;
    pph21Label = 'Guru Non-ASN Tanpa NPWP (50% x 6% = 3% efektif)';
  } else if (kategoriPPh21 === 'pns_gol3') {
    pph21Rate = 0.05;
    pph21Label = 'PNS Golongan III (5% Final)';
  } else if (kategoriPPh21 === 'pns_gol4') {
    pph21Rate = 0.15;
    pph21Label = 'PNS Golongan IV (15% Final)';
  }
  const nilaiPPh21 = Math.round(totalBelanja * pph21Rate);

  // 3. PPh 22 (Belanja Barang > 2jt = 1.5% DPP)
  const dppPPh22 = isIncludePPN ? Math.round((100 / 111) * totalBelanja) : totalBelanja;
  const nilaiPPh22 = totalBelanja >= 2000000 ? Math.round(dppPPh22 * 0.015) : 0;

  // 4. PPh 23 (Jasa servis/sewa 2% DPP)
  const nilaiPPh23 = Math.round(totalBelanja * 0.02);

  // Active Selected Tax values
  let currentTaxName = 'PPN (11%)';
  let currentDpp = dppPPN;
  let currentTaxAmount = nilaiPPN;
  let currentAkunPajak = '411211 - PPN Dalam Negeri (Kode Jenis Setoran: 920)';

  if (jenisPajakUtama === 'PPh21') {
    currentTaxName = `PPh Pasal 21 (${pph21Label})`;
    currentDpp = totalBelanja;
    currentTaxAmount = nilaiPPh21;
    currentAkunPajak = '411121 - PPh Pasal 21 (Kode Jenis Setoran: 100/402)';
  } else if (jenisPajakUtama === 'PPh22') {
    currentTaxName = 'PPh Pasal 22 Belanja Barang (1.5%)';
    currentDpp = dppPPh22;
    currentTaxAmount = nilaiPPh22;
    currentAkunPajak = '411122 - PPh Pasal 22 (Kode Jenis Setoran: 920)';
  } else if (jenisPajakUtama === 'PPh23') {
    currentTaxName = 'PPh Pasal 23 Jasa Pemeliharaan/Sewa (2%)';
    currentDpp = totalBelanja;
    currentTaxAmount = nilaiPPh23;
    currentAkunPajak = '411124 - PPh Pasal 23 (Kode Jenis Setoran: 104)';
  }

  const sisaNettoDiterima = totalBelanja - currentTaxAmount;
  const simulatedBillingCode = '882093847261904';

  const handleCopyBilling = () => {
    navigator.clipboard.writeText(simulatedBillingCode);
    setCopiedBilling(true);
    setTimeout(() => setCopiedBilling(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Kalkulator Pajak Manual BOS
            </h1>
            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-blue-100 text-blue-800">
              UU HPP &amp; PMK BOS
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Simulasi pemotongan PPN 11%, PPh 21 honor, PPh 22 belanja barang, dan PPh 23 jasa sekolah
          </p>
        </div>

        <button
          onClick={() => window.print()}
          className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors flex items-center gap-1.5 self-start md:self-auto"
        >
          <Printer className="w-3.5 h-3.5" /> Cetak Lembar SSPD
        </button>
      </div>

      {/* Main Calculator Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Inputs (7 Cols) */}
        <div className="lg:col-span-7 bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-5">
          <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
            <Calculator className="w-4 h-4 text-blue-600" /> Parameter Belanja Sekolah
          </h3>

          {/* Nominal Input */}
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
            <label className="block text-xs font-semibold text-slate-700">
              Total Nilai Kuitansi / Pembayaran (Rp):
            </label>
            <input
              type="number"
              min="1000"
              step="1000"
              value={totalBelanja}
              onChange={(e) => setTotalBelanja(Math.max(0, parseInt(e.target.value) || 0))}
              className="w-full px-4 py-2.5 bg-white border-2 border-blue-300 rounded-lg text-base font-bold font-mono text-slate-900 focus:outline-blue-600"
            />
            <div className="flex items-center gap-2 pt-1 text-xs">
              <span className="text-slate-500">Pilihan Cepat:</span>
              {[1500000, 2500000, 5000000, 10000000].map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setTotalBelanja(v)}
                  className="px-2 py-0.5 rounded bg-slate-200 text-slate-700 hover:bg-blue-100 hover:text-blue-700 font-mono text-[11px]"
                >
                  {formatRupiah(v)}
                </button>
              ))}
            </div>
          </div>

          {/* Tax Type Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              Pilih Jenis Pajak yang Dihitung:
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { id: 'PPN', label: 'PPN (11%)', desc: 'Belanja > 2 Jt' },
                { id: 'PPh21', label: 'PPh 21', desc: 'Honorarium' },
                { id: 'PPh22', label: 'PPh 22 (1.5%)', desc: 'Barang > 2 Jt' },
                { id: 'PPh23', label: 'PPh 23 (2%)', desc: 'Jasa / Servis' }
              ].map((tax) => (
                <button
                  key={tax.id}
                  type="button"
                  onClick={() => setJenisPajakUtama(tax.id as any)}
                  className={`p-3 rounded-lg border text-left transition-all ${
                    jenisPajakUtama === tax.id
                      ? 'border-blue-600 bg-blue-50/50 text-blue-900 font-bold shadow-xs'
                      : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <div className="text-xs">{tax.label}</div>
                  <div className="text-[10px] text-slate-500 mt-0.5">{tax.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Conditional Options: PPN Included vs Excluded */}
          {(jenisPajakUtama === 'PPN' || jenisPajakUtama === 'PPh22') && (
            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between text-xs">
              <div>
                <span className="font-semibold text-slate-800">Perlakuan Nilai Kuitansi:</span>
                <p className="text-[11px] text-slate-500">
                  {isIncludePPN
                    ? 'Harga toko sudah termasuk PPN 11% (DPP dihitung 100/111 x Total)'
                    : 'Harga belum termasuk PPN'}
                </p>
              </div>
              <div className="flex gap-1 bg-white p-1 rounded border border-slate-300">
                <button
                  type="button"
                  onClick={() => setIsIncludePPN(true)}
                  className={`px-2.5 py-1 rounded text-[11px] font-semibold ${
                    isIncludePPN ? 'bg-blue-600 text-white' : 'text-slate-600'
                  }`}
                >
                  Include PPN
                </button>
                <button
                  type="button"
                  onClick={() => setIsIncludePPN(false)}
                  className={`px-2.5 py-1 rounded text-[11px] font-semibold ${
                    !isIncludePPN ? 'bg-blue-600 text-white' : 'text-slate-600'
                  }`}
                >
                  Exclude
                </button>
              </div>
            </div>
          )}

          {/* Conditional Options: PPh 21 Subcategories */}
          {jenisPajakUtama === 'PPh21' && (
            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg space-y-2 text-xs">
              <label className="font-semibold text-slate-800 block">
                Status Penerima Honorarium:
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {[
                  { id: 'non_asn_npwp', label: 'Guru Non-ASN Ber-NPWP', rate: '2.5%' },
                  { id: 'non_asn_no_npwp', label: 'Guru Non-ASN Non-NPWP', rate: '3.0%' },
                  { id: 'pns_gol3', label: 'PNS Golongan III', rate: '5.0%' },
                  { id: 'pns_gol4', label: 'PNS Golongan IV', rate: '15.0%' }
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setKategoriPPh21(item.id as any)}
                    className={`p-2 rounded border text-left flex justify-between items-center ${
                      kategoriPPh21 === item.id
                        ? 'border-blue-600 bg-white font-bold text-blue-900'
                        : 'border-slate-200 bg-white/70 text-slate-700'
                    }`}
                  >
                    <span>{item.label}</span>
                    <span className="font-mono text-[11px] text-blue-700">{item.rate}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Tax Regulation Rules Accordion */}
          <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-lg text-[11px] text-amber-900 space-y-1">
            <span className="font-bold flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-700" /> Ketentuan Pajak Dana BOSP:
            </span>
            <ul className="list-disc list-inside space-y-0.5 text-slate-700 pt-1">
              <li>Belanja barang sampai dengan Rp 2.000.000 tidak dipungut PPN &amp; PPh Pasal 22.</li>
              <li>Pembelian melalui SIPLah dipungut langsung oleh Mitra SIPLah sebagai WAPU.</li>
              <li>Honorarium GTT/PTT non-ASN menggunakan rumus: 50% x Penghasilan Bruto x Tarif PPh.</li>
            </ul>
          </div>
        </div>

        {/* Right Column: Calculation Result Card (5 Cols) */}
        <div className="lg:col-span-5 bg-white p-6 rounded-xl border-2 border-blue-500 shadow-md flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-800">
                Hasil Perhitungan Pajak
              </span>
              <span className="text-xs px-2 py-0.5 rounded bg-blue-100 text-blue-800 font-mono font-bold">
                {jenisPajakUtama}
              </span>
            </div>

            {/* Key Figures */}
            <div className="mt-4 space-y-3 text-xs">
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Nilai Bruto Kuitansi:</span>
                <span className="font-mono font-bold text-slate-900">{formatRupiah(totalBelanja)}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Dasar Pengenaan Pajak (DPP):</span>
                <span className="font-mono font-bold text-slate-900">{formatRupiah(currentDpp)}</span>
              </div>
              <div className="flex justify-between py-1.5 bg-amber-50 px-2 rounded border border-amber-200">
                <span className="font-bold text-amber-900">Potongan Pajak ({currentTaxName}):</span>
                <span className="font-mono font-black text-amber-800 text-sm">
                  {formatRupiah(currentTaxAmount)}
                </span>
              </div>
              <div className="flex justify-between py-1.5 bg-emerald-50 px-2 rounded border border-emerald-200">
                <span className="font-bold text-emerald-900">Jumlah Bersih (Netto Dibayar):</span>
                <span className="font-mono font-black text-emerald-800 text-sm">
                  {formatRupiah(sisaNettoDiterima)}
                </span>
              </div>
            </div>

            {/* Terbilang */}
            <div className="mt-4 p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs">
              <span className="text-[10px] font-semibold text-slate-400 block uppercase">
                Pajak Terbilang:
              </span>
              <p className="font-serif italic font-medium text-slate-800 mt-0.5">
                &quot;{terbilang(currentTaxAmount)}&quot;
              </p>
            </div>

            {/* Simulated DJP Billing Code */}
            <div className="mt-4 p-3.5 bg-blue-50 rounded-lg border border-blue-200 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-blue-900">Simulasi Kode e-Billing DJP:</span>
                <button
                  onClick={handleCopyBilling}
                  className="text-blue-700 hover:text-blue-900 flex items-center gap-1 font-semibold text-[11px]"
                >
                  {copiedBilling ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-600" />
                      <span className="text-emerald-600">Tersalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>Salin</span>
                    </>
                  )}
                </button>
              </div>
              <div className="font-mono font-black text-lg text-blue-950 tracking-wider">
                {simulatedBillingCode}
              </div>
              <p className="text-[10px] text-blue-700">Akun: {currentAkunPajak}</p>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200 text-center">
            <span className="text-[11px] text-slate-500">
              Bendahara Sekolah: <strong>{schoolProfile.bendaharaBos.nama}</strong>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
