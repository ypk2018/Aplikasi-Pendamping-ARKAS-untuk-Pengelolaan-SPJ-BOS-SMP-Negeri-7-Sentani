/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { RaporPendidikanItem, RapbsSebelumnyaItem, RKASItem, ModeRKAS, JenisDokumenRapor } from '../types';
import * as XLSX from 'xlsx';
import {
  parseRealRaporExcel,
  parseRealRapbsExcel,
  extractStructuredTextFromDocx,
  extractStructuredTextFromPdf,
  parseSmartNumber,
  RaporParseResult,
  RapbsParseResult
} from '../utils/documentParser';

export type { RaporParseResult, RapbsParseResult };

export const SAMPLE_RAPOR_PENDIDIKAN_SEMUA: RaporPendidikanItem[] = [];

export const SAMPLE_RAPOR_PENDIDIKAN_PRIORITAS: RaporPendidikanItem[] = [];

export const SAMPLE_RAPBS_SEBELUMNYA: RapbsSebelumnyaItem[] = [];

/**
 * Downloads blank official Excel template for Rapor Pendidikan (3 sheets: Laporan Rapor, Rekom Keseluruhan, Rekom Prioritas)
 */
export function downloadTemplateRaporPendidikan(): void {
  const wb = XLSX.utils.book_new();
  const emptyRow = [
    {
      'No': '',
      'Jenis Dokumen': '',
      'Kode Indikator': '',
      'Nama Indikator Rapor Pendidikan': '',
      'Sub Dimensi': '',
      'Skor Capaian': '',
      'Label Capaian (Kurang/Sedang/Baik)': '',
      'Identifikasi Masalah & Akar Masalah': '',
      'Inspirasi Benahi / Rekomendasi PBD': '',
      'Kode Standar SNP ARKAS': '',
      'Kode Kegiatan ARKAS': '',
      'Nama Kegiatan ARKAS': '',
      'Kode Rekening Belanja': '',
      'Nama Rekening': '',
      'Uraian Spesifikasi Belanja': '',
      'Volume': '',
      'Satuan': '',
      'Harga Satuan (Rp)': '',
      'Total Anggaran (Rp)': '',
      'Kategori Belanja': ''
    }
  ];

  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(emptyRow), '1_Laporan_Rapor');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(emptyRow), '2_Rekom_Keseluruhan');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(emptyRow), '3_Rekom_Prioritas');

  XLSX.writeFile(wb, 'Format_Rapor_Pendidikan_Laporan_RekomKeseluruhan_Prioritas.xlsx');
}

/**
 * Downloads blank official Excel template for RAPBS Tahun Sebelumnya
 */
export function downloadTemplateRapbsSebelumnya(): void {
  const emptyRow = [
    {
      'No': '',
      'Tahun Anggaran': '',
      'Pos Belanja Rutin Sekolah': '',
      'Kode Standar SNP': '',
      'Kode Kegiatan ARKAS': '',
      'Nama Kegiatan': '',
      'Kode Rekening Belanja': '',
      'Nama Rekening': '',
      'Uraian Rincian Belanja': '',
      'Volume': '',
      'Satuan': '',
      'Harga Satuan (Rp)': '',
      'Total Pagu (Rp)': '',
      'Kategori Belanja': '',
      'Sumber Dana': ''
    }
  ];

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(emptyRow);
  XLSX.utils.book_append_sheet(wb, ws, 'RAPBS_Tahun_Sebelumnya');
  XLSX.writeFile(wb, 'Template_RAPBS_Tahun_Sebelumnya.xlsx');
}

/**
 * Parses user-uploaded Excel file for Rapor Pendidikan supporting multi-sheets
 * (Laporan Rapor, Rekomendasi Keseluruhan, Rekomendasi Prioritas)
 */
export async function parseRaporExcelFile(file: File): Promise<RaporPendidikanItem[]> {
  const result = await parseRealRaporExcel(file);
  return result.items;
}

