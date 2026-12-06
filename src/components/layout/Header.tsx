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
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between gap-8 no-print shadow-xs">
        {/* Zone 1: Brand wordmark (single text element) */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-black text-sm tracking-tighter">
            SPJ
          </div>
          <button
            onClick={() => setCurrentTab('dashboard')}
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 hover:text-blue-600 transition-colors text-left"
          >
            SpenjuSPJ
          </button>
          <span className="hidden lg:inline text-xs font-semibold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 whitespace-nowrap">
            v3.0.5
          </span>
          <span className="hidden xl:inline text-xs text-slate-400">|</span>
          <span className="hidden xl:inline text-xs font-medium text-slate-600 truncate max-w-xs">
            {schoolProfile.namaSekolah} (NPSN: {schoolProfile.npsn})
          </span>
        </div>

        {/* Zone 2: 4-5 concise single-line nav links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
          {navItems.map((item) => {
            const isActive =
              currentTab === item.tab ||
              (item.tab === 'bku_umum' && currentTab.startsWith('bku_')) ||
              (item.tab === 'laporan_ba_rekonsiliasi' && currentTab.startsWith('laporan_'));

            return (
              <button
                key={item.tab}
                onClick={() => setCurrentTab(item.tab)}
                className={`whitespace-nowrap shrink-0 transition-colors hover:text-slate-900 ${
                  isActive
                    ? 'text-blue-600 font-semibold border-b-2 border-blue-600 pb-0.5'
                    : 'text-slate-600'
                }`}
              >
                {item.label}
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
