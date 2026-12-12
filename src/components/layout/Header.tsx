/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp, AppTab } from '../../context/AppContext';
import { RefreshCw, Database, Info } from 'lucide-react';
import { UpdateModal } from './UpdateModal';

export const Header: React.FC = () => {
  const { currentTab, setCurrentTab, schoolProfile, arkasSyncStatus, syncFromArkas } = useApp();
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [syncing, setSyncing] = useState(false);

  const handleQuickSync = () => {
    setSyncing(true);
    setTimeout(() => {
      syncFromArkas();
      setSyncing(false);
    }, 800);
  };

  const navItems: { label: string; tab: AppTab }[] = [
    { label: 'Dashboard', tab: 'dashboard' },
    { label: 'RKAS', tab: 'rkas' },
    { label: 'BKU & Kas', tab: 'bku_umum' },
    { label: 'Laporan SPJ', tab: 'laporan_ba_rekonsiliasi' },
    { label: 'Cari Barang', tab: 'katalog' }
  ];

  return (
    <>
      <header className="sticky top-0 z-40 bg-gradient-to-r from-emerald-800 via-emerald-700 to-teal-800 text-white border-b border-emerald-900 px-6 py-3 flex items-center justify-between gap-8 no-print shadow-md">
        {/* Zone 1: Brand wordmark (single text element) */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="w-8 h-8 rounded-lg bg-amber-400 text-slate-950 flex items-center justify-center font-black text-sm tracking-tighter shadow-sm">
            SPJ
          </div>
          <button
            onClick={() => setCurrentTab('dashboard')}
            className="text-xl font-black font-new-rocker tracking-wider text-white whitespace-nowrap shrink-0 hover:text-amber-300 transition-colors text-left"
          >
            SpenjuSPJ
          </button>
          <span className="hidden lg:inline text-xs font-semibold px-2 py-0.5 rounded bg-emerald-900/80 text-emerald-200 border border-emerald-600/50 whitespace-nowrap">
            v3.0.5
          </span>
          <span className="hidden xl:inline text-xs text-emerald-400/60">|</span>
          <div className="hidden xl:flex items-center overflow-hidden max-w-[380px] whitespace-nowrap">
            <span className="inline-block text-base font-black font-new-rocker tracking-wider animate-neon py-0.5 leading-none">
              {schoolProfile.namaSekolah} (NPSN: {schoolProfile.npsn})
            </span>
          </div>
        </div>

        {/* Zone 2: 4-5 concise single-line nav links */}
        <nav className="hidden md:flex items-center gap-3 text-xs font-bold text-slate-900">
          {navItems.map((item) => {
            const isActive =
              currentTab === item.tab ||
              (item.tab === 'bku_umum' && currentTab.startsWith('bku_')) ||
              (item.tab === 'laporan_ba_rekonsiliasi' && currentTab.startsWith('laporan_'));

            return (
              <button
                key={item.tab}
                onClick={() => setCurrentTab(item.tab)}
                className={`px-3.5 py-1.5 rounded-xl font-black text-xs uppercase tracking-wide transition-all shadow-lg transform hover:-translate-y-0.5 active:translate-y-0 flex items-center gap-1.5 animate-pulse ${
                  isActive
                    ? 'bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 text-slate-950 ring-2 ring-yellow-200 shadow-amber-500/60 font-black scale-105'
                    : 'bg-gradient-to-r from-amber-200 via-yellow-200 to-amber-300 text-amber-950 hover:from-amber-300 hover:to-yellow-300 border border-amber-400 shadow-amber-300/50 font-bold'
                }`}
              >
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => setShowUpdateModal(true)}
            className="text-slate-500 hover:text-slate-800 p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
            title="Tentang & Update SpenjuSPJ"
          >
            <Info className="w-4 h-4" />
          </button>

          <button
            onClick={handleQuickSync}
            disabled={syncing}
            className="px-3.5 py-1.5 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 active:scale-95 transition-all shadow-xs flex items-center gap-1.5 whitespace-nowrap shrink-0"
            title={`Database: ${arkasSyncStatus.dbPath}`}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
            <span>{syncing ? 'Menyinkronkan...' : 'Sinkron ARKAS'}</span>
          </button>
        </div>
      </header>

      <UpdateModal isOpen={showUpdateModal} onClose={() => setShowUpdateModal(false)} />
    </>
  );
};