/**
 * Sorts and harmonizes selected Rapor Pendidikan and RAPBS Sebelumnya into structured RKAS items
 * strictly ordered by SNP Standar (01 - 08), Kegiatan Code, and Rekening Code.
 */
export function sortAndHarmonizeRkas(
  selectedRapor: RaporPendidikanItem[],
  selectedRapbs: RapbsSebelumnyaItem[],
  modeRkas: ModeRKAS = 'Murni',
  targetPagu?: number
): RKASItem[] {
  const items: RKASItem[] = [];

  // 1. Convert RAPBS Rutin
  selectedRapbs.forEach((item, idx) => {
    const factor = 1 + (item.penyesuaianPersen || 0) / 100;
    const adjustedHarga = Math.round(item.hargaSatuan * factor);
    const adjustedTotal = Math.round(item.total * factor);
    const adjustedDist = item.distribusiBulan.map((val) => Math.round(val * factor));

    items.push({
      id: `RKAS-RAPBS-${Date.now()}-${Math.floor(performance.now())}-${Math.random().toString(36).substring(2, 11)}-${idx + 1}`,
      kodeStandar: item.kodeStandar.padStart(2, '0'),
      namaStandar: item.namaStandar,
      kodeKegiatan: item.kodeKegiatan,
      namaKegiatan: `[RAPBS Rutin] ${item.namaKegiatan}`,
      kodeRekening: item.kodeRekening,
      namaRekening: item.namaRekening,
      uraian: item.uraian,
      volume: item.volume,
      satuan: item.satuan,
      hargaSatuan: adjustedHarga,
      total: adjustedTotal,
      distribusiBulan: adjustedDist,
      sumberDana: item.sumberDana || 'BOS Reguler',
      kategoriBelanja: item.kategoriBelanja,
      version: modeRkas
    });
  });

  // 2. Convert Rapor items
  selectedRapor.forEach((item, idx) => {
    const arkas = item.kegiatanArkas;
    let labelSumber = '[Rapor Mutu]';
    if (item.jenisDokumen === 'laporan_rapor') {
      labelSumber = `[Laporan Rapor ${item.kodeIndikator}]`;
    } else if (item.jenisDokumen === 'rekom_keseluruhan') {
      labelSumber = `[Rekom Keseluruhan ${item.kodeIndikator}]`;
    } else if (item.jenisDokumen === 'rekom_prioritas') {
      labelSumber = `[Rekom Prioritas ${item.kodeIndikator}]`;
    }

    items.push({
      id: `RKAS-PBD-${Date.now()}-${Math.floor(performance.now())}-${Math.random().toString(36).substring(2, 11)}-${idx + 1}`,
      kodeStandar: arkas.kodeStandar.padStart(2, '0'),
      namaStandar: arkas.namaStandar,
      kodeKegiatan: arkas.kodeKegiatan,
      namaKegiatan: `${labelSumber} ${arkas.namaKegiatan}`,
      kodeRekening: arkas.kodeRekening,
      namaRekening: arkas.namaRekening,
      uraian: arkas.uraian,
      volume: arkas.volume,
      satuan: arkas.satuan,
      hargaSatuan: arkas.hargaSatuan,
      total: arkas.total,
      distribusiBulan: arkas.distribusiBulan,
      sumberDana: 'BOS Reguler',
      kategoriBelanja: arkas.kategoriBelanja,
      version: modeRkas
    });
  });

  // 3. Proportional Scaling to Match Pagu Anggaran 1 Tahun exactly
  if (targetPagu && targetPagu > 0 && items.length > 0) {
    const rawSum = items.reduce((sum, i) => sum + i.total, 0);
    if (rawSum > 0) {
      const scaleFactor = targetPagu / rawSum;
      let allocatedSum = 0;

      items.forEach((item, i) => {
        if (i === items.length - 1) {
          item.total = Math.max(0, targetPagu - allocatedSum);
        } else {
          item.total = Math.round(item.total * scaleFactor);
          allocatedSum += item.total;
        }
        item.hargaSatuan = Math.round(item.total / Math.max(1, item.volume));
        const monthSum = item.distribusiBulan.reduce((s, v) => s + v, 0);
        if (monthSum > 0) {
          const mFactor = item.total / monthSum;
          let mAlloc = 0;
          item.distribusiBulan = item.distribusiBulan.map((val, mi) => {
            if (mi === 11) {
              return Math.max(0, item.total - mAlloc);
            }
            const mv = Math.round(val * mFactor);
            mAlloc += mv;
            return mv;
          });
        } else {
          const perBulan = Math.round(item.total / 12);
          item.distribusiBulan = [
            perBulan, perBulan, perBulan, perBulan, perBulan, perBulan,
            perBulan, perBulan, perBulan, perBulan, perBulan, item.total - perBulan * 11
          ];
        }
      });
    }
  }

  // 4. Sort strictly by Standar SNP (01 to 08), then Kegiatan code, then Rekening
  items.sort((a, b) => {
    if (a.kodeStandar !== b.kodeStandar) {
      return a.kodeStandar.localeCompare(b.kodeStandar);
    }
    if (a.kodeKegiatan !== b.kodeKegiatan) {
      return a.kodeKegiatan.localeCompare(b.kodeKegiatan);
    }
    return a.kodeRekening.localeCompare(b.kodeRekening);
  });

  return items;
}

