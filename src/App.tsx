/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { Dashboard } from './components/dashboard/Dashboard';
import { RkasView } from './components/rkas/RkasView';
import { BkuGeneral } from './components/bku/BkuGeneral';
import { BukuPembantuTunai } from './components/bku/BukuPembantuTunai';
import { BukuPembantuBank } from './components/bku/BukuPembantuBank';
import { BukuPembantuPajak } from './components/bku/BukuPembantuPajak';
import { GabungTransaksiModal } from './components/bku/GabungTransaksiModal';
import { KatalogSearch } from './components/katalog/KatalogSearch';
import { BARekonsiliasi } from './components/laporan/BARekonsiliasi';
import { RekonsiliasiBank } from './components/laporan/RekonsiliasiBank';
import { BAPemeriksaanKas } from './components/laporan/BAPemeriksaanKas';
import { SptjmReport } from './components/laporan/SptjmReport';
import { LaporanK7 } from './components/laporan/LaporanK7';
import { RegisterKas } from './components/laporan/RegisterKas';
import { KalkulatorPajak } from './components/utilitas/KalkulatorPajak';
import { Pengaturan } from './components/pengaturan/Pengaturan';
import { PbdRkasView } from './components/rkas/PbdRkasView';
import { PaguAnggaranView } from './components/rkas/PaguAnggaranView';

const AppContent: React.FC = () => {
  const { currentTab, setCurrentTab } = useApp();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col text-slate-900 font-sans">
      <Header />

      <div className="flex-1 flex overflow-hidden h-[calc(100vh-57px)]">
        <Sidebar />

        <main className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8 bg-slate-50">
          <div className="min-w-[1100px] xl:min-w-full mx-auto pb-20">
            {currentTab === 'dashboard' && <Dashboard />}
            {currentTab === 'rkas' && <RkasView />}
            {currentTab === 'pagu_anggaran' && <PaguAnggaranView />}
            {currentTab === 'rkas_pbd' && <PbdRkasView />}
            {currentTab === 'bku_umum' && <BkuGeneral />}
            {currentTab === 'bku_tunai' && <BukuPembantuTunai />}
            {currentTab === 'bku_bank' && <BukuPembantuBank />}
            {currentTab === 'bku_pajak' && <BukuPembantuPajak />}
            {currentTab === 'gabung_transaksi' && (
              <div className="space-y-4">
                <BkuGeneral />
                <GabungTransaksiModal
                  isOpen={true}
                  onClose={() => setCurrentTab('bku_umum')}
                />
              </div>
            )}
            {currentTab === 'katalog' && <KatalogSearch />}
            {currentTab === 'laporan_ba_rekonsiliasi' && <BARekonsiliasi />}
            {currentTab === 'laporan_rekonsiliasi_bank' && <RekonsiliasiBank />}
            {currentTab === 'laporan_ba_kas' && <BAPemeriksaanKas />}
            {currentTab === 'laporan_sptjm' && <SptjmReport />}
            {currentTab === 'laporan_k7' && <LaporanK7 />}
            {currentTab === 'laporan_register_kas' && <RegisterKas />}
            {currentTab === 'kalkulator_pajak' && <KalkulatorPajak />}
            {currentTab === 'pengaturan' && <Pengaturan />}
          </div>
        </main>
      </div>
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
