/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode } from 'react';
import {
  SchoolProfile,
  RKASItem,
  BKUTransaction,
  MergedGroup,
  SumberDana,
  ModeRKAS,
  CashDenomination,
  BankReconciliationAdjustment,
  PajakDetail,
  RaporPendidikanItem,
  RapbsSebelumnyaItem,
  PaguAnggaran1Tahun,
  KomiteSekolah
} from '../types';
import {
  INITIAL_SCHOOL_PROFILE,
  INITIAL_RKAS_ITEMS,
  INITIAL_BKU_TRANSACTIONS,
  INITIAL_MERGED_GROUPS,
  INITIAL_CASH_DENOMINATION
} from '../data/initialData';
import {
  sortAndHarmonizeRkas
} from '../data/pbdInitialData';
import {
  safeGetStorage,
  safeSetStorage,
  cleanupObsoleteStorage,
  STORAGE_KEYS
} from '../utils/storage';

export type AppTab =
  | 'dashboard'
  | 'rkas'
  | 'rkas_pbd'
  | 'pagu_anggaran'
  | 'bku_umum'
  | 'bku_tunai'
  | 'bku_bank'
  | 'bku_pajak'
  | 'gabung_transaksi'
  | 'katalog'
  | 'laporan_ba_rekonsiliasi'
  | 'laporan_rekonsiliasi_bank'
  | 'laporan_ba_kas'
  | 'laporan_sptjm'
  | 'laporan_k7'
  | 'laporan_register_kas'
  | 'kalkulator_pajak'
  | 'pengaturan';

interface AppContextType {
  schoolProfile: SchoolProfile;
  updateSchoolProfile: (profile: Partial<SchoolProfile>) => void;
  updatePaguAnggaran: (pagu: Partial<PaguAnggaran1Tahun>) => void;
  rkasItems: RKASItem[];
  addRkasItem: (item: Omit<RKASItem, 'id'>) => void;
  updateRkasItem: (id: string, item: Partial<RKASItem>) => void;
  deleteRkasItem: (id: string) => void;
  deleteBatchRkasItems: (ids: string[]) => void;
  clearRkasFinal: () => void;
  revertFinalToKonsep: (selectedIds: string[]) => void;
  importRkasItems: (items: RKASItem[], replaceAll?: boolean) => void;
  modeRkas: ModeRKAS;
  setModeRkas: (mode: ModeRKAS) => void;

  // Konsep RKAS (Draft & Verifikasi Workflow)
  konsepRkasItems: RKASItem[];
  addKonsepItem: (item: Omit<RKASItem, 'id'>) => void;
  updateKonsepItem: (id: string, item: Partial<RKASItem>) => void;
  deleteKonsepItem: (id: string) => void;
  deleteBatchKonsepItems: (ids: string[]) => void;
  deleteUnselectedKonsepItems: (selectedIds: string[]) => void;
  approveKonsepToFinal: (selectedIds: string[]) => void;
  approveAllKonsepToFinal: () => void;
  clearKonsepRkas: () => void;

  // PBD: Rapor Pendidikan & RAPBS Sebelumnya
  raporPendidikanItems: RaporPendidikanItem[];
  setRaporPendidikanItems: React.Dispatch<React.SetStateAction<RaporPendidikanItem[]>>;
  addRaporItem: (item: Omit<RaporPendidikanItem, 'id'>) => void;
  updateRaporItem: (id: string, item: Partial<RaporPendidikanItem>) => void;
  deleteRaporItem: (id: string) => void;
  deleteBatchRaporItems: (ids: string[]) => void;
  deleteUnselectedRaporItems: () => void;
  clearRaporItems: () => void;

  rapbsSebelumnyaItems: RapbsSebelumnyaItem[];
  setRapbsSebelumnyaItems: React.Dispatch<React.SetStateAction<RapbsSebelumnyaItem[]>>;
  addRapbsItem: (item: Omit<RapbsSebelumnyaItem, 'id'>) => void;
  updateRapbsItem: (id: string, item: Partial<RapbsSebelumnyaItem>) => void;
  deleteRapbsItem: (id: string) => void;
  deleteBatchRapbsItems: (ids: string[]) => void;
  deleteUnselectedRapbsItems: () => void;
  clearRapbsItems: () => void;

  applyPbdToRkas: (
    selectedRapor: RaporPendidikanItem[],
    selectedRapbs: RapbsSebelumnyaItem[],
    replaceAll?: boolean,
    navigateToRkas?: boolean
  ) => RKASItem[];
  syncPbdToKonsep: (
    customRapor?: RaporPendidikanItem[],
    customRapbs?: RapbsSebelumnyaItem[],
    navigateToRkas?: boolean
  ) => RKASItem[];
  clearPbdData: () => void;


