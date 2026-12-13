/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as XLSX from 'xlsx';
import {
  RaporPendidikanItem,
  RapbsSebelumnyaItem,
  JenisDokumenRapor,
  SumberDana
} from '../types';

export interface SheetParseSummary {
  sheetName: string;
  mappedCategory?: JenisDokumenRapor | 'rapbs';
  rowCount: number;
  headerRowIndex: number;
  skipped?: boolean;
  skipReason?: string;
}

export interface RaporParseResult {
  items: RaporPendidikanItem[];
  totalSheetsInFile: number;
  allSheetNames: string[];
  sheetSummaries: SheetParseSummary[];
  fileName: string;
}

export interface RapbsParseResult {
  items: RapbsSebelumnyaItem[];
  totalSheetsInFile: number;
  allSheetNames: string[];
  sheetSummaries: SheetParseSummary[];
  fileName: string;
}

/**
 * Cleanly parses Indonesian/International numbers, currency strings ("Rp 12.500.000", "12,500,000.00")
 */
export function parseSmartNumber(val: unknown, fallback = 0): number {
  if (typeof val === 'number') {
    return isNaN(val) ? fallback : val;
  }
  if (val === null || val === undefined) return fallback;
  let str = String(val).trim();
  if (!str || str === '-' || str.toLowerCase() === 'n/a') return fallback;

  // Remove currency symbols, spaces, and non-numeric chars except . , -
  str = str.replace(/rp\.?/gi, '').replace(/[^\d.,-]/g, '');
  if (!str) return fallback;

  const hasDot = str.includes('.');
  const hasComma = str.includes(',');

  if (hasDot && hasComma) {
    // Compare last occurrence to determine decimal separator
    const lastDot = str.lastIndexOf('.');
    const lastComma = str.lastIndexOf(',');
    if (lastComma > lastDot) {
      // Indonesian format: 12.500.000,50
      str = str.replace(/\./g, '').replace(',', '.');
    } else {
      // English format: 12,500,000.50
      str = str.replace(/,/g, '');
    }
  } else if (hasDot) {
    // If multiple dots (e.g. 12.500.000) or 3 digits after dot (e.g. 500.000) -> thousand separator
    const parts = str.split('.');
    if (parts.length > 2 || (parts.length === 2 && parts[1].length === 3)) {
      str = str.replace(/\./g, '');
    }
  } else if (hasComma) {
    const parts = str.split(',');
    if (parts.length > 2 || (parts.length === 2 && parts[1].length === 3)) {
      str = str.replace(/,/g, '');
    } else {
      str = str.replace(',', '.');
    }
  }

  const parsed = Number(str);
  return isNaN(parsed) ? fallback : parsed;
}

/**
 * Parses indicator score (usually 0 - 100), handling percentage or decimal strings
 */
export function parseSmartScore(val: unknown, fallback = 0): number {
  if (typeof val === 'number') {
    if (isNaN(val)) return fallback;
    // Some Excel sheets format percentages as 0.564 -> convert to 56.4
    if (val > 0 && val <= 1) return Math.round(val * 10000) / 100;
    return Math.round(val * 100) / 100;
  }
  const str = String(val ?? '').trim();
  if (!str || str === '-' || str.toLowerCase() === 'n/a' || str.toLowerCase().includes('tidak tersedia')) {
    return fallback;
  }
  const num = parseSmartNumber(str.replace('%', ''), fallback);
  return num;
}