/**
 * Parses user-uploaded Excel file for RAPBS Tahun Sebelumnya
 */
export async function parseRapbsExcelFile(file: File): Promise<RapbsSebelumnyaItem[]> {
  const result = await parseRealRapbsExcel(file);
  return result.items;
}

/**
 * Parses pasted text or Word/PDF extracted lines into real Rapor Pendidikan items
 */
export function parsePastedTextRapor(text: string): RaporPendidikanItem[] {
  if (!text || text.trim().length === 0) {
    throw new Error('Teks yang ditempel kosong.');
  }

  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 3);

  const items: RaporPendidikanItem[] = [];
  let currentJenis: JenisDokumenRapor = 'rekom_prioritas';

  lines.forEach((line, idx) => {
    const lower = line.toLowerCase();
    // Detect section headers in pasted or Word/PDF documents
    if (lower.includes('laporan rapor') && line.length < 60) {
      currentJenis = 'laporan_rapor';
      return;
    }
    if ((lower.includes('rekomendasi keseluruhan') || lower.includes('rekom keseluruhan')) && line.length < 60) {
      currentJenis = 'rekom_keseluruhan';
      return;
    }
    if ((lower.includes('rekomendasi prioritas') || lower.includes('rekom prioritas')) && line.length < 60) {
      currentJenis = 'rekom_prioritas';
      return;
    }

    // Split by tab or pipe if tabular copy-paste from Excel / Word table
    const cols = line.includes('\t')
      ? line.split('\t').map((c) => c.trim()).filter(Boolean)
      : line.includes('|')
      ? line.split('|').map((c) => c.trim()).filter(Boolean)
      : [line];

    // Skip likely header line
    if (
      cols.length > 1 &&
      /^(no|kode|indikator|identifikasi)$/i.test(cols[0]) &&
      /(capaian|skor|akar masalah|benahi)/i.test(line)
    ) {
      return;
    }

    const match = line.match(/\b([A-E]\.\d+(?:\.\d+)?)\b/i);
    const kodeIndikator = match ? match[1].toUpperCase() : `IND-${items.length + 1}`;

    let namaIndikator = cols[0] && cols[0].length > 3 ? cols[0] : line.slice(0, 70);
    if (cols.length >= 2 && /^\d+$/.test(cols[0])) {
      namaIndikator = cols[1];
    }

    // Extract score (0-100) if present
    let skor = 0;
    const scoreMatch = line.match(/skor\s*[:=]?\s*(\d{1,3}(?:[.,]\d{1,2})?)/i);
    if (scoreMatch) {
      skor = parseSmartNumber(scoreMatch[1], 0);
    }

    // Extract budget only if explicitly present (e.g. Rp 12.500.000 or >= 50.000)
    const moneyMatches = line.match(/(?:rp\.?\s*)?\b\d{1,3}(?:\.\d{3})+(?:,\d+)?\b/gi) || [];
    let total = 0;
    for (const num of moneyMatches) {
      const clean = parseSmartNumber(num, 0);
      if (clean >= 50000) {
        total = clean;
        break;
      }
    }

    const capaian: 'Kurang' | 'Sedang' | 'Baik' = /kurang|jauh di bawah/i.test(line)
      ? 'Kurang'
      : /baik|di atas|mencapai/i.test(line)
      ? 'Baik'
      : 'Sedang';

    const akarMasalah = cols[1] && cols[1] !== namaIndikator ? cols[1] : line;
    const inspirasiBenahi = cols[2] || cols[cols.length - 1] || line;

    items.push({
      id: `RAPOR-TEXT-${Date.now()}-${Math.floor(performance.now())}-${Math.random().toString(36).substring(2, 11)}-${idx}`,
      jenisDokumen: currentJenis,
      kodeIndikator,
      namaIndikator,
      skor,
      capaian,
      akarMasalah,
      inspirasiBenahi,
      kegiatanArkas: {
        kodeStandar: '03',
        namaStandar: 'Standar Proses',
        kodeKegiatan: '03.02.04',
        namaKegiatan: cols[3] || inspirasiBenahi.slice(0, 100),
        kodeRekening: '5.1.02.01.01.0024',
        namaRekening: 'Belanja Barang dan Jasa',
        uraian: line,
        volume: 1,
        satuan: 'Paket',
        hargaSatuan: total,
        total,
        kategoriBelanja: 'Belanja Barang dan Jasa',
        distribusiBulan: [0, 0, Math.round(total / 2), 0, 0, total - Math.round(total / 2), 0, 0, 0, 0, 0, 0]
      },
      isSelected: currentJenis === 'rekom_prioritas'
    });
  });

  if (items.length === 0) {
    throw new Error('Tidak ditemukan baris data Rapor Pendidikan yang dapat diekstrak dari teks tersebut.');
  }

  return items;
}