  bkuTransactions: BKUTransaction[];
  addBkuTransaction: (trx: Omit<BKUTransaction, 'id' | 'saldo'>) => void;
  updateBkuTransaction: (id: string, trx: Partial<BKUTransaction>) => void;
  deleteBkuTransaction: (id: string) => void;
  setorPajak: (transactionId: string, taxIndex: number, ntpn: string, tanggalSetor: string) => void;

  mergedGroups: MergedGroup[];
  mergeTransactions: (noBukti: string, uraianGabungan: string, transactionIds: string[]) => void;
  unmergeGroup: (groupId: string) => void;

  selectedSumberDana: SumberDana | 'all';
  setSelectedSumberDana: (sumber: SumberDana | 'all') => void;
  selectedBulan: number | 'all';
  setSelectedBulan: (bulan: number | 'all') => void;

  currentTab: AppTab;
  setCurrentTab: (tab: AppTab) => void;

  cashDenomination: CashDenomination;
  setCashDenomination: (denom: CashDenomination) => void;

  bankStatementBalance: number;
  setBankStatementBalance: (balance: number) => void;
  bankAdjustments: BankReconciliationAdjustment[];
  addBankAdjustment: (adj: Omit<BankReconciliationAdjustment, 'id'>) => void;
  deleteBankAdjustment: (id: string) => void;

  arkasSyncStatus: {
    isConnected: boolean;
    lastSync: string;
    dbPath: string;
    totalSyncedRecords: number;
    simulasiMode: boolean;
  };
  setSimulasiMode: (enabled: boolean) => void;
  syncFromArkas: () => void;
  resetToDefault: () => void;

  // Computed Summaries
  financialSummary: {
    totalAnggaran: number;
    realisasiBelanja: number;
    sisaAnggaran: number;
    persentaseSerapan: number;
    saldoBank: number;
    saldoTunai: number;
    totalSaldoKas: number;
    unpaidTaxCount: number;
    unpaidTaxNominal: number;
    duplicateProofWarnings: { noBukti: string; count: number; items: BKUTransaction[] }[];
  };
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export interface ArkasSyncStatus {
  isConnected: boolean;
  lastSync: string;
  dbPath: string;
  totalSyncedRecords: number;
  simulasiMode: boolean;
}

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [schoolProfile, setSchoolProfile] = useState<SchoolProfile>(() => {
    const parsed = safeGetStorage<SchoolProfile | null>(STORAGE_KEYS.PROFILE, null);
    if (parsed) {
      if (
        !parsed.kopSuratDinas ||
        parsed.kopSuratDinas.includes('JayapuraDinas') ||
        parsed.kopSuratDinas.includes('BEKASI') ||
        !parsed.kopSuratDinas.includes('\n')
      ) {
        parsed.kopSuratDinas = 'PEMERINTAH KABUPATEN JAYAPURA\nDINAS PENDIDIKAN';
      }
      if (parsed.kabupaten && parsed.kabupaten.includes('Bekasi')) {
        parsed.kabupaten = 'Kab. Jayapura';
        parsed.provinsi = 'Papua';
        parsed.namaSekolah = 'SMP NEGERI 7 SENTANI';
      }
      parsed.npsn = '60300163';
      return { ...INITIAL_SCHOOL_PROFILE, ...parsed, npsn: '60300163' };
    }
    return INITIAL_SCHOOL_PROFILE;
  });

  const [rkasItems, setRkasItems] = useState<RKASItem[]>(() => {
    const stored = safeGetStorage<RKASItem[]>(STORAGE_KEYS.RKAS, INITIAL_RKAS_ITEMS);
    if (stored.length > 0 && stored.every((i) => /^RKAS-(0[1-9]|1[0-2])$/.test(i.id))) {
      return [];
    }
    return stored;
  });

  const [konsepRkasItems, setKonsepRkasItems] = useState<RKASItem[]>(() => {
    const stored = safeGetStorage<RKASItem[]>(STORAGE_KEYS.KONSEP_RKAS, []);
    if (stored && stored.length > 0) {
      return stored;
    }
    try {
      const storedRapor = safeGetStorage<RaporPendidikanItem[]>(STORAGE_KEYS.RAPOR_ITEMS, []);
      const storedRapbs = safeGetStorage<RapbsSebelumnyaItem[]>(STORAGE_KEYS.RAPBS_ITEMS, []);
      const cleanRapor = (storedRapor || []).filter((i) => !/^RAPOR-(PRIO|KES|LAP)-\d+$/.test(i.id));
      const cleanRapbs = (storedRapbs || []).filter((i) => !/^RAPBS-25-\d+$/.test(i.id));
      const selRapor = cleanRapor.filter((i) => i.isSelected);
      const selRapbs = cleanRapbs.filter((i) => i.isSelected);
      if (selRapor.length > 0 || selRapbs.length > 0) {
        const storedProfile = safeGetStorage<SchoolProfile | null>(STORAGE_KEYS.PROFILE, null);
        const targetPagu = storedProfile?.paguAnggaran?.totalPaguDefinitif || storedProfile?.paguAnggaran?.paguBosReguler || 208800000;
        return sortAndHarmonizeRkas(selRapor, selRapbs, 'Murni', targetPagu);
      }
    } catch (e) {
      console.error('Error auto-initializing konsepRkasItems:', e);
    }
    return [];
  });

