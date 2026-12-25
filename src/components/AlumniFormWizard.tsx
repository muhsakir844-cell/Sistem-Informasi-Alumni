import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Plus,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import {
  AlumniRecord,
  EducationHistory,
  Gender,
  MasterDataStore,
  TracerStatus,
} from '../types';
import {
  fileToDataUrl,
  generateAutoNIA,
  generateId,
  getInitials,
  MONOGRAM_COLORS,
} from '../utils/security';

interface AlumniFormWizardProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (record: AlumniRecord, isEdit: boolean) => void;
  initialRecord?: AlumniRecord | null;
  existingAlumni: AlumniRecord[];
  masterData: MasterDataStore;
  isSelfEdit?: boolean;
}

const STEPS = [
  { id: 0, short: 'A. Pribadi', title: 'Identitas Pribadi' },
  { id: 1, short: 'B. Pesantren', title: 'Data Pendidikan di Pesantren' },
  { id: 2, short: 'C. Keluarga', title: 'Data Keluarga' },
  { id: 3, short: 'D. Pendidikan', title: 'Pendidikan Setelah Pesantren' },
  { id: 4, short: 'E. Pekerjaan', title: 'Data Pekerjaan & Tracer Study' },
  { id: 5, short: 'F. Tambahan', title: 'Data Tambahan' },
];

const TRACER_OPTIONS: TracerStatus[] = [
  'Melanjutkan Kuliah',
  'Bekerja',
  'Berwirausaha',
  'Mengabdi di Masyarakat',
  'Melanjutkan Pendidikan Agama',
  'Belum Bekerja',
];

const PENDIDIKAN_TERAKHIR_OPTIONS = [
  'SMA/MA',
  'D3',
  'D4/S1',
  'S1',
  'S2',
  'S3',
  'Ma’had Aly / Muadalah',
  'Pondok Salaf / Lanjutan Agama',
];

function createEmptyForm(existing: AlumniRecord[], masterData: MasterDataStore): AlumniRecord {
  const defaultYear = 2024;
  const now = new Date().toISOString();
  return {
    id: generateId('alm'),
    nia: generateAutoNIA(defaultYear, existing),
    nisSebelumnya: '',
    namaLengkap: '',
    namaPanggilan: '',
    jenisKelamin: 'Laki-laki',
    tempatLahir: '',
    tanggalLahir: '',
    agama: 'Islam',
    alamatLengkap: '',
    desaKelurahan: '',
    kecamatan: '',
    kabupaten: masterData.kabupatenKota[0]?.nama ?? '',
    provinsi: masterData.provinsi[0]?.nama ?? '',
    kodePos: '',
    noWhatsapp: '',
    email: '',
    fotoUrl: undefined,
    warnaMonogram: MONOGRAM_COLORS[existing.length % MONOGRAM_COLORS.length],

    tahunMasukPesantren: defaultYear - 6,
    tahunKeluarPesantren: defaultYear,
    angkatan: masterData.angkatan[0]?.nama ?? `Angkatan ${Math.max(1, defaultYear - 1984)}`,
    jenjangPesantren: masterData.jenjangPendidikan[0]?.nama ?? 'Madrasah Aliyah (MA)',
    programPendidikan: masterData.programPendidikan[0]?.nama ?? 'Reguler & Kitab Kuning',
    asalSekolah: '',
    noIjazah: '',
    tahunKelulusan: defaultYear,
    catatanKhususPesantren: '',

    namaAyah: '',
    namaIbu: '',
    pekerjaanAyah: '',
    pekerjaanIbu: '',
    alamatOrangTua: '',
    noWhatsappOrangTua: '',

    pendidikanTerakhir: 'SMA/MA',
    namaPerguruanTinggi: '',
    programStudi: '',
    tahunMasukLanjut: '',
    tahunLulusLanjut: '',
    riwayatPendidikan: [],

    statusAlumni: 'Melanjutkan Kuliah',
    statusPekerjaan: '',
    namaInstansi: '',
    jabatan: '',
    bidangPekerjaan: masterData.pekerjaan[0]?.nama ?? '',
    alamatTempatKerja: '',
    kotaTempatKerja: '',
    riwayatPekerjaan: [],

    statusPernikahan: 'Belum Menikah',
    riwayatOrganisasi: '',
    prestasi: '',
    keterampilan: '',
    aktivitasSosial: '',
    catatanAlumni: '',

    statusVerifikasi: 'Terverifikasi',
    createdAt: now,
    updatedAt: now,
  };
}

