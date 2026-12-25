import { CreditCard, Pencil, Printer, X } from 'lucide-react';
import { AlumniRecord, InstitutionSettings } from '../types';
import { formatTanggalID, getInitials } from '../utils/security';
import { PesantrenLogo } from './PesantrenLogo';

interface BukuIndukSheetModalProps {
  record: AlumniRecord | null;
  institution: InstitutionSettings;
  onClose: () => void;
  onEdit?: (record: AlumniRecord) => void;
  onOpenCard?: (record: AlumniRecord) => void;
  canEdit?: boolean;
}

function SheetRow({ label, value, mono }: { label: string; value?: string | number; mono?: boolean }) {
  return (
    <tr className="border-b border-[#DFE3DA] last:border-b-0">
      <th className="w-[38%] bg-[#F7F8F5] px-3 py-1.5 text-left text-xs font-medium text-[#3B463C] sm:w-[34%]">
        {label}
      </th>
      <td
        className={`px-3 py-1.5 text-xs text-[#171D18] ${mono ? 'font-mono' : ''}`}
      >
        {value !== undefined && value !== null && String(value).trim() !== ''
          ? value
          : '-'}
      </td>
    </tr>
  );
}

function SectionBlock({ code, title, children }: { code: string; title: string; children: React.ReactNode }) {
  return (
    <section className="break-inside-avoid">
      <h4 className="mb-1.5 flex items-center gap-2 border-b border-[#14532D] pb-1 font-serif text-sm font-semibold text-[#14532D]">
        <span className="font-mono text-xs text-[#B08D3B]">{code}.</span>
        {title}
      </h4>
      <div className="overflow-hidden rounded border border-[#CBD3C4]">
        <table className="w-full border-collapse">
          <tbody>{children}</tbody>
        </table>
      </div>
    </section>
  );
}