  const [modeRkas, setModeRkas] = useState<ModeRKAS>(() => {
    return safeGetStorage<ModeRKAS>(STORAGE_KEYS.MODE_RKAS, 'Murni');
  });

  const [bkuTransactions, setBkuTransactions] = useState<BKUTransaction[]>(() => {
    const stored = safeGetStorage<BKUTransaction[]>(STORAGE_KEYS.BKU, INITIAL_BKU_TRANSACTIONS);
    if (stored.length > 0 && stored.every((t) => /^BKU-(0[1-9]|1[0-4])$/.test(t.id))) {
      return [];
    }
    return stored;
  });

  const [mergedGroups, setMergedGroups] = useState<MergedGroup[]>(() => {
    const stored = safeGetStorage<MergedGroup[]>(STORAGE_KEYS.MERGED, INITIAL_MERGED_GROUPS);
    if (stored.length === 1 && stored[0]?.id === 'GRP-BPU-04') {
      return [];
    }
    return stored;
  });

  const [selectedSumberDana, setSelectedSumberDana] = useState<SumberDana | 'all'>('BOS Reguler');
  const [selectedBulan, setSelectedBulan] = useState<number | 'all'>('all');
  const [currentTab, setCurrentTab] = useState<AppTab>('dashboard');

  const [cashDenomination, setCashDenomination] = useState<CashDenomination>(() => {
    const stored = safeGetStorage<CashDenomination>(STORAGE_KEYS.CASH_DENOM, INITIAL_CASH_DENOMINATION);
    if (
      stored.kertas100k === 12 &&
      stored.kertas50k === 14 &&
      stored.kertas20k === 5 &&
      stored.kertas10k === 6
    ) {
      return INITIAL_CASH_DENOMINATION;
    }
    return stored;
  });

  const [bankStatementBalance, setBankStatementBalance] = useState<number>(() => {
    const stored = safeGetStorage<number>(STORAGE_KEYS.BANK_STMT, 0);
    return stored === 60588800 ? 0 : stored;
  });

  const [bankAdjustments, setBankAdjustments] = useState<BankReconciliationAdjustment[]>(() => {
    return safeGetStorage<BankReconciliationAdjustment[]>(STORAGE_KEYS.BANK_ADJ, []);
  });

  const [arkasSyncStatus, setArkasSyncStatus] = useState<ArkasSyncStatus>(() => {
    const stored = safeGetStorage<ArkasSyncStatus>(STORAGE_KEYS.ARKAS_STATUS, {
      isConnected: true,
      lastSync: '-',
      dbPath: 'C:\\Users\\Operator\\AppData\\Local\\ARKAS\\data\\arkas.db',
      totalSyncedRecords: 0,
      simulasiMode: false
    });
    if (stored.lastSync === '2026-10-04 14:22:15 WIB' && stored.totalSyncedRecords === 48) {
      return {
        ...stored,
        lastSync: '-',
        totalSyncedRecords: 0,
        simulasiMode: false
      };
    }
    return stored;
  });

  const [raporPendidikanItems, setRaporPendidikanItems] = useState<RaporPendidikanItem[]>(() => {
    const stored = safeGetStorage<RaporPendidikanItem[]>(STORAGE_KEYS.RAPOR_ITEMS, []);
    const filtered = stored.filter((i) => !/^RAPOR-(PRIO|KES|LAP)-\d+$/.test(i.id));
    return filtered;
  });

  const [rapbsSebelumnyaItems, setRapbsSebelumnyaItems] = useState<RapbsSebelumnyaItem[]>(() => {
    const stored = safeGetStorage<RapbsSebelumnyaItem[]>(STORAGE_KEYS.RAPBS_ITEMS, []);
    const filtered = stored.filter((i) => !/^RAPBS-25-\d+$/.test(i.id));
    return filtered;
  });

  // Run initial cleanup of obsolete/stale keys on mount
  useEffect(() => {
    cleanupObsoleteStorage();
  }, []);

