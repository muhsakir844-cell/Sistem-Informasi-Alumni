import { useState } from 'react';
import { Printer, X } from 'lucide-react';
import { AlumniRecord, InstitutionSettings } from '../types';
import { formatTanggalID } from '../utils/security';
import { PesantrenLogo } from './PesantrenLogo';

interface AlumniReportPrintModalProps {
  isOpen: boolean;
  onClose: () => void;
  records: AlumniRecord[];
  institution: InstitutionSettings;
  filterSummary?: string;
}

function formatAlamatRingkas(a: AlumniRecord): string {
  const parts = [a.alamatLengkap, a.desaKelurahan, a.kecamatan, a.kabupaten, a.provinsi]
    .map((s) => (s || '').trim())
    .filter((s) => s && s !== '-');
  return parts.length > 0 ? parts.join(', ') : '-';
}

function formatNamaOrtu(a: AlumniRecord, includeIbu: boolean): string {
  const ayah = a.namaAyah && a.namaAyah !== '-' ? a.namaAyah.trim() : '';
  const ibu = a.namaIbu && a.namaIbu !== '-' ? a.namaIbu.trim() : '';
  if (includeIbu) {
    if (ayah && ibu) return `${ayah} / ${ibu}`;
    return ayah || ibu || '-';
  }
  return ayah || ibu || '-';
}

