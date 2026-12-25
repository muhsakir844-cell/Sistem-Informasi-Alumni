import { useEffect, useRef, useState } from 'react';
import { Camera, RotateCcw, Save, Trash2 } from 'lucide-react';
import { InstitutionSettings } from '../types';
import { fileToDataUrl } from '../utils/security';
import { INITIAL_INSTITUTION_SETTINGS } from '../data/masterSeed';
import { PesantrenLogo } from './PesantrenLogo';

interface InstitutionSettingsViewProps {
  settings: InstitutionSettings;
  onSave: (next: InstitutionSettings) => void;
  notify: (text: string, type?: 'success' | 'info' | 'error') => void;
}

export function InstitutionSettingsView({
  settings,
  onSave,
  notify,
}: InstitutionSettingsViewProps) {
  const [form, setForm] = useState<InstitutionSettings>(settings);
  const [uploadError, setUploadError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const updateField = <K extends keyof InstitutionSettings>(
    key: K,
    value: InstitutionSettings[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');
    try {
      const dataUrl = await fileToDataUrl(file);
      updateField('logoUrl', dataUrl);
      notify('Logo lembaga berhasil dimuat. Klik Simpan Pengaturan untuk menerapkan.', 'info');
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Gagal membaca file logo.');
    } finally {
      e.target.value = '';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.namaLembaga.trim()) {
      notify('Nama lembaga wajib diisi.', 'error');
      return;
    }
    onSave({
      ...form,
      namaYayasan: form.namaYayasan.trim(),
      namaLembaga: form.namaLembaga.trim(),
      namaSingkat: form.namaSingkat.trim() || form.namaLembaga.trim(),
      tagline: form.tagline.trim(),
      nspp: form.nspp.trim(),
      alamat: form.alamat.trim(),
      kabupatenKota: form.kabupatenKota.trim(),
      provinsi: form.provinsi.trim(),
      kodePos: form.kodePos.trim(),
      telepon: form.telepon.trim(),
      email: form.email.trim(),
      website: form.website.trim(),
      jabatanPenandatangan: form.jabatanPenandatangan.trim(),
      namaPenandatangan: form.namaPenandatangan.trim(),
      niyPenandatangan: form.niyPenandatangan.trim(),
      kotaCetak: form.kotaCetak.trim(),
    });
  };

  const handleResetDefault = () => {
    setForm(INITIAL_INSTITUTION_SETTINGS);
    notify('Formulir dikembalikan ke data bawaan. Klik Simpan untuk menerapkan.', 'info');
  };

  const inputCls =
    'w-full rounded-md border border-[#CBD3C4] bg-white px-3 py-2 text-sm text-[#171D18] placeholder:text-[#7A847B] focus:border-[#14532D] focus:outline-none focus:ring-2 focus:ring-[#14532D]/15';
  const labelCls = 'mb-1 block text-xs font-medium text-[#3B463C]';

  return (
    <div className="space-y-6">
      {/* Live Letterhead Preview */}
      <section className="rounded-lg border border-[#DFE3DA] bg-white p-5 sm:p-6">
        <p className="mb-3 text-xs font-semibold tracking-wide text-[#556056] uppercase">
          Pratinjau Kop Surat Resmi (Dipakai di PDF & Buku Induk)
        </p>
        <div className="border-b-2 border-[#14532D] pb-4">
          <div className="flex flex-col items-center gap-4 sm:flex-row">
            <PesantrenLogo
              className="h-16 w-16 shrink-0"
              variant="dark"
              logoUrl={form.logoUrl}
              alt={form.namaLembaga}
            />
            <div className="min-w-0 flex-1 text-center sm:text-left">
              {form.namaYayasan && (
                <p className="text-[11px] font-semibold tracking-wider text-[#B08D3B] uppercase">
                  {form.namaYayasan}
                </p>
              )}
              <h2 className="font-serif text-xl font-bold tracking-tight text-[#0E3A20] uppercase sm:text-2xl">
                {form.namaLembaga || 'Nama Pondok Pesantren'}
              </h2>
              <p className="mt-0.5 text-[11px] text-[#556056]">
                {[form.alamat, form.kabupatenKota, form.provinsi, form.kodePos]
                  .filter(Boolean)
                  .join(', ')}
                {form.nspp ? ` · NSPP: ${form.nspp}` : ''}
              </p>
              <p className="text-[11px] text-[#556056]">
                {[
                  form.telepon ? `Telp/WA: ${form.telepon}` : '',
                  form.email,
                  form.website,
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Settings Form */}
      <form
        onSubmit={handleSubmit}
        className="overflow-hidden rounded-lg border border-[#DFE3DA] bg-white"
      >
        <div className="space-y-7 p-5 sm:p-6">
          {/* Logo Upload */}
          <div className="flex flex-col items-start gap-4 rounded-md border border-[#DFE3DA] bg-[#F9FAF7] p-4 sm:flex-row sm:items-center">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-md border border-[#CBD3C4] bg-white p-1.5">
              <PesantrenLogo
                className="h-full w-full"
                variant="dark"
                logoUrl={form.logoUrl}
                alt={form.namaLembaga}
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[#171D18]">Logo Resmi Lembaga</p>
              <p className="mt-0.5 text-xs text-[#556056]">
                Unggah logo berformat JPG, PNG, atau WebP (maks. 2 MB). Bila kosong, sistem memakai lambang bawaan Miftahul Ihsan.
              </p>
              {uploadError && (
                <p className="mt-1 text-xs font-medium text-red-600">{uploadError}</p>
              )}
              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleLogoUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#14532D] bg-white px-3 py-1.5 text-xs font-medium text-[#14532D] hover:bg-[#14532D] hover:text-white"
                >
                  <Camera className="h-3.5 w-3.5" />
                  Ganti Logo
                </button>
                {form.logoUrl && (
                  <button
                    type="button"
                    onClick={() => updateField('logoUrl', undefined)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Pakai Logo Bawaan
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Identitas Lembaga */}
          <div>
            <h3 className="mb-3 border-b border-[#ECEEE8] pb-2 font-serif text-base font-semibold text-[#14532D]">
              Identitas Lembaga
            </h3>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div className="sm:col-span-2 lg:col-span-2">
                <label className={labelCls}>Nama Yayasan</label>
                <input
                  type="text"
                  value={form.namaYayasan}
                  onChange={(e) => updateField('namaYayasan', e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>NSPP / NPSN / No. Statistik</label>
                <input
                  type="text"
                  value={form.nspp}
                  onChange={(e) => updateField('nspp', e.target.value)}
                  className={`${inputCls} font-mono`}
                />
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls}>Nama Lembaga / Pondok Pesantren *</label>
                <input
                  type="text"
                  required
                  value={form.namaLembaga}
                  onChange={(e) => updateField('namaLembaga', e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Nama Singkat (Sidebar)</label>
                <input
                  type="text"
                  value={form.namaSingkat}
                  onChange={(e) => updateField('namaSingkat', e.target.value)}
                  className={inputCls}
                />
              </div>
              <div className="sm:col-span-2 lg:col-span-3">
                <label className={labelCls}>Motto / Tagline</label>
                <input
                  type="text"
                  value={form.tagline}
                  onChange={(e) => updateField('tagline', e.target.value)}
                  className={inputCls}
                />
              </div>
            </div>
          </div>

          {/* Alamat & Kontak */}
          <div>
            <h3 className="mb-3 border-b border-[#ECEEE8] pb-2 font-serif text-base font-semibold text-[#14532D]">
              Alamat & Kontak Resmi
            </h3>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div className="sm:col-span-2 lg:col-span-3">
                <label className={labelCls}>Alamat Lengkap Sekretariat</label>
                <input
                  type="text"
                  value={form.alamat}
                  onChange={(e) => updateField('alamat', e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Kabupaten / Kota</label>
                <input
                  type="text"
                  value={form.kabupatenKota}
                  onChange={(e) => updateField('kabupatenKota', e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Provinsi</label>
                <input
                  type="text"
                  value={form.provinsi}
                  onChange={(e) => updateField('provinsi', e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Kode Pos</label>
                <input
                  type="text"
                  value={form.kodePos}
                  onChange={(e) => updateField('kodePos', e.target.value)}
                  className={`${inputCls} font-mono`}
                />
              </div>
              <div>
                <label className={labelCls}>Telepon / WhatsApp</label>
                <input
                  type="text"
                  value={form.telepon}
                  onChange={(e) => updateField('telepon', e.target.value)}
                  className={`${inputCls} font-mono`}
                />
              </div>
              <div>
                <label className={labelCls}>Email Resmi</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Website / Domain Portal</label>
                <input
                  type="text"
                  value={form.website}
                  onChange={(e) => updateField('website', e.target.value)}
                  className={`${inputCls} font-mono`}
                />
              </div>
            </div>
          </div>

          {/* Penandatangan Dokumen Cetak */}
          <div>
            <h3 className="mb-3 border-b border-[#ECEEE8] pb-2 font-serif text-base font-semibold text-[#14532D]">
              Pengaturan Tanda Tangan Dokumen PDF
            </h3>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className={labelCls}>Kota Penerbitan</label>
                <input
                  type="text"
                  value={form.kotaCetak}
                  onChange={(e) => updateField('kotaCetak', e.target.value)}
                  placeholder="Kudus"
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Jabatan Penandatangan</label>
                <input
                  type="text"
                  value={form.jabatanPenandatangan}
                  onChange={(e) => updateField('jabatanPenandatangan', e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Nama Pimpinan / Pejabat</label>
                <input
                  type="text"
                  value={form.namaPenandatangan}
                  onChange={(e) => updateField('namaPenandatangan', e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>NIY / NIP (Opsional)</label>
                <input
                  type="text"
                  value={form.niyPenandatangan}
                  onChange={(e) => updateField('niyPenandatangan', e.target.value)}
                  className={`${inputCls} font-mono`}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#DFE3DA] bg-[#F5F6F3] px-5 py-3.5 sm:px-6">
          <button
            type="button"
            onClick={handleResetDefault}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#CBD3C4] bg-white px-3.5 py-2 text-xs font-medium text-[#556056] hover:bg-[#ECEEE8]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Kembalikan Bawaan
          </button>
          <button
            type="submit"
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#14532D] px-5 py-2 text-xs font-semibold whitespace-nowrap text-white hover:bg-[#0E3A20]"
          >
            <Save className="h-4 w-4" />
            Simpan Pengaturan Lembaga
          </button>
        </div>
      </form>
    </div>
  );
}