  // Defensive save to localStorage with quota-exceeded immunity
  useEffect(() => {
    safeSetStorage(STORAGE_KEYS.PROFILE, schoolProfile);
  }, [schoolProfile]);

  useEffect(() => {
    safeSetStorage(STORAGE_KEYS.RKAS, rkasItems);
  }, [rkasItems]);

  useEffect(() => {
    safeSetStorage(STORAGE_KEYS.KONSEP_RKAS, konsepRkasItems);
  }, [konsepRkasItems]);

  useEffect(() => {
    safeSetStorage(STORAGE_KEYS.RAPOR_ITEMS, raporPendidikanItems);
  }, [raporPendidikanItems]);

  useEffect(() => {
    safeSetStorage(STORAGE_KEYS.RAPBS_ITEMS, rapbsSebelumnyaItems);
  }, [rapbsSebelumnyaItems]);

  useEffect(() => {
    safeSetStorage(STORAGE_KEYS.BKU, bkuTransactions);
  }, [bkuTransactions]);

  useEffect(() => {
    safeSetStorage(STORAGE_KEYS.MERGED, mergedGroups);
  }, [mergedGroups]);

  useEffect(() => {
    safeSetStorage(STORAGE_KEYS.MODE_RKAS, modeRkas);
  }, [modeRkas]);

  useEffect(() => {
    safeSetStorage(STORAGE_KEYS.CASH_DENOM, cashDenomination);
  }, [cashDenomination]);

  useEffect(() => {
    safeSetStorage(STORAGE_KEYS.BANK_STMT, bankStatementBalance);
  }, [bankStatementBalance]);

  useEffect(() => {
    safeSetStorage(STORAGE_KEYS.BANK_ADJ, bankAdjustments);
  }, [bankAdjustments]);

  useEffect(() => {
    safeSetStorage(STORAGE_KEYS.ARKAS_STATUS, arkasSyncStatus);
  }, [arkasSyncStatus]);

  const updateSchoolProfile = (profile: Partial<SchoolProfile>) => {
    setSchoolProfile((prev) => ({ ...prev, ...profile }));
  };

  const updatePaguAnggaran = (pagu: Partial<PaguAnggaran1Tahun>) => {
    setSchoolProfile((prev) => {
      const currentPagu = prev.paguAnggaran || {
        tahunAnggaran: prev.tahunAnggaran || 2026,
        jumlahSiswa: 180,
        unitCostPerSiswa: 1160000,
        paguBosReguler: 208800000,
        paguBosKinerja: 0,
        paguBosAfirmasi: 0,
        silpaTahunLalu: 0,
        totalPaguDefinitif: 208800000,
        persentaseTahap1: 50,
        nominalTahap1: 104400000,
        persentaseTahap2: 50,
        nominalTahap2: 104400000,
        nomorSuratKeputusan: `421.3 / 028 / SK-PAGU / DISDIK / ${prev.tahunAnggaran || 2026}`,
        tanggalPenetapan: `${prev.tahunAnggaran || 2026}-01-08`,
        tempatPenetapan: 'Sentani'
      };
      const mergedPagu: PaguAnggaran1Tahun = {
        ...currentPagu,
        ...pagu
      };

      if (
        pagu.jumlahSiswa !== undefined ||
        pagu.unitCostPerSiswa !== undefined ||
        pagu.paguBosReguler !== undefined ||
        pagu.paguBosKinerja !== undefined ||
        pagu.paguBosAfirmasi !== undefined ||
        pagu.silpaTahunLalu !== undefined
      ) {
        const reguler = pagu.paguBosReguler !== undefined 
          ? pagu.paguBosReguler 
          : mergedPagu.jumlahSiswa * mergedPagu.unitCostPerSiswa;
        mergedPagu.paguBosReguler = reguler;
        mergedPagu.totalPaguDefinitif =
          reguler +
          (mergedPagu.paguBosKinerja || 0) +
          (mergedPagu.paguBosAfirmasi || 0) +
          (mergedPagu.silpaTahunLalu || 0);

        const p1 = mergedPagu.persentaseTahap1 || 50;
        mergedPagu.nominalTahap1 = Math.round((mergedPagu.totalPaguDefinitif * p1) / 100);
        mergedPagu.nominalTahap2 = mergedPagu.totalPaguDefinitif - mergedPagu.nominalTahap1;
      }
      return {
        ...prev,
        paguAnggaran: mergedPagu
      };
    });
  };

  const addRkasItem = (item: Omit<RKASItem, 'id'>) => {
    const newItem: RKASItem = {
      ...item,
      id: `RKAS-${Date.now().toString().slice(-4)}`
    };
    setRkasItems((prev) => [...prev, newItem]);
  };

  const updateRkasItem = (id: string, item: Partial<RKASItem>) => {
    setRkasItems((prev) => prev.map((it) => (it.id === id ? { ...it, ...item } : it)));
  };

