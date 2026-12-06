/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as XLSX from 'xlsx';

export function formatRupiah(nominal: number): string {
  if (isNaN(nominal) || nominal === null || nominal === undefined) {
    return 'Rp 0';
  }
  const isNegative = nominal < 0;
  const absValue = Math.abs(nominal);
  const formatted = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(absValue);

  return isNegative ? `-${formatted}` : formatted;
}

export function formatAngka(nominal: number): string {
  if (isNaN(nominal) || nominal === null || nominal === undefined) {
    return '0';
  }
  return new Intl.NumberFormat('id-ID').format(nominal);
}

const SATUAN_ANGKA = ['', 'Satu', 'Dua', 'Tiga', 'Empat', 'Lima', 'Enam', 'Tujuh', 'Delapan', 'Sembilan', 'Sepuluh', 'Sebelas'];

function konversiRatusan(n: number): string {
  let hasil = '';
  if (n >= 100) {
    const ratus = Math.floor(n / 100);
    hasil += ratus === 1 ? 'Seratus ' : `${SATUAN_ANGKA[ratus]} Ratus `;
    n %= 100;
  }
  if (n >= 20) {
    const puluh = Math.floor(n / 10);
    hasil += `${SATUAN_ANGKA[puluh]} Puluh `;
    n %= 10;
  }
  if (n > 0) {
    if (n < 12) {
      hasil += `${SATUAN_ANGKA[n]} `;
    } else {
      // 12 - 19
      hasil += `${SATUAN_ANGKA[n - 10]} Belas `;
    }
  }
  return hasil;
}

export function terbilang(nominal: number): string {
  if (nominal === 0) return 'Nol Rupiah';
  if (nominal < 0) return `Minus ${terbilang(Math.abs(nominal))}`;

  nominal = Math.floor(nominal);

  const milyar = Math.floor(nominal / 1_000_000_000);
  nominal %= 1_000_000_000;

  const juta = Math.floor(nominal / 1_000_000);
  nominal %= 1_000_000;

  const ribu = Math.floor(nominal / 1_000);
  const sisa = nominal % 1_000;

  let hasil = '';

  if (milyar > 0) {
    hasil += `${konversiRatusan(milyar)}Milyar `;
  }
  if (juta > 0) {
    hasil += `${konversiRatusan(juta)}Juta `;
  }
  if (ribu > 0) {
    if (ribu === 1 && milyar === 0 && juta === 0) {
      hasil += 'Seribu ';
    } else {
      hasil += `${konversiRatusan(ribu)}Ribu `;
    }
  }
  if (sisa > 0) {
    hasil += konversiRatusan(sisa);
  }

  return `${hasil.trim()} Rupiah`;
}

export const NAMA_BULAN = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

export const NAMA_HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

export function formatTanggalIndo(dateStr: string): string {
  if (!dateStr) return '-';
  const parts = dateStr.split('-');
  if (parts.length === 3) {
    const y = parseInt(parts[0], 10);
    const m = parseInt(parts[1], 10) - 1;
    const d = parseInt(parts[2], 10);
    return `${d} ${NAMA_BULAN[m] || ''} ${y}`;
  }
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return dateStr;
  return `${date.getDate()} ${NAMA_BULAN[date.getMonth()]} ${date.getFullYear()}`;
}

export function tanggalTerbilang(dateStr: string): string {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return '';

  const hari = NAMA_HARI[date.getDay()];
  const tanggalAngka = date.getDate();
  const bulan = NAMA_BULAN[date.getMonth()];
  const tahunAngka = date.getFullYear();

  // Convert tanggal to terbilang words
  let tglKata = '';
  if (tanggalAngka === 1) tglKata = 'Satu';
  else if (tanggalAngka <= 11) tglKata = SATUAN_ANGKA[tanggalAngka];
  else if (tanggalAngka < 20) tglKata = `${SATUAN_ANGKA[tanggalAngka - 10]} Belas`;
  else if (tanggalAngka === 20) tglKata = 'Dua Puluh';
  else if (tanggalAngka < 30) tglKata = `Dua Puluh ${SATUAN_ANGKA[tanggalAngka - 20]}`;
  else if (tanggalAngka === 30) tglKata = 'Tiga Puluh';
  else tglKata = `Tiga Puluh ${SATUAN_ANGKA[tanggalAngka - 30]}`;

  // Convert tahun 2026 -> Dua Ribu Dua Puluh Enam
  let thnKata = 'Dua Ribu Dua Puluh Enam';
  if (tahunAngka !== 2026) {
    thnKata = terbilang(tahunAngka).replace(' Rupiah', '');
  }

  return `Pada hari ini ${hari} tanggal ${tglKata} bulan ${bulan} tahun ${thnKata}`;
}

export function hitungPajakBOS(
  totalBruto: number,
  jenis: 'PPN' | 'PPh 21' | 'PPh 22' | 'PPh 23',
  subKategori?: string, // e.g. "Non-ASN Ber-NPWP", "PNS Gol IV", "Jasa Perbaikan"
  isIncludePajak: boolean = true
) {
  let dpp = totalBruto;
  let nominal = 0;
  let persen = 0;

  if (jenis === 'PPN') {
    persen = 11; // PPN 11% sesuai UU HPP
    // Jika include PPN: DPP = 100/111 * Total
    // Aturan BOS: Belanja di atas Rp 2.000.000 dipungut PPN
    if (isIncludePajak) {
      dpp = Math.round((100 / 111) * totalBruto);
      nominal = Math.round(dpp * 0.11);
    } else {
      dpp = totalBruto;
      nominal = Math.round(dpp * 0.11);
    }
  } else if (jenis === 'PPh 21') {
    // Honorarium
    if (subKategori === 'PNS Golongan IV') {
      persen = 15;
      dpp = totalBruto;
      nominal = Math.round(dpp * 0.15);
    } else if (subKategori === 'PNS Golongan III') {
      persen = 5;
      dpp = totalBruto;
      nominal = Math.round(dpp * 0.05);
    } else if (subKategori === 'Non-ASN Non-NPWP') {
      persen = 3; // 50% x 6%
      dpp = Math.round(totalBruto * 0.5);
      nominal = Math.round(dpp * 0.06);
    } else {
      // Non-ASN Ber-NPWP (50% x 5% = 2.5% efektif)
      persen = 2.5;
      dpp = Math.round(totalBruto * 0.5);
      nominal = Math.round(dpp * 0.05);
    }
  } else if (jenis === 'PPh 22') {
    // Belanja Barang pemerintah > 2jt
    persen = 1.5;
    if (isIncludePajak) {
      dpp = Math.round((100 / 111) * totalBruto);
    } else {
      dpp = totalBruto;
    }
    nominal = Math.round(dpp * 0.015);
  } else if (jenis === 'PPh 23') {
    // Jasa Servis / Perbaikan / Sewa
    persen = 2.0;
    dpp = totalBruto;
    nominal = Math.round(dpp * 0.02);
  }

  return { dpp, persen, nominal };
}

export function exportToExcel(
  sheets: { name: string; data: Record<string, unknown>[] }[],
  fileName: string
) {
  const wb = XLSX.utils.book_new();

  sheets.forEach((sheet) => {
    const ws = XLSX.utils.json_to_sheet(sheet.data);
    XLSX.utils.book_append_sheet(wb, ws, sheet.name.substring(0, 31));
  });

  XLSX.writeFile(wb, `${fileName}.xlsx`);
}