/**
 * Universal file parser for Rapor Pendidikan returning items + multi-sheet metadata
 */
export async function parseUniversalRaporFileWithMeta(file: File): Promise<RaporParseResult> {
  const fileName = file.name.toLowerCase();

  // 1. Excel / CSV files (inspects all sheets: Laporan Rapor, Rekom Keseluruhan, Rekom Prioritas)
  if (fileName.endsWith('.xlsx') || fileName.endsWith('.xls') || fileName.endsWith('.csv')) {
    return await parseRealRaporExcel(file);
  }

  // 2. Word (.docx / .doc) files
  if (fileName.endsWith('.docx') || fileName.endsWith('.doc')) {
    const buffer = await file.arrayBuffer();
    const extracted = await extractStructuredTextFromDocx(buffer);
    if (extracted && extracted.length > 20) {
      const items = parsePastedTextRapor(extracted);
      return {
        items,
        totalSheetsInFile: 1,
        allSheetNames: [file.name],
        sheetSummaries: [{ sheetName: file.name, rowCount: items.length, headerRowIndex: 1 }],
        fileName: file.name
      };
    }
    throw new Error(`Dokumen Word "${file.name}" tidak dapat dibaca teks tabelnya. Gunakan format .xlsx / .docx atau salin teks lewat tombol Tempel Teks.`);
  }

  // 3. PDF files
  if (fileName.endsWith('.pdf')) {
    const buffer = await file.arrayBuffer();
    const extracted = await extractStructuredTextFromPdf(buffer);
    if (extracted && extracted.length > 20) {
      const items = parsePastedTextRapor(extracted);
      return {
        items,
        totalSheetsInFile: 1,
        allSheetNames: [file.name],
        sheetSummaries: [{ sheetName: file.name, rowCount: items.length, headerRowIndex: 1 }],
        fileName: file.name
      };
    }
    throw new Error(`PDF "${file.name}" berbentuk hasil scan/gambar atau terenkripsi sehingga tidak ada teks yang bisa diekstrak. Silakan upload file Excel (.xlsx) asli Rapor Pendidikan atau salin teks melalui tombol Tempel Teks.`);
  }

  // 4. Plain text / CSV fallback
  const text = await file.text();
  if (text && text.trim().length > 10) {
    const items = parsePastedTextRapor(text);
    return {
      items,
      totalSheetsInFile: 1,
      allSheetNames: [file.name],
      sheetSummaries: [{ sheetName: file.name, rowCount: items.length, headerRowIndex: 1 }],
      fileName: file.name
    };
  }

  throw new Error(`Format file "${file.name}" tidak didukung atau isi file kosong.`);
}