function normalizeHeaderKey(raw: unknown): string {
  return String(raw ?? '')
    .replace(/\r?\n/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

/**
 * Expands merged cells in a 2D sheet grid so multi-row merged headers and
 * vertically merged Identifikasi / Akar Masalah columns are preserved on every row.
 */
function buildExpandedGrid(worksheet: XLSX.WorkSheet): string[][] {
  const rawGrid: unknown[][] = XLSX.utils.sheet_to_json(worksheet, {
    header: 1,
    defval: '',
    raw: true
  });

  if (!rawGrid || rawGrid.length === 0) return [];

  const grid: string[][] = rawGrid.map((row) =>
    (Array.isArray(row) ? row : []).map((cell) =>
      cell === null || cell === undefined ? '' : String(cell).replace(/\r\n/g, '\n').trim()
    )
  );

  const merges = worksheet['!merges'] || [];
  for (const merge of merges) {
    const topVal = grid[merge.s.r]?.[merge.s.c] ?? '';
    if (!topVal) continue;
    for (let r = merge.s.r; r <= merge.e.r; r++) {
      if (!grid[r]) grid[r] = [];
      for (let c = merge.s.c; c <= merge.e.c; c++) {
        // Fill down vertical merges; only fill across row merges inside probable header rows (first 25 rows)
        if (!grid[r][c] && (c === merge.s.c || r < 25)) {
          grid[r][c] = topVal;
        }
      }
    }
  }

  return grid;
}

interface ExtractedTable {
  headerRowIndex: number;
  headers: string[];
  rows: Record<string, string>[];
}

/**
 * Dynamically scans the top 30 rows of a worksheet to locate the real header row
 * (bypassing title banners, school names, blank lines, and Kemendikbudristek cover info).
 */
function extractTableFromGrid(
  grid: string[][],
  keywords: string[]
): ExtractedTable | null {
  if (grid.length === 0) return null;

  let bestRowIdx = -1;
  let bestScore = -1;

  const scanLimit = Math.min(grid.length, 30);
  for (let r = 0; r < scanLimit; r++) {
    const row = grid[r];
    if (!row || row.length === 0) continue;

    let score = 0;
    let nonEmptyCells = 0;

    for (const cell of row) {
      const norm = normalizeHeaderKey(cell);
      if (!norm) continue;
      nonEmptyCells++;

      // Header cells shouldn't be giant paragraphs
      if (norm.length <= 70) {
        for (const kw of keywords) {
          if (norm === kw) {
            score += 3;
            break;
          } else if (norm.includes(kw)) {
            score += 1.5;
            break;
          }
        }
      }
    }

    // Require at least 2 non-empty cells and positive keyword match
    if (nonEmptyCells >= 2 && score > bestScore) {
      bestScore = score;
      bestRowIdx = r;
    }
  }

  if (bestRowIdx === -1 || bestScore < 2) {
    return null;
  }

  const headerRow = grid[bestRowIdx];
  const headers: string[] = [];
  const seenCounts = new Map<string, number>();

  for (let c = 0; c < headerRow.length; c++) {
    let h = normalizeHeaderKey(headerRow[c]);
    if (!h) {
      h = `__col_${c}`;
    }
    const count = seenCounts.get(h) || 0;
    seenCounts.set(h, count + 1);
    headers.push(count > 0 ? `${h}__${count}` : h);
  }

  const rows: Record<string, string>[] = [];
  for (let r = bestRowIdx + 1; r < grid.length; r++) {
    const row = grid[r];
    if (!row || row.every((c) => !c)) continue;

    const obj: Record<string, string> = {};
    let nonEmptyCount = 0;
    for (let c = 0; c < headers.length; c++) {
      const val = row[c] ?? '';
      obj[headers[c]] = val;
      if (val) nonEmptyCount++;
    }

    if (nonEmptyCount > 0) {
      rows.push(obj);
    }
  }

  return {
    headerRowIndex: bestRowIdx,
    headers,
    rows
  };
}

/**
 * Matches a cell value from a row using prioritized aliases (exact match first, then substring match)
 */
function pickField(row: Record<string, string>, aliases: string[]): string {
  const keys = Object.keys(row);
  for (const alias of aliases) {
    const exact = keys.find((k) => k === alias && row[k]);
    if (exact) return row[exact];
  }
  for (const alias of aliases) {
    const partial = keys.find((k) => k.includes(alias) && row[k]);
    if (partial) return row[partial];
  }
  return '';
}

function isSummaryOrNoiseRow(textValues: string[]): boolean {
  const joined = textValues.join(' ').trim().toLowerCase();
  if (!joined) return true;
  if (/^(total|jumlah|sub\s*total|grand\s*total|catatan|keterangan|sumber\s*data|\*)[:\s]*$/i.test(joined)) {
    return true;
  }
  if (/^(total|jumlah keseluruhan|jumlah pagu|total pagu|total anggaran)\b/i.test(joined)) {
    return true;
  }
  // Row just repeating column numbers like "1 | 2 | 3 | 4 | 5"
  if (textValues.every((v) => !v || /^\d+$/.test(v.trim()))) {
    return true;
  }
  return false;
}

function inferStandarFromText(text: string): { kodeStandar: string; namaStandar: string; kodeKegiatan: string; kodeRekening: string; namaRekening: string } {
  const t = text.toLowerCase();
  if (/honor|gaji|guru non-asn|tendik|pendidik|pelatihan|workshop|mgmp|kombel|iht|kompetensi guru/i.test(t)) {
    const isHonor = /honor|gaji|upah/i.test(t);
    return {
      kodeStandar: '05',
      namaStandar: 'Standar Pendidik dan Tenaga Kependidikan',
      kodeKegiatan: isHonor ? '05.05.01' : '05.02.01',
      kodeRekening: isHonor ? '5.1.02.02.01.0013' : '5.1.02.01.01.0052',
      namaRekening: isHonor ? 'Belanja Jasa Tenaga Pendidikan' : 'Belanja Makanan dan Minuman / Narasumber'
    };
  }
  if (/sarpras|gedung|rehab|bangunan|ruang|laptop|chromebook|proyektor|komputer|meja|kursi|ac|listrik|internet|air/i.test(t)) {
    const isModal = /laptop|chromebook|proyektor|komputer|meja|kursi|ac|pengadaan alat/i.test(t);
    return {
      kodeStandar: '06',
      namaStandar: 'Standar Sarana dan Prasarana',
      kodeKegiatan: isModal ? '06.05.08' : '06.04.01',
      kodeRekening: isModal ? '5.2.02.10.01.0002' : '5.1.02.03.02.0001',
      namaRekening: isModal ? 'Belanja Modal Peralatan Komputer / TIK' : 'Belanja Pemeliharaan Gedung & Daya Jasa'
    };
  }
  if (/asesmen|evaluasi|ujian|anbk|ulangan|rapor/i.test(t)) {
    return {
      kodeStandar: '04',
      namaStandar: 'Standar Penilaian Pendidikan',
      kodeKegiatan: '04.04.01',
      kodeRekening: '5.1.02.01.01.0026',
      namaRekening: 'Belanja Penggandaan / Pelaksanaan Asesmen'
    };
  }
  if (/kurikulum|silabus|modul ajar|p5|projek/i.test(t)) {
    return {
      kodeStandar: '02',
      namaStandar: 'Standar Isi',
      kodeKegiatan: '02.03.01',
      kodeRekening: '5.1.02.01.01.0024',
      namaRekening: 'Belanja Bahan / Penguatan Kurikulum'
    };
  }
  if (/ppdb|manajemen|kepala sekolah|komite|tppk|kekerasan|perundungan|iklim|bos|atk|kantor/i.test(t)) {
    return {
      kodeStandar: '08',
      namaStandar: 'Standar Pengelolaan',
      kodeKegiatan: '08.01.01',
      kodeRekening: '5.1.02.01.01.0024',
      namaRekening: 'Belanja Alat Tulis Kantor & Pengelolaan Sekolah'
    };
  }
  if (/literasi|numerasi|buku|perpustakaan|pembelajaran|ekstrakurikuler|karakter/i.test(t)) {
    return {
      kodeStandar: '03',
      namaStandar: 'Standar Proses',
      kodeKegiatan: '03.02.04',
      kodeRekening: '5.1.02.01.01.0024',
      namaRekening: 'Belanja Buku Bacaan / Media Pembelajaran'
    };
  }
  return {
    kodeStandar: '03',
    namaStandar: 'Standar Proses',
    kodeKegiatan: '03.02.01',
    kodeRekening: '5.1.02.01.01.0024',
    namaRekening: 'Belanja Barang dan Jasa'
  };
}

function parseIndicatorCodeAndName(rawIdentifikasi: string, rawCode: string, fallbackIndex: number): {
  kodeIndikator: string;
  namaIndikator: string;
} {
  const codeTrim = rawCode.trim();
  const identTrim = rawIdentifikasi.trim();

  // Check if Identifikasi contains prefix like "A.1 Kemampuan Literasi" or "D.4 Iklim Keamanan"
  const prefixMatch = identTrim.match(/^([A-E]\.\d+(?:\.\d+)?)\s*[-–:\s]*(.+)$/i);
  if (prefixMatch) {
    return {
      kodeIndikator: codeTrim || prefixMatch[1].toUpperCase(),
      namaIndikator: prefixMatch[2].trim()
    };
  }

  // Check if rawCode itself has code
  if (codeTrim) {
    return {
      kodeIndikator: codeTrim,
      namaIndikator: identTrim || `Indikator ${codeTrim}`
    };
  }

  // Check anywhere inside identTrim
  const insideMatch = identTrim.match(/\b([A-E]\.\d+(?:\.\d+)?)\b/i);
  if (insideMatch) {
    return {
      kodeIndikator: insideMatch[1].toUpperCase(),
      namaIndikator: identTrim
    };
  }

  return {
    kodeIndikator: `IND-${fallbackIndex + 1}`,
    namaIndikator: identTrim || `Indikator ${fallbackIndex + 1}`
  };
}

function classifyRaporCapaian(rawCapaian: string, skor: number): 'Kurang' | 'Sedang' | 'Baik' {
  const c = rawCapaian.toLowerCase();
  if (c.includes('kurang') || c.includes('jauh di bawah') || c.includes('merah') || c.includes('perlu')) {
    return 'Kurang';
  }
  if (c.includes('baik') || c.includes('di atas') || c.includes('hijau') || c.includes('mencapai')) {
    return 'Baik';
  }
  if (c.includes('sedang') || c.includes('cukup') || c.includes('kuning') || c.includes('di bawah')) {
    return 'Sedang';
  }
  if (skor > 0) {
    if (skor >= 68) return 'Baik';
    if (skor >= 50) return 'Sedang';
    return 'Kurang';
  }
  return 'Sedang';
}

function detectRaporSheetCategory(sheetName: string): {
  category: JenisDokumenRapor | null;
  skipReason?: string;
} {
  const s = sheetName.toLowerCase().trim();

  // Explicitly skip guide / instruction / glossary / cover sheets in Kemendikbudristek Rapor Pendidikan
  if (
    s.includes('panduan') ||
    s.includes('petunjuk') ||
    s.includes('daftar isi') ||
    s.includes('cover') ||
    s.includes('glosarium') ||
    s.includes('definisi') ||
    s.includes('cara membaca') ||
    s === 'info'
  ) {
    return { category: null, skipReason: 'Sheet panduan / informasi (bukan tabel data)' };
  }

  // Match the 3 core sheets requested by user:
  // 1. Laporan Rapor
  // 2. Rekom Keseluruhan
  // 3. Rekom Prioritas
  if (s.includes('prioritas') || s.includes('prio')) {
    return { category: 'rekom_prioritas' };
  }
  if (s.includes('keseluruhan') || s.includes('seluruh') || s.includes('semua benahi')) {
    return { category: 'rekom_keseluruhan' };
  }
  if (s.includes('laporan') || s.includes('profil') || s.includes('indikator') || s.includes('capaian')) {
    return { category: 'laporan_rapor' };
  }
  // Fallback if sheet is just named "Rekomendasi" or "Benahi" without Prioritas/Keseluruhan qualifier
  if (s.includes('rekom') || s.includes('benahi') || s.includes('pbd')) {
    return { category: 'rekom_keseluruhan' };
  }
  if (s.includes('rapor')) {
    return { category: 'laporan_rapor' };
  }

  return { category: null, skipReason: 'Nama sheet bukan Laporan Rapor / Rekom Keseluruhan / Rekom Prioritas' };
}

const RAPOR_HEADER_KEYWORDS = [
  'nomor indikator',
  'kode indikator',
  'indikator',
  'identifikasi',
  'akar masalah',
  'sub-indikator',
  'sub indikator',
  'kegiatan benahi',
  'inspirasi benahi',
  'rekomendasi',
  'kegiatan arkas',
  'contoh kegiatan arkas',
  'capaian',
  'label capaian',
  'skor',
  'skor rapor',
  'dimensi',
  'penjelasan implementasi',
  'kode kegiatan',
  'kode rekening',
  'uraian',
  'total anggaran'
];

/**
 * Parses an uploaded Excel file for Rapor Pendidikan, inspecting all sheets and
 * strictly extracting real rows from:
 * - Laporan Rapor
 * - Rekom Keseluruhan
 * - Rekom Prioritas
 */
export async function parseRealRaporExcel(file: File): Promise<RaporParseResult> {
  const data = await file.arrayBuffer();
  const workbook = XLSX.read(data, { type: 'array' });

  const allSheetNames = workbook.SheetNames;
  const totalSheetsInFile = allSheetNames.length;
  const allItems: RaporPendidikanItem[] = [];
  const sheetSummaries: SheetParseSummary[] = [];

  for (const sheetName of allSheetNames) {
    const worksheet = workbook.Sheets[sheetName];
    if (!worksheet) continue;

    const { category, skipReason } = detectRaporSheetCategory(sheetName);

    // If multi-sheet workbook and this sheet doesn't match the 3 target sheets, record as skipped
    if (!category && totalSheetsInFile > 1) {
      sheetSummaries.push({
        sheetName,
        rowCount: 0,
        headerRowIndex: -1,
        skipped: true,
        skipReason
      });
      continue;
    }

    const effectiveDefaultCategory: JenisDokumenRapor = category || 'rekom_prioritas';
    const grid = buildExpandedGrid(worksheet);
    const table = extractTableFromGrid(grid, RAPOR_HEADER_KEYWORDS);

    if (!table || table.rows.length === 0) {
      sheetSummaries.push({
        sheetName,
        mappedCategory: effectiveDefaultCategory,
        rowCount: 0,
        headerRowIndex: -1,
        skipped: true,
        skipReason: 'Tidak ditemukan header tabel Rapor Pendidikan yang valid di sheet ini'
      });
      continue;
    }

    let extractedInSheet = 0;
    let lastIdentifikasi = '';
    let lastAkarMasalah = '';
    let lastKode = '';
    let lastSkor = 0;
    let lastCapaian = '';

    table.rows.forEach((r, rowIdx) => {
      // Allow explicit column override if present (e.g., from SpenjuSPJ template)
      const rowJenisRaw = pickField(r, ['jenis dokumen', 'kategori dokumen', 'tipe dokumen']).toLowerCase();
      let jenisDokumen: JenisDokumenRapor = effectiveDefaultCategory;
      if (rowJenisRaw.includes('laporan')) jenisDokumen = 'laporan_rapor';
      else if (rowJenisRaw.includes('keseluruhan')) jenisDokumen = 'rekom_keseluruhan';
      else if (rowJenisRaw.includes('prioritas')) jenisDokumen = 'rekom_prioritas';

      const rawKode = pickField(r, ['kode indikator', 'nomor indikator', 'no. indikator', 'kode', 'id indikator']);
      let rawIdentifikasi = pickField(r, [
        'nama indikator rapor pendidikan',
        'nama indikator',
        'indikator prioritas',
        'identifikasi',
        'indikator',
        'dimensi'
      ]);
      const subDimensi = pickField(r, ['sub dimensi', 'sub-indikator', 'sub indikator', 'definisi indikator', 'dimensi']);
      let rawAkarMasalah = pickField(r, [
        'identifikasi masalah & akar masalah',
        'akar masalah',
        'masalah',
        'definisi capaian',
        'perubahan skor dari tahun lalu'
      ]);
      const rawBenahi = pickField(r, [
        'inspirasi benahi / rekomendasi pbd',
        'kegiatan benahi',
        'inspirasi benahi',
        'benahi',
        'rekomendasi'
      ]);
      const rawImplementasi = pickField(r, [
        'penjelasan implementasi kegiatan',
        'implementasi kegiatan',
        'penjelasan implementasi',
        'uraian spesifikasi belanja',
        'uraian'
      ]);
      const rawKegiatanArkas = pickField(r, [
        'nama kegiatan arkas',
        'contoh kegiatan arkas',
        'kegiatan arkas',
        'padanan kegiatan arkas',
        'nama kegiatan'
      ]);

      // Skip rows that have no indicator, no benahi, and no kegiatan arkas at all
      if (isSummaryOrNoiseRow([rawKode, rawIdentifikasi, rawAkarMasalah, rawBenahi, rawKegiatanArkas])) {
        return;
      }

      // If row only has 'no' or empty key content, skip
      const hasMainText = Boolean(rawIdentifikasi || rawAkarMasalah || rawBenahi || rawKegiatanArkas);
      if (!hasMainText) return;

      // Carry forward Identifikasi/Akar Masalah for multi-row blocks under the same indicator
      if (rawIdentifikasi) {
        lastIdentifikasi = rawIdentifikasi;
        if (rawKode) lastKode = rawKode;
      } else if (lastIdentifikasi && (rawBenahi || rawKegiatanArkas || rawAkarMasalah)) {
        rawIdentifikasi = lastIdentifikasi;
      }

      if (rawAkarMasalah) {
        lastAkarMasalah = rawAkarMasalah;
      } else if (lastAkarMasalah && (rawBenahi || rawKegiatanArkas)) {
        rawAkarMasalah = lastAkarMasalah;
      }

      const rawSkor = pickField(r, ['skor capaian', 'skor rapor', 'skor 2026', 'skor 2025', 'skor 2024', 'skor', 'nilai']);
      let skor = parseSmartScore(rawSkor, 0);
      if (skor > 0) {
        lastSkor = skor;
      } else if (!rawSkor && lastSkor > 0 && rawIdentifikasi === lastIdentifikasi) {
        skor = lastSkor;
      }

      const rawCapaian = pickField(r, [
        'label capaian',
        'status capaian',
        'capaian',
        'peringkat',
        'kategori capaian'
      ]);
      const capaianStr = rawCapaian || (rawIdentifikasi === lastIdentifikasi ? lastCapaian : '');
      if (rawCapaian) lastCapaian = rawCapaian;
      const capaian = classifyRaporCapaian(capaianStr, skor);

      const { kodeIndikator, namaIndikator } = parseIndicatorCodeAndName(
        rawIdentifikasi,
        rawKode || (rawIdentifikasi === lastIdentifikasi ? lastKode : ''),
        extractedInSheet
      );

      // Extract ARKAS specifics if present in the uploaded file; otherwise infer standard mapping from real activity text
      const combinedActivityText = `${namaIndikator} ${rawBenahi} ${rawKegiatanArkas} ${rawImplementasi}`;
      const inferred = inferStandarFromText(combinedActivityText);

      const kodeStandarRaw = pickField(r, ['kode standar snp arkas', 'kode standar snp', 'kode standar', 'standar snp']);
      const kodeStandar = (kodeStandarRaw.match(/\d{1,2}/)?.[0] || inferred.kodeStandar).padStart(2, '0');
      const namaStandar = pickField(r, ['nama standar']) || inferred.namaStandar;
      const kodeKegiatan = pickField(r, ['kode kegiatan arkas', 'kode kegiatan']) || inferred.kodeKegiatan;
      const namaKegiatan =
        rawKegiatanArkas ||
        rawBenahi ||
        `Tindak Lanjut Peningkatan ${namaIndikator}`;
      const kodeRekening = pickField(r, ['kode rekening belanja', 'kode rekening']) || inferred.kodeRekening;
      const namaRekening = pickField(r, ['nama rekening']) || inferred.namaRekening;
      const uraian =
        rawImplementasi ||
        rawKegiatanArkas ||
        rawBenahi ||
        `Implementasi benahi: ${namaIndikator}`;

      const rawVol = pickField(r, ['volume', 'qty', 'jumlah unit']);
      const volume = Math.max(1, parseSmartNumber(rawVol, 1));
      const satuan = pickField(r, ['satuan']) || 'Paket';

      const rawHarga = pickField(r, ['harga satuan (rp)', 'harga satuan', 'harga']);
      const rawTotal = pickField(r, ['total anggaran (rp)', 'total anggaran', 'total pagu', 'total biaya', 'anggaran', 'pagu', 'biaya', 'nominal']);

      // Preserve REAL uploaded budget numbers; default to 0 (NOT fake 5.000.000) if sheet has no budget column
      let hargaSatuan = parseSmartNumber(rawHarga, 0);
      let total = parseSmartNumber(rawTotal, 0);
      if (total === 0 && hargaSatuan > 0) {
        total = volume * hargaSatuan;
      } else if (hargaSatuan === 0 && total > 0) {
        hargaSatuan = Math.round(total / volume);
      }

      const rawKategori = pickField(r, ['kategori belanja', 'kategori']);
      let kategoriBelanja: 'Belanja Pegawai' | 'Belanja Barang dan Jasa' | 'Belanja Modal' = 'Belanja Barang dan Jasa';
      if (/pegawai|honor/i.test(rawKategori) || kodeRekening.startsWith('5.1.01') || kodeRekening.startsWith('5.1.02.02.01')) {
        kategoriBelanja = 'Belanja Pegawai';
      } else if (/modal|aset/i.test(rawKategori) || kodeRekening.startsWith('5.2')) {
        kategoriBelanja = 'Belanja Modal';
      }

      const half = Math.round(total / 2);
      const distBulan = [0, 0, half, 0, 0, total - half, 0, 0, 0, 0, 0, 0];

      allItems.push({
        id: `RAPOR-REAL-${Date.now()}-${Math.floor(performance.now())}-${Math.random().toString(36).substring(2, 11)}-${sheetName.replace(/\W+/g, '').slice(0, 6)}-${rowIdx}`,
        jenisDokumen,
        kodeIndikator,
        namaIndikator,
        subDimensi: subDimensi || undefined,
        skor,
        capaian,
        akarMasalah: rawAkarMasalah || subDimensi || `Capaian indikator ${namaIndikator}: ${capaianStr || capaian}`,
        inspirasiBenahi: rawBenahi || rawImplementasi || rawKegiatanArkas || `Penguatan mutu pada indikator ${namaIndikator}`,
        kegiatanArkas: {
          kodeStandar,
          namaStandar,
          kodeKegiatan,
          namaKegiatan,
          kodeRekening,
          namaRekening,
          uraian,
          volume,
          satuan,
          hargaSatuan,
          total,
          kategoriBelanja,
          distribusiBulan: distBulan
        },
        isSelected: jenisDokumen === 'rekom_prioritas'
      });

      extractedInSheet++;
    });

    sheetSummaries.push({
      sheetName,
      mappedCategory: effectiveDefaultCategory,
      rowCount: extractedInSheet,
      headerRowIndex: table.headerRowIndex + 1,
      skipped: extractedInSheet === 0,
      skipReason: extractedInSheet === 0 ? 'Tabel ditemukan tetapi tidak ada baris data yang terbaca' : undefined
    });
  }

  if (allItems.length === 0) {
    throw new Error(
      `Tidak ada baris data valid dari file "${file.name}". Sheet ditemukan (${totalSheetsInFile}): ${allSheetNames.join(', ')}. Pastikan ada sheet Laporan Rapor, Rekom Keseluruhan, atau Rekom Prioritas yang berisi tabel.`
    );
  }

  return {
    items: allItems,
    totalSheetsInFile,
    allSheetNames,
    sheetSummaries,
    fileName: file.name
  };
}

const RAPBS_HEADER_KEYWORDS = [
  'pos belanja',
  'nama pos',
  'kode standar',
  'kode kegiatan',
  'nama kegiatan',
  'kegiatan',
  'kode rekening',
  'nama rekening',
  'rekening',
  'uraian',
  'rincian belanja',
  'nama barang',
  'volume',
  'satuan',
  'harga satuan',
  'harga',
  'total pagu',
  'total anggaran',
  'total',
  'jumlah',
  'anggaran',
  'pagu',
  'sumber dana',
  'kategori belanja'
];

/**
 * Parses an uploaded Excel file for RAPBS / RKAS Tahun Sebelumnya with dynamic header detection
 * across sheets, preserving 100% real uploaded line items and amounts.
 */
export async function parseRealRapbsExcel(file: File): Promise<RapbsParseResult> {
  const data = await file.arrayBuffer();
  const workbook = XLSX.read(data, { type: 'array' });

  const allSheetNames = workbook.SheetNames;
  const totalSheetsInFile = allSheetNames.length;
  const allItems: RapbsSebelumnyaItem[] = [];
  const sheetSummaries: SheetParseSummary[] = [];

  for (const sheetName of allSheetNames) {
    const worksheet = workbook.Sheets[sheetName];
    if (!worksheet) continue;

    const lowerSheet = sheetName.toLowerCase();
    if (
      totalSheetsInFile > 1 &&
      (lowerSheet.includes('panduan') ||
        lowerSheet.includes('cover') ||
        lowerSheet.includes('petunjuk') ||
        lowerSheet.includes('pengesahan') ||
        lowerSheet.includes('ttd'))
    ) {
      sheetSummaries.push({
        sheetName,
        rowCount: 0,
        headerRowIndex: -1,
        skipped: true,
        skipReason: 'Sheet sampul / pengesahan'
      });
      continue;
    }

    const grid = buildExpandedGrid(worksheet);
    const table = extractTableFromGrid(grid, RAPBS_HEADER_KEYWORDS);

    if (!table || table.rows.length === 0) {
      sheetSummaries.push({
        sheetName,
        mappedCategory: 'rapbs',
        rowCount: 0,
        headerRowIndex: -1,
        skipped: true,
        skipReason: 'Tidak ditemukan header tabel RAPBS / RKAS pada sheet ini'
      });
      continue;
    }

    let extractedInSheet = 0;
    let lastKegiatan = '';
    let lastKodeKegiatan = '';
    let lastStandar = '';

    table.rows.forEach((r, idx) => {
      const rawPos = pickField(r, ['pos belanja rutin sekolah', 'pos belanja', 'nama pos', 'komponen', 'program']);
      const rawKegiatan = pickField(r, ['nama kegiatan', 'kegiatan', 'sub kegiatan']);
      const rawUraian = pickField(r, [
        'uraian rincian belanja',
        'uraian kegiatan',
        'uraian belanja',
        'uraian',
        'nama barang/jasa',
        'nama barang',
        'spesifikasi',
        'rincian'
      ]);
      const rawKodeKegiatan = pickField(r, ['kode kegiatan arkas', 'kode kegiatan', 'kd kegiatan']);
      const rawKodeRekening = pickField(r, ['kode rekening belanja', 'kode rekening', 'kd rekening', 'rekening']);
      const rawNamaRekening = pickField(r, ['nama rekening', 'jenis belanja']);

      if (isSummaryOrNoiseRow([rawPos, rawKegiatan, rawUraian, rawKodeKegiatan, rawKodeRekening])) {
        return;
      }

      if (!rawPos && !rawKegiatan && !rawUraian) {
        return;
      }

      const rawTotal = pickField(r, [
        'total pagu (rp)',
        'total anggaran (rp)',
        'total pagu',
        'total anggaran',
        'jumlah (rp)',
        'jumlah anggaran',
        'pagu anggaran',
        'total',
        'anggaran',
        'pagu',
        'jumlah'
      ]);
      const rawHarga = pickField(r, ['harga satuan (rp)', 'harga satuan', 'harga', 'tarif']);
      const rawVol = pickField(r, ['volume', 'vol', 'qty', 'banyaknya']);

      const volume = Math.max(1, parseSmartNumber(rawVol, 1));
      let hargaSatuan = parseSmartNumber(rawHarga, 0);
      let total = parseSmartNumber(rawTotal, 0);

      if (total === 0 && hargaSatuan > 0) {
        total = volume * hargaSatuan;
      } else if (hargaSatuan === 0 && total > 0) {
        hargaSatuan = Math.round(total / volume);
      }

      // If this row is only a section header without any uraian and zero total, remember context and skip
      if (total === 0 && !rawUraian && (rawKegiatan || rawKodeKegiatan)) {
        if (rawKegiatan) lastKegiatan = rawKegiatan;
        if (rawKodeKegiatan) lastKodeKegiatan = rawKodeKegiatan;
        return;
      }

      if (rawKegiatan) lastKegiatan = rawKegiatan;
      if (rawKodeKegiatan) lastKodeKegiatan = rawKodeKegiatan;

      const tahunRaw = parseSmartNumber(pickField(r, ['tahun anggaran', 'tahun']), 2025);
      const tahun = tahunRaw >= 2000 && tahunRaw <= 2100 ? tahunRaw : 2025;

      const effectiveText = `${rawPos} ${rawKegiatan || lastKegiatan} ${rawUraian}`;
      const inferred = inferStandarFromText(effectiveText);

      const kodeStandarRaw = pickField(r, ['kode standar snp', 'kode standar', 'standar']);
      const kodeStandarFromKeg = (rawKodeKegiatan || lastKodeKegiatan).split('.')[0];
      const kodeStandar = (
        kodeStandarRaw.match(/\d{1,2}/)?.[0] ||
        (kodeStandarFromKeg && /^\d{1,2}$/.test(kodeStandarFromKeg) ? kodeStandarFromKeg : '') ||
        lastStandar ||
        inferred.kodeStandar
      ).padStart(2, '0');
      lastStandar = kodeStandar;

      const namaStandar = pickField(r, ['nama standar']) || inferred.namaStandar;
      const kodeKegiatan = rawKodeKegiatan || lastKodeKegiatan || inferred.kodeKegiatan;
      const namaKegiatan = rawKegiatan || lastKegiatan || rawPos || rawUraian;
      const posBelanja = rawPos || rawKegiatan || rawUraian || `Pos Belanja ${extractedInSheet + 1}`;
      const kodeRekening = rawKodeRekening || inferred.kodeRekening;
      const namaRekening = rawNamaRekening || inferred.namaRekening;
      const uraian = rawUraian || rawPos || namaKegiatan;
      const satuan = pickField(r, ['satuan', 'unit']) || 'Paket';

      const rawKategori = pickField(r, ['kategori belanja', 'kategori', 'jenis belanja']);
      let kategoriBelanja: 'Belanja Pegawai' | 'Belanja Barang dan Jasa' | 'Belanja Modal' = 'Belanja Barang dan Jasa';
      if (
        /pegawai|honor|gaji/i.test(rawKategori) ||
        kodeRekening.startsWith('5.1.01') ||
        kodeRekening.startsWith('5.1.02.02.01') ||
        /honorarium|gaji guru|honor guru|honor tendik/i.test(effectiveText)
      ) {
        kategoriBelanja = 'Belanja Pegawai';
      } else if (/modal|aset/i.test(rawKategori) || kodeRekening.startsWith('5.2')) {
        kategoriBelanja = 'Belanja Modal';
      }

      const rawSumber = pickField(r, ['sumber dana', 'sumber']);
      let sumberDana: SumberDana = 'BOS Reguler';
      if (/kinerja/i.test(rawSumber)) sumberDana = 'BOS Kinerja';
      else if (/afirmasi/i.test(rawSumber)) sumberDana = 'BOS Afirmasi';
      else if (/silpa/i.test(rawSumber)) sumberDana = 'SiLPA BOS';

      // Extract real monthly distribution if Jan..Des or TW1..TW4 columns exist
      const monthNames = ['jan', 'feb', 'mar', 'apr', 'mei', 'jun', 'jul', 'agu', 'sep', 'okt', 'nov', 'des'];
      const hasMonthlyCols = monthNames.some((m) => Object.keys(r).some((k) => k === m || k.startsWith(m)));
      let distBulan: number[];
      if (hasMonthlyCols) {
        distBulan = monthNames.map((m) => parseSmartNumber(pickField(r, [m]), 0));
        const sumMonths = distBulan.reduce((a, b) => a + b, 0);
        if (sumMonths === 0 && total > 0) {
          const perBulan = Math.round(total / 12);
          distBulan = [
            perBulan, perBulan, perBulan, perBulan, perBulan, perBulan,
            perBulan, perBulan, perBulan, perBulan, perBulan, total - perBulan * 11
          ];
        }
      } else {
        const perBulan = Math.round(total / 12);
        distBulan = [
          perBulan, perBulan, perBulan, perBulan, perBulan, perBulan,
          perBulan, perBulan, perBulan, perBulan, perBulan, total - perBulan * 11
        ];
      }

      allItems.push({
        id: `RAPBS-REAL-${Date.now()}-${Math.floor(performance.now())}-${Math.random().toString(36).substring(2, 11)}-${sheetName.replace(/\W+/g, '').slice(0, 6)}-${idx}`,
        tahun,
        posBelanja,
        kodeStandar,
        namaStandar,
        kodeKegiatan,
        namaKegiatan,
        kodeRekening,
        namaRekening,
        uraian,
        volume,
        satuan,
        hargaSatuan,
        total,
        kategoriBelanja,
        sumberDana,
        distribusiBulan: distBulan,
        penyesuaianPersen: 0,
        isSelected: true
      });

      extractedInSheet++;
    });

    sheetSummaries.push({
      sheetName,
      mappedCategory: 'rapbs',
      rowCount: extractedInSheet,
      headerRowIndex: table.headerRowIndex + 1,
      skipped: extractedInSheet === 0,
      skipReason: extractedInSheet === 0 ? 'Tabel ditemukan tetapi tidak ada baris belanja valid' : undefined
    });
  }

  if (allItems.length === 0) {
    throw new Error(
      `Tidak ada rincian anggaran RAPBS yang terbaca dari file "${file.name}". Sheet ditemukan (${totalSheetsInFile}): ${allSheetNames.join(', ')}. Pastikan file memuat kolom Pos/Kegiatan/Uraian dan Nominal.`
    );
  }

  return {
    items: allItems,
    totalSheetsInFile,
    allSheetNames,
    sheetSummaries,
    fileName: file.name
  };
}

/**
 * Pure TypeScript ZIP reader using browser native DecompressionStream('deflate-raw')
 * to extract word/document.xml cleanly from modern compressed .docx files.
 */
async function readZipEntryText(buffer: ArrayBuffer, targetEntryName: string): Promise<string> {
  const bytes = new Uint8Array(buffer);
  const view = new DataView(buffer);
  let offset = 0;

  while (offset + 30 <= bytes.length) {
    // Local file header signature: 0x04034b50
    const sig = view.getUint32(offset, true);
    if (sig !== 0x04034b50) {
      // Search forward if needed or stop
      const nextIdx = bytes.indexOf(0x50, offset + 1);
      if (nextIdx === -1) break;
      offset = nextIdx;
      continue;
    }

    const compressionMethod = view.getUint16(offset + 8, true);
    const compressedSize = view.getUint32(offset + 18, true);
    const fileNameLen = view.getUint16(offset + 26, true);
    const extraFieldLen = view.getUint16(offset + 28, true);

    const nameStart = offset + 30;
    const nameEnd = nameStart + fileNameLen;
    if (nameEnd > bytes.length) break;

    const entryName = new TextDecoder().decode(bytes.slice(nameStart, nameEnd));
    const dataStart = nameEnd + extraFieldLen;

    // Note: if bit 3 of flags is set, compressedSize might be 0 until data descriptor.
    // Find next PK header if compressedSize is 0.
    let actualSize = compressedSize;
    if (actualSize === 0 && compressionMethod !== 0) {
      let scan = dataStart;
      while (scan + 4 <= bytes.length) {
        if (view.getUint32(scan, true) === 0x08074b50 || view.getUint32(scan, true) === 0x04034b50 || view.getUint32(scan, true) === 0x02014b50) {
          break;
        }
        scan++;
      }
      actualSize = scan - dataStart;
    }

    const dataEnd = Math.min(dataStart + actualSize, bytes.length);

    if (entryName === targetEntryName) {
      const slice = bytes.slice(dataStart, dataEnd);
      if (compressionMethod === 0) {
        return new TextDecoder('utf-8').decode(slice);
      } else if (compressionMethod === 8 && typeof DecompressionStream !== 'undefined') {
        const ds = new DecompressionStream('deflate-raw');
        const writer = ds.writable.getWriter();
        writer.write(slice);
        writer.close();
        const decompressed = await new Response(ds.readable).arrayBuffer();
        return new TextDecoder('utf-8').decode(decompressed);
      }
    }

    offset = dataEnd > offset ? dataEnd : offset + 4;
  }

  return '';
}

/**
 * Extracts structured lines/tables from Word (.docx) preserving rows & cells
 */
export async function extractStructuredTextFromDocx(buffer: ArrayBuffer): Promise<string> {
  let xml = '';
  try {
    xml = await readZipEntryText(buffer, 'word/document.xml');
  } catch (err) {
    console.warn('ZIP XML extraction failed:', err);
  }

  if (!xml) {
    // Fallback for uncompressed XML/DOC
    const decoded = new TextDecoder('utf-8', { fatal: false }).decode(new Uint8Array(buffer));
    if (decoded.includes('<w:t')) {
      xml = decoded;
    }
  }

  if (!xml) return '';

  // Convert Word table rows (<w:tr>) -> newline, cells (<w:tc>) -> tab, paragraphs (<w:p>) -> newline
  const structured = xml
    .replace(/<\/w:tr>/g, '\n')
    .replace(/<\/w:tc>/g, '\t')
    .replace(/<\/w:p>/g, '\n')
    .replace(/<w:tab\s*\/>/g, '\t')
    .replace(/<w:br\s*\/>/g, '\n')
    .replace(/<[^>]+>/g, '');

  // Decode common XML entities & clean extra whitespace per line
  return structured
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .split('\n')
    .map((line) => line.replace(/[ \t]+/g, ' ').trim())
    .filter(Boolean)
    .join('\n');
}

/**
 * Extracts text from PDF uncompressed or FlateDecode streams using native DecompressionStream
 */
export async function extractStructuredTextFromPdf(buffer: ArrayBuffer): Promise<string> {
  const bytes = new Uint8Array(buffer);
  const rawLatin1 = new TextDecoder('latin1').decode(bytes);
  const extractedChunks: string[] = [];

  const extractPdfOperators = (streamText: string) => {
    // Match text operators inside (...) Tj and [...] TJ
    const tjMatches = streamText.match(/\(([^()\\]*(?:\\.[^()\\]*)*)\)\s*Tj/g) || [];
    for (const m of tjMatches) {
      const inner = m.slice(1, m.lastIndexOf(')'));
      const clean = inner
        .replace(/\\n/g, '\n')
        .replace(/\\r/g, '')
        .replace(/\\t/g, ' ')
        .replace(/\\\(/g, '(')
        .replace(/\\\)/g, ')')
        .replace(/\\\\/g, '\\');
      if (clean.trim()) extractedChunks.push(clean);
    }

    const tjArrayMatches = streamText.match(/\[(.*?)\]\s*TJ/gs) || [];
    for (const arr of tjArrayMatches) {
      const parts = arr.match(/\(([^()\\]*(?:\\.[^()\\]*)*)\)/g) || [];
      const line = parts
        .map((p) =>
          p
            .slice(1, -1)
            .replace(/\\\(/g, '(')
            .replace(/\\\)/g, ')')
            .replace(/\\\\/g, '\\')
        )
        .join('');
      if (line.trim()) extractedChunks.push(line);
    }

    if (tjMatches.length > 0 || tjArrayMatches.length > 0) {
      extractedChunks.push('\n');
    }
  };

  // Scan PDF stream ... endstream blocks
  let searchPos = 0;
  while (true) {
    const streamIdx = rawLatin1.indexOf('stream', searchPos);
    if (streamIdx === -1) break;
    let dataStart = streamIdx + 6;
    if (rawLatin1[dataStart] === '\r') dataStart++;
    if (rawLatin1[dataStart] === '\n') dataStart++;

    const endStreamIdx = rawLatin1.indexOf('endstream', dataStart);
    if (endStreamIdx === -1) break;

    const dictWindow = rawLatin1.slice(Math.max(0, streamIdx - 250), streamIdx);
    const streamBytes = bytes.slice(dataStart, endStreamIdx);

    if (dictWindow.includes('FlateDecode') && typeof DecompressionStream !== 'undefined') {
      try {
        const ds = new DecompressionStream('deflate');
        const writer = ds.writable.getWriter();
        writer.write(streamBytes);
        writer.close();
        const out = await new Response(ds.readable).arrayBuffer();
        const decoded = new TextDecoder('latin1').decode(out);
        if (decoded.includes('Tj') || decoded.includes('TJ')) {
          extractPdfOperators(decoded);
        }
      } catch {
        // Ignore non-standard zlib chunks
      }
    } else {
      const decoded = rawLatin1.slice(dataStart, endStreamIdx);
      if (decoded.includes('Tj') || decoded.includes('TJ')) {
        extractPdfOperators(decoded);
      }
    }

    searchPos = endStreamIdx + 9;
  }

  return extractedChunks.join(' ').replace(/\s*\n\s*/g, '\n').trim();
}