  const deleteRkasItem = (id: string) => {
    setRkasItems((prev) => prev.filter((it) => it.id !== id));
  };

  const deleteBatchRkasItems = (ids: string[]) => {
    const idSet = new Set(ids);
    setRkasItems((prev) => prev.filter((it) => !idSet.has(it.id)));
  };

  const clearRkasFinal = () => {
    setRkasItems([]);
  };

  const revertFinalToKonsep = (selectedIds: string[]) => {
    const idSet = new Set(selectedIds);
    const itemsToRevert = rkasItems.filter((i) => idSet.has(i.id));
    if (itemsToRevert.length === 0) return;

    setKonsepRkasItems((prev) => {
      const existingIds = new Set(prev.map((p) => p.id));
      const newItems = itemsToRevert.map((item) => ({
        ...item,
        id: existingIds.has(item.id) ? `KONSEP-REV-${Date.now()}-${Math.random().toString(36).substring(2, 6)}` : item.id
      }));
      return [...prev, ...newItems];
    });

    setRkasItems((prev) => prev.filter((i) => !idSet.has(i.id)));
  };

  const importRkasItems = (items: RKASItem[], replaceAll: boolean = true) => {
    if (replaceAll) {
      setRkasItems(items);
    } else {
      setRkasItems((prev) => [...prev, ...items]);
    }
  };

  // PBD: Rapor Item Management
  const addRaporItem = (item: Omit<RaporPendidikanItem, 'id'>) => {
    const newItem: RaporPendidikanItem = {
      ...item,
      id: `RAPOR-MANUAL-${Date.now()}-${Math.floor(performance.now())}-${Math.random().toString(36).substring(2, 7)}`
    };
    setRaporPendidikanItems((prev) => [newItem, ...prev]);
  };