export async function parseUniversalRaporFile(file: File): Promise<RaporPendidikanItem[]> {
  const res = await parseUniversalRaporFileWithMeta(file);
  return res.items;
}

/**
 * Universal file parser for RAPBS / RAPDB returning items + sheet metadata
 */
export async function parseUniversalRapbsFileWithMeta(file: File): Promise<RapbsParseResult> {
  const fileName = file.name.toLowerCase();

  // 1. Excel / CSV files
  if (fileName.endsWith('.xlsx') || fileName.endsWith('.xls') || fileName.endsWith('.csv')) {
    return await parseRealRapbsExcel(file);
  }

  // 2. Word files
  if (fileName.endsWith('.docx') || fileName.endsWith('.doc')) {
    const buffer = await file.arrayBuffer();
    const extracted = await extractStructuredTextFromDocx(buffer);
    if (extracted && extracted.length > 20) {
      const items = parsePastedTextRapbs(extracted);
      return {
        items,
        totalSheetsInFile: 1,
        allSheetNames: [file.name],
        sheetSummaries: [{ sheetName: file.name, mappedCategory: 'rapbs', rowCount: items.length, headerRowIndex: 1 }],
        fileName: file.name
      };
    }
    throw new Error(`Dokumen Word "${file.name}" tidak memuat teks/tabel yang dapat diekstrak.`);
  }

  // 3. PDF files
  if (fileName.endsWith('.pdf')) {
    const buffer = await file.arrayBuffer();
    const extracted = await extractStructuredTextFromPdf(buffer);
    if (extracted && extracted.length > 20) {
      const items = parsePastedTextRapbs(extracted);
      return {
        items,
        totalSheetsInFile: 1,
        allSheetNames: [file.name],
        sheetSummaries: [{ sheetName: file.name, mappedCategory: 'rapbs', rowCount: items.length, headerRowIndex: 1 }],
        fileName: file.name
      };
    }
    throw new Error(`PDF "${file.name}" tidak memuat teks yang dapat diekstrak (kemungkinan berupa hasil scan/gambar). Silakan upload file Excel RAPBS/RKAS atau tempel teks rinciannya.`);
  }

  // 4. Plain text
  const text = await file.text();
  if (text && text.trim().length > 10) {
    const items = parsePastedTextRapbs(text);
    return {
      items,
      totalSheetsInFile: 1,
      allSheetNames: [file.name],
      sheetSummaries: [{ sheetName: file.name, mappedCategory: 'rapbs', rowCount: items.length, headerRowIndex: 1 }],
      fileName: file.name
    };
  }

  throw new Error(`Format file "${file.name}" tidak didukung atau isi file kosong.`);
}

export async function parseUniversalRapbsFile(file: File): Promise<RapbsSebelumnyaItem[]> {
  const res = await parseUniversalRapbsFileWithMeta(file);
  return res.items;
}

/**
 * Parses pasted text or Word/PDF lines into real RAPBS items
 */
