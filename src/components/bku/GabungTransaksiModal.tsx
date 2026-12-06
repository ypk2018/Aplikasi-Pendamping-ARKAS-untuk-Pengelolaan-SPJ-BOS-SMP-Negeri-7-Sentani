/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { BKUTransaction, MergedGroup } from '../../types';
import { formatRupiah, formatTanggalIndo } from '../../utils/formatters';
import { Layers, X, Check, Unlink, Plus, FileText, AlertCircle } from 'lucide-react';

interface GabungTransaksiModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GabungTransaksiModal: React.FC<GabungTransaksiModalProps> = ({ isOpen, onClose }) => {
  const {
    bkuTransactions,
    mergedGroups,
    mergeTransactions,
    unmergeGroup
  } = useApp();

  const [activeTab, setActiveTab] = useState<'create' | 'list'>('create');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [noBukti, setNoBukti] = useState('BPU-05/IV/2026');
  const [uraianGabungan, setUraianGabungan] = useState('');
  const [filterNoBukti, setFilterNoBukti] = useState('');

  // Unmerged expenditure transactions eligible for merging
  const eligibleTransactions = bkuTransactions.filter((t) => !t.isMerged && t.kredit > 0);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((i) => i !== id) : [...prev, id];
      // Auto-suggest noBukti & description if first item selected
      if (!exists && next.length === 1) {
        const item = bkuTransactions.find((t) => t.id === id);
        if (item) {
          setNoBukti(item.noBukti);
          setUraianGabungan(`Belanja Gabungan ${item.uraian.replace(/pembelian|pengadaan/i, '').trim()}`);
        }
      }
      return next;
    });
  };

  const selectedItems = bkuTransactions.filter((t) => selectedIds.includes(t.id));
  const totalGabungan = selectedItems.reduce((acc, curr) => acc + curr.kredit, 0);

  const handleMergeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedIds.length < 2 || !uraianGabungan.trim() || !noBukti.trim()) return;

    mergeTransactions(noBukti.trim(), uraianGabungan.trim(), selectedIds);
    setSelectedIds([]);
    setUraianGabungan('');
    setActiveTab('list');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-900">Manajemen Gabung Transaksi BKU</h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                  Fitur Unggulan
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Satukan beberapa rincian belanja dengan nomor bukti sama menjadi satu baris SPJ rapi
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="px-6 pt-3 border-b border-slate-200 bg-slate-50/50 flex gap-2">
          <button
            onClick={() => setActiveTab('create')}
            className={`pb-2.5 px-3 text-xs font-semibold border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'create'
                ? 'border-indigo-600 text-indigo-600 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Plus className="w-3.5 h-3.5" /> Gabungkan Transaksi Baru
          </button>
          <button
            onClick={() => setActiveTab('list')}
            className={`pb-2.5 px-3 text-xs font-semibold border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'list'
                ? 'border-indigo-600 text-indigo-600 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <FileText className="w-3.5 h-3.5" /> Daftar Transaksi Tergabung ({mergedGroups.length})
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 text-xs text-slate-700">
          {/* TAB 1: Buat Penggabungan Baru */}
          {activeTab === 'create' && (
            <form onSubmit={handleMergeSubmit} className="space-y-5">
              {/* Instructions banner */}
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-blue-900 flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <div className="text-[11px] leading-relaxed">
                  Pilih minimal <strong>2 transaksi belanja</strong> di bawah ini (misalnya beberapa nota belanja ATK yang dibayarkan bersamaan). Transaksi yang digabung akan ditampilkan sebagai <strong>1 baris rekapitulasi</strong> pada cetak BKU dan kuitansi SPJ.
                </div>
              </div>

              {/* Form Input Uraian Gabungan */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-slate-50 border border-slate-200 rounded-xl">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Nomor Bukti Konsolidasi:
                  </label>
                  <input
                    type="text"
                    required
                    value={noBukti}
                    onChange={(e) => setNoBukti(e.target.value)}
                    placeholder="BPU-04/III/2026"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-mono font-bold"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block font-semibold text-slate-700 mb-1">
                    Uraian Custom Transaksi Gabungan:
                  </label>
                  <input
                    type="text"
                    required
                    value={uraianGabungan}
                    onChange={(e) => setUraianGabungan(e.target.value)}
                    placeholder="Contoh: Belanja Gabungan Pengadaan Alat Praktik IPA & KIT Listrik Laboratorium"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs"
                  />
                </div>
              </div>

              {/* Selected Summary Card */}
              {selectedIds.length > 0 && (
                <div className="p-3 bg-indigo-50 border border-indigo-200 rounded-lg flex items-center justify-between text-xs text-indigo-950 font-medium">
                  <span>
                    Terpilih: <strong>{selectedIds.length} Transaksi</strong>
                  </span>
                  <span>
                    Total Pengeluaran Gabungan:{' '}
                    <strong className="font-mono text-sm text-indigo-700">
                      {formatRupiah(totalGabungan)}
                    </strong>
                  </span>
                </div>
              )}

              {/* Transaction Selector List */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-slate-800 text-xs">
                    Pilih Transaksi dari BKU untuk Digabungkan:
                  </span>
                  <input
                    type="text"
                    placeholder="Cari no bukti..."
                    value={filterNoBukti}
                    onChange={(e) => setFilterNoBukti(e.target.value)}
                    className="px-2.5 py-1 border border-slate-300 rounded text-xs w-48"
                  />
                </div>

                <div className="border border-slate-200 rounded-lg overflow-hidden max-h-64 overflow-y-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-100 text-slate-600 uppercase text-[10px] tracking-wider border-b border-slate-200 font-bold">
                      <tr>
                        <th className="px-3 py-2 text-center w-10">Pilih</th>
                        <th className="px-3 py-2">No. Bukti / Tanggal</th>
                        <th className="px-3 py-2">Uraian Transaksi</th>
                        <th className="px-3 py-2">Penerima</th>
                        <th className="px-3 py-2 text-right">Nominal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {eligibleTransactions
                        .filter(
                          (t) =>
                            !filterNoBukti ||
                            t.noBukti.toLowerCase().includes(filterNoBukti.toLowerCase()) ||
                            t.uraian.toLowerCase().includes(filterNoBukti.toLowerCase())
                        )
                        .map((trx) => {
                          const isSelected = selectedIds.includes(trx.id);

                          return (
                            <tr
                              key={trx.id}
                              onClick={() => toggleSelect(trx.id)}
                              className={`cursor-pointer transition-colors ${
                                isSelected ? 'bg-indigo-50/80 font-medium' : 'hover:bg-slate-50'
                              }`}
                            >
                              <td className="px-3 py-2.5 text-center">
                                <input
                                  type="checkbox"
                                  checked={isSelected}
                                  onChange={() => {}}
                                  className="rounded text-indigo-600 focus:ring-0"
                                />
                              </td>
                              <td className="px-3 py-2.5 whitespace-nowrap">
                                <div className="font-mono font-semibold text-slate-800">
                                  {trx.noBukti}
                                </div>
                                <div className="text-[10px] text-slate-400">{trx.tanggal}</div>
                              </td>
                              <td className="px-3 py-2.5">
                                <div className="text-slate-800 line-clamp-1">{trx.uraian}</div>
                                <div className="text-[10px] text-slate-400">{trx.sumberDana}</div>
                              </td>
                              <td className="px-3 py-2.5 text-slate-600">{trx.penerima || '-'}</td>
                              <td className="px-3 py-2.5 text-right font-mono font-bold text-slate-900">
                                {formatRupiah(trx.kredit)}
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Submit Button */}
              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={selectedIds.length < 2 || !uraianGabungan.trim()}
                  className={`px-5 py-2 text-xs font-semibold rounded-lg text-white transition-all flex items-center gap-1.5 ${
                    selectedIds.length >= 2 && uraianGabungan.trim()
                      ? 'bg-indigo-600 hover:bg-indigo-700 shadow-xs'
                      : 'bg-slate-400 cursor-not-allowed'
                  }`}
                >
                  <Check className="w-3.5 h-3.5" />
                  Gabungkan {selectedIds.length} Transaksi Menjadi 1 Baris
                </button>
              </div>
            </form>
          )}

          {/* TAB 2: Daftar Transaksi Tergabung */}
          {activeTab === 'list' && (
            <div className="space-y-4">
              {mergedGroups.length === 0 ? (
                <div className="p-8 text-center text-slate-400 border-2 border-dashed border-slate-200 rounded-xl">
                  <Layers className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                  <p className="font-semibold text-slate-600">Belum ada transaksi yang digabungkan.</p>
                  <p className="text-xs text-slate-400 mt-1">
                    Gunakan tab &quot;Gabungkan Transaksi Baru&quot; untuk menyatukan beberapa kuitansi.
                  </p>
                </div>
              ) : (
                mergedGroups.map((group) => {
                  const children = bkuTransactions.filter((t) =>
                    group.childTransactionIds.includes(t.id)
                  );

                  return (
                    <div
                      key={group.id}
                      className="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-xs"
                    >
                      {/* Group Header */}
                      <div className="p-4 bg-indigo-50/60 border-b border-indigo-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-indigo-900 text-xs px-2 py-0.5 rounded bg-indigo-100">
                              {group.noBukti}
                            </span>
                            <span className="text-xs text-slate-500">
                              · {formatTanggalIndo(group.tanggal)}
                            </span>
                            <span className="text-[10px] font-semibold text-indigo-700 bg-white px-2 py-0.5 rounded border border-indigo-200">
                              {children.length} Nota Tergabung
                            </span>
                          </div>
                          <h4 className="font-bold text-slate-900 text-xs mt-1.5">
                            {group.uraianGabungan}
                          </h4>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          <div className="text-right">
                            <span className="text-[10px] text-slate-500 uppercase block">Total Nilai:</span>
                            <span className="font-mono font-bold text-indigo-700 text-sm">
                              {formatRupiah(group.totalKredit)}
                            </span>
                          </div>
                          <button
                            onClick={() => unmergeGroup(group.id)}
                            className="px-3 py-1.5 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg transition-colors flex items-center gap-1.5"
                            title="Pisahkan kembali transaksi ke bentuk semula"
                          >
                            <Unlink className="w-3.5 h-3.5" /> Pisahkan (Ungroup)
                          </button>
                        </div>
                      </div>

                      {/* Child Transactions Table */}
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] border-b border-slate-200">
                            <tr>
                              <th className="px-4 py-2">ID Asli</th>
                              <th className="px-4 py-2">Rincian Nota Belanja Asal</th>
                              <th className="px-4 py-2">Kode Rekening</th>
                              <th className="px-4 py-2 text-right">Nominal</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 text-slate-700">
                            {children.map((child) => (
                              <tr key={child.id} className="hover:bg-slate-50/50">
                                <td className="px-4 py-2 font-mono text-slate-400 text-[11px]">
                                  {child.id}
                                </td>
                                <td className="px-4 py-2 font-medium">{child.uraian}</td>
                                <td className="px-4 py-2 font-mono text-slate-500">{child.kodeRekening}</td>
                                <td className="px-4 py-2 text-right font-mono text-slate-900 font-semibold">
                                  {formatRupiah(child.kredit)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
