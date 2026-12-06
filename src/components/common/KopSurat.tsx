/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { SchoolProfile } from '../../types';

interface KopSuratProps {
  schoolProfile: SchoolProfile;
  judulDokumen?: string;
  nomorDokumen?: string;
  periodeDokumen?: string;
  sumberDana?: string;
  className?: string;
}

export const KopSurat: React.FC<KopSuratProps> = ({
  schoolProfile,
  judulDokumen,
  nomorDokumen,
  periodeDokumen,
  sumberDana,
  className = ''
}) => {
  // Construct complete address line
  const alamatLengkap = [
    schoolProfile.alamat,
    schoolProfile.kelurahan ? `Kel. ${schoolProfile.kelurahan}` : '',
    schoolProfile.kecamatan ? `Kec. ${schoolProfile.kecamatan}` : '',
    schoolProfile.kabupaten,
    schoolProfile.provinsi,
    schoolProfile.kodePos ? `Kode Pos ${schoolProfile.kodePos}` : ''
  ].filter(Boolean).join(', ');

  const kontak = [
    schoolProfile.telepon ? `Telp: ${schoolProfile.telepon}` : '',
    schoolProfile.email ? `Email: ${schoolProfile.email}` : '',
    schoolProfile.npsn ? `NPSN: ${schoolProfile.npsn}` : ''
  ].filter(Boolean).join(' · ');

  return (
    <div className={`w-full text-center pb-4 mb-4 ${className}`}>
      {/* Baris 1: PEMERINTAH KABUPATEN JAYAPURA */}
      <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-black font-sans leading-tight">
        PEMERINTAH KABUPATEN JAYAPURA
      </h3>

      {/* Baris 2: DINAS PENDIDIKAN */}
      <h2 className="text-sm sm:text-base font-bold uppercase tracking-wide text-black font-sans leading-tight mt-0.5">
        DINAS PENDIDIKAN
      </h2>

      {/* Baris 3: Nama Sekolah */}
      <h1 className="text-base sm:text-lg font-extrabold uppercase tracking-wide text-black font-sans leading-snug mt-1">
        {schoolProfile.namaSekolah || 'SMP NEGERI 7 SENTANI'}
      </h1>

      {/* Baris 4: Alamat Lengkap */}
      <p className="text-[10px] sm:text-xs font-normal text-black font-sans mt-0.5 leading-tight">
        {alamatLengkap}
      </p>
      {kontak && (
        <p className="text-[9px] sm:text-[10px] font-normal text-slate-700 font-sans mt-0.5">
          {kontak}
        </p>
      )}

      {/* Garis Ganda Resmi Kop Dinas (Double Border Line) */}
      <div className="mt-2.5 border-b-4 border-double border-black"></div>

      {/* Judul Dokumen (Jika Ada) */}
      {judulDokumen && (
        <div className="mt-4 text-center">
          <h2 className="text-xs sm:text-sm font-extrabold uppercase underline decoration-2 tracking-wide font-sans text-black">
            {judulDokumen}
          </h2>
          {nomorDokumen && (
            <p className="text-xs font-mono font-medium mt-0.5 text-black">
              Nomor: {nomorDokumen}
            </p>
          )}
          {periodeDokumen && (
            <p className="text-xs font-sans mt-0.5 text-black">
              Periode: <strong>{periodeDokumen}</strong>
            </p>
          )}
          {sumberDana && (
            <p className="text-[11px] font-sans mt-0.5 text-slate-700">
              Sumber Dana: <strong>{sumberDana}</strong>
            </p>
          )}
        </div>
      )}
    </div>
  );
};