export function AlumniFormWizard({
  isOpen,
  onClose,
  onSave,
  initialRecord,
  existingAlumni,
  masterData,
  isSelfEdit = false,
}: AlumniFormWizardProps) {
  const isEdit = Boolean(initialRecord);
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<AlumniRecord>(() =>
    initialRecord ? structuredClone(initialRecord) : createEmptyForm(existingAlumni, masterData)
  );
  const [error, setError] = useState('');
  const [uploadError, setUploadError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setStep(0);
      setError('');
      setUploadError('');
      setForm(
        initialRecord
          ? structuredClone(initialRecord)
          : createEmptyForm(existingAlumni, masterData)
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, initialRecord?.id]);

  const kabupatenOptions = useMemo(() => {
    if (!form.provinsi) return masterData.kabupatenKota;
    const filtered = masterData.kabupatenKota.filter(
      (k) => !k.parent || k.parent === form.provinsi
    );
    return filtered.length > 0 ? filtered : masterData.kabupatenKota;
  }, [form.provinsi, masterData.kabupatenKota]);

  if (!isOpen) return null;

  const updateField = <K extends keyof AlumniRecord>(key: K, value: AlumniRecord[K]) => {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      if (!isEdit && key === 'tahunKelulusan' && typeof value === 'number') {
        next.nia = generateAutoNIA(value, existingAlumni);
      }
      return next;
    });
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');
    try {
      const url = await fileToDataUrl(file);
      updateField('fotoUrl', url);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Gagal memuat foto.');
    } finally {
      e.target.value = '';
    }
  };

  const addEduHistory = () => {
    const item: EducationHistory = {
      id: generateId('edu'),
      jenjang: 'S1',
      institusi: '',
      prodi: '',
      tahunMasuk: '',
      tahunLulus: '',
    };
    updateField('riwayatPendidikan', [...form.riwayatPendidikan, item]);
  };

  const updateEduHistory = (id: string, key: keyof EducationHistory, val: string) => {
    updateField(
      'riwayatPendidikan',
      form.riwayatPendidikan.map((item) => (item.id === id ? { ...item, [key]: val } : item))
    );
  };

  const removeEduHistory = (id: string) => {
    updateField(
      'riwayatPendidikan',
      form.riwayatPendidikan.filter((item) => item.id !== id)
    );
  };

  const addJobHistory = () => {
    updateField('riwayatPekerjaan', [
      ...form.riwayatPekerjaan,
      {
        id: generateId('job'),
        instansi: '',
        jabatan: '',
        bidang: '',
        kota: '',
        periode: '',
      },
    ]);
  };

  const updateJobHistory = (
    id: string,
    key: 'instansi' | 'jabatan' | 'bidang' | 'kota' | 'periode',
    val: string
  ) => {
    updateField(
      'riwayatPekerjaan',
      form.riwayatPekerjaan.map((item) => (item.id === id ? { ...item, [key]: val } : item))
    );
  };

  const removeJobHistory = (id: string) => {
    updateField(
      'riwayatPekerjaan',
      form.riwayatPekerjaan.filter((item) => item.id !== id)
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.namaLengkap.trim() || form.namaLengkap.trim().length < 2) {
      setStep(0);
      setError('Nama lengkap wajib diisi (minimal 2 karakter).');
      return;
    }
    if (!form.tahunKelulusan || form.tahunKelulusan < 1960 || form.tahunKelulusan > 2100) {
      setStep(1);
      setError('Tahun kelulusan tidak valid.');
      return;
    }

    const cleaned: AlumniRecord = {
      ...form,
      namaLengkap: form.namaLengkap.trim(),
      namaPanggilan: form.namaPanggilan.trim() || form.namaLengkap.trim().split(' ')[0],
      nisSebelumnya: form.nisSebelumnya.trim(),
      email: form.email.trim(),
      noWhatsapp: form.noWhatsapp.trim(),
      riwayatPendidikan: form.riwayatPendidikan.filter((r) => r.institusi.trim() !== ''),
      riwayatPekerjaan: form.riwayatPekerjaan.filter((r) => r.instansi.trim() !== ''),
      updatedAt: new Date().toISOString(),
    };
    onSave(cleaned, isEdit);
    onClose();
  };

  const inputCls =
    'w-full rounded-md border border-[#CBD3C4] bg-white px-3 py-2 text-sm text-[#171D18] placeholder:text-[#7A847B] focus:border-[#14532D] focus:outline-none focus:ring-2 focus:ring-[#14532D]/15';
  const labelCls = 'mb-1 block text-xs font-medium text-[#374238]';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 backdrop-blur-[1px] sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="alumni-wizard-title"
    >
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-lg border border-[#DFE3DA] bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#DFE3DA] bg-[#0E3A20] px-6 py-4 text-white">
          <div className="min-w-0">
            <h2 id="alumni-wizard-title" className="font-serif text-lg font-semibold sm:text-xl">
              {isSelfEdit
                ? 'Perbarui Biodata Pribadi'
                : isEdit
                ? 'Edit Buku Induk Alumni'
                : 'Tambah Data Alumni Baru'}
            </h2>
            <p className="mt-0.5 text-xs text-[#DCE5DD]">
              Nomor Induk Alumni (NIA):{' '}
              <span className="font-mono font-semibold text-[#C7A348]">{form.nia}</span>
              {!isEdit && ' · Dibuat otomatis berdasarkan tahun kelulusan'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup formulir"
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-white/80 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Step Tabs */}
        <div className="overflow-x-auto border-b border-[#DFE3DA] bg-[#F5F6F3] px-4 py-2">
          <div className="flex min-w-max items-center gap-1">
            {STEPS.map((s) => {
              const active = step === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setStep(s.id)}
                  className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-[#14532D] text-white'
                      : 'text-[#556056] hover:bg-white hover:text-[#171D18]'
                  }`}
                >
                  {s.short}
                </button>
              );
            })}
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto px-6 py-5">
            {error && (
              <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">
                {error}
              </div>
            )}

            <div className="mb-4 border-b border-[#ECEEE8] pb-2">
              <h3 className="font-serif text-base font-semibold text-[#14532D]">
                {STEPS[step].title}
              </h3>
            </div>

            {step === 0 && (
              <div className="space-y-5">
                {/* Photo Upload Row */}
                <div className="flex flex-col items-start gap-4 rounded-md border border-[#DFE3DA] bg-[#F9FAF7] p-4 sm:flex-row sm:items-center">
                  <div className="h-24 w-20 shrink-0 overflow-hidden rounded-md border border-[#CBD3C4] bg-white">
                    {form.fotoUrl ? (
                      <img
                        src={form.fotoUrl}
                        alt={form.namaLengkap || 'Foto alumni'}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div
                        className="flex h-full w-full items-center justify-center font-serif text-xl font-semibold text-white"
                        style={{ backgroundColor: form.warnaMonogram }}
                      >
                        {getInitials(form.namaLengkap || 'MI')}
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-[#171D18]">Pas Foto Alumni (3×4)</p>
                    <p className="mt-0.5 text-xs text-[#556056]">
                      Format JPG, PNG, atau WebP maksimal 2 MB. Digunakan pada Lembar Buku Induk dan Kartu Alumni.
                    </p>
                    {uploadError && (
                      <p className="mt-1 text-xs font-medium text-red-600">{uploadError}</p>
                    )}
                    <div className="mt-2.5 flex flex-wrap items-center gap-2">
                      <input
                        ref={fileRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handlePhotoUpload}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => fileRef.current?.click()}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#14532D] bg-white px-3 py-1.5 text-xs font-medium text-[#14532D] hover:bg-[#14532D] hover:text-white"
                      >
                        <Camera className="h-3.5 w-3.5" />
                        Unggah Foto
                      </button>
                      {form.fotoUrl && (
                        <button
                          type="button"
                          onClick={() => updateField('fotoUrl', undefined)}
                          className="cursor-pointer rounded-md px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                        >
                          Hapus Foto
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <label className={labelCls}>Nomor Induk Alumni (NIA)</label>
                    <input
                      type="text"
                      value={form.nia}
                      readOnly
                      className={`${inputCls} bg-[#F5F6F3] font-mono text-[#556056]`}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Nomor Induk Santri (NIS) Lama</label>
                    <input
                      type="text"
                      value={form.nisSebelumnya}
                      onChange={(e) => updateField('nisSebelumnya', e.target.value)}
                      placeholder="Contoh: 18.01.045"
                      className={`${inputCls} font-mono`}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Jenis Kelamin *</label>
                    <select
                      value={form.jenisKelamin}
                      onChange={(e) => updateField('jenisKelamin', e.target.value as Gender)}
                      className={inputCls}
                    >
                      <option value="Laki-laki">Laki-laki</option>
                      <option value="Perempuan">Perempuan</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className={labelCls}>Nama Lengkap *</label>
                    <input
                      type="text"
                      required
                      value={form.namaLengkap}
                      onChange={(e) => updateField('namaLengkap', e.target.value)}
                      placeholder="Nama lengkap beserta gelar bila ada"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Nama Panggilan</label>
                    <input
                      type="text"
                      value={form.namaPanggilan}
                      onChange={(e) => updateField('namaPanggilan', e.target.value)}
                      className={inputCls}
                    />
                  </div>

                  <div>
                    <label className={labelCls}>Tempat Lahir</label>
                    <input
                      type="text"
                      value={form.tempatLahir}
                      onChange={(e) => updateField('tempatLahir', e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Tanggal Lahir</label>
                    <input
                      type="date"
                      value={form.tanggalLahir}
                      onChange={(e) => updateField('tanggalLahir', e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Agama</label>
                    <input
                      type="text"
                      value={form.agama}
                      onChange={(e) => updateField('agama', e.target.value)}
                      className={inputCls}
                    />
                  </div>

                  <div className="sm:col-span-2 lg:col-span-3">
                    <label className={labelCls}>Alamat Lengkap (Jalan / RT / RW)</label>
                    <input
                      type="text"
                      value={form.alamatLengkap}
                      onChange={(e) => updateField('alamatLengkap', e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Desa / Kelurahan</label>
                    <input
                      type="text"
                      value={form.desaKelurahan}
                      onChange={(e) => updateField('desaKelurahan', e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Kecamatan</label>
                    <input
                      type="text"
                      value={form.kecamatan}
                      onChange={(e) => updateField('kecamatan', e.target.value)}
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
                    <label className={labelCls}>Provinsi</label>
                    <select
                      value={form.provinsi}
                      onChange={(e) => {
                        const prov = e.target.value;
                        const firstKab = masterData.kabupatenKota.find((k) => k.parent === prov);
                        setForm((prev) => ({
                          ...prev,
                          provinsi: prov,
                          kabupaten: firstKab ? firstKab.nama : prev.kabupaten,
                        }));
                      }}
                      className={inputCls}
                    >
                      <option value="">— Pilih Provinsi —</option>
                      {masterData.provinsi.map((p) => (
                        <option key={p.id} value={p.nama}>
                          {p.nama}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={labelCls}>Kabupaten / Kota</label>
                    <select
                      value={form.kabupaten}
                      onChange={(e) => updateField('kabupaten', e.target.value)}
                      className={inputCls}
                    >
                      <option value="">— Pilih Kabupaten/Kota —</option>
                      {kabupatenOptions.map((k) => (
                        <option key={k.id} value={k.nama}>
                          {k.nama}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={labelCls}>Nomor WhatsApp</label>
                    <input
                      type="tel"
                      value={form.noWhatsapp}
                      onChange={(e) => updateField('noWhatsapp', e.target.value)}
                      placeholder="08xxxxxxxxxx"
                      className={`${inputCls} font-mono`}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className={labelCls}>Email</label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => updateField('email', e.target.value)}
                      placeholder="nama@domain.com"
                      className={inputCls}
                    />
                  </div>
                </div>
              </div>
            )}

            {step === 1 && (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label className={labelCls}>Tahun Masuk Pesantren</label>
                  <input
                    type="number"
                    min={1960}
                    max={2100}
                    value={form.tahunMasukPesantren}
                    onChange={(e) =>
                      updateField('tahunMasukPesantren', Number(e.target.value) || 2018)
                    }
                    className={`${inputCls} tabular-nums`}
                  />
                </div>
                <div>
                  <label className={labelCls}>Tahun Keluar / Boyong</label>
                  <input
                    type="number"
                    min={1960}
                    max={2100}
                    value={form.tahunKeluarPesantren}
                    onChange={(e) =>
                      updateField('tahunKeluarPesantren', Number(e.target.value) || 2024)
                    }
                    className={`${inputCls} tabular-nums`}
                  />
                </div>
                <div>
                  <label className={labelCls}>Tahun Kelulusan *</label>
                  <input
                    type="number"
                    min={1960}
                    max={2100}
                    disabled={isSelfEdit}
                    value={form.tahunKelulusan}
                    onChange={(e) =>
                      updateField('tahunKelulusan', Number(e.target.value) || 2024)
                    }
                    className={`${inputCls} tabular-nums disabled:bg-[#F5F6F3]`}
                  />
                </div>
                <div>
                  <label className={labelCls}>Angkatan Alumni</label>
                  <select
                    disabled={isSelfEdit}
                    value={form.angkatan}
                    onChange={(e) => updateField('angkatan', e.target.value)}
                    className={`${inputCls} disabled:bg-[#F5F6F3]`}
                  >
                    {masterData.angkatan.map((a) => (
                      <option key={a.id} value={a.nama}>
                        {a.nama}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Jenjang Pendidikan Terakhir</label>
                  <select
                    disabled={isSelfEdit}
                    value={form.jenjangPesantren}
                    onChange={(e) => updateField('jenjangPesantren', e.target.value)}
                    className={`${inputCls} disabled:bg-[#F5F6F3]`}
                  >
                    {masterData.jenjangPendidikan.map((j) => (
                      <option key={j.id} value={j.nama}>
                        {j.nama}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Program Pendidikan</label>
                  <select
                    disabled={isSelfEdit}
                    value={form.programPendidikan}
                    onChange={(e) => updateField('programPendidikan', e.target.value)}
                    className={`${inputCls} disabled:bg-[#F5F6F3]`}
                  >
                    {masterData.programPendidikan.map((p) => (
                      <option key={p.id} value={p.nama}>
                        {p.nama}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className={labelCls}>Asal Sekolah Sebelum Masuk Pesantren</label>
                  <input
                    type="text"
                    value={form.asalSekolah}
                    onChange={(e) => updateField('asalSekolah', e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Nomor Ijazah / Syahadah</label>
                  <input
                    type="text"
                    disabled={isSelfEdit}
                    value={form.noIjazah}
                    onChange={(e) => updateField('noIjazah', e.target.value)}
                    placeholder="SYH/MA/2024/001"
                    className={`${inputCls} font-mono disabled:bg-[#F5F6F3]`}
                  />
                </div>
                <div className="sm:col-span-2 lg:col-span-3">
                  <label className={labelCls}>Catatan Khusus Selama di Pesantren</label>
                  <textarea
                    rows={3}
                    value={form.catatanKhususPesantren}
                    onChange={(e) => updateField('catatanKhususPesantren', e.target.value)}
                    placeholder="Misal: Ketua kamar, hafalan, pengabdian, atau keterangan mutasi"
                    className={inputCls}
                  />
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelCls}>Nama Ayah</label>
                  <input
                    type="text"
                    value={form.namaAyah}
                    onChange={(e) => updateField('namaAyah', e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Pekerjaan Ayah</label>
                  <input
                    type="text"
                    value={form.pekerjaanAyah}
                    onChange={(e) => updateField('pekerjaanAyah', e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Nama Ibu</label>
                  <input
                    type="text"
                    value={form.namaIbu}
                    onChange={(e) => updateField('namaIbu', e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Pekerjaan Ibu</label>
                  <input
                    type="text"
                    value={form.pekerjaanIbu}
                    onChange={(e) => updateField('pekerjaanIbu', e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Nomor WhatsApp Orang Tua / Wali</label>
                  <input
                    type="tel"
                    value={form.noWhatsappOrangTua}
                    onChange={(e) => updateField('noWhatsappOrangTua', e.target.value)}
                    className={`${inputCls} font-mono`}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelCls}>Alamat Lengkap Orang Tua</label>
                  <textarea
                    rows={3}
                    value={form.alamatOrangTua}
                    onChange={(e) => updateField('alamatOrangTua', e.target.value)}
                    className={inputCls}
                  />
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-6">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <label className={labelCls}>Pendidikan Terakhir</label>
                    <select
                      value={form.pendidikanTerakhir}
                      onChange={(e) => updateField('pendidikanTerakhir', e.target.value)}
                      className={inputCls}
                    >
                      {PENDIDIKAN_TERAKHIR_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className={labelCls}>Nama Perguruan Tinggi / Sekolah Lanjutan</label>
                    <input
                      type="text"
                      value={form.namaPerguruanTinggi}
                      onChange={(e) => updateField('namaPerguruanTinggi', e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Program Studi / Jurusan</label>
                    <input
                      type="text"
                      value={form.programStudi}
                      onChange={(e) => updateField('programStudi', e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Tahun Masuk</label>
                    <input
                      type="text"
                      value={form.tahunMasukLanjut}
                      onChange={(e) => updateField('tahunMasukLanjut', e.target.value)}
                      placeholder="2020"
                      className={`${inputCls} tabular-nums`}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Tahun Lulus</label>
                    <input
                      type="text"
                      value={form.tahunLulusLanjut}
                      onChange={(e) => updateField('tahunLulusLanjut', e.target.value)}
                      placeholder="2024 / Aktif"
                      className={`${inputCls} tabular-nums`}
                    />
                  </div>
                </div>

                {/* Multi-row Riwayat Pendidikan */}
                <div className="border-t border-[#ECEEE8] pt-4">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <h4 className="text-sm font-semibold text-[#171D18]">
                      Riwayat Pendidikan Lanjutan (Tracer Study)
                    </h4>
                    <button
                      type="button"
                      onClick={addEduHistory}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-[#14532D] px-2.5 py-1 text-xs font-medium text-[#14532D] hover:bg-[#14532D] hover:text-white"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Tambah Riwayat
                    </button>
                  </div>
                  {form.riwayatPendidikan.length === 0 ? (
                    <p className="rounded-md bg-[#F9FAF7] px-3 py-3 text-xs text-[#556056]">
                      Belum ada riwayat pendidikan tambahan tercatat.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {form.riwayatPendidikan.map((item) => (
                        <div
                          key={item.id}
                          className="grid gap-2 rounded-md border border-[#DFE3DA] bg-[#F9FAF7] p-3 sm:grid-cols-12"
                        >
                          <input
                            type="text"
                            placeholder="Jenjang (S1/S2)"
                            value={item.jenjang}
                            onChange={(e) => updateEduHistory(item.id, 'jenjang', e.target.value)}
                            className={`${inputCls} sm:col-span-2`}
                          />
                          <input
                            type="text"
                            placeholder="Nama Institusi"
                            value={item.institusi}
                            onChange={(e) => updateEduHistory(item.id, 'institusi', e.target.value)}
                            className={`${inputCls} sm:col-span-4`}
                          />
                          <input
                            type="text"
                            placeholder="Program Studi"
                            value={item.prodi}
                            onChange={(e) => updateEduHistory(item.id, 'prodi', e.target.value)}
                            className={`${inputCls} sm:col-span-3`}
                          />
                          <input
                            type="text"
                            placeholder="Masuk"
                            value={item.tahunMasuk}
                            onChange={(e) => updateEduHistory(item.id, 'tahunMasuk', e.target.value)}
                            className={`${inputCls} sm:col-span-1`}
                          />
                          <input
                            type="text"
                            placeholder="Lulus"
                            value={item.tahunLulus}
                            onChange={(e) => updateEduHistory(item.id, 'tahunLulus', e.target.value)}
                            className={`${inputCls} sm:col-span-1`}
                          />
                          <button
                            type="button"
                            onClick={() => removeEduHistory(item.id)}
                            aria-label="Hapus riwayat pendidikan"
                            className="inline-flex cursor-pointer items-center justify-center rounded-md text-red-600 hover:bg-red-50 sm:col-span-1"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-6">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <label className={labelCls}>Status Alumni (Tracer Study) *</label>
                    <select
                      value={form.statusAlumni}
                      onChange={(e) => updateField('statusAlumni', e.target.value as TracerStatus)}
                      className={inputCls}
                    >
                      {TRACER_OPTIONS.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={labelCls}>Status Pekerjaan</label>
                    <input
                      type="text"
                      value={form.statusPekerjaan}
                      onChange={(e) => updateField('statusPekerjaan', e.target.value)}
                      placeholder="Pegawai Tetap, Wirausaha, dll."
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Bidang Pekerjaan</label>
                    <select
                      value={form.bidangPekerjaan}
                      onChange={(e) => updateField('bidangPekerjaan', e.target.value)}
                      className={inputCls}
                    >
                      <option value="">— Pilih Bidang —</option>
                      {masterData.pekerjaan.map((p) => (
                        <option key={p.id} value={p.nama}>
                          {p.nama}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className={labelCls}>Nama Instansi / Perusahaan / Usaha</label>
                    <input
                      type="text"
                      value={form.namaInstansi}
                      onChange={(e) => updateField('namaInstansi', e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Jabatan / Posisi</label>
                    <input
                      type="text"
                      value={form.jabatan}
                      onChange={(e) => updateField('jabatan', e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className={labelCls}>Alamat Tempat Kerja</label>
                    <input
                      type="text"
                      value={form.alamatTempatKerja}
                      onChange={(e) => updateField('alamatTempatKerja', e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Kabupaten / Kota Tempat Kerja</label>
                    <input
                      type="text"
                      value={form.kotaTempatKerja}
                      onChange={(e) => updateField('kotaTempatKerja', e.target.value)}
                      className={inputCls}
                    />
                  </div>
                </div>

                {/* Multi-row Riwayat Pekerjaan */}
                <div className="border-t border-[#ECEEE8] pt-4">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <h4 className="text-sm font-semibold text-[#171D18]">
                      Riwayat Perubahan Pekerjaan
                    </h4>
                    <button
                      type="button"
                      onClick={addJobHistory}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-[#14532D] px-2.5 py-1 text-xs font-medium text-[#14532D] hover:bg-[#14532D] hover:text-white"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Tambah Pekerjaan
                    </button>
                  </div>
                  {form.riwayatPekerjaan.length === 0 ? (
                    <p className="rounded-md bg-[#F9FAF7] px-3 py-3 text-xs text-[#556056]">
                      Belum ada riwayat perubahan pekerjaan tercatat.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {form.riwayatPekerjaan.map((item) => (
                        <div
                          key={item.id}
                          className="grid gap-2 rounded-md border border-[#DFE3DA] bg-[#F9FAF7] p-3 sm:grid-cols-12"
                        >
                          <input
                            type="text"
                            placeholder="Instansi"
                            value={item.instansi}
                            onChange={(e) => updateJobHistory(item.id, 'instansi', e.target.value)}
                            className={`${inputCls} sm:col-span-3`}
                          />
                          <input
                            type="text"
                            placeholder="Jabatan"
                            value={item.jabatan}
                            onChange={(e) => updateJobHistory(item.id, 'jabatan', e.target.value)}
                            className={`${inputCls} sm:col-span-3`}
                          />
                          <input
                            type="text"
                            placeholder="Bidang"
                            value={item.bidang}
                            onChange={(e) => updateJobHistory(item.id, 'bidang', e.target.value)}
                            className={`${inputCls} sm:col-span-2`}
                          />
                          <input
                            type="text"
                            placeholder="Kota"
                            value={item.kota}
                            onChange={(e) => updateJobHistory(item.id, 'kota', e.target.value)}
                            className={`${inputCls} sm:col-span-1`}
                          />
                          <input
                            type="text"
                            placeholder="Periode"
                            value={item.periode}
                            onChange={(e) => updateJobHistory(item.id, 'periode', e.target.value)}
                            className={`${inputCls} sm:col-span-2`}
                          />
                          <button
                            type="button"
                            onClick={() => removeJobHistory(item.id)}
                            aria-label="Hapus riwayat pekerjaan"
                            className="inline-flex cursor-pointer items-center justify-center rounded-md text-red-600 hover:bg-red-50 sm:col-span-1"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {step === 5 && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelCls}>Status Pernikahan (Opsional)</label>
                  <select
                    value={form.statusPernikahan}
                    onChange={(e) => updateField('statusPernikahan', e.target.value)}
                    className={inputCls}
                  >
                    <option value="Belum Menikah">Belum Menikah</option>
                    <option value="Menikah">Menikah</option>
                    <option value="Cerai Hidup">Cerai Hidup</option>
                    <option value="Cerai Mati">Cerai Mati</option>
                  </select>
                </div>
                {!isSelfEdit && (
                  <div>
                    <label className={labelCls}>Status Verifikasi Buku Induk</label>
                    <select
                      value={form.statusVerifikasi}
                      onChange={(e) =>
                        updateField(
                          'statusVerifikasi',
                          e.target.value as 'Terverifikasi' | 'Menunggu'
                        )
                      }
                      className={inputCls}
                    >
                      <option value="Terverifikasi">Terverifikasi</option>
                      <option value="Menunggu">Menunggu</option>
                    </select>
                  </div>
                )}
                <div className="sm:col-span-2">
                  <label className={labelCls}>Riwayat Organisasi</label>
                  <textarea
                    rows={2}
                    value={form.riwayatOrganisasi}
                    onChange={(e) => updateField('riwayatOrganisasi', e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelCls}>Prestasi & Penghargaan</label>
                  <textarea
                    rows={2}
                    value={form.prestasi}
                    onChange={(e) => updateField('prestasi', e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Keterampilan</label>
                  <textarea
                    rows={2}
                    value={form.keterampilan}
                    onChange={(e) => updateField('keterampilan', e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Aktivitas Sosial</label>
                  <textarea
                    rows={2}
                    value={form.aktivitasSosial}
                    onChange={(e) => updateField('aktivitasSosial', e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelCls}>Catatan Alumni</label>
                  <textarea
                    rows={2}
                    value={form.catatanAlumni}
                    onChange={(e) => updateField('catatanAlumni', e.target.value)}
                    className={inputCls}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Footer Navigation */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#DFE3DA] bg-[#F5F6F3] px-6 py-3.5">
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={step === 0}
                onClick={() => setStep((s) => Math.max(0, s - 1))}
                className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-[#CBD3C4] bg-white px-3 py-2 text-xs font-medium text-[#171D18] hover:bg-[#ECEEE8] disabled:cursor-not-allowed disabled:opacity-45"
              >
                <ChevronLeft className="h-4 w-4" />
                Sebelumnya
              </button>
              {step < STEPS.length - 1 && (
                <button
                  type="button"
                  onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-[#14532D] bg-white px-3 py-2 text-xs font-medium text-[#14532D] hover:bg-[#14532D]/5"
                >
                  Berikutnya
                  <ChevronRight className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer rounded-md px-3 py-2 text-xs font-medium text-[#556056] hover:bg-[#E4E8DF]"
              >
                Batal
              </button>
              <button
                type="submit"
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#14532D] px-4 py-2 text-xs font-semibold whitespace-nowrap text-white hover:bg-[#0E3A20]"
              >
                <Save className="h-3.5 w-3.5" />
                Simpan Buku Induk
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
