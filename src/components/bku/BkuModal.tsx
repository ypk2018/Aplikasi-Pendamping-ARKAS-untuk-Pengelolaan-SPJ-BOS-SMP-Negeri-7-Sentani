/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { BKUTransaction, SumberDana, PajakDetail } from '../../types';
import { formatRupiah, hitungPajakBOS } from '../../utils/formatters';
import { X, Check, Plus, Trash2, Receipt } from 'lucide-react';

interface BkuModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (trx: Omit<BKUTransaction, 'id' | 'saldo'>) => void;
  initialData?: BKUTransaction | null;
}

export const BkuModal: React.FC<BkuModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialData
}) => {
  const [noBukti, setNoBukti] = useState('BPU-05/IV/2026');
  const [tanggal, setTanggal] = useState('2026-04-10');
  const [bulan, setBulan] = useState<number>(4);
  const [kodeRekening, setKodeRekening] = useState('5.1.02.01.01.0024');
  const [namaRekening, setNamaRekening] = useState('Belanja Alat Tulis Kantor');
  const [uraian, setUraian] = useState('');
  const [tipeMutasi, setTipeMutasi] = useState<'kredit' | 'debet'>('kredit');
  const [nominal, setNominal] = useState<number>(1500000);
  const [bukuType, setBukuType] = useState<'Tunai' | 'Bank' | 'Pajak' | 'Pindah Kas'>('Tunai');
  const [sumberDana, setSumberDana] = useState<SumberDana>('BOS Reguler');
  const [penerima, setPenerima] = useState('');
  const [pajakList, setPajakList] = useState<PajakDetail[]>([]);

  useEffect(() => {
    if (initialData) {
      setNoBukti(initialData.noBukti);
      setTanggal(initialData.tanggal);
      setBulan(initialData.bulan);
      setKodeRekening(initialData.kodeRekening || '5.1.02.01.01.0024');
      setNamaRekening(initialData.namaRekening || 'Belanja Alat Tulis Kantor');
      setUraian(initialData.uraian);
      setTipeMutasi(initialData.debet > 0 ? 'debet' : 'kredit');
      setNominal(initialData.debet > 0 ? initialData.debet : initialData.kredit);
      setBukuType(initialData.bukuType);
      setSumberDana(initialData.sumberDana);
      setPenerima(initialData.penerima || '');
      setPajakList(initialData.pajakList || []);
    } else {
      setNoBukti('BPU-05/IV/2026');
      setTanggal(new Date().toISOString().slice(0, 10));
      setBulan(new Date().getMonth() + 1);
      setKodeRekening('5.1.02.01.01.0024');
      setNamaRekening('Belanja Alat Tulis Kantor');
      setUraian('');
      setTipeMutasi('kredit');
      setNominal(500000);
      setBukuType('Tunai');
      setSumberDana('BOS Reguler');
      setPenerima('');
      setPajakList([]);
    }
  }, [initialData, isOpen]);

  // Handle date change to automatically determine month
  const handleDateChange = (val: string) => {
    setTanggal(val);
    const m = parseInt(val.split('-')[1], 10);
    if (!isNaN(m)) setBulan(m);
  };

  // Add auto-tax helper
  const handleAddTax = (jenis: 'PPN' | 'PPh 21' | 'PPh 22' | 'PPh 23') => {
    const calc = hitungPajakBOS(nominal, jenis);
    const newTax: PajakDetail = {
      jenisPajak: jenis,
      dpp: calc.dpp,
      persen: calc.persen,
      nominal: calc.nominal,
      status: 'Belum Disetor',
      idBilling: `${Math.floor(100000000000 + Math.random() * 900000000000)}`
    };
    setPajakList((prev) => [...prev, newTax]);
  };

  const handleRemoveTax = (index: number) => {
    setPajakList((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!uraian || nominal <= 0) return;

    onSave({
      noBukti,
      tanggal,
      bulan,
      kodeRekening,
      namaRekening,
      uraian,
      debet: tipeMutasi === 'debet' ? nominal : 0,
      kredit: tipeMutasi === 'kredit' ? nominal : 0,
      bukuType,
      sumberDana,
      penerima,
      pajakList: pajakList.length > 0 ? pajakList : undefined
    });

    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              {initialData ? 'Ubah Transaksi BKU' : 'Tambah Transaksi Buku Kas Umum (BKU)'}
            </h3>
            <p className="text-xs text-slate-500">
              Pencatatan realisasi mutasi kas, penerimaan BOS, kuitansi belanja &amp; pemotongan pajak
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4 text-xs text-slate-700">
          {/* Row 1: No Bukti & Tanggal */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Nomor Bukti:</label>
              <input
                type="text"
                required
                value={noBukti}
                onChange={(e) => setNoBukti(e.target.value)}
                placeholder="BPU-05/IV/2026 atau TARIK-01"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-mono font-bold"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Tanggal Transaksi:</label>
              <input
                type="date"
                required
                value={tanggal}
                onChange={(e) => handleDateChange(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs"
              />
            </div>
          </div>

          {/* Row 2: Buku Type, Sumber Dana & Mutasi */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 bg-slate-50 border border-slate-200 rounded-lg">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Posisi Buku Kas:</label>
              <select
                value={bukuType}
                onChange={(e) => setBukuType(e.target.value as any)}
                className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded text-xs"
              >
                <option value="Tunai">Buku Tunai (Kas Brankas)</option>
                <option value="Bank">Buku Bank (Rekening BJB)</option>
                <option value="Pindah Kas">Pindah Kas (Tarik / Setor)</option>
                <option value="Pajak">Buku Pajak</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Sumber Dana:</label>
              <select
                value={sumberDana}
                onChange={(e) => setSumberDana(e.target.value as SumberDana)}
                className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded text-xs"
              >
                <option value="BOS Reguler">BOS Reguler</option>
                <option value="BOS Kinerja">BOS Kinerja</option>
                <option value="BOS Afirmasi">BOS Afirmasi</option>
                <option value="SiLPA BOS">SiLPA BOS</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Jenis Mutasi:</label>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => setTipeMutasi('kredit')}
                  className={`flex-1 py-1.5 text-center rounded font-semibold transition-all ${
                    tipeMutasi === 'kredit'
                      ? 'bg-rose-600 text-white shadow-xs'
                      : 'bg-white border border-slate-300 text-slate-700'
                  }`}
                >
                  Pengeluaran
                </button>
                <button
                  type="button"
                  onClick={() => setTipeMutasi('debet')}
                  className={`flex-1 py-1.5 text-center rounded font-semibold transition-all ${
                    tipeMutasi === 'debet'
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'bg-white border border-slate-300 text-slate-700'
                  }`}
                >
                  Penerimaan
                </button>
              </div>
            </div>
          </div>

          {/* Row 3: Kode Rekening & Penerima */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Kode Rekening:</label>
              <input
                type="text"
                value={kodeRekening}
                onChange={(e) => setKodeRekening(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-mono"
                placeholder="5.1.02.01.01.0024"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Penerima Uang / Toko / Penyedia:
              </label>
              <input
                type="text"
                value={penerima}
                onChange={(e) => setPenerima(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                placeholder="Toko Buku Cahaya / CV Mandiri"
              />
            </div>
          </div>

          {/* Row 4: Uraian Transaksi */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Uraian Transaksi Lengkap:
            </label>
            <textarea
              required
              rows={2}
              value={uraian}
              onChange={(e) => setUraian(e.target.value)}
              placeholder="Pembelian 15 Rim Kertas HVS A4 75gr PaperOne untuk ujian semester"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
            ></textarea>
          </div>

          {/* Row 5: Nominal Total */}
          <div className="p-3.5 bg-blue-50/60 border border-blue-200 rounded-lg flex items-center justify-between">
            <div>
              <label className="block font-bold text-blue-900 mb-0.5">
                Nominal Transaksi (Rp):
              </label>
              <span className="text-[11px] text-blue-700">
                {tipeMutasi === 'kredit' ? 'Pengeluaran kas sekolah' : 'Penerimaan dana kas sekolah'}
              </span>
            </div>
            <div className="w-56">
              <input
                type="number"
                min="0"
                step="100"
                required
                value={nominal}
                onChange={(e) => setNominal(Math.max(0, parseInt(e.target.value) || 0))}
                className="w-full px-3 py-2 bg-white border border-blue-300 rounded-lg text-sm font-bold font-mono text-right text-slate-900 focus:outline-blue-600"
              />
            </div>
          </div>

          {/* Row 6: Perhitungan Pajak Terintegrasi (Optional for Expenditure) */}
          {tipeMutasi === 'kredit' && (
            <div className="border border-slate-200 rounded-lg p-3.5 space-y-3 bg-slate-50">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 font-bold text-slate-800 text-xs">
                  <Receipt className="w-4 h-4 text-amber-600" />
                  Pemotongan Pajak Belanja (PPN &amp; PPh)
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleAddTax('PPN')}
                    className="px-2 py-1 text-[10px] font-semibold bg-amber-100 hover:bg-amber-200 text-amber-800 rounded"
                  >
                    + PPN 11%
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAddTax('PPh 21')}
                    className="px-2 py-1 text-[10px] font-semibold bg-amber-100 hover:bg-amber-200 text-amber-800 rounded"
                  >
                    + PPh 21
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAddTax('PPh 22')}
                    className="px-2 py-1 text-[10px] font-semibold bg-amber-100 hover:bg-amber-200 text-amber-800 rounded"
                  >
                    + PPh 22
                  </button>
                </div>
              </div>

              {pajakList.length > 0 && (
                <div className="space-y-2 pt-1">
                  {pajakList.map((tax, idx) => (
                    <div
                      key={idx}
                      className="p-2 bg-white border border-slate-200 rounded flex items-center justify-between text-xs"
                    >
                      <div>
                        <span className="font-bold text-amber-900">{tax.jenisPajak}</span>
                        <span className="text-[11px] text-slate-500 ml-2">
                          (DPP: {formatRupiah(tax.dpp)} × {tax.persen}%)
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-mono font-bold text-slate-900">
                          {formatRupiah(tax.nominal)}
                        </span>
                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-amber-50 text-amber-700">
                          {tax.status}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveTax(idx)}
                          className="text-slate-400 hover:text-rose-600"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </form>

        {/* Modal Actions */}
        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg transition-colors"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            className="px-5 py-2 text-xs font-semibold rounded-lg text-white bg-blue-600 hover:bg-blue-700 active:scale-95 transition-all shadow-xs flex items-center gap-1.5"
          >
            <Check className="w-3.5 h-3.5" />
            {initialData ? 'Simpan Transaksi' : 'Tambahkan ke BKU'}
          </button>
        </div>
      </div>
    </div>
  );
};
