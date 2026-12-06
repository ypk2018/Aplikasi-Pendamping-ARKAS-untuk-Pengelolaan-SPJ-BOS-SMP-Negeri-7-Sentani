/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { KATALOG_ARKAS } from '../../data/katalogBarang';
import { KatalogItem } from '../../types';
import { formatRupiah } from '../../utils/formatters';
import { useApp } from '../../context/AppContext';
import { Search, Copy, Check, ArrowRight, Tag, BookmarkPlus, Sparkles } from 'lucide-react';

export const KatalogSearch: React.FC = () => {
  const { setCurrentTab } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Quick preset keywords for 1-click test (e.g. magnet, kertas, chromebook, honor, sapu)
  const quickKeywords = ['magnet', 'kertas a4', 'chromebook', 'honor guru', 'sapu ijuk', 'proyektor', 'snack box'];

  const categories = useMemo(() => {
    const set = new Set(KATALOG_ARKAS.map((k) => k.kategori));
    return ['all', ...Array.from(set)];
  }, []);

  const filteredItems = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();

    return KATALOG_ARKAS.filter((item) => {
      const matchCategory = selectedCategory === 'all' || item.kategori === selectedCategory;

      if (!matchCategory) return false;
      if (!q) return true;

      const inName = item.namaBarang.toLowerCase().includes(q);
      const inSpec = item.spesifikasi.toLowerCase().includes(q);
      const inCode = item.kodeRekening.includes(q);
      const inRek = item.namaRekening.toLowerCase().includes(q);
      const inKeywords = item.kataKunci.some((k) => k.toLowerCase().includes(q));

      return inName || inSpec || inCode || inRek || inKeywords;
    });
  }, [searchQuery, selectedCategory]);

  const handleCopy = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => {
      setCopiedCode(null);
    }, 1800);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Cari Barang &amp; Kode Rekening ARKAS
            </h1>
            <span className="text-xs font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
              Katalog Resmi BOS
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Katalog Standar Harga Satuan Barang &amp; Jasa ARKAS Kemendikbudristek — Temukan kode rekening belanja seketika
          </p>
        </div>

        <button
          onClick={() => setCurrentTab('rkas')}
          className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 active:scale-95 rounded-lg transition-all shadow-xs flex items-center gap-1.5 self-start md:self-auto"
        >
          Buka Penganggaran RKAS <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Search Input Box & Quick Keyword Pills */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
        <div className="relative">
          <Search className="w-5 h-5 absolute left-4 top-3.5 text-blue-600" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder='Ketik nama barang, misal: "magnet", "kertas A4", "laptop", "honor", "sapu"...'
            className="w-full pl-12 pr-4 py-3 bg-slate-50 border-2 border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-blue-600 focus:bg-white transition-all shadow-xs"
            autoFocus
          />
        </div>

        {/* Quick Keyword suggestions */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-400 flex items-center gap-1 font-medium">
            <Sparkles className="w-3 h-3 text-amber-500" /> Contoh Pencarian:
          </span>
          {quickKeywords.map((kw) => (
            <button
              key={kw}
              onClick={() => setSearchQuery(kw)}
              className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-600 transition-colors font-medium"
            >
              &quot;{kw}&quot;
            </button>
          ))}
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="text-xs text-rose-600 hover:underline ml-2"
            >
              Hapus pencarian
            </button>
          )}
        </div>

        {/* Category Pills */}
        <div className="pt-2 border-t border-slate-100 flex items-center gap-1.5 overflow-x-auto text-xs pb-1">
          <span className="text-slate-500 mr-1 whitespace-nowrap">Kategori:</span>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1 rounded-lg whitespace-nowrap transition-all ${
                selectedCategory === cat
                  ? 'bg-slate-900 text-white font-semibold shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat === 'all' ? 'Semua Kategori' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Search Results Count */}
      <div className="flex items-center justify-between text-xs text-slate-500 px-1">
        <span>
          Ditemukan <strong>{filteredItems.length}</strong> barang / jasa standar ARKAS
        </span>
        {copiedCode && (
          <span className="text-emerald-600 font-semibold flex items-center gap-1 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
            <Check className="w-3.5 h-3.5" /> Kode rekening {copiedCode} disalin ke clipboard!
          </span>
        )}
      </div>

      {/* Grid of Catalog Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredItems.map((item) => (
          <div
            key={item.id}
            className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs hover:border-blue-400 hover:shadow-md transition-all flex flex-col justify-between group"
          >
            <div>
              {/* Top Tag & ID */}
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-700">
                  {item.kategori}
                </span>
                <span className="font-mono text-slate-400 text-[11px]">{item.id}</span>
              </div>

              {/* Title & Specs */}
              <h3 className="font-bold text-slate-900 text-sm group-hover:text-blue-600 transition-colors">
                {item.namaBarang}
              </h3>
              <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                {item.spesifikasi}
              </p>

              {/* Standard Price */}
              <div className="mt-3 p-2.5 bg-slate-50 rounded-lg border border-slate-100 flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-semibold text-slate-400 block">
                    Standar Harga Satuan
                  </span>
                  <span className="font-bold text-slate-900 font-mono text-sm">
                    {formatRupiah(item.standarHarga)}
                  </span>
                </div>
                <span className="text-xs font-semibold text-slate-600 bg-white px-2 py-1 rounded border border-slate-200">
                  /{item.satuan}
                </span>
              </div>

              {/* Kode Rekening Belanja ARKAS */}
              <div className="mt-3 p-3 bg-blue-50/50 rounded-lg border border-blue-100 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-blue-900 uppercase">
                    Kode Rekening ARKAS:
                  </span>
                  <button
                    onClick={() => handleCopy(item.kodeRekening)}
                    className="text-blue-600 hover:text-blue-800 flex items-center gap-1 text-[11px] font-semibold"
                    title="Salin Kode Rekening"
                  >
                    {copiedCode === item.kodeRekening ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-600" />
                        <span className="text-emerald-600">Disalin</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Salin</span>
                      </>
                    )}
                  </button>
                </div>
                <div className="font-mono font-bold text-blue-950 text-xs tracking-tight">
                  {item.kodeRekening}
                </div>
                <div className="text-[11px] text-blue-800 line-clamp-1">{item.namaRekening}</div>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
              <span className="text-[10px] text-slate-400">Terdaftar di Juknis BOS 2026</span>
              <button
                onClick={() => {
                  handleCopy(item.kodeRekening);
                  setCurrentTab('rkas');
                }}
                className="text-xs font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1"
              >
                Gunakan di RKAS <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