export function AlumniReportPrintModal({
  isOpen,
  onClose,
  records,
  institution,
  filterSummary,
}: AlumniReportPrintModalProps) {
  const [includeNia, setIncludeNia] = useState(true);
  const [includeIbu, setIncludeIbu] = useState(true);

  if (!isOpen) return null;

  const todayStr = formatTanggalID(new Date().toISOString());

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 backdrop-blur-[1px] sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Cetak PDF Data Alumni"
    >
      <div className="flex max-h-[94vh] w-full max-w-6xl flex-col overflow-hidden rounded-lg border border-[#DFE3DA] bg-white shadow-2xl">
        {/* Toolbar */}
        <div className="print-hidden flex flex-wrap items-center justify-between gap-3 border-b border-[#DFE3DA] bg-[#F5F6F3] px-5 py-3">
          <div className="min-w-0">
            <p className="font-serif text-base font-semibold text-[#14532D]">
              Cetak PDF Rekapitulasi Data Alumni
            </p>
            <p className="text-xs text-[#556056]">
              {records.length} data alumni · Format A4 Landscape (pilih &ldquo;Simpan sebagai PDF&rdquo; di dialog cetak)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-[#3B463C]">
              <input
                type="checkbox"
                checked={includeNia}
                onChange={(e) => setIncludeNia(e.target.checked)}
                className="rounded border-[#CBD3C4] text-[#14532D]"
              />
              Tampilkan NIA
            </label>
            <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-[#3B463C]">
              <input
                type="checkbox"
                checked={includeIbu}
                onChange={(e) => setIncludeIbu(e.target.checked)}
                className="rounded border-[#CBD3C4] text-[#14532D]"
              />
              Ayah &amp; Ibu
            </label>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#14532D] px-4 py-1.5 text-xs font-semibold whitespace-nowrap text-white hover:bg-[#0E3A20]"
            >
              <Printer className="h-3.5 w-3.5" />
              Cetak / Simpan PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup pratinjau cetak"
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-[#556056] hover:bg-[#E4E8DF]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Printable Area */}
        <div className="flex-1 overflow-auto bg-[#ECEEE8] p-4 sm:p-6">
          <article
            id="printable-area"
            className="print-landscape mx-auto min-w-[820px] max-w-[297mm] rounded border border-[#CBD3C4] bg-white p-6 text-[#171D18] shadow-sm sm:p-8"
          >
            {/* Official Letterhead */}
            <header className="mb-4 border-b-2 border-[#14532D] pb-3.5">
              <div className="flex items-center gap-4">
                <PesantrenLogo
                  className="h-14 w-14 shrink-0"
                  variant="dark"
                  logoUrl={institution.logoUrl}
                  alt={institution.namaLembaga}
                />
                <div className="min-w-0 flex-1 text-center sm:text-left">
                  {institution.namaYayasan && (
                    <p className="text-[10px] font-semibold tracking-wider text-[#B08D3B] uppercase">
                      {institution.namaYayasan}
                    </p>
                  )}
                  <h2 className="font-serif text-lg font-bold tracking-tight text-[#0E3A20] uppercase sm:text-xl">
                    {institution.namaLembaga}
                  </h2>
                  <p className="text-[10px] text-[#556056]">
                    {[
                      institution.alamat,
                      institution.kabupatenKota,
                      institution.provinsi,
                      institution.kodePos,
                    ]
                      .filter(Boolean)
                      .join(', ')}
                    {institution.nspp ? ` · NSPP: ${institution.nspp}` : ''}
                  </p>
                  <p className="text-[10px] text-[#556056]">
                    {[
                      institution.telepon ? `Telp/WA: ${institution.telepon}` : '',
                      institution.email,
                      institution.website,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#B08D3B]/60 pt-2">
                <h3 className="font-serif text-sm font-semibold tracking-wide text-[#171D18] uppercase">
                  Daftar Data Alumni
                </h3>
                <p className="text-[10px] text-[#556056]">
                  {filterSummary ? `${filterSummary} · ` : ''}Total:{' '}
                  <strong className="tabular-nums text-[#171D18]">{records.length}</strong> Alumni
                  · Dicetak {todayStr}
                </p>
              </div>
            </header>

            {/* Required Report Table */}
            <table className="w-full border-collapse border border-[#9BA69B] text-[10.5px] leading-snug">
              <thead>
                <tr className="bg-[#0E3A20] text-white">
                  <th className="w-9 border border-[#9BA69B] px-2 py-2 text-center font-semibold">
                    No.
                  </th>
                  <th className="border border-[#9BA69B] px-2.5 py-2 text-left font-semibold">
                    Nama Lengkap
                  </th>
                  <th className="border border-[#9BA69B] px-2.5 py-2 text-left font-semibold">
                    Tempat, Tanggal Lahir
                  </th>
                  <th className="w-20 border border-[#9BA69B] px-2 py-2 text-center font-semibold">
                    Lulusan Tahun
                  </th>
                  <th className="border border-[#9BA69B] px-2.5 py-2 text-left font-semibold">
                    Nama Orang Tua
                  </th>
                  <th className="w-28 border border-[#9BA69B] px-2 py-2 text-left font-semibold">
                    No. WA
                  </th>
                  <th className="border border-[#9BA69B] px-2.5 py-2 text-left font-semibold">
                    Alamat
                  </th>
                </tr>
              </thead>
              <tbody>
                {records.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="border border-[#CBD3C4] px-4 py-8 text-center text-[#556056]"
                    >
                      Tidak ada data alumni untuk dicetak.
                    </td>
                  </tr>
                ) : (
                  records.map((a, idx) => (
                    <tr
                      key={a.id}
                      className={idx % 2 === 1 ? 'bg-[#F7F8F5]' : 'bg-white'}
                    >
                      <td className="border border-[#CBD3C4] px-2 py-1.5 text-center align-top tabular-nums">
                        {idx + 1}
                      </td>
                      <td className="border border-[#CBD3C4] px-2.5 py-1.5 align-top">
                        <p className="font-semibold text-[#171D18]">{a.namaLengkap}</p>
                        {includeNia && (
                          <p className="font-mono text-[9px] text-[#556056]">{a.nia}</p>
                        )}
                      </td>
                      <td className="border border-[#CBD3C4] px-2.5 py-1.5 align-top">
                        {a.tempatLahir && a.tempatLahir !== '-' ? `${a.tempatLahir}, ` : ''}
                        {a.tanggalLahir ? formatTanggalID(a.tanggalLahir) : '-'}
                      </td>
                      <td className="border border-[#CBD3C4] px-2 py-1.5 text-center align-top font-mono tabular-nums">
                        {a.tahunKelulusan}
                      </td>
                      <td className="border border-[#CBD3C4] px-2.5 py-1.5 align-top">
                        {formatNamaOrtu(a, includeIbu)}
                      </td>
                      <td className="border border-[#CBD3C4] px-2 py-1.5 align-top font-mono whitespace-nowrap">
                        {a.noWhatsapp || '-'}
                      </td>
                      <td className="border border-[#CBD3C4] px-2.5 py-1.5 align-top">
                        {formatAlamatRingkas(a)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>

            {/* Signature Footer */}
            <div className="mt-6 flex justify-end break-inside-avoid">
              <div className="w-64 text-center text-[11px]">
                <p className="text-[#556056]">
                  {institution.kotaCetak || institution.kabupatenKota || 'Kota'}, {todayStr}
                </p>
                <p className="mt-0.5 font-medium text-[#171D18]">
                  {institution.jabatanPenandatangan || 'Sekretariat Alumni'}
                </p>
                <div className="mx-auto mt-12 h-px w-48 bg-[#171D18]" />
                <p className="mt-1 font-semibold text-[#0E3A20]">
                  {institution.namaPenandatangan || institution.namaLembaga}
                </p>
                {institution.niyPenandatangan && (
                  <p className="font-mono text-[9.5px] text-[#556056]">
                    {institution.niyPenandatangan}
                  </p>
                )}
              </div>
            </div>
          </article>
        </div>
      </div>
    </div>
  );
}
