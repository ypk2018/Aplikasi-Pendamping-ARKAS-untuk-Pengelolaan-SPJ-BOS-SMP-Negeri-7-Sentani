/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { KopSurat } from '../common/KopSurat';
import { formatRupiah, formatAngka, formatTanggalIndo } from '../../utils/formatters';
import { RkjpItem } from '../../data/pbdInitialData';
import {
  FileText,
  Printer,
  CheckCircle2,
  AlertTriangle,
  Download,
  Calendar,
  Building,
  Phone,
  MessageSquare,
  ShieldCheck,
  Award,
  Layers,
  ArrowRight,
  ExternalLink
} from 'lucide-react';

type JenisDokumenHimbauan = 'bundle' | 'rapor_prioritas' | 'rkjp' | 'kertas_arkas' | 'rkas_printout' | 'sk_bendahara' | 'kontak_wa';

export const JayapuraHimbauanView: React.FC = () => {
  const {
    schoolProfile,
    updateSchoolProfile,
    rkasItems,
    raporPendidikanItems,
    setCurrentTab
  } = useApp();

  const [selectedDoc, setSelectedDoc] = useState<JenisDokumenHimbauan>('rkjp');
  const [tahunPerencanaan, setTahunPerencanaan] = useState<number>(2027);

  // Status ASN Bendahara check
  const isBendaharaAsn =
    schoolProfile.bendaharaBos?.statusKepegawaian === 'PNS' ||
    schoolProfile.bendaharaBos?.statusKepegawaian === 'PPPK' ||
    schoolProfile.skBendahara?.statusAsn === 'PNS' ||
    schoolProfile.skBendahara?.statusAsn === 'PPPK';

  // 6 Checklist items from the official Jayapura letter
  const checklistDokumen = [
    {
      id: 'rapor_prioritas',
      no: 1,
      nama: 'Lembar Rekomendasi Prioritas Rapor Pendidikan',
      deskripsi: 'Hasil unduhan Rapor Pendidikan Kemendikdasmen (Identifikasi Masalah & Inspirasi Benahi)',
      status: raporPendidikanItems.length > 0 ? 'Lengkap' : 'Perlu Diisi',
      isReady: raporPendidikanItems.length > 0
    },
    {
      id: 'rkjp',
      no: 2,
      nama: 'Lembar Kerja Rencana Kerja Jangka Pendek (RKJP)',
      deskripsi: 'Matriks program kerja 1 tahun PBD memuat target kinerja, jadwal pelaksanaan, & penanggung jawab',
      status: raporPendidikanItems.length > 0 ? 'Lengkap' : 'Perlu Diisi',
      isReady: raporPendidikanItems.length > 0
    },
    {
      id: 'kertas_arkas',
      no: 3,
      nama: 'Lembar Kerja ARKAS (Rapor Pendidikan)',
      deskripsi: 'Rincian pemetaan belanja mutu ke 8 Standar SNP, kode rekening belanja, dan harga satuan',
      status: raporPendidikanItems.length > 0 ? 'Lengkap' : 'Perlu Diisi',
      isReady: raporPendidikanItems.length > 0
    },
    {
      id: 'rkas_printout',
      no: 4,
      nama: 'Dokumen RKAS Hasil Print Out Resmi Aplikasi ARKAS',
      deskripsi: 'Kertas kerja lengkap RKAS BOSP dengan rekapitulasi belanja pegawai (<50%), barang/jasa, dan modal',
      status: rkasItems.length > 0 ? 'Lengkap' : 'Perlu Diisi',
      isReady: rkasItems.length > 0
    },
    {
      id: 'sk_bendahara',
      no: 5,
      nama: 'SK Bendahara Dana BOSP (Verifikasi Wajib ASN)',
      deskripsi: 'Surat Keputusan pengangkatan bendahara dengan syarat khusus sekolah negeri wajib berstatus ASN',
      status: isBendaharaAsn ? 'Lengkap (ASN Valid)' : 'Perlu Status ASN',
      isReady: isBendaharaAsn
    },
    {
      id: 'kontak_wa',
      no: 6,
      nama: 'Nomor WhatsApp & Kontak Resmi Kepala Sekolah dan Bendahara',
      deskripsi: 'Lembar data kontak cepat verifikasi administrasi pengelola BOS untuk Dinas Pendidikan Kab. Jayapura',
      status: (schoolProfile.nomorWhatsAppKepsek && schoolProfile.nomorWhatsAppBendahara) ? 'Lengkap' : 'Perlu Diisi',
      isReady: Boolean(schoolProfile.nomorWhatsAppKepsek && schoolProfile.nomorWhatsAppBendahara)
    }
  ];

  // Derive RKJP dynamically from uploaded Rapor Pendidikan items
  const rkjpItems: RkjpItem[] = raporPendidikanItems
    .filter((i) => i.isSelected)
    .map((item, idx) => ({
      no: idx + 1,
      program: item.kegiatanArkas.namaKegiatan || item.namaIndikator,
      indikatorRapor: `${item.kodeIndikator} ${item.namaIndikator} (Skor ${item.skor} - ${item.capaian})`,
      akarMasalah: item.akarMasalah,
      kegiatanBenahi: item.inspirasiBenahi,
      targetKinerja: `${item.kegiatanArkas.volume} ${item.kegiatanArkas.satuan} · ${item.kegiatanArkas.uraian}`,
      jadwal: `TW 1 - TW 4 (${tahunPerencanaan})`,
      penanggungJawab: schoolProfile.kepalaSekolah?.nama || 'Tim Pengembang Sekolah',
      estimasiAnggaran: item.kegiatanArkas.total
    }));

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Official Circular Notice Banner (Hidden when printing) */}
      <div className="bg-gradient-to-r from-amber-900 via-slate-900 to-blue-950 text-white p-6 rounded-2xl shadow-md border border-amber-600/40 no-print">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-3xl">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-1 rounded bg-amber-500/20 text-amber-300 border border-amber-400/40 text-[11px] font-bold tracking-wide flex items-center gap-1.5 uppercase">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                Himbauan Resmi Kemendikdasmen RI &amp; Dinas Jayapura
              </span>
              <span className="px-2.5 py-1 rounded bg-blue-500/20 text-blue-300 border border-blue-400/40 text-[11px] font-bold">
                Batas Pengumpulan: Januari {tahunPerencanaan}
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              Penyelarasan RKAS BOSP dengan Rapor Pendidikan ({tahunPerencanaan})
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Berdasarkan instruksi <strong>Dinas Pendidikan Kabupaten Jayapura</strong> bagi seluruh satuan pendidikan (PAUD, SD, SMP, SMA/SMK, PKBM), penyusunan perencanaan wajib diselaraskan dengan hasil Rapor Pendidikan paling lambat <strong>30 Desember 2026</strong> dan mengumpulkan <strong>6 berkas fisik (hardcopy)</strong> ke dinas paling lambat <strong>Bulan Januari 2027</strong>.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            {/* Year Selector */}
            <div className="bg-white/10 p-1.5 rounded-xl border border-white/20 flex items-center gap-1 text-xs">
              <span className="text-slate-300 px-2 font-medium">Tahun:</span>
              <button
                onClick={() => setTahunPerencanaan(2026)}
                className={`px-3 py-1 rounded-lg font-bold transition-all ${
                  tahunPerencanaan === 2026
                    ? 'bg-amber-500 text-slate-950 shadow-xs'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                2026
              </button>
              <button
                onClick={() => setTahunPerencanaan(2027)}
                className={`px-3 py-1 rounded-lg font-bold transition-all ${
                  tahunPerencanaan === 2027
                    ? 'bg-amber-500 text-slate-950 shadow-xs'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                2027 (Wajib)
              </button>
            </div>

            <button
              onClick={handlePrint}
              className="px-4 py-2.5 bg-blue-600 hover:bg-blue-500 active:scale-95 text-white text-xs font-bold rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
            >
              <Printer className="w-4 h-4" />
              Cetak Dokumen Terpilih
            </button>
          </div>
        </div>

        {/* 6 Checklist Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-6 pt-5 border-t border-white/15">
          {checklistDokumen.map((item) => (
            <div
              key={item.id}
              onClick={() => setSelectedDoc(item.id as JenisDokumenHimbauan)}
              className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                selectedDoc === item.id
                  ? 'bg-white/15 border-amber-400 ring-2 ring-amber-400/40 shadow-sm'
                  : 'bg-white/5 border-white/10 hover:bg-white/10'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-amber-400 text-slate-950 font-bold text-[10px] flex items-center justify-center shrink-0">
                    {item.no}
                  </span>
                  <h4 className="font-bold text-xs text-white line-clamp-1">{item.nama}</h4>
                </div>
                <span className="text-[10px] font-bold text-emerald-400 flex items-center gap-1 shrink-0">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {item.status}
                </span>
              </div>
              <p className="text-[11px] text-slate-300 mt-1 line-clamp-2 leading-tight">
                {item.deskripsi}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Document Selector Pills (Hidden when printing) */}
      <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs no-print">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-slate-500 font-bold px-1 uppercase text-[10px] tracking-wider">
            Pilih Dokumen Hardcopy:
          </span>
          {[
            { id: 'rkjp', label: '2. Lembar Kerja RKJP 1 Tahun' },
            { id: 'sk_bendahara', label: '5. SK Bendahara BOSP (ASN)' },
            { id: 'kontak_wa', label: '6. Kontak WhatsApp Resmi' },
            { id: 'rapor_prioritas', label: '1. Rekomendasi Prioritas' },
            { id: 'kertas_arkas', label: '3. Lembar Kerja ARKAS' },
            { id: 'bundle', label: '📑 Bundel Cetak Lengkap (Semua)' }
          ].map((doc) => (
            <button
              key={doc.id}
              onClick={() => setSelectedDoc(doc.id as JenisDokumenHimbauan)}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
                selectedDoc === doc.id
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {doc.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setCurrentTab('rkas')}
            className="text-blue-600 hover:underline font-semibold flex items-center gap-1"
          >
            Buka Kertas Kerja RKAS <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* PRINT CONTAINER (Directly Starts with Official Kop Surat)                 */}
      {/* ========================================================================= */}
      <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-xs print-container font-serif text-slate-900 text-xs space-y-8">
        
        {/* ===================================================================== */}
        {/* DOKUMEN 2: LEMBAR KERJA RKJP (RENCANA KERJA JANGKA PENDEK)            */}
        {/* ===================================================================== */}
        {(selectedDoc === 'rkjp' || selectedDoc === 'bundle') && (
          <div className="space-y-4">
            <KopSurat
              schoolProfile={schoolProfile}
              judulDokumen="RENCANA KERJA JANGKA PENDEK (RKJP) RAPOR PENDIDIKAN"
              nomorDokumen={`421.3 / ${schoolProfile.npsn} / RKJP-BOSP / ${tahunPerencanaan}`}
              periodeDokumen={`Tahun Anggaran ${tahunPerencanaan}`}
              sumberDana="BOSP Reguler (Perencanaan Berbasis Data)"
            />

            <div className="font-sans text-xs space-y-3">
              <p className="leading-relaxed text-justify">
                Dalam rangka menindaklanjuti himbauan Kementerian Pendidikan Dasar dan Menengah (Kemendikdasmen) RI serta instruksi Dinas Pendidikan Kabupaten Jayapura, berikut adalah matriks Rencana Kerja Jangka Pendek (RKJP) 1 (satu) Tahun berdasarkan hasil identifikasi capaian Rapor Pendidikan pada <strong>{schoolProfile.namaSekolah}</strong>:
              </p>

              <table className="w-full text-left text-[11px] border border-black border-collapse font-sans">
                <thead>
                  <tr className="bg-slate-100 border-b border-black text-center font-bold text-[10px]">
                    <th className="p-2 border-r border-black w-8">NO</th>
                    <th className="p-2 border-r border-black w-36">PROGRAM &amp; INDIKATOR RAPOR</th>
                    <th className="p-2 border-r border-black">AKAR MASALAH &amp; KEGIATAN BENAHI</th>
                    <th className="p-2 border-r border-black w-40">TARGET KINERJA (OUTPUT)</th>
                    <th className="p-2 border-r border-black w-24 text-center">JADWAL</th>
                    <th className="p-2 border-r border-black w-28">PENANGGUNG JAWAB</th>
                    <th className="p-2 text-right w-28">ESTIMASI BIAYA</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black">
                  {rkjpItems.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-6 text-center text-slate-500 italic">
                        Belum ada data Rapor Pendidikan yang diunggah dan dipilih. Unggah file Rapor Pendidikan terlebih dahulu untuk membentuk matriks RKJP otomatis.
                      </td>
                    </tr>
                  ) : (
                    rkjpItems.map((item) => (
                      <tr key={item.no}>
                        <td className="p-2 text-center border-r border-black font-mono font-bold">{item.no}</td>
                        <td className="p-2 border-r border-black">
                          <strong className="text-slate-900">{item.program}</strong>
                          <div className="text-[10px] text-slate-600 mt-0.5">{item.indikatorRapor}</div>
                        </td>
                        <td className="p-2 border-r border-black">
                          <div><strong>Akar:</strong> {item.akarMasalah}</div>
                          <div className="mt-1"><strong>Benahi:</strong> {item.kegiatanBenahi}</div>
                        </td>
                        <td className="p-2 border-r border-black">{item.targetKinerja}</td>
                        <td className="p-2 border-r border-black text-center">{item.jadwal}</td>
                        <td className="p-2 border-r border-black">{item.penanggungJawab}</td>
                        <td className="p-2 text-right font-mono font-bold">
                          {formatRupiah(item.estimasiAnggaran)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
                <tfoot className="bg-slate-100 font-bold border-t-2 border-black">
                  <tr>
                    <td colSpan={6} className="p-2.5 text-right uppercase text-[10px]">
                      TOTAL ESTIMASI ANGGARAN PROGRAM MUTU RKJP:
                    </td>
                    <td className="p-2.5 text-right font-mono font-black text-xs">
                      {formatRupiah(rkjpItems.reduce((a, b) => a + b.estimasiAnggaran, 0))}
                    </td>
                  </tr>
                </tfoot>
              </table>

              {/* Signatures */}
              <div className="grid grid-cols-2 gap-8 pt-6 text-center text-xs font-sans">
                <div>
                  <p>Menyetujui,</p>
                  <p className="font-semibold">Kepala Satuan Pendidikan</p>
                  <div className="h-16"></div>
                  <p className="font-bold underline">{schoolProfile.kepalaSekolah.nama}</p>
                  <p>NIP. {schoolProfile.kepalaSekolah.nip}</p>
                </div>
                <div>
                  <p>{schoolProfile.kabupaten}, {new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                  <p className="font-semibold">Wakasek Kurikulum / Tim Pengembang</p>
                  <div className="h-16"></div>
                  <p className="font-bold underline">Hendra Gunawan, S.Kom</p>
                  <p>NIP. 19890315 201502 1 003</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Page break separator if printing bundle */}
        {selectedDoc === 'bundle' && <div className="page-break h-8 border-b-2 border-dashed border-slate-300"></div>}

        {/* ===================================================================== */}
        {/* DOKUMEN 5: SURAT KEPUTUSAN (SK) BENDAHARA DANA BOSP (ASN VERIFIED)    */}
        {/* ===================================================================== */}
        {(selectedDoc === 'sk_bendahara' || selectedDoc === 'bundle') && (
          <div className="space-y-4">
            <KopSurat
              schoolProfile={schoolProfile}
              judulDokumen="KEPUTUSAN KEPALA SATUAN PENDIDIKAN"
              nomorDokumen={schoolProfile.skBendahara?.nomorSk || `800 / 014 / SK-BOSP / DISDIK / ${tahunPerencanaan}`}
            />

            <div className="text-center -mt-2">
              <h3 className="font-bold text-xs uppercase tracking-wider font-sans">
                TENTANG PENGANGKATAN BENDAHARA BANTUAN OPERASIONAL SATUAN PENDIDIKAN (BOSP)
              </h3>
              <p className="font-sans text-xs mt-0.5">
                TAHUN ANGGARAN {tahunPerencanaan} PADA {schoolProfile.namaSekolah}
              </p>
            </div>

            <div className="font-sans text-xs space-y-3 pt-2">
              {/* Konsiderans */}
              <div className="space-y-1.5 leading-relaxed text-justify">
                <div className="flex">
                  <span className="w-24 font-bold">Menimbang</span>
                  <span className="w-4">:</span>
                  <p className="flex-1">
                    a. Bahwa untuk kelancaran pengelolaan dan pertanggungjawaban keuangan Dana BOSP Tahun Anggaran {tahunPerencanaan}, dipandang perlu mengangkat Bendahara BOSP Sekolah;<br/>
                    b. Bahwa sesuai instruksi Dinas Pendidikan Kabupaten Jayapura, khusus satuan pendidikan negeri, Bendahara Dana BOSP wajib berstatus Aparatur Sipil Negara (ASN);<br/>
                    c. Bahwa pegawai yang namanya tercantum dalam keputusan ini dinilai cakap dan memenuhi syarat untuk diangkat sebagai Bendahara BOSP.
                  </p>
                </div>
                <div className="flex">
                  <span className="w-24 font-bold">Mengingat</span>
                  <span className="w-4">:</span>
                  <p className="flex-1">
                    1. Undang-Undang Nomor 20 Tahun 2003 tentang Sistem Pendidikan Nasional;<br/>
                    2. Permendikbudristek tentang Petunjuk Teknis Pengelolaan Dana Bantuan Operasional Satuan Pendidikan (BOSP);<br/>
                    3. Instruksi Surat Edaran Dinas Pendidikan Kabupaten Jayapura perihal Penyelarasan RKAS dengan Rapor Pendidikan.
                  </p>
                </div>
              </div>

              {/* Diktum Memutuskan */}
              <div className="text-center font-bold uppercase tracking-wider py-1 border-t border-b border-black">
                MEMUTUSKAN
              </div>

              <div className="space-y-2">
                <div className="flex">
                  <span className="w-28 font-bold">MENETAPKAN</span>
                  <span className="w-4">:</span>
                  <div className="flex-1">
                    Pengangkatan Bendahara Dana BOSP {schoolProfile.namaSekolah} Tahun Anggaran {tahunPerencanaan} kepada:
                  </div>
                </div>

                {/* Pejabat Bendahara Data Box */}
                <div className="ml-32 p-3 bg-slate-50 border border-black rounded text-xs space-y-1 font-sans">
                  <div className="flex">
                    <span className="w-40 font-semibold text-slate-700">Nama Lengkap</span>
                    <span className="w-4">:</span>
                    <strong className="text-slate-900">{schoolProfile.bendaharaBos.nama}</strong>
                  </div>
                  <div className="flex">
                    <span className="w-40 font-semibold text-slate-700">NIP</span>
                    <span className="w-4">:</span>
                    <span className="font-mono">{schoolProfile.bendaharaBos.nip}</span>
                  </div>
                  <div className="flex">
                    <span className="w-40 font-semibold text-slate-700">Pangkat / Golongan</span>
                    <span className="w-4">:</span>
                    <span>{schoolProfile.bendaharaBos.pangkat || 'Penata Muda / III.a'}</span>
                  </div>
                  <div className="flex">
                    <span className="w-40 font-semibold text-slate-700">Status Kepegawaian</span>
                    <span className="w-4">:</span>
                    <span className="font-bold text-emerald-800">
                      ASN (PNS / PPPK Terverifikasi)
                    </span>
                  </div>
                  <div className="flex">
                    <span className="w-40 font-semibold text-slate-700">Nomor WhatsApp Aktif</span>
                    <span className="w-4">:</span>
                    <span className="font-mono font-bold text-slate-900">{schoolProfile.nomorWhatsAppBendahara || '0821-9877-3310'}</span>
                  </div>
                </div>

                <div className="flex">
                  <span className="w-28 font-bold">KESATU</span>
                  <span className="w-4">:</span>
                  <p className="flex-1">
                    Bendahara bertugas menerima, menyimpan, menatausahakan, dan membukukan transaksi pengeluaran keuangan kas BOSP ke dalam aplikasi ARKAS secara tertib, transparan, dan akuntabel.
                  </p>
                </div>
                <div className="flex">
                  <span className="w-28 font-bold">KEDUA</span>
                  <span className="w-4">:</span>
                  <p className="flex-1">
                    Keputusan ini mulai berlaku sejak tanggal 1 Januari {tahunPerencanaan} dan apabila terdapat kekeliruan akan diperbaiki sebagaimana mestinya.
                  </p>
                </div>
              </div>

              {/* Signatures */}
              <div className="grid grid-cols-2 gap-8 pt-6 text-center text-xs font-sans">
                <div>
                  <p>Mengetahui,</p>
                  <p className="font-semibold">Kepala Dinas Pendidikan Kab. Jayapura</p>
                  <div className="h-16"></div>
                  <p className="font-bold underline">Drs. Eqberth C. Kopeuw, M.Pd</p>
                  <p>NIP. 19680412 199403 1 009</p>
                </div>
                <div>
                  <p>Ditetapkan di: Sentani</p>
                  <p className="font-semibold">Kepala {schoolProfile.namaSekolah}</p>
                  <div className="h-16"></div>
                  <p className="font-bold underline">{schoolProfile.kepalaSekolah.nama}</p>
                  <p>NIP. {schoolProfile.kepalaSekolah.nip}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Page break separator if printing bundle */}
        {selectedDoc === 'bundle' && <div className="page-break h-8 border-b-2 border-dashed border-slate-300"></div>}

        {/* ===================================================================== */}
        {/* DOKUMEN 6: LEMBAR DATA KONTAK RESMI & NOMOR WHATSAPP (VERIFIKASI)     */}
        {/* ===================================================================== */}
        {(selectedDoc === 'kontak_wa' || selectedDoc === 'bundle') && (
          <div className="space-y-4">
            <KopSurat
              schoolProfile={schoolProfile}
              judulDokumen="LEMBAR KONTAK RESMI & NOMOR WHATSAPP PENGELOLA DANA BOSP"
              nomorDokumen={`421.3 / ${schoolProfile.npsn} / KONTAK-BOSP / ${tahunPerencanaan}`}
              periodeDokumen={`Tahun Anggaran ${tahunPerencanaan}`}
              sumberDana="Verifikasi Administrasi Dinas Pendidikan Kabupaten Jayapura"
            />

            <div className="font-sans text-xs space-y-4">
              <p className="leading-relaxed text-justify">
                Untuk keperluan komunikasi cepat, pelaporan berkala, dan koordinasi verifikasi administrasi Tim Manajemen BOSP Dinas Pendidikan Kabupaten Jayapura, berikut disampaikan data identitas dan kontak resmi Kepala Sekolah serta Bendahara BOSP:
              </p>

              {/* Identitas Satuan Pendidikan */}
              <div className="border border-black p-4 space-y-2 rounded">
                <h4 className="font-bold uppercase text-[11px] border-b border-black pb-1">
                  A. IDENTITAS SATUAN PENDIDIKAN
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div className="flex">
                    <span className="w-36 text-slate-600">Nama Sekolah</span>
                    <span className="w-4">:</span>
                    <strong className="text-slate-900">{schoolProfile.namaSekolah}</strong>
                  </div>
                  <div className="flex">
                    <span className="w-36 text-slate-600">NPSN</span>
                    <span className="w-4">:</span>
                    <span className="font-mono font-bold">{schoolProfile.npsn}</span>
                  </div>
                  <div className="flex">
                    <span className="w-36 text-slate-600">Jenjang Pendidikan</span>
                    <span className="w-4">:</span>
                    <span>{schoolProfile.jenjang}</span>
                  </div>
                  <div className="flex">
                    <span className="w-36 text-slate-600">Alamat Lengkap</span>
                    <span className="w-4">:</span>
                    <span>{schoolProfile.alamat}, {schoolProfile.kecamatan}</span>
                  </div>
                  <div className="flex">
                    <span className="w-36 text-slate-600">Email Resmi</span>
                    <span className="w-4">:</span>
                    <span className="font-mono">{schoolProfile.email}</span>
                  </div>
                  <div className="flex">
                    <span className="w-36 text-slate-600">Telepon Sekolah</span>
                    <span className="w-4">:</span>
                    <span>{schoolProfile.telepon}</span>
                  </div>
                </div>
              </div>

              {/* Data Kepala Sekolah */}
              <div className="border border-black p-4 space-y-2 rounded">
                <h4 className="font-bold uppercase text-[11px] border-b border-black pb-1 flex items-center justify-between">
                  <span>B. DATA KEPALA SATUAN PENDIDIKAN</span>
                  <span className="text-[10px] text-blue-800 font-bold">Penanggung Jawab BOSP</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div className="flex">
                    <span className="w-36 text-slate-600">Nama Lengkap &amp; Gelar</span>
                    <span className="w-4">:</span>
                    <strong className="text-slate-900">{schoolProfile.kepalaSekolah.nama}</strong>
                  </div>
                  <div className="flex">
                    <span className="w-36 text-slate-600">NIP</span>
                    <span className="w-4">:</span>
                    <span className="font-mono">{schoolProfile.kepalaSekolah.nip}</span>
                  </div>
                  <div className="flex">
                    <span className="w-36 text-slate-600">Pangkat / Golongan</span>
                    <span className="w-4">:</span>
                    <span>{schoolProfile.kepalaSekolah.pangkat || 'Pembina / IV.a'}</span>
                  </div>
                  <div className="flex bg-amber-50 p-1 rounded border border-amber-200">
                    <span className="w-36 font-bold text-amber-900 flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5" /> Nomor WhatsApp
                    </span>
                    <span className="w-4 font-bold">:</span>
                    <strong className="font-mono text-sm text-slate-900">
                      {schoolProfile.nomorWhatsAppKepsek || '0812-4829-1082'}
                    </strong>
                  </div>
                </div>
              </div>

              {/* Data Bendahara BOSP */}
              <div className="border border-black p-4 space-y-2 rounded">
                <h4 className="font-bold uppercase text-[11px] border-b border-black pb-1 flex items-center justify-between">
                  <span>C. DATA BENDAHARA DANA BOSP</span>
                  <span className="text-[10px] text-emerald-800 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-300">
                    Wajib ASN: Terpenuhi
                  </span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div className="flex">
                    <span className="w-36 text-slate-600">Nama Lengkap &amp; Gelar</span>
                    <span className="w-4">:</span>
                    <strong className="text-slate-900">{schoolProfile.bendaharaBos.nama}</strong>
                  </div>
                  <div className="flex">
                    <span className="w-36 text-slate-600">NIP</span>
                    <span className="w-4">:</span>
                    <span className="font-mono">{schoolProfile.bendaharaBos.nip}</span>
                  </div>
                  <div className="flex">
                    <span className="w-36 text-slate-600">Status Kepegawaian</span>
                    <span className="w-4">:</span>
                    <strong className="text-emerald-800">
                      ASN ({schoolProfile.bendaharaBos.statusKepegawaian || 'PNS'})
                    </strong>
                  </div>
                  <div className="flex bg-emerald-50 p-1 rounded border border-emerald-200">
                    <span className="w-36 font-bold text-emerald-900 flex items-center gap-1">
                      <MessageSquare className="w-3.5 h-3.5" /> Nomor WhatsApp
                    </span>
                    <span className="w-4 font-bold">:</span>
                    <strong className="font-mono text-sm text-slate-900">
                      {schoolProfile.nomorWhatsAppBendahara || '0821-9877-3310'}
                    </strong>
                  </div>
                </div>
              </div>

              {/* Data Rekening Bank Penyalur */}
              <div className="border border-black p-4 space-y-2 rounded">
                <h4 className="font-bold uppercase text-[11px] border-b border-black pb-1">
                  D. DATA REKENING BANK PENYALUR DANA BOSP
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div className="flex">
                    <span className="w-36 text-slate-600">Nama Bank</span>
                    <span className="w-4">:</span>
                    <strong>{schoolProfile.rekeningBank.namaBank}</strong>
                  </div>
                  <div className="flex">
                    <span className="w-36 text-slate-600">Nomor Rekening</span>
                    <span className="w-4">:</span>
                    <strong className="font-mono text-blue-900">{schoolProfile.rekeningBank.noRekening}</strong>
                  </div>
                  <div className="flex">
                    <span className="w-36 text-slate-600">Cabang Pembuka</span>
                    <span className="w-4">:</span>
                    <span>{schoolProfile.rekeningBank.cabang}</span>
                  </div>
                  <div className="flex">
                    <span className="w-36 text-slate-600">Atas Nama Rekening</span>
                    <span className="w-4">:</span>
                    <span>{schoolProfile.rekeningBank.atasNama}</span>
                  </div>
                </div>
              </div>

              {/* Signatures */}
              <div className="grid grid-cols-2 gap-8 pt-6 text-center text-xs font-sans">
                <div>
                  <p>Mengetahui,</p>
                  <p className="font-semibold">Kepala {schoolProfile.namaSekolah}</p>
                  <div className="h-16"></div>
                  <p className="font-bold underline">{schoolProfile.kepalaSekolah.nama}</p>
                  <p>NIP. {schoolProfile.kepalaSekolah.nip}</p>
                </div>
                <div>
                  <p>{schoolProfile.kabupaten}, {new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                  <p className="font-semibold">Bendahara BOSP</p>
                  <div className="h-16"></div>
                  <p className="font-bold underline">{schoolProfile.bendaharaBos.nama}</p>
                  <p>NIP. {schoolProfile.bendaharaBos.nip}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Dokumen 1 fallback info if selected */}
        {selectedDoc === 'rapor_prioritas' && (
          <div className="space-y-4">
            <KopSurat
              schoolProfile={schoolProfile}
              judulDokumen="LEMBAR REKOMENDASI PRIORITAS RAPOR PENDIDIKAN"
              nomorDokumen={`421.3 / ${schoolProfile.npsn} / RAPOR-PRIORITAS / ${tahunPerencanaan}`}
              periodeDokumen={`Tahun Anggaran ${tahunPerencanaan}`}
              sumberDana="Rapor Mutu Kemendikdasmen RI"
            />
            <table className="w-full text-left text-xs border border-black border-collapse font-sans">
              <thead>
                <tr className="bg-slate-100 border-b border-black text-center font-bold text-[10px]">
                  <th className="p-2 border-r border-black w-8">NO</th>
                  <th className="p-2 border-r border-black">INDIKATOR MUTU</th>
                  <th className="p-2 border-r border-black">CAPAIAN</th>
                  <th className="p-2 border-r border-black">AKAR MASALAH &amp; INSPIRASI BENAHI</th>
                  <th className="p-2 text-right w-36">ESTIMASI BIAYA</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black">
                {raporPendidikanItems.map((item, idx) => (
                  <tr key={item.id}>
                    <td className="p-2 text-center border-r border-black font-mono">{idx + 1}</td>
                    <td className="p-2 border-r border-black font-bold">[{item.kodeIndikator}] {item.namaIndikator}</td>
                    <td className="p-2 border-r border-black">{item.capaian} ({item.skor})</td>
                    <td className="p-2 border-r border-black text-[11px]">
                      <div><strong>Akar:</strong> {item.akarMasalah}</div>
                      <div className="mt-1"><strong>Benahi:</strong> {item.inspirasiBenahi}</div>
                    </td>
                    <td className="p-2 text-right font-mono font-bold">{formatRupiah(item.kegiatanArkas.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Dokumen 3 fallback info if selected */}
        {selectedDoc === 'kertas_arkas' && (
          <div className="space-y-4">
            <KopSurat
              schoolProfile={schoolProfile}
              judulDokumen="LEMBAR KERJA ARKAS (RAPOR PENDIDIKAN)"
              nomorDokumen={`421.3 / ${schoolProfile.npsn} / LK-ARKAS / ${tahunPerencanaan}`}
              periodeDokumen={`Tahun Anggaran ${tahunPerencanaan}`}
              sumberDana="PBD BOSP"
            />
            <table className="w-full text-left text-xs border border-black border-collapse font-sans">
              <thead>
                <tr className="bg-slate-100 border-b border-black text-center font-bold text-[10px]">
                  <th className="p-2 border-r border-black w-8">NO</th>
                  <th className="p-2 border-r border-black">KODE SNP &amp; KEGIATAN</th>
                  <th className="p-2 border-r border-black">KODE REKENING</th>
                  <th className="p-2 border-r border-black">URAIAN BELANJA</th>
                  <th className="p-2 text-center">VOLUME</th>
                  <th className="p-2 text-right w-36">PAGU ANGGARAN</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black">
                {raporPendidikanItems.map((item, idx) => (
                  <tr key={item.id}>
                    <td className="p-2 text-center border-r border-black font-mono">{idx + 1}</td>
                    <td className="p-2 border-r border-black">
                      <strong>{item.kegiatanArkas.namaKegiatan}</strong>
                      <div className="text-[10px] text-slate-500 font-mono">{item.kegiatanArkas.kodeKegiatan}</div>
                    </td>
                    <td className="p-2 border-r border-black font-mono">{item.kegiatanArkas.kodeRekening}</td>
                    <td className="p-2 border-r border-black text-[11px]">{item.kegiatanArkas.uraian}</td>
                    <td className="p-2 text-center font-mono">{item.kegiatanArkas.volume} {item.kegiatanArkas.satuan}</td>
                    <td className="p-2 text-right font-mono font-bold">{formatRupiah(item.kegiatanArkas.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