export function BukuIndukSheetModal({
  record,
  institution,
  onClose,
  onEdit,
  onOpenCard,
  canEdit = false,
}: BukuIndukSheetModalProps) {
  if (!record) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 backdrop-blur-[1px] sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Lembar Buku Induk Alumni"
    >
      <div className="flex max-h-[94vh] w-full max-w-4xl flex-col overflow-hidden rounded-lg border border-[#DFE3DA] bg-white shadow-2xl">
        {/* Toolbar */}
        <div className="print-hidden flex flex-wrap items-center justify-between gap-3 border-b border-[#DFE3DA] bg-[#F5F6F3] px-5 py-3">
          <div className="min-w-0">
            <p className="truncate font-serif text-base font-semibold text-[#14532D]">
              Lembar Buku Induk Resmi
            </p>
            <p className="truncate text-xs text-[#556056]">
              <span className="font-mono">{record.nia}</span> · {record.namaLengkap}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {onOpenCard && (
              <button
                type="button"
                onClick={() => onOpenCard(record)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#CBD3C4] bg-white px-3 py-1.5 text-xs font-medium whitespace-nowrap text-[#171D18] hover:bg-[#ECEEE8]"
              >
                <CreditCard className="h-3.5 w-3.5" />
                Kartu Alumni
              </button>
            )}
            {canEdit && onEdit && (
              <button
                type="button"
                onClick={() => onEdit(record)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#14532D] bg-white px-3 py-1.5 text-xs font-medium whitespace-nowrap text-[#14532D] hover:bg-[#14532D]/5"
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit Data
              </button>
            )}
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#14532D] px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-white hover:bg-[#0E3A20]"
            >
              <Printer className="h-3.5 w-3.5" />
              Cetak / PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup lembar buku induk"
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-[#556056] hover:bg-[#E4E8DF]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Printable A4 Sheet */}
        <div className="flex-1 overflow-y-auto bg-[#ECEEE8] p-4 sm:p-6">
          <article
            id="printable-area"
            className="mx-auto max-w-[210mm] rounded border border-[#CBD3C4] bg-white p-6 text-[#171D18] shadow-sm sm:p-8"
          >
            {/* Official Letterhead */}
            <header className="mb-5 border-b-2 border-[#14532D] pb-4">
              <div className="flex items-center gap-4">
                <PesantrenLogo
                  className="h-16 w-16 shrink-0"
                  variant="dark"
                  logoUrl={institution.logoUrl}
                  alt={institution.namaLembaga}
                />
                <div className="min-w-0 flex-1 text-center sm:text-left">
                  {institution.namaYayasan && (
                    <p className="text-[11px] font-semibold tracking-wider text-[#B08D3B] uppercase">
                      {institution.namaYayasan}
                    </p>
                  )}
                  <h2 className="font-serif text-xl font-bold tracking-tight text-[#0E3A20] uppercase sm:text-2xl">
                    {institution.namaLembaga}
                  </h2>
                  <p className="text-[11px] text-[#556056]">
                    {[institution.alamat, institution.kabupatenKota, institution.provinsi]
                      .filter(Boolean)
                      .join(', ')}
                    {institution.website ? ` · ${institution.website}` : ''}
                  </p>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#B08D3B]/60 pt-2.5">
                <h3 className="font-serif text-base font-semibold tracking-wide text-[#171D18] uppercase">
                  Lembar Buku Induk Alumni
                </h3>
                <p className="font-mono text-xs font-semibold text-[#14532D]">
                  NIA: {record.nia} · Status: {record.statusVerifikasi}
                </p>
              </div>
            </header>

            {/* Identity Lead + 3x4 Photo Box */}
            <div className="mb-5 flex flex-col gap-4 sm:flex-row">
              <div className="flex-1">
                <SectionBlock code="A" title="Identitas Pribadi">
                  <SheetRow label="Nomor Induk Alumni (NIA)" value={record.nia} mono />
                  <SheetRow label="Nomor Induk Santri (NIS)" value={record.nisSebelumnya} mono />
                  <SheetRow label="Nama Lengkap" value={record.namaLengkap} />
                  <SheetRow label="Nama Panggilan" value={record.namaPanggilan} />
                  <SheetRow label="Jenis Kelamin" value={record.jenisKelamin} />
                  <SheetRow
                    label="Tempat, Tanggal Lahir"
                    value={`${record.tempatLahir}, ${formatTanggalID(record.tanggalLahir)}`}
                  />
                  <SheetRow label="Agama" value={record.agama} />
                  <SheetRow label="Alamat Lengkap" value={record.alamatLengkap} />
                  <SheetRow
                    label="Desa / Kecamatan"
                    value={`${record.desaKelurahan} / ${record.kecamatan}`}
                  />
                  <SheetRow
                    label="Kabupaten / Provinsi"
                    value={`${record.kabupaten}, ${record.provinsi} ${record.kodePos}`}
                  />
                  <SheetRow label="No. WhatsApp / Email" value={`${record.noWhatsapp} · ${record.email}`} />
                </SectionBlock>
              </div>

              <div className="flex shrink-0 flex-col items-center">
                <div className="h-[40mm] w-[30mm] overflow-hidden rounded border-2 border-[#14532D]/40 bg-[#F5F6F3]">
                  {record.fotoUrl ? (
                    <img
                      src={record.fotoUrl}
                      alt={record.namaLengkap}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div
                      className="flex h-full w-full items-center justify-center font-serif text-2xl font-semibold text-white"
                      style={{ backgroundColor: record.warnaMonogram }}
                    >
                      {getInitials(record.namaLengkap)}
                    </div>
                  )}
                </div>
                <p className="mt-1.5 text-[10px] text-[#556056]">Pas Foto 3 × 4</p>
              </div>
            </div>

            <div className="space-y-4">
              <SectionBlock code="B" title="Data Pendidikan di Pesantren">
                <SheetRow
                  label="Masa Mondok"
                  value={`${record.tahunMasukPesantren} – ${record.tahunKeluarPesantren}`}
                />
                <SheetRow label="Angkatan / Tahun Lulus" value={`${record.angkatan} · Lulus ${record.tahunKelulusan}`} />
                <SheetRow label="Jenjang Pendidikan" value={record.jenjangPesantren} />
                <SheetRow label="Program Pendidikan" value={record.programPendidikan} />
                <SheetRow label="Asal Sekolah Sebelumnya" value={record.asalSekolah} />
                <SheetRow label="Nomor Ijazah / Syahadah" value={record.noIjazah} mono />
                <SheetRow label="Catatan Khusus" value={record.catatanKhususPesantren} />
              </SectionBlock>

              <SectionBlock code="C" title="Data Keluarga">
                <SheetRow label="Nama Ayah" value={record.namaAyah} />
                <SheetRow label="Pekerjaan Ayah" value={record.pekerjaanAyah} />
                <SheetRow label="Nama Ibu" value={record.namaIbu} />
                <SheetRow label="Pekerjaan Ibu" value={record.pekerjaanIbu} />
                <SheetRow label="Alamat Orang Tua" value={record.alamatOrangTua} />
                <SheetRow label="No. WhatsApp Orang Tua" value={record.noWhatsappOrangTua} mono />
              </SectionBlock>

              <SectionBlock code="D" title="Data Pendidikan Setelah Pesantren">
                <SheetRow label="Pendidikan Terakhir" value={record.pendidikanTerakhir} />
                <SheetRow label="Perguruan Tinggi / Sekolah" value={record.namaPerguruanTinggi} />
                <SheetRow label="Program Studi" value={record.programStudi} />
                <SheetRow
                  label="Tahun Masuk / Lulus"
                  value={`${record.tahunMasukLanjut || '-'} / ${record.tahunLulusLanjut || '-'}`}
                />
                {record.riwayatPendidikan.length > 0 && (
                  <SheetRow
                    label="Riwayat Lanjutan"
                    value={record.riwayatPendidikan
                      .map((e) => `${e.jenjang} ${e.institusi} (${e.prodi || '-'}, ${e.tahunMasuk}-${e.tahunLulus})`)
                      .join('; ')}
                  />
                )}
              </SectionBlock>

              <SectionBlock code="E" title="Data Pekerjaan & Tracer Study">
                <SheetRow label="Status Alumni" value={record.statusAlumni} />
                <SheetRow label="Status Pekerjaan" value={record.statusPekerjaan} />
                <SheetRow label="Instansi / Perusahaan" value={record.namaInstansi} />
                <SheetRow label="Jabatan / Bidang" value={`${record.jabatan} · ${record.bidangPekerjaan}`} />
                <SheetRow
                  label="Alamat / Kota Kerja"
                  value={`${record.alamatTempatKerja}, ${record.kotaTempatKerja}`}
                />
                {record.riwayatPekerjaan.length > 0 && (
                  <SheetRow
                    label="Riwayat Perubahan Kerja"
                    value={record.riwayatPekerjaan
                      .map((j) => `${j.jabatan} di ${j.instansi} (${j.periode})`)
                      .join('; ')}
                  />
                )}
              </SectionBlock>

              <SectionBlock code="F" title="Data Tambahan">
                <SheetRow label="Status Pernikahan" value={record.statusPernikahan} />
                <SheetRow label="Riwayat Organisasi" value={record.riwayatOrganisasi} />
                <SheetRow label="Prestasi" value={record.prestasi} />
                <SheetRow label="Keterampilan" value={record.keterampilan} />
                <SheetRow label="Aktivitas Sosial" value={record.aktivitasSosial} />
                <SheetRow label="Catatan Alumni" value={record.catatanAlumni} />
              </SectionBlock>
            </div>

            {/* Official Signature Footer */}
            <div className="mt-8 grid grid-cols-2 gap-6 break-inside-avoid pt-2 text-center text-xs">
              <div>
                <p className="text-[#556056]">Arsip Tercatat Pada</p>
                <p className="mt-0.5 font-medium text-[#171D18]">
                  {formatTanggalID(record.updatedAt)}
                </p>
                <p className="mt-12 text-[#556056]">Alumni Bersangkutan,</p>
                <p className="mt-1 font-semibold underline">{record.namaLengkap}</p>
              </div>
              <div>
                <p className="text-[#556056]">
                  {institution.kotaCetak || institution.kabupatenKota || 'Kota'},{' '}
                  {formatTanggalID(new Date().toISOString())}
                </p>
                <p className="mt-0.5 font-medium text-[#171D18]">
                  {institution.jabatanPenandatangan || 'Sekretariat Buku Induk Alumni'}
                </p>
                <div className="mx-auto mt-10 h-0.5 w-44 bg-[#171D18]" />
                <p className="mt-1 font-semibold text-[#14532D]">
                  {institution.namaPenandatangan || institution.namaLembaga}
                </p>
                {institution.niyPenandatangan && (
                  <p className="font-mono text-[10px] text-[#556056]">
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
