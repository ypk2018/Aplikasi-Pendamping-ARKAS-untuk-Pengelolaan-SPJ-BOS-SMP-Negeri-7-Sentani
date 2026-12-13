/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useApp, AppTab } from '../../context/AppContext';
import {
  LayoutDashboard,
  FileSpreadsheet,
  Sparkles,
  BookOpen,
  Wallet,
  Landmark,
  Receipt,
  Layers,
  Search,
  ClipboardCheck,
  Scale,
  Coins,
  ShieldCheck,
  BarChart3,
  FileCheck2,
  Calculator,
  Settings,
  HardDrive,
  Banknote
} from 'lucide-react';

interface NavLinkItem {
  id: AppTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string | number;
  badgeColor?: 'blue' | 'amber' | 'emerald';
  isNew?: boolean;
}

interface NavSection {
  title: string;
  items: NavLinkItem[];
}

export const Sidebar: React.FC = () => {
  const { currentTab, setCurrentTab, financialSummary, arkasSyncStatus, konsepRkasItems, rkasItems } = useApp();

  const sections: NavSection[] = [
    {
      title: 'RINGKASAN',
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard }
      ]
    },
    {
      title: 'PENGANGGARAN',
      items: [
        {
          id: 'pagu_anggaran',
          label: 'Pagu Anggaran 1 Tahun',
          icon: Banknote,
          badge: 'Definitif',
          badgeColor: 'emerald'
        },
        {
          id: 'rkas_pbd',
          label: 'PBD: Rapor & RAPBS',
          icon: Sparkles,
          badge: '6 Berkas',
          badgeColor: 'amber'
        },
        {
          id: 'rkas',
          label: 'RKAS BOS',
          icon: FileSpreadsheet,
          badge: konsepRkasItems.length > 0 ? `${konsepRkasItems.length} Konsep` : rkasItems.length > 0 ? `${rkasItems.length} Final` : undefined,
          badgeColor: konsepRkasItems.length > 0 ? 'amber' : 'blue'
        }
      ]
    },
    {
      title: 'PENATAUSAHAAN',
      items: [
        { id: 'bku_umum', label: 'Buku Kas Umum (BKU)', icon: BookOpen },
        { id: 'bku_tunai', label: 'Buku Pembantu Tunai', icon: Wallet },
        { id: 'bku_bank', label: 'Buku Pembantu Bank', icon: Landmark },
        {
          id: 'bku_pajak',
          label: 'Buku Pembantu Pajak',
          icon: Receipt,
          badge: financialSummary.unpaidTaxCount > 0 ? financialSummary.unpaidTaxCount : undefined,
          badgeColor: 'amber'
        },
        {
          id: 'gabung_transaksi',
          label: 'Gabung Transaksi BKU',
          icon: Layers,
          isNew: true
        }
      ]
    },
    {
      title: 'KATALOG & KODE REKENING',
      items: [
        {
          id: 'katalog',
          label: 'Cari Barang & Kode',
          icon: Search,
          isNew: true
        }
      ]
    },
    {
      title: 'PELAPORAN SPJ',
      items: [
        { id: 'laporan_ba_rekonsiliasi', label: 'BA Rekonsiliasi BOSP', icon: ClipboardCheck },
        { id: 'laporan_rekonsiliasi_bank', label: 'Rekonsiliasi Bank', icon: Scale },
        { id: 'laporan_ba_kas', label: 'BA Pemeriksaan Kas', icon: Coins },
        { id: 'laporan_sptjm', label: 'SPTJM Mutlak', icon: ShieldCheck },
        { id: 'laporan_k7', label: 'Laporan Realisasi K7', icon: BarChart3 },
        { id: 'laporan_register_kas', label: 'Register Penutupan Kas', icon: FileCheck2 }
      ]
    },
    {
      title: 'UTILITAS & SISTEM',
      items: [
        { id: 'kalkulator_pajak', label: 'Kalkulator Pajak Manual', icon: Calculator },
        { id: 'pengaturan', label: 'Pengaturan & Profil', icon: Settings }
      ]
    }
  ];

  return (
    <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col shrink-0 border-r border-slate-800 no-print select-none h-[calc(100vh-57px)] sticky top-[57px]">
      {/* Non-scrollable Fixed Navigation Items */}
      <div className="flex-1 overflow-hidden px-3 py-3 space-y-3">
        {sections.map((section) => (
          <div key={section.title} className="space-y-0.5">
            <h4 className="px-2 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
              {section.title}
            </h4>
            <div className="space-y-0.5">
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive = currentTab === item.id;

                return (
                  <button
                    key={item.id}
                    onClick={() => setCurrentTab(item.id)}
                    className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all text-left ${
                      isActive
                        ? 'bg-blue-600 text-white font-semibold shadow-xs'
                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <Icon className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                      <span className="truncate">{item.label}</span>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      {item.isNew && (
                        <span className="text-[9px] font-bold px-1 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                          Baru
                        </span>
                      )}
                      {item.badge !== undefined && (
                        <span className="text-[9px] font-bold px-1 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40">
                          {item.badge}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* ARKAS Status Indicator at bottom */}
      <div className="p-3 border-t border-slate-800 bg-slate-950/70 text-xs space-y-2">
        <div className="flex items-center justify-between text-[11px] text-slate-400">
          <span className="flex items-center gap-1.5">
            <HardDrive className="w-3.5 h-3.5 text-blue-400" />
            ARKAS Database
          </span>
          <span className="text-emerald-400 font-semibold flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block"></span>
            Tersambung
          </span>
        </div>
        <p className="text-[10px] text-slate-400 truncate" title={arkasSyncStatus.dbPath}>
          {arkasSyncStatus.dbPath.split('\\').pop()} · v3.0.5
        </p>
      </div>
    </aside>
  );
};
