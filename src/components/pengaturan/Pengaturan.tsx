/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Save,
  HardDrive,
  RefreshCw,
  ShieldCheck,
  Download,
  Upload,
  RotateCcw,
  Building,
  UserCheck,
  CreditCard,
  Check,
  Trash2
} from 'lucide-react';
import { cleanupObsoleteStorage } from '../../utils/storage';

export const Pengaturan: React.FC = () => {
  const {
    schoolProfile,
    updateSchoolProfile,
    arkasSyncStatus,
    setSimulasiMode,
    syncFromArkas,
    resetToDefault,
    bkuTransactions,
    rkasItems
  } = useApp();

  const [savedSuccess, setSavedSuccess] = useState(false);
  const [formData, setFormData] = useState(schoolProfile);

  const handleChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleNestedChange = (parent: 'kepalaSekolah' | 'bendaharaBos' | 'pemegangBarang' | 'rekeningBank', field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [parent]: {
        ...prev[parent],
        [field]: value
      }
    }));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSchoolProfile(formData);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  const handleDownloadBackup = () => {
    const backupData = {
      version: '3.0.5',
      exportDate: new Date().toISOString(),
      schoolProfile: formData,
      bkuTransactions,
      rkasItems
    };

    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Backup_SpenjuSPJ_${formData.npsn}_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Top Banner */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Pengaturan &amp; Profil Sekolah
            </h1>
            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-blue-100 text-blue-800">
              Konfigurasi SpenjuSPJ
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Data sekolah, pejabat penandatangan SPJ, rekening bank BOS, dan koneksi ARKAS
          </p>
        </div>

        {savedSuccess && (
          <div className="px-3.5 py-1.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-xs font-semibold flex items-center gap-1.5">
            <Check className="w-4 h-4 text-emerald-600" /> Pengaturan Berhasil Disimpan!
          </div>
        )}
      </div>

      <form onSubmit={handleSave} className="space-y-6 text-xs text-slate-700">
        {/* Section 1: Profil Sekolah */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
          <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2 border-b border-slate-100 pb-3">
            <Building className="w-4 h-4 text-blue-600" /> Identitas Satuan Pendidikan
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">NPSN Sekolah:</label>
              <input
                type="text"
                required
                value={formData.npsn}
                onChange={(e) => handleChange('npsn', e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono font-bold"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Tahun Anggaran / Ajaran:</label>
              <input
                type="number"
                required
                value={formData.tahunAnggaran}
                onChange={(e) => {
                  const val = parseInt(e.target.value) || 2026;
                  setFormData((prev) => ({
                    ...prev,
                    tahunAnggaran: val,
                    paguAnggaran: prev.paguAnggaran ? {
                      ...prev.paguAnggaran,
                      tahunAnggaran: val
                    } : {
                      tahunAnggaran: val,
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
                      nomorSuratKeputusan: `421.3 / 028 / SK-PAGU / DISDIK / ${val}`,
                      tanggalPenetapan: `${val}-01-08`,
                      tempatPenetapan: 'Sentani'
                    }
                  }));
                }}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono font-bold"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Jenjang:</label>
              <select
                value={formData.jenjang}
                onChange={(e) => handleChange('jenjang', e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
              >
                <option value="SD">SD</option>
                <option value="SMP">SMP</option>
                <option value="SMA">SMA</option>
                <option value="SMK">SMK</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-4">
              <label className="block font-semibold text-slate-700 mb-1">Nama Satuan Pendidikan:</label>
              <input
                type="text"
                required
                value={formData.namaSekolah}
                onChange={(e) => handleChange('namaSekolah', e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-bold"
              />
            </div>
            <div className="md:col-span-4">
              <label className="block font-semibold text-slate-700 mb-1">Alamat Lengkap:</label>
              <input
                type="text"
                value={formData.alamat}
                onChange={(e) => handleChange('alamat', e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Kecamatan:</label>
              <input
                type="text"
                value={formData.kecamatan}
                onChange={(e) => handleChange('kecamatan', e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Kabupaten / Kota:</label>
              <input
                type="text"
                value={formData.kabupaten}
                onChange={(e) => handleChange('kabupaten', e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Provinsi:</label>
              <input
                type="text"
                value={formData.provinsi}
                onChange={(e) => handleChange('provinsi', e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          {/* Kop Surat */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Kop Surat Dinas / Instansi:
              </label>
              <textarea
                rows={2}
                value={formData.kopSuratDinas}
                onChange={(e) => handleChange('kopSuratDinas', e.target.value)}
                className="w-full px-3 py-1.5 border border-slate-300 rounded-lg font-mono text-xs"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Kop Surat Satuan Pendidikan:
              </label>
              <textarea
                rows={2}
                value={formData.kopSuratSekolah}
                onChange={(e) => handleChange('kopSuratSekolah', e.target.value)}
                className="w-full px-3 py-1.5 border border-slate-300 rounded-lg font-mono text-xs"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Pejabat Penandatangan (Includes Pemegang Barang v2.0.4) */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
          <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2 border-b border-slate-100 pb-3">
            <UserCheck className="w-4 h-4 text-emerald-600" /> Pejabat Penandatangan Laporan SPJ &amp; BKU
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Kepala Sekolah */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
              <span className="font-bold text-slate-900 block border-b pb-1">
                1. Kepala Sekolah
              </span>
              <div>
                <label className="block font-semibold text-slate-600 mb-1">Nama Lengkap &amp; Gelar:</label>
                <input
                  type="text"
                  required
                  value={formData.kepalaSekolah.nama}
                  onChange={(e) => handleNestedChange('kepalaSekolah', 'nama', e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded font-medium"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-600 mb-1">NIP:</label>
                <input
                  type="text"
                  required
                  value={formData.kepalaSekolah.nip}
                  onChange={(e) => handleNestedChange('kepalaSekolah', 'nip', e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded font-mono"
                />
              </div>
            </div>

            {/* Bendahara BOS */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
              <span className="font-bold text-slate-900 block border-b pb-1">
                2. Bendahara BOSP
              </span>
              <div>
                <label className="block font-semibold text-slate-600 mb-1">Nama Lengkap &amp; Gelar:</label>
                <input
                  type="text"
                  required
                  value={formData.bendaharaBos.nama}
                  onChange={(e) => handleNestedChange('bendaharaBos', 'nama', e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded font-medium"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-600 mb-1">NIP:</label>
                <input
                  type="text"
                  required
                  value={formData.bendaharaBos.nip}
                  onChange={(e) => handleNestedChange('bendaharaBos', 'nip', e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded font-mono"
                />
              </div>
            </div>

            {/* Pemegang Barang (Changelog v2.0.4 Feature) */}
            <div className="p-4 bg-blue-50/50 border border-blue-200 rounded-xl space-y-3">
              <div className="flex items-center justify-between border-b border-blue-200 pb-1">
                <span className="font-bold text-blue-950">3. Pemegang Barang</span>
                <span className="text-[10px] font-bold text-blue-700 bg-blue-100 px-1.5 rounded">
                  v2.0.4
                </span>
              </div>
              <div>
                <label className="block font-semibold text-slate-600 mb-1">Nama Lengkap &amp; Gelar:</label>
                <input
                  type="text"
                  value={formData.pemegangBarang.nama}
                  onChange={(e) => handleNestedChange('pemegangBarang', 'nama', e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded font-medium"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-600 mb-1">NIP:</label>
                <input
                  type="text"
                  value={formData.pemegangBarang.nip}
                  onChange={(e) => handleNestedChange('pemegangBarang', 'nip', e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded font-mono"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Section 3: Rekening Bank Sekolah */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
          <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2 border-b border-slate-100 pb-3">
            <CreditCard className="w-4 h-4 text-purple-600" /> Rekening Bank Penyaluran Dana BOS
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Nama Bank:</label>
              <input
                type="text"
                value={formData.rekeningBank.namaBank}
                onChange={(e) => handleNestedChange('rekeningBank', 'namaBank', e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-medium"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Kantor Cabang (KCP):</label>
              <input
                type="text"
                value={formData.rekeningBank.cabang}
                onChange={(e) => handleNestedChange('rekeningBank', 'cabang', e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Nomor Rekening Bank:</label>
              <input
                type="text"
                value={formData.rekeningBank.noRekening}
                onChange={(e) => handleNestedChange('rekeningBank', 'noRekening', e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono font-bold"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Atas Nama Rekening:</label>
              <input
                type="text"
                value={formData.rekeningBank.atasNama}
                onChange={(e) => handleNestedChange('rekeningBank', 'atasNama', e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-bold"
              />
            </div>
          </div>
        </div>

        {/* Section 4: Koneksi ARKAS & Simulasi (Changelog v2.0.2 toggle) */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <HardDrive className="w-4 h-4 text-blue-600" /> Integrasi Database ARKAS Lokal
            </h3>
            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600"></span> Terhubung
            </span>
          </div>

          <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-semibold text-slate-800">Mode Simulasi ARKAS:</span>
                <p className="text-[11px] text-slate-500">
                  Gunakan data simulasi terverifikasi tanpa merubah file database asli ARKAS.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSimulasiMode(!arkasSyncStatus.simulasiMode)}
                className={`px-3 py-1.5 rounded-md font-semibold text-xs transition-colors ${
                  arkasSyncStatus.simulasiMode
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-200 text-slate-700'
                }`}
              >
                {arkasSyncStatus.simulasiMode ? 'Simulasi Aktif' : 'Simulasi Nonaktif'}
              </button>
            </div>

            <div className="text-[11px] font-mono text-slate-600 pt-1">
              Lokasi File: {arkasSyncStatus.dbPath}
            </div>
            <div className="text-[11px] text-slate-500">
              Sinkronisasi Terakhir: <strong>{arkasSyncStatus.lastSync}</strong>
            </div>

            <div className="pt-2 flex gap-2">
              <button
                type="button"
                onClick={syncFromArkas}
                className="px-3.5 py-1.5 bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 rounded-md font-semibold flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Sinkron Ulang ARKAS
              </button>
            </div>
          </div>
        </div>

        {/* Section 5: Backup & Reset */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
          <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2 border-b border-slate-100 pb-3">
            <ShieldCheck className="w-4 h-4 text-emerald-600" /> Cadangan Data &amp; Pemulihan (Backup &amp; Restore)
          </h3>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleDownloadBackup}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 rounded-lg font-semibold flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" /> Unduh Cadangan JSON (Backup)
            </button>
            <button
              type="button"
              onClick={() => {
                cleanupObsoleteStorage();
                alert('Pembersihan cache lama dan perbaikan kuota penyimpanan browser berhasil!');
              }}
              className="px-4 py-2 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 rounded-lg font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" /> Bersihkan Cache &amp; Kuota Browser
            </button>
            <button
              type="button"
              onClick={() => {
                if (confirm('Kosongkan seluruh data RKAS, BKU, RAPBS, dan Rapor Pendidikan untuk mulai bersih dari nol?')) {
                  resetToDefault();
                  setFormData(schoolProfile);
                }
              }}
              className="px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Kosongkan Semua Data (Mulai Bersih)
            </button>
          </div>
        </div>

        {/* Save Bar */}
        <div className="flex justify-end pt-2 pb-8">
          <button
            type="submit"
            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-md flex items-center gap-2 active:scale-95 transition-all text-sm"
          >
            <Save className="w-4 h-4" /> Simpan Semua Pengaturan
          </button>
        </div>
      </form>
    </div>
  );
};
