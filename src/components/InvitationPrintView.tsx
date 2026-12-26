import { useEffect, useMemo, useState } from 'react';
import {
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Printer,
  RotateCcw,
  Save,
  Search,
  Square,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import {
  AlumniRecord,
  InstitutionSettings,
  InvitationConfig,
  MasterDataStore,
} from '../types';
import { formatTanggalID } from '../utils/security';
import { PesantrenLogo } from './PesantrenLogo';

interface InvitationPrintViewProps {
  alumni: AlumniRecord[];
  masterData: MasterDataStore;
  institution: InstitutionSettings;
  config: InvitationConfig;
  initialSelectedIds?: string[];
  onSaveConfig: (next: InvitationConfig) => void;
  notify: (text: string, type?: 'success' | 'info' | 'error') => void;
}

export function createDefaultInvitationConfig(
  institution: InstitutionSettings
): InvitationConfig {
  return {
    judulAcara: 'Pertemuan Akbar & Reuni Alumni',
    nomorSurat: '014/PAN-ALUMNI/2026',
    lampiran: '-',
    perihal: 'Undangan Pertemuan Akbar Alumni',
    tanggalSurat: new Date().toISOString().slice(0, 10),
    sapaanTujuan: 'Sdr./Sdri.',
    hariTanggalAcara: 'Ahad, 26 April 2026 / 8 Dzulqa’dah 1447 H',
    waktuAcara: '08.00 WIB – selesai',
    tempatAcara: `Aula Utama ${institution.namaLembaga}, ${institution.alamat}`,
    agenda:
      '1. Pembukaan & Pembacaan Kalam Ilahi\n2. Mauidhoh Hasanah & Doa Bersama\n3. Laporan & Musyawarah Pengurus Alumni\n4. Ramah Tamah & Foto Bersama per Angkatan',
    penutup:
      'Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Saudara/i berkenan hadir tepat waktu untuk menyambung tali silaturahmi serta mempererat ukhuwah.',
    gunakanPanitiaKustom: false,
    jabatanPanitia: 'Ketua Panitia Pertemuan Akbar',
    namaPanitia: '',
    kontakPanitia: institution.telepon || '',
    tampilkanQr: true,
    tampilkanAlamatTujuan: true,
  };
}

function formatAlamatTujuan(a: AlumniRecord): string {
  const parts = [a.desaKelurahan, a.kecamatan, a.kabupaten, a.provinsi]
    .map((s) => (s || '').trim())
    .filter((s) => s && s !== '-');
  return parts.length > 0 ? parts.join(', ') : '';
}

function InvitationSheet({
  recipient,
  institution,
  config,
  seqIndex,
}: {
  recipient: AlumniRecord;
  institution: InstitutionSettings;
  config: InvitationConfig;
  seqIndex: number;
}) {
  const domain = institution.website || 'alumni.miftahulihsan.sch.id';
  const qrValue = `https://${domain}/presensi/${encodeURIComponent(recipient.nia)}`;
  const kota = institution.kotaCetak || institution.kabupatenKota || 'Kota';
  const tglSurat = config.tanggalSurat ? formatTanggalID(config.tanggalSurat) : formatTanggalID(new Date().toISOString());
  const signerRole =
    config.gunakanPanitiaKustom && config.jabatanPanitia.trim()
      ? config.jabatanPanitia.trim()
      : institution.jabatanPenandatangan || 'Sekretariat Buku Induk Alumni';
  const signerName =
    config.gunakanPanitiaKustom && config.namaPanitia.trim()
      ? config.namaPanitia.trim()
      : institution.namaPenandatangan || institution.namaLembaga;
  const alamatTujuan = formatAlamatTujuan(recipient);

  // Add subtle sequence suffix only when user fills a letter number ending in digits or keep clean
  const displayNomor = config.nomorSurat.trim() || '-';

  return (
    <article className="mx-auto flex w-full max-w-[210mm] break-inside-avoid flex-col justify-between rounded border border-[#CBD3C4] bg-white p-7 text-[#171D18] shadow-sm sm:p-9 print:min-h-0 print:rounded-none print:border-0 print:px-1 print:py-0 print:shadow-none">
      <div>
        {/* Official Letterhead */}
        <header className="border-b-2 border-[#14532D] pb-3 print:pb-2">
          <div className="flex items-center gap-3">
            <PesantrenLogo
              className="h-14 w-14 shrink-0 print:h-12 print:w-12"
              variant="dark"
              logoUrl={institution.logoUrl}
              alt={institution.namaLembaga}
            />
            <div className="min-w-0 flex-1 text-center">
              {institution.namaYayasan && (
                <p className="text-[10px] font-semibold tracking-wider text-[#B08D3B] uppercase">
                  {institution.namaYayasan}
                </p>
              )}
              <h2 className="whitespace-nowrap font-serif text-[12px] font-bold tracking-tight text-[#0E3A20] uppercase sm:text-[14.5px] print:text-[14.5px]">
                Ikatan Santri Alumni Miftahul Ihsan - Al Ma&apos;arif Plus
              </h2>
              <p className="mt-0.5 text-[10.5px] text-[#556056]">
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
              <p className="text-[10.5px] text-[#556056]">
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
          <div className="mt-1 h-px w-full bg-[#B08D3B]" />
        </header>

        {/* Letter Metadata */}
        <div className="mt-4 flex flex-col justify-between gap-2 text-xs sm:flex-row print:mt-3 print:flex-row">
          <table className="border-collapse">
            <tbody>
              <tr>
                <td className="w-20 py-0.5 text-[#556056]">Nomor</td>
                <td className="w-3 py-0.5">:</td>
                <td className="py-0.5 font-mono font-medium text-[#171D18]">
                  {displayNomor}
                  {seqIndex > 0 ? (
                    <span className="ml-1 text-[10px] text-[#6B766C]">
                      (Reg. {String(seqIndex).padStart(3, '0')})
                    </span>
                  ) : null}
                </td>
              </tr>
              <tr>
                <td className="py-0.5 text-[#556056]">Lampiran</td>
                <td className="py-0.5">:</td>
                <td className="py-0.5 text-[#171D18]">{config.lampiran || '-'}</td>
              </tr>
              <tr>
                <td className="py-0.5 text-[#556056]">Perihal</td>
                <td className="py-0.5">:</td>
                <td className="py-0.5 font-semibold text-[#0E3A20]">
                  {config.perihal || config.judulAcara}
                </td>
              </tr>
            </tbody>
          </table>

          <p className="text-right text-xs text-[#171D18]">
            {kota}, {tglSurat}
          </p>
        </div>

        {/* Personalized Recipient Block */}
        <div className="mt-5 rounded-md border border-[#DFE3DA] bg-[#F9FAF7] px-4 py-2.5 text-sm print:mt-3.5 print:px-3.5 print:py-2">
          <p className="text-[11px] text-[#556056]">Kepada Yth.</p>
          <p className="mt-0.5 font-serif text-[15px] font-bold text-[#0E3A20] print:text-sm">
            {config.sapaanTujuan ? `${config.sapaanTujuan.trim()} ` : ''}
            {recipient.namaLengkap}
          </p>
          <p className="mt-0.5 text-[11px] text-[#3B463C]">
            {recipient.angkatan} · Lulus Tahun {recipient.tahunKelulusan} ·{' '}
            <span className="font-mono">{recipient.nia}</span>
          </p>
          {config.tampilkanAlamatTujuan && alamatTujuan && (
            <p className="mt-0.5 text-[11px] text-[#556056]">{alamatTujuan}</p>
          )}
          <p className="mt-0.5 text-[11px] font-medium text-[#171D18]">di Tempat</p>
        </div>

        {/* Greeting & Body */}
        <div className="mt-4 space-y-3 text-[12.5px] leading-relaxed text-[#1F2620] print:mt-3.5 print:space-y-2.5 print:text-[11.5px] print:leading-snug">
          <p className="font-serif italic text-[#0E3A20]">
            Assalamu’alaikum Warahmatullahi Wabarakatuh.
          </p>
          <p>
            Segala puji bagi Allah Subhanahu wa Ta’ala yang senantiasa melimpahkan rahmat dan
            hidayah-Nya kepada kita semua. Shalawat serta salam semoga tercurah kepada Nabi
            Muhammad Shallallahu ‘Alaihi wa Sallam, keluarga, sahabat, dan umatnya hingga akhir
            zaman.
          </p>
          <p>
            Dalam rangka mempererat tali silaturahmi dan ukhuwah antaralumni, kami mengundang
            kehadiran Saudara/i pada kegiatan{' '}
            <strong className="text-[#0E3A20]">{config.judulAcara}</strong>{' '}
            {institution.namaLembaga} yang Insya Allah akan dilaksanakan pada:
          </p>

          {/* Event Schedule Box */}
          <div className="rounded-md border border-[#14532D]/30 bg-white px-4 py-3 print:px-3.5 print:py-2">
            <table className="w-full border-collapse text-[12.5px] print:text-[11.5px]">
              <tbody>
                <tr>
                  <td className="w-28 py-1 align-top font-medium text-[#556056] print:py-0.5">
                    Hari / Tanggal
                  </td>
                  <td className="w-3.5 py-1 align-top print:py-0.5">:</td>
                  <td className="py-1 font-semibold text-[#171D18] print:py-0.5">
                    {config.hariTanggalAcara || '-'}
                  </td>
                </tr>
                <tr>
                  <td className="py-1 align-top font-medium text-[#556056] print:py-0.5">Waktu</td>
                  <td className="py-1 align-top print:py-0.5">:</td>
                  <td className="py-1 text-[#171D18] print:py-0.5">{config.waktuAcara || '-'}</td>
                </tr>
                <tr>
                  <td className="py-1 align-top font-medium text-[#556056] print:py-0.5">Tempat</td>
                  <td className="py-1 align-top print:py-0.5">:</td>
                  <td className="py-1 text-[#171D18] print:py-0.5">{config.tempatAcara || '-'}</td>
                </tr>
                {config.agenda.trim() && (
                  <tr>
                    <td className="py-1 align-top font-medium text-[#556056] print:py-0.5">Agenda</td>
                    <td className="py-1 align-top print:py-0.5">:</td>
                    <td className="py-1 whitespace-pre-line text-[#171D18] print:py-0.5">
                      {config.agenda}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <p>{config.penutup}</p>
          {config.kontakPanitia.trim() && (
            <p className="text-[11.5px] text-[#3B463C] print:text-[11px]">
              Konfirmasi kehadiran / informasi panitia:{' '}
              <span className="font-mono font-semibold text-[#14532D]">
                {config.kontakPanitia}
              </span>
            </p>
          )}
          <p>
            Demikian undangan ini kami sampaikan. Atas perhatian dan kehadirannya kami ucapkan
            terima kasih.
          </p>
          <p className="font-serif italic text-[#0E3A20]">
            Wassalamu’alaikum Warahmatullahi Wabarakatuh.
          </p>
        </div>
      </div>

      {/* Signature & Optional Attendance QR */}
      <footer className="mt-7 flex break-inside-avoid items-end justify-between gap-6 border-t border-[#ECEEE8] pt-4 print:mt-5 print:pt-3">
        {config.tampilkanQr ? (
          <div className="flex items-center gap-3">
            <div className="rounded border border-[#CBD3C4] bg-white p-1.5 print:p-1">
              <QRCodeSVG
                value={qrValue}
                size={62}
                level="M"
                fgColor="#0E3A20"
                bgColor="#FFFFFF"
              />
            </div>
            <div className="text-[10px] leading-snug text-[#556056]">
              <p className="font-semibold text-[#0E3A20]">QR Presensi Undangan</p>
              <p className="font-mono">{recipient.nia}</p>
              <p className="max-w-[165px]">
                Tunjukkan undangan ini saat registrasi kehadiran di lokasi acara.
              </p>
            </div>
          </div>
        ) : (
          <div />
        )}

        <div className="w-60 text-center text-xs print:text-[11px]">
          <p className="text-[#556056]">Hormat kami,</p>
          <p className="mt-0.5 font-medium text-[#171D18]">{signerRole}</p>
          <div className="mx-auto mt-11 h-px w-44 bg-[#171D18] print:mt-10" />
          <p className="mt-1 font-semibold text-[#0E3A20]">{signerName}</p>
          {!config.gunakanPanitiaKustom && institution.niyPenandatangan && (
            <p className="font-mono text-[10px] text-[#556056]">
              {institution.niyPenandatangan}
            </p>
          )}
        </div>
      </footer>
    </article>
  );
}

export function InvitationPrintView({
  alumni,
  masterData,
  institution,
  config,
  initialSelectedIds,
  onSaveConfig,
  notify,
}: InvitationPrintViewProps) {
  const [form, setForm] = useState<InvitationConfig>(config);
  const [search, setSearch] = useState('');
  const [filterAngkatan, setFilterAngkatan] = useState('');
  const [filterTahun, setFilterTahun] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>(() => {
    if (initialSelectedIds && initialSelectedIds.length > 0) return initialSelectedIds;
    return alumni[0] ? [alumni[0].id] : [];
  });
  const [previewIdx, setPreviewIdx] = useState(0);

  useEffect(() => {
    setForm(config);
  }, [config]);

  useEffect(() => {
    if (initialSelectedIds && initialSelectedIds.length > 0) {
      setSelectedIds(initialSelectedIds);
      setPreviewIdx(0);
    }
  }, [initialSelectedIds]);

  const uniqueYears = useMemo(
    () => Array.from(new Set(alumni.map((a) => a.tahunKelulusan))).sort((a, b) => b - a),
    [alumni]
  );

  const filteredAlumni = useMemo(() => {
    const q = search.trim().toLowerCase();
    return alumni.filter((a) => {
      if (q) {
        const hit =
          a.namaLengkap.toLowerCase().includes(q) ||
          a.nia.toLowerCase().includes(q) ||
          a.kabupaten.toLowerCase().includes(q);
        if (!hit) return false;
      }
      if (filterAngkatan && a.angkatan !== filterAngkatan) return false;
      if (filterTahun && String(a.tahunKelulusan) !== filterTahun) return false;
      return true;
    });
  }, [alumni, search, filterAngkatan, filterTahun]);

  const selectedRecords = useMemo(
    () => alumni.filter((a) => selectedIds.includes(a.id)),
    [alumni, selectedIds]
  );

  const safePreviewIdx = Math.min(previewIdx, Math.max(0, selectedRecords.length - 1));

  const toggleId = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
    setPreviewIdx(0);
  };

  const selectAllFiltered = () => {
    setSelectedIds(Array.from(new Set([...selectedIds, ...filteredAlumni.map((a) => a.id)])));
    setPreviewIdx(0);
  };

  const clearSelection = () => {
    setSelectedIds([]);
    setPreviewIdx(0);
  };

  const updateField = <K extends keyof InvitationConfig>(
    key: K,
    val: InvitationConfig[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: val }));
  };

  const handleSaveTemplate = () => {
    onSaveConfig(form);
  };

  const handlePrint = () => {
    if (selectedRecords.length === 0) {
      notify('Pilih minimal 1 alumni tujuan sebelum mencetak undangan.', 'error');
      return;
    }
    window.print();
  };

  const inputCls =
    'w-full rounded-md border border-[#CBD3C4] bg-white px-3 py-1.5 text-xs text-[#171D18] focus:border-[#14532D] focus:outline-none focus:ring-2 focus:ring-[#14532D]/15';
  const labelCls = 'mb-1 block text-[11px] font-medium text-[#3B463C]';

  return (
    <div className="space-y-5">
      {/* Action Bar */}
      <div className="print-hidden flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#DFE3DA] bg-white p-4">
        <div>
          <p className="font-serif text-base font-semibold text-[#171D18]">
            Undangan Personal Otomatis dari Data Alumni
          </p>
          <p className="text-xs text-[#556056]">
            <strong className="tabular-nums text-[#14532D]">{selectedRecords.length}</strong>{' '}
            penerima dipilih · 1 undangan resmi per halaman A4
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setForm(createDefaultInvitationConfig(institution))}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#CBD3C4] bg-white px-3 py-2 text-xs font-medium whitespace-nowrap text-[#556056] hover:bg-[#F5F6F3]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Template
          </button>
          <button
            type="button"
            onClick={handleSaveTemplate}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#14532D] bg-white px-3.5 py-2 text-xs font-medium whitespace-nowrap text-[#14532D] hover:bg-[#14532D]/5"
          >
            <Save className="h-3.5 w-3.5" />
            Simpan Format
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#14532D] px-4 py-2 text-xs font-semibold whitespace-nowrap text-white hover:bg-[#0E3A20]"
          >
            <Printer className="h-4 w-4" />
            Cetak Undangan ({selectedRecords.length})
          </button>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="grid gap-5 xl:grid-cols-12">
        {/* Left Control Column */}
        <div className="print-hidden space-y-5 xl:col-span-5">
          {/* Recipient Picker */}
          <section className="overflow-hidden rounded-lg border border-[#DFE3DA] bg-white">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ECEEE8] bg-[#F5F6F3] px-4 py-3">
              <h3 className="text-xs font-semibold text-[#171D18]">
                Pilih Alumni Tujuan ({filteredAlumni.length})
              </h3>
              <div className="flex items-center gap-2 text-[11px]">
                <button
                  type="button"
                  onClick={selectAllFiltered}
                  className="cursor-pointer font-medium text-[#14532D] hover:underline"
                >
                  Pilih Semua
                </button>
                <span className="text-[#CBD3C4]">·</span>
                <button
                  type="button"
                  onClick={clearSelection}
                  className="cursor-pointer text-[#556056] hover:text-red-600 hover:underline"
                >
                  Kosongkan
                </button>
              </div>
            </div>

            <div className="space-y-2 border-b border-[#ECEEE8] p-3">
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#6B766C]" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari nama, NIA, atau kota..."
                  className="w-full rounded-md border border-[#CBD3C4] bg-white py-1.5 pr-3 pl-8 text-xs focus:border-[#14532D] focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={filterAngkatan}
                  onChange={(e) => setFilterAngkatan(e.target.value)}
                  className={inputCls}
                >
                  <option value="">Semua Angkatan</option>
                  {masterData.angkatan.map((a) => (
                    <option key={a.id} value={a.nama}>
                      {a.nama}
                    </option>
                  ))}
                </select>
                <select
                  value={filterTahun}
                  onChange={(e) => setFilterTahun(e.target.value)}
                  className={inputCls}
                >
                  <option value="">Semua Tahun Lulus</option>
                  {uniqueYears.map((y) => (
                    <option key={y} value={String(y)}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="max-h-60 divide-y divide-[#ECEEE8] overflow-y-auto">
              {filteredAlumni.length === 0 ? (
                <p className="px-4 py-6 text-center text-xs text-[#556056]">
                  Tidak ada alumni cocok dengan filter.
                </p>
              ) : (
                filteredAlumni.map((a) => {
                  const checked = selectedIds.includes(a.id);
                  return (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => toggleId(a.id)}
                      className={`flex w-full cursor-pointer items-center gap-2.5 px-4 py-2.5 text-left transition-colors ${
                        checked ? 'bg-[#14532D]/7' : 'hover:bg-[#F9FAF7]'
                      }`}
                    >
                      {checked ? (
                        <CheckSquare className="h-4 w-4 shrink-0 text-[#14532D]" />
                      ) : (
                        <Square className="h-4 w-4 shrink-0 text-[#8C958D]" />
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-medium text-[#171D18]">
                          {a.namaLengkap}
                        </p>
                        <p className="truncate text-[10.5px] text-[#556056]">
                          <span className="font-mono">{a.nia}</span> · {a.angkatan} ·{' '}
                          {a.tahunKelulusan}
                        </p>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </section>

          {/* Invitation Event Editor */}
          <section className="rounded-lg border border-[#DFE3DA] bg-white p-4">
            <h3 className="mb-3 border-b border-[#ECEEE8] pb-2 font-serif text-sm font-semibold text-[#14532D]">
              Detail Surat & Jadwal Pertemuan Akbar
            </h3>
            <div className="space-y-3">
              <div>
                <label className={labelCls}>Judul Acara</label>
                <input
                  type="text"
                  value={form.judulAcara}
                  onChange={(e) => updateField('judulAcara', e.target.value)}
                  className={inputCls}
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className={labelCls}>Nomor Surat</label>
                  <input
                    type="text"
                    value={form.nomorSurat}
                    onChange={(e) => updateField('nomorSurat', e.target.value)}
                    className={`${inputCls} font-mono`}
                  />
                </div>
                <div>
                  <label className={labelCls}>Tanggal Surat</label>
                  <input
                    type="date"
                    value={form.tanggalSurat}
                    onChange={(e) => updateField('tanggalSurat', e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Lampiran</label>
                  <input
                    type="text"
                    value={form.lampiran}
                    onChange={(e) => updateField('lampiran', e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Sapaan Tujuan</label>
                  <input
                    type="text"
                    value={form.sapaanTujuan}
                    onChange={(e) => updateField('sapaanTujuan', e.target.value)}
                    placeholder="Sdr./Sdri. atau Bpk./Ibu"
                    className={inputCls}
                  />
                </div>
              </div>

              <div>
                <label className={labelCls}>Perihal</label>
                <input
                  type="text"
                  value={form.perihal}
                  onChange={(e) => updateField('perihal', e.target.value)}
                  className={inputCls}
                />
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div>
                  <label className={labelCls}>Hari & Tanggal Acara</label>
                  <input
                    type="text"
                    value={form.hariTanggalAcara}
                    onChange={(e) => updateField('hariTanggalAcara', e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Waktu Acara</label>
                  <input
                    type="text"
                    value={form.waktuAcara}
                    onChange={(e) => updateField('waktuAcara', e.target.value)}
                    className={inputCls}
                  />
                </div>
              </div>

              <div>
                <label className={labelCls}>Tempat Acara</label>
                <input
                  type="text"
                  value={form.tempatAcara}
                  onChange={(e) => updateField('tempatAcara', e.target.value)}
                  className={inputCls}
                />
              </div>

              <div>
                <label className={labelCls}>Susunan Agenda</label>
                <textarea
                  rows={3}
                  value={form.agenda}
                  onChange={(e) => updateField('agenda', e.target.value)}
                  className={inputCls}
                />
              </div>

              <div>
                <label className={labelCls}>Paragraf Penutup</label>
                <textarea
                  rows={2}
                  value={form.penutup}
                  onChange={(e) => updateField('penutup', e.target.value)}
                  className={inputCls}
                />
              </div>

              <div>
                <label className={labelCls}>Kontak Konfirmasi / WA Panitia</label>
                <input
                  type="text"
                  value={form.kontakPanitia}
                  onChange={(e) => updateField('kontakPanitia', e.target.value)}
                  className={`${inputCls} font-mono`}
                />
              </div>

              <div className="space-y-2 border-t border-[#ECEEE8] pt-3">
                <label className="flex cursor-pointer items-center gap-2 text-xs text-[#3B463C]">
                  <input
                    type="checkbox"
                    checked={form.tampilkanAlamatTujuan}
                    onChange={(e) =>
                      updateField('tampilkanAlamatTujuan', e.target.checked)
                    }
                    className="rounded border-[#CBD3C4] text-[#14532D]"
                  />
                  Tampilkan domisili alumni pada tujuan surat
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-xs text-[#3B463C]">
                  <input
                    type="checkbox"
                    checked={form.tampilkanQr}
                    onChange={(e) => updateField('tampilkanQr', e.target.checked)}
                    className="rounded border-[#CBD3C4] text-[#14532D]"
                  />
                  Sertakan QR Code presensi undangan
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-xs text-[#3B463C]">
                  <input
                    type="checkbox"
                    checked={form.gunakanPanitiaKustom}
                    onChange={(e) =>
                      updateField('gunakanPanitiaKustom', e.target.checked)
                    }
                    className="rounded border-[#CBD3C4] text-[#14532D]"
                  />
                  Gunakan penandatangan Ketua Panitia kustom
                </label>
              </div>

              {form.gunakanPanitiaKustom && (
                <div className="grid grid-cols-2 gap-2.5 rounded-md bg-[#F9FAF7] p-3">
                  <div>
                    <label className={labelCls}>Jabatan Panitia</label>
                    <input
                      type="text"
                      value={form.jabatanPanitia}
                      onChange={(e) => updateField('jabatanPanitia', e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Nama Penandatangan</label>
                    <input
                      type="text"
                      value={form.namaPanitia}
                      onChange={(e) => updateField('namaPanitia', e.target.value)}
                      placeholder="Nama ketua panitia"
                      className={inputCls}
                    />
                  </div>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Right Live Preview & Printable Stack */}
        <div className="xl:col-span-7">
          {selectedRecords.length === 0 ? (
            <div className="flex min-h-[380px] items-center justify-center rounded-lg border border-dashed border-[#CBD3C4] bg-white p-8 text-center text-sm text-[#556056]">
              Pilih minimal satu alumni di panel sebelah kiri untuk melihat pratinjau undangan.
            </div>
          ) : (
            <div className="space-y-3">
              {/* Preview Pager (Screen only) */}
              <div className="print-hidden flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#DFE3DA] bg-white px-4 py-2.5 text-xs">
                <p className="text-[#556056]">
                  Pratinjau surat{' '}
                  <strong className="tabular-nums text-[#171D18]">
                    {safePreviewIdx + 1}
                  </strong>{' '}
                  dari{' '}
                  <strong className="tabular-nums text-[#171D18]">
                    {selectedRecords.length}
                  </strong>{' '}
                  — <span className="font-medium text-[#14532D]">{selectedRecords[safePreviewIdx]?.namaLengkap}</span>
                </p>
                {selectedRecords.length > 1 && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={safePreviewIdx === 0}
                      onClick={() => setPreviewIdx((p) => Math.max(0, p - 1))}
                      className="inline-flex cursor-pointer items-center gap-1 rounded border border-[#CBD3C4] px-2 py-1 text-xs hover:bg-[#F5F6F3] disabled:opacity-40"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                      Prev
                    </button>
                    <button
                      type="button"
                      disabled={safePreviewIdx >= selectedRecords.length - 1}
                      onClick={() =>
                        setPreviewIdx((p) => Math.min(selectedRecords.length - 1, p + 1))
                      }
                      className="inline-flex cursor-pointer items-center gap-1 rounded border border-[#CBD3C4] px-2 py-1 text-xs hover:bg-[#F5F6F3] disabled:opacity-40"
                    >
                      Next
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>

              {/* Printable container: screen shows active preview page; print outputs EVERY selected page */}
              <div
                id="printable-area"
                className="overflow-x-auto rounded-lg border border-[#DFE3DA] bg-[#ECEEE8] p-3 sm:p-5 print:overflow-visible print:border-0 print:bg-white print:p-0"
              >
                {selectedRecords.map((rec, idx) => {
                  const isVisibleOnScreen = idx === safePreviewIdx;
                  return (
                    <div
                      key={rec.id}
                      className={`print-page-break ${
                        isVisibleOnScreen
                          ? 'block print:block'
                          : 'hidden print:block'
                      }`}
                    >
                      <InvitationSheet
                        recipient={rec}
                        institution={institution}
                        config={form}
                        seqIndex={selectedRecords.length > 1 ? idx + 1 : 0}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