export function parsePastedTextRapbs(text: string): RapbsSebelumnyaItem[] {
  if (!text || text.trim().length === 0) {
    throw new Error('Teks yang ditempel kosong.');
  }

  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter((l) => l.length > 3);
  const items: RapbsSebelumnyaItem[] = [];

  lines.forEach((line, idx) => {
    const cols = line.includes('\t')
      ? line.split('\t').map((c) => c.trim()).filter(Boolean)
      : line.includes('|')
      ? line.split('|').map((c) => c.trim()).filter(Boolean)
      : [line];

    // Skip header lines
    if (cols.length > 1 && /^(no|kode|uraian|pos belanja)$/i.test(cols[0]) && /(volume|harga|total|jumlah)/i.test(line)) {
      return;
    }

    // Extract nominal
    const numbers = line.match(/(?:rp\.?\s*)?\b\d{1,3}(?:\.\d{3})+(?:,\d+)?\b/gi) || [];
    let total = 0;
    for (let j = numbers.length - 1; j >= 0; j--) {
      const clean = parseSmartNumber(numbers[j], 0);
      if (clean >= 10000) {
        total = clean;
        break;
      }
    }

    const isHonor = /honor|gaji|pegawai|guru|tendik|upah/i.test(line);
    const isModal = /laptop|chromebook|proyektor|komputer|meja|kursi|lemari|printer|modal/i.test(line);
    const label = cols.length >= 2 && /^\d+$/.test(cols[0]) ? cols[1] : cols[0];

    items.push({
      id: `RAPBS-TEXT-${Date.now()}-${Math.floor(performance.now())}-${Math.random().toString(36).substring(2, 11)}-${idx}`,
      tahun: 2025,
      posBelanja: label.slice(0, 90),
      kodeStandar: isHonor ? '05' : isModal ? '06' : '08',
      namaStandar: isHonor
        ? 'Standar Pendidik dan Tenaga Kependidikan'
        : isModal
        ? 'Standar Sarana dan Prasarana'
        : 'Standar Pengelolaan',
      kodeKegiatan: isHonor ? '05.05.01' : isModal ? '06.05.08' : '08.01.01',
      namaKegiatan: label.slice(0, 90),
      kodeRekening: isHonor
        ? '5.1.02.02.01.0013'
        : isModal
        ? '5.2.02.10.01.0002'
        : '5.1.02.01.01.0024',
      namaRekening: isHonor
        ? 'Belanja Jasa Tenaga Pendidikan'
        : isModal
        ? 'Belanja Modal Peralatan dan Mesin'
        : 'Belanja Barang dan Jasa',
      uraian: line,
      volume: 1,
      satuan: 'Tahun',
      hargaSatuan: total,
      total,
      kategoriBelanja: isHonor
        ? 'Belanja Pegawai'
        : isModal
        ? 'Belanja Modal'
        : 'Belanja Barang dan Jasa',
      sumberDana: 'BOS Reguler',
      distribusiBulan: [
        Math.round(total / 12), Math.round(total / 12), Math.round(total / 12),
        Math.round(total / 12), Math.round(total / 12), Math.round(total / 12),
        Math.round(total / 12), Math.round(total / 12), Math.round(total / 12),
        Math.round(total / 12), Math.round(total / 12), total - (Math.round(total / 12) * 11)
      ],
      penyesuaianPersen: 0,
      isSelected: true
    });
  });

  if (items.length === 0) {
    throw new Error('Tidak ditemukan rincian anggaran RAPBS yang valid dari teks yang ditempel.');
  }

  return items;
}

/**
 * Matriks Rencana Kerja Jangka Pendek (RKJP) 1 Tahun
 * Dokumen Wajib No. 2 dalam Himbauan Dinas Pendidikan Jayapura
 */
export interface RkjpItem {
  no: number;
  program: string;
  indikatorRapor: string;
  akarMasalah: string;
  kegiatanBenahi: string;
  targetKinerja: string;
  jadwal: string; // e.g. "Triwulan I - IV 2027"
  penanggungJawab: string;
  estimasiAnggaran: number;
}

export const SAMPLE_RKJP_JAYAPURA: RkjpItem[] = [];

