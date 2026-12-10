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
  SAMPLE_RAPOR_PENDIDIKAN_PRIORITAS,
  SAMPLE_RAPBS_SEBELUMNYA,
  sortAndHarmonizeRkas
} from '../data/pbdInitialData';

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
  importRkasItems: (items: RKASItem[], replaceAll?: boolean) => void;
  modeRkas: ModeRKAS;
  setModeRkas: (mode: ModeRKAS) => void;

  // PBD: Rapor Pendidikan & RAPBS Sebelumnya
  raporPendidikanItems: RaporPendidikanItem[];
  setRaporPendidikanItems: React.Dispatch<React.SetStateAction<RaporPendidikanItem[]>>;
  rapbsSebelumnyaItems: RapbsSebelumnyaItem[];
  setRapbsSebelumnyaItems: React.Dispatch<React.SetStateAction<RapbsSebelumnyaItem[]>>;
  applyPbdToRkas: (selectedRapor: RaporPendidikanItem[], selectedRapbs: RapbsSebelumnyaItem[], replaceAll?: boolean) => void;
  loadSamplePbdData: () => void;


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

const STORAGE_KEYS = {
  PROFILE: 'spenjuspj_profile_v3',
  RKAS: 'spenjuspj_rkas_v3',
  BKU: 'spenjuspj_bku_v3',
  MERGED: 'spenjuspj_merged_v3',
  MODE_RKAS: 'spenjuspj_mode_rkas_v3',
  CASH_DENOM: 'spenjuspj_cash_denom_v3',
  BANK_STMT: 'spenjuspj_bank_stmt_v3',
  BANK_ADJ: 'spenjuspj_bank_adj_v3',
  ARKAS_STATUS: 'spenjuspj_arkas_status_v3',
  RAPOR_ITEMS: 'spenjuspj_rapor_items_v3',
  RAPBS_ITEMS: 'spenjuspj_rapbs_items_v3'
};

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [schoolProfile, setSchoolProfile] = useState<SchoolProfile>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.PROFILE);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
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
        return { ...INITIAL_SCHOOL_PROFILE, ...parsed };
      } catch {
        return INITIAL_SCHOOL_PROFILE;
      }
    }
    return INITIAL_SCHOOL_PROFILE;
  });

  const [rkasItems, setRkasItems] = useState<RKASItem[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.RKAS);
    return saved ? JSON.parse(saved) : INITIAL_RKAS_ITEMS;
  });

  const [modeRkas, setModeRkas] = useState<ModeRKAS>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.MODE_RKAS);
    return (saved as ModeRKAS) || 'Murni';
  });

  const [bkuTransactions, setBkuTransactions] = useState<BKUTransaction[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.BKU);
    return saved ? JSON.parse(saved) : INITIAL_BKU_TRANSACTIONS;
  });

  const [mergedGroups, setMergedGroups] = useState<MergedGroup[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.MERGED);
    return saved ? JSON.parse(saved) : INITIAL_MERGED_GROUPS;
  });

  const [selectedSumberDana, setSelectedSumberDana] = useState<SumberDana | 'all'>('BOS Reguler');
  const [selectedBulan, setSelectedBulan] = useState<number | 'all'>('all');
  const [currentTab, setCurrentTab] = useState<AppTab>('dashboard');

  const [cashDenomination, setCashDenomination] = useState<CashDenomination>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.CASH_DENOM);
    return saved ? JSON.parse(saved) : INITIAL_CASH_DENOMINATION;
  });

  const [bankStatementBalance, setBankStatementBalance] = useState<number>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.BANK_STMT);
    return saved ? JSON.parse(saved) : 60588800; // Matches Bank BJB saldo
  });

  const [bankAdjustments, setBankAdjustments] = useState<BankReconciliationAdjustment[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.BANK_ADJ);
    return saved ? JSON.parse(saved) : [];
  });

  const [arkasSyncStatus, setArkasSyncStatus] = useState<ArkasSyncStatus>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.ARKAS_STATUS);
    return saved
      ? JSON.parse(saved)
      : {
          isConnected: true,
          lastSync: '2026-10-04 14:22:15 WIB',
          dbPath: 'C:\\Users\\Operator\\AppData\\Local\\ARKAS\\data\\arkas.db',
          totalSyncedRecords: 48,
          simulasiMode: true
        };
  });

  const [raporPendidikanItems, setRaporPendidikanItems] = useState<RaporPendidikanItem[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.RAPOR_ITEMS);
    return saved ? JSON.parse(saved) : SAMPLE_RAPOR_PENDIDIKAN_PRIORITAS;
  });

  const [rapbsSebelumnyaItems, setRapbsSebelumnyaItems] = useState<RapbsSebelumnyaItem[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.RAPBS_ITEMS);
    return saved ? JSON.parse(saved) : SAMPLE_RAPBS_SEBELUMNYA;
  });

  // Save changes to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(schoolProfile));
  }, [schoolProfile]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.RKAS, JSON.stringify(rkasItems));
  }, [rkasItems]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.RAPOR_ITEMS, JSON.stringify(raporPendidikanItems));
  }, [raporPendidikanItems]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.RAPBS_ITEMS, JSON.stringify(rapbsSebelumnyaItems));
  }, [rapbsSebelumnyaItems]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.BKU, JSON.stringify(bkuTransactions));
  }, [bkuTransactions]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.MERGED, JSON.stringify(mergedGroups));
  }, [mergedGroups]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.MODE_RKAS, modeRkas);
  }, [modeRkas]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CASH_DENOM, JSON.stringify(cashDenomination));
  }, [cashDenomination]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.BANK_STMT, JSON.stringify(bankStatementBalance));
  }, [bankStatementBalance]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.BANK_ADJ, JSON.stringify(bankAdjustments));
  }, [bankAdjustments]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ARKAS_STATUS, JSON.stringify(arkasSyncStatus));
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

  const importRkasItems = (items: RKASItem[], replaceAll: boolean = true) => {
    if (replaceAll) {
      setRkasItems(items);
    } else {
      setRkasItems((prev) => [...prev, ...items]);
    }
  };

  const loadSamplePbdData = () => {
    setRaporPendidikanItems(SAMPLE_RAPOR_PENDIDIKAN_PRIORITAS);
    setRapbsSebelumnyaItems(SAMPLE_RAPBS_SEBELUMNYA);
  };

  const applyPbdToRkas = (
    selectedRapor: RaporPendidikanItem[],
    selectedRapbs: RapbsSebelumnyaItem[],
    replaceAll: boolean = true
  ) => {
    const harmonized = sortAndHarmonizeRkas(selectedRapor, selectedRapbs, modeRkas);

    if (replaceAll) {
      setRkasItems(harmonized);
    } else {
      setRkasItems((prev) => [...prev, ...harmonized]);
    }
    setCurrentTab('rkas');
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
    setRkasItems(INITIAL_RKAS_ITEMS);
    setBkuTransactions(INITIAL_BKU_TRANSACTIONS);
    setMergedGroups(INITIAL_MERGED_GROUPS);
    setModeRkas('Murni');
    setCashDenomination(INITIAL_CASH_DENOMINATION);
    setBankStatementBalance(60588800);
    setBankAdjustments([]);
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
        importRkasItems,
        modeRkas,
        setModeRkas,
        raporPendidikanItems,
        setRaporPendidikanItems,
        rapbsSebelumnyaItems,
        setRapbsSebelumnyaItems,
        applyPbdToRkas,
        loadSamplePbdData,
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
