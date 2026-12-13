/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export const STORAGE_KEYS = {
  PROFILE: 'spenjuspj_profile_v3',
  RKAS: 'spenjuspj_rkas_v3',
  KONSEP_RKAS: 'spenjuspj_konsep_rkas_v3',
  BKU: 'spenjuspj_bku_v3',
  MERGED: 'spenjuspj_merged_v3',
  MODE_RKAS: 'spenjuspj_mode_rkas_v3',
  CASH_DENOM: 'spenjuspj_cash_denom_v3',
  BANK_STMT: 'spenjuspj_bank_stmt_v3',
  BANK_ADJ: 'spenjuspj_bank_adj_v3',
  ARKAS_STATUS: 'spenjuspj_arkas_status_v3',
  RAPOR_ITEMS: 'spenjuspj_rapor_items_v3',
  RAPBS_ITEMS: 'spenjuspj_rapbs_items_v3'
} as const;

/**
 * Remove obsolete keys from earlier versions or orphaned storage entries.
 */
export function cleanupObsoleteStorage(activeKeys: string[] = Object.values(STORAGE_KEYS)): void {
  if (typeof window === 'undefined' || !window.localStorage) return;

  try {
    const activeSet = new Set(activeKeys);
    const toRemove: string[] = [];

    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key) {
        // Clear old app versions (e.g. spenjuspj_*_v1, spenjuspj_*_v2)
        if (key.startsWith('spenjuspj_') && !activeSet.has(key)) {
          toRemove.push(key);
        }
      }
    }

    toRemove.forEach((k) => {
      try {
        localStorage.removeItem(k);
      } catch {
        // ignore
      }
    });
  } catch (err) {
    console.warn('[storage] Error during obsolete storage cleanup:', err);
  }
}

/**
 * Safely retrieves and parses an item from localStorage.
 */
export function safeGetStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined' || !window.localStorage) {
    return fallback;
  }

  try {
    const raw = localStorage.getItem(key);
    if (raw === null || raw === undefined) {
      return fallback;
    }
    return JSON.parse(raw) as T;
  } catch (err) {
    console.warn(`[storage] Could not read/parse key "${key}" from localStorage:`, err);
    return fallback;
  }
}

/**
 * Safely writes an item to localStorage with automatic QuotaExceededError handling.
 * Never throws an uncaught exception, ensuring React tree stability.
 */
export function safeSetStorage(
  key: string,
  value: unknown,
  activeKeys: string[] = Object.values(STORAGE_KEYS)
): boolean {
  if (typeof window === 'undefined' || !window.localStorage) {
    return false;
  }

  const serialize = (val: unknown): string => {
    return typeof val === 'string' ? val : JSON.stringify(val);
  };

  try {
    const payload = serialize(value);
    localStorage.setItem(key, payload);
    return true;
  } catch (err: any) {
    const isQuotaExceeded =
      err?.name === 'QuotaExceededError' ||
      err?.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
      err?.code === 22 ||
      err?.code === 1014 ||
      (typeof err?.message === 'string' && err.message.toLowerCase().includes('quota'));

    if (isQuotaExceeded) {
      console.warn(`[storage] Storage quota exceeded while writing "${key}". Initiating defensive cleanup...`);

      try {
        // Step 1: Clean all obsolete and non-active keys
        cleanupObsoleteStorage(activeKeys);

        // Try writing again
        const payload = serialize(value);
        localStorage.setItem(key, payload);
        console.info(`[storage] Successfully saved "${key}" after initial cleanup.`);
        return true;
      } catch (retryErr: any) {
        // Step 2: If it's a large working array (like RAPBS or Rapor items), attempt to compact or trim
        if (Array.isArray(value) && (key === STORAGE_KEYS.RAPBS_ITEMS || key === STORAGE_KEYS.RAPOR_ITEMS)) {
          try {
            // Keep up to 50 latest items to avoid exceeding quota
            const compacted = value.slice(0, 50);
            localStorage.setItem(key, serialize(compacted));
            console.warn(`[storage] Saved compacted version (${compacted.length} items) for "${key}".`);
            return true;
          } catch (compactErr) {
            console.warn(`[storage] Compaction still exceeded quota for "${key}". Retaining full state in-memory.`);
          }
        }

        // Step 3: Gracefully fail the localStorage write without throwing.
        // Component state in React remains completely functional and untouched in memory.
        console.warn(`[storage] Quota exceeded for "${key}". Preserving live state in memory.`);
        return false;
      }
    }

    console.warn(`[storage] Unexpected error saving "${key}" to localStorage:`, err);
    return false;
  }
}

/**
 * Safely removes an item from localStorage.
 */
export function safeRemoveStorage(key: string): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    localStorage.removeItem(key);
  } catch (err) {
    console.warn(`[storage] Error removing "${key}" from localStorage:`, err);
  }
}