  const updateRaporItem = (id: string, updated: Partial<RaporPendidikanItem>) => {
    setRaporPendidikanItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, ...updated } : it))
    );
  };

  const deleteRaporItem = (id: string) => {
    setRaporPendidikanItems((prev) => prev.filter((it) => it.id !== id));
  };

  const deleteBatchRaporItems = (ids: string[]) => {
    const idSet = new Set(ids);
    setRaporPendidikanItems((prev) => prev.filter((it) => !idSet.has(it.id)));
  };

  const deleteUnselectedRaporItems = () => {
    setRaporPendidikanItems((prev) => prev.filter((it) => it.isSelected));
  };

  const clearRaporItems = () => {
    setRaporPendidikanItems([]);
  };

  // PBD: RAPBS Item Management
  const addRapbsItem = (item: Omit<RapbsSebelumnyaItem, 'id'>) => {
    const newItem: RapbsSebelumnyaItem = {
      ...item,
      id: `RAPBS-MANUAL-${Date.now()}-${Math.floor(performance.now())}-${Math.random().toString(36).substring(2, 7)}`
    };
    setRapbsSebelumnyaItems((prev) => [newItem, ...prev]);
  };

  const updateRapbsItem = (id: string, updated: Partial<RapbsSebelumnyaItem>) => {
    setRapbsSebelumnyaItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, ...updated } : it))
    );
  };

  const deleteRapbsItem = (id: string) => {
    setRapbsSebelumnyaItems((prev) => prev.filter((it) => it.id !== id));
  };

  const deleteBatchRapbsItems = (ids: string[]) => {
    const idSet = new Set(ids);
    setRapbsSebelumnyaItems((prev) => prev.filter((it) => !idSet.has(it.id)));
  };

  const deleteUnselectedRapbsItems = () => {
    setRapbsSebelumnyaItems((prev) => prev.filter((it) => it.isSelected));
  };

  const clearRapbsItems = () => {
    setRapbsSebelumnyaItems([]);
  };

  const clearPbdData = () => {
    setRaporPendidikanItems([]);
    setRapbsSebelumnyaItems([]);
  };

  const addKonsepItem = (item: Omit<RKASItem, 'id'>) => {
    const newItem: RKASItem = {
      ...item,
      id: `KONSEP-${Date.now().toString().slice(-4)}-${Math.random().toString(36).substring(2, 6)}`
    };
    setKonsepRkasItems((prev) => [...prev, newItem]);
  };

  const updateKonsepItem = (id: string, item: Partial<RKASItem>) => {
    setKonsepRkasItems((prev) => prev.map((it) => (it.id === id ? { ...it, ...item } : it)));
  };

  const deleteKonsepItem = (id: string) => {
    setKonsepRkasItems((prev) => prev.filter((it) => it.id !== id));
  };

  const deleteBatchKonsepItems = (ids: string[]) => {
    const idSet = new Set(ids);
    setKonsepRkasItems((prev) => prev.filter((it) => !idSet.has(it.id)));
  };

  const deleteUnselectedKonsepItems = (selectedIds: string[]) => {
    const idSet = new Set(selectedIds);
    setKonsepRkasItems((prev) => prev.filter((it) => idSet.has(it.id)));
  };

  const clearKonsepRkas = () => {
    setKonsepRkasItems([]);
  };

  const approveKonsepToFinal = (selectedIds: string[]) => {
    const itemsToApprove = konsepRkasItems.filter((i) => selectedIds.includes(i.id));
    if (itemsToApprove.length === 0) return;

    setRkasItems((prev) => {
      const existingIds = new Set(prev.map((p) => p.id));
      const newItems = itemsToApprove.map((item) => ({
        ...item,
        id: existingIds.has(item.id) ? `RKAS-FIN-${Date.now()}-${Math.random().toString(36).substring(2, 6)}` : item.id
      }));
      return [...prev, ...newItems];
    });

    setKonsepRkasItems((prev) => prev.filter((i) => !selectedIds.includes(i.id)));
  };

  const approveAllKonsepToFinal = () => {
    const allIds = konsepRkasItems.map((i) => i.id);
    approveKonsepToFinal(allIds);
  };

  const applyPbdToRkas = (
    selectedRapor: RaporPendidikanItem[],
    selectedRapbs: RapbsSebelumnyaItem[],
    replaceAll: boolean = true,
    navigateToRkas: boolean = true
  ): RKASItem[] => {
    const targetPagu = schoolProfile.paguAnggaran?.totalPaguDefinitif || schoolProfile.paguAnggaran?.paguBosReguler || 208800000;
    const harmonized = sortAndHarmonizeRkas(selectedRapor, selectedRapbs, modeRkas, targetPagu);

    if (replaceAll) {
      setKonsepRkasItems(harmonized);
    } else {
      setKonsepRkasItems((prev) => [...prev, ...harmonized]);
    }
    if (navigateToRkas) {
      setCurrentTab('rkas');
    }
    return harmonized;
  };

  const syncPbdToKonsep = (
    customRapor?: RaporPendidikanItem[],
    customRapbs?: RapbsSebelumnyaItem[],
    navigateToRkas: boolean = false
  ): RKASItem[] => {
    const rapor = (customRapor !== undefined ? customRapor : raporPendidikanItems).filter((i) => i.isSelected);
    const rapbs = (customRapbs !== undefined ? customRapbs : rapbsSebelumnyaItems).filter((i) => i.isSelected);
    return applyPbdToRkas(rapor, rapbs, true, navigateToRkas);
  };

  // Recalculates running balance on all transactions sorted by date
  const addBkuTransaction = (trx: Omit<BKUTransaction, 'id' | 'saldo'>) => {
    const newTrx: BKUTransaction = {
      ...trx,
      id: `BKU-${Date.now().toString().slice(-4)}`,
      saldo: 0
    };

    setBkuTransactions((prev) => {
      const updated = [...prev, newTrx].sort((a, b) => a.tanggal.localeCompare(b.tanggal));
      let currentSaldo = 0;
      return updated.map((t) => {
        currentSaldo = currentSaldo + t.debet - t.kredit;
        return { ...t, saldo: currentSaldo };
      });
    });
  };

  const updateBkuTransaction = (id: string, trx: Partial<BKUTransaction>) => {
    setBkuTransactions((prev) => {
      const updated = prev.map((t) => (t.id === id ? { ...t, ...trx } : t));
      let currentSaldo = 0;
      return updated.map((t) => {
        currentSaldo = currentSaldo + t.debet - t.kredit;
        return { ...t, saldo: currentSaldo };
      });
    });
  };

  const deleteBkuTransaction = (id: string) => {
    setBkuTransactions((prev) => {
      const filtered = prev.filter((t) => t.id !== id);
      let currentSaldo = 0;
      return filtered.map((t) => {
        currentSaldo = currentSaldo + t.debet - t.kredit;
        return { ...t, saldo: currentSaldo };
      });
    });
  };

  const setorPajak = (transactionId: string, taxIndex: number, ntpn: string, tanggalSetor: string) => {
    setBkuTransactions((prev) =>
      prev.map((t) => {
        if (t.id === transactionId && t.pajakList && t.pajakList[taxIndex]) {
          const updatedList = [...t.pajakList];
          updatedList[taxIndex] = {
            ...updatedList[taxIndex],
            status: 'Sudah Disetor',
            ntpn: ntpn.trim(),
            tanggalSetor: tanggalSetor || new Date().toISOString().slice(0, 10)
          };
          return { ...t, pajakList: updatedList };
        }
        return t;
      })
    );
  };

  // Gabung Transaksi BKU (Features v2.0.4 & v3.0.5)
  const mergeTransactions = (noBukti: string, uraianGabungan: string, transactionIds: string[]) => {
    if (transactionIds.length < 2) return;

    const targetItems = bkuTransactions.filter((t) => transactionIds.includes(t.id));
    const totalKredit = targetItems.reduce((acc, curr) => acc + curr.kredit, 0);
    const date = targetItems[0]?.tanggal || new Date().toISOString().slice(0, 10);
    const bulan = targetItems[0]?.bulan || 1;
    const sumber = targetItems[0]?.sumberDana || 'BOS Reguler';

    const newGroupId = `GRP-${Date.now().toString().slice(-6)}`;
    const newGroup: MergedGroup = {
      id: newGroupId,
      noBukti,
      tanggal: date,
      bulan,
      uraianGabungan,
      totalKredit,
      sumberDana: sumber,
      childTransactionIds: transactionIds,
      createdAt: new Date().toISOString()
    };

    setMergedGroups((prev) => [...prev, newGroup]);

    setBkuTransactions((prev) =>
      prev.map((t) => {
        if (transactionIds.includes(t.id)) {
          return {
            ...t,
            isMerged: true,
            mergedGroupId: newGroupId,
            mergedUraian: uraianGabungan,
            noBukti: noBukti
          };
        }
        return t;
      })
    );
  };

  const unmergeGroup = (groupId: string) => {
    const group = mergedGroups.find((g) => g.id === groupId);
    if (!group) return;

    setMergedGroups((prev) => prev.filter((g) => g.id !== groupId));

    setBkuTransactions((prev) =>
      prev.map((t) => {
        if (group.childTransactionIds.includes(t.id)) {
          return {
            ...t,
            isMerged: false,
            mergedGroupId: undefined,
            mergedUraian: undefined
          };
        }
        return t;
      })
    );
  };

  const addBankAdjustment = (adj: Omit<BankReconciliationAdjustment, 'id'>) => {
    setBankAdjustments((prev) => [...prev, { ...adj, id: `ADJ-${Date.now()}` }]);
  };

  const deleteBankAdjustment = (id: string) => {
    setBankAdjustments((prev) => prev.filter((a) => a.id !== id));
  };

  const setSimulasiMode = (enabled: boolean) => {
    setArkasSyncStatus((prev) => ({ ...prev, simulasiMode: enabled }));
  };

  const syncFromArkas = () => {
    const now = new Date();
    const formatted = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')} WIB`;
    setArkasSyncStatus((prev) => ({
      ...prev,
      lastSync: formatted,
      totalSyncedRecords: bkuTransactions.length + rkasItems.length
    }));
  };

  const resetToDefault = () => {
    setSchoolProfile(INITIAL_SCHOOL_PROFILE);
    setRkasItems([]);
    setBkuTransactions([]);
    setMergedGroups([]);
    setModeRkas('Murni');
    setCashDenomination(INITIAL_CASH_DENOMINATION);
    setBankStatementBalance(0);
    setBankAdjustments([]);
    setRaporPendidikanItems([]);
    setRapbsSebelumnyaItems([]);
    setArkasSyncStatus((prev) => ({
      ...prev,
      lastSync: '-',
      totalSyncedRecords: 0,
      simulasiMode: false
    }));
    cleanupObsoleteStorage();
  };

  // Accurate Financial Calculations matching v3.0.5 fixes
  const financialSummary = useMemo(() => {
    // 1. Filtered items based on selected fund source
    const filteredRkas =
      selectedSumberDana === 'all'
        ? rkasItems
        : rkasItems.filter((i) => i.sumberDana === selectedSumberDana);

    const totalAnggaran = filteredRkas.reduce((acc, curr) => acc + curr.total, 0);

    const filteredBku =
      selectedSumberDana === 'all'
        ? bkuTransactions
        : bkuTransactions.filter((t) => t.sumberDana === selectedSumberDana);

    // Realisasi belanja: exclude 'Pindah Kas' and tax deductions from gross expenditure
    const realisasiBelanja = filteredBku
      .filter((t) => t.bukuType !== 'Pindah Kas' && t.kredit > 0 && !t.kodeRekening?.startsWith('1.1.01'))
      .reduce((acc, curr) => acc + curr.kredit, 0);

    const sisaAnggaran = Math.max(0, totalAnggaran - realisasiBelanja);
    const persentaseSerapan = totalAnggaran > 0 ? (realisasiBelanja / totalAnggaran) * 100 : 0;

    // 2. Saldo Bank & Saldo Tunai without double-counting (v3.0.5 & v2.0.4 verified formula)
    let saldoBank = 0;
    let saldoTunai = 0;

    // We calculate accurate positions across all transactions for the fund:
    filteredBku.forEach((t) => {
      if (t.bukuType === 'Bank') {
        saldoBank += t.debet - t.kredit;
      } else if (t.bukuType === 'Tunai') {
        saldoTunai += t.debet - t.kredit;
      } else if (t.bukuType === 'Pindah Kas') {
        // Tarik tunai: Bank berkurang (kredit), Tunai bertambah (debet)
        // In our data, TARIK-01 has a debit record on Tunai and a credit on Pindah Kas / Bank.
        // If it's a Pindah Kas record with kredit, it deducted bank:
        saldoBank -= t.kredit;
        saldoBank += t.debet;
      }
    });

    const totalSaldoKas = saldoBank + saldoTunai;

    // 3. Pajak Belum Disetor (Consistent tax state in v3.0.5)
    let unpaidTaxCount = 0;
    let unpaidTaxNominal = 0;

    bkuTransactions.forEach((t) => {
      if (t.pajakList) {
        t.pajakList.forEach((p) => {
          if (p.status === 'Belum Disetor') {
            unpaidTaxCount += 1;
            unpaidTaxNominal += p.nominal;
          }
        });
      }
    });

    // 4. Duplicate Proof Warnings with smart v3.0.5 exemption:
    // "Peringatan 'No. Bukti duplikat' lebih tepat sasaran — honor dibayar di bulan berikutnya & nota gabungan tidak lagi dianggap duplikat"
    const proofMap = new Map<string, BKUTransaction[]>();
    filteredBku.forEach((t) => {
      // Exclude merged children if they belong to a merged group
      if (t.isMerged) return;
      // Exclude TARIK & TRANSFER routine bank codes
      if (t.bukuType === 'Pindah Kas') return;

      const list = proofMap.get(t.noBukti) || [];
      list.push(t);
      proofMap.set(t.noBukti, list);
    });

    const duplicateProofWarnings: { noBukti: string; count: number; items: BKUTransaction[] }[] = [];
    proofMap.forEach((items, noBukti) => {
      // Check if duplicate is solely due to honor next month
      const hasHonorNextMonth = items.some((i) => i.isHonorNextMonth);
      if (items.length > 1 && !hasHonorNextMonth) {
        duplicateProofWarnings.push({
          noBukti,
          count: items.length,
          items
        });
      }
    });

    return {
      totalAnggaran,
      realisasiBelanja,
      sisaAnggaran,
      persentaseSerapan,
      saldoBank,
      saldoTunai,
      totalSaldoKas,
      unpaidTaxCount,
      unpaidTaxNominal,
      duplicateProofWarnings
    };
  }, [rkasItems, bkuTransactions, selectedSumberDana]);

  return (
    <AppContext.Provider
      value={{
        schoolProfile,
        updateSchoolProfile,
        updatePaguAnggaran,
        rkasItems,
        addRkasItem,
        updateRkasItem,
        deleteRkasItem,
        deleteBatchRkasItems,
        clearRkasFinal,
        revertFinalToKonsep,
        importRkasItems,
        modeRkas,
        setModeRkas,
        konsepRkasItems,
        addKonsepItem,
        updateKonsepItem,
        deleteKonsepItem,
        deleteBatchKonsepItems,
        deleteUnselectedKonsepItems,
        approveKonsepToFinal,
        approveAllKonsepToFinal,
        clearKonsepRkas,
        raporPendidikanItems,
        setRaporPendidikanItems,
        addRaporItem,
        updateRaporItem,
        deleteRaporItem,
        deleteBatchRaporItems,
        deleteUnselectedRaporItems,
        clearRaporItems,
        rapbsSebelumnyaItems,
        setRapbsSebelumnyaItems,
        addRapbsItem,
        updateRapbsItem,
        deleteRapbsItem,
        deleteBatchRapbsItems,
        deleteUnselectedRapbsItems,
        clearRapbsItems,
        applyPbdToRkas,
        syncPbdToKonsep,
        clearPbdData,
        bkuTransactions,
        addBkuTransaction,
        updateBkuTransaction,
        deleteBkuTransaction,
        setorPajak,
        mergedGroups,
        mergeTransactions,
        unmergeGroup,
        selectedSumberDana,
        setSelectedSumberDana,
        selectedBulan,
        setSelectedBulan,
        currentTab,
        setCurrentTab,
        cashDenomination,
        setCashDenomination,
        bankStatementBalance,
        setBankStatementBalance,
        bankAdjustments,
        addBankAdjustment,
        deleteBankAdjustment,
        arkasSyncStatus,
        setSimulasiMode,
        syncFromArkas,
        resetToDefault,
        financialSummary
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
