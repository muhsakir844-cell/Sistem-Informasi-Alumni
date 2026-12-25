import { useMemo, useState } from 'react';
import {
  Briefcase,
  FileSpreadsheet,
  GraduationCap,
  Plus,
  Printer,
  X,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlumniRecord, InstitutionSettings, TracerStatus } from '../types';
import { exportTracerStudyToExcel } from '../utils/excelHelper';
import { generateId } from '../utils/security';

interface TracerStudyViewProps {
  alumni: AlumniRecord[];
  institution: InstitutionSettings;
  onUpdateAlumni: (updated: AlumniRecord, summary: string) => void;
  notify: (text: string, type?: 'success' | 'info' | 'error') => void;
}

const CATEGORIES: { key: TracerStatus; short: string; color: string }[] = [
  { key: 'Melanjutkan Kuliah', short: 'Kuliah', color: '#14532D' },
  { key: 'Bekerja', short: 'Bekerja', color: '#1E6B3D' },
  { key: 'Berwirausaha', short: 'Wirausaha', color: '#B08D3B' },
  { key: 'Mengabdi di Masyarakat', short: 'Mengabdi', color: '#3F6A52' },
  { key: 'Melanjutkan Pendidikan Agama', short: 'Pend. Agama', color: '#7A6228' },
  { key: 'Belum Bekerja', short: 'Belum Bekerja', color: '#8C958D' },
];

export function TracerStudyView({
  alumni,
  institution,
  onUpdateAlumni,
  notify,
}: TracerStudyViewProps) {
  const [filterStatus, setFilterStatus] = useState<string>('');
  const [historyTarget, setHistoryTarget] = useState<AlumniRecord | null>(null);
  const [newJob, setNewJob] = useState({
    instansi: '',
    jabatan: '',
    bidang: '',
    kota: '',
    periode: '',
  });
  const [newEdu, setNewEdu] = useState({
    jenjang: 'S1',
    institusi: '',
    prodi: '',
    tahunMasuk: '',
    tahunLulus: '',
  });

  const statsByStatus = useMemo(() => {
    const map = new Map<TracerStatus, number>();
    CATEGORIES.forEach((c) => map.set(c.key, 0));
    alumni.forEach((a) => {
      map.set(a.statusAlumni, (map.get(a.statusAlumni) ?? 0) + 1);
    });
    return CATEGORIES.map((c) => ({
      name: c.short,
      full: c.key,
      jumlah: map.get(c.key) ?? 0,
      color: c.color,
    }));
  }, [alumni]);

  const filtered = useMemo(
    () => (filterStatus ? alumni.filter((a) => a.statusAlumni === filterStatus) : alumni),
    [alumni, filterStatus]
  );

  const handleAddHistory = (type: 'job' | 'edu') => {
    if (!historyTarget) return;
    if (type === 'job') {
      if (!newJob.instansi.trim() || !newJob.jabatan.trim()) {
        notify('Nama instansi dan jabatan wajib diisi.', 'error');
        return;
      }
      const updated: AlumniRecord = {
        ...historyTarget,
        riwayatPekerjaan: [
          {
            id: generateId('job'),
            ...newJob,
          },
          ...historyTarget.riwayatPekerjaan,
        ],
        updatedAt: new Date().toISOString(),
      };
      onUpdateAlumni(
        updated,
        `Menambah riwayat pekerjaan ${newJob.jabatan} @ ${newJob.instansi} untuk ${historyTarget.namaLengkap}`
      );
      setHistoryTarget(updated);
      setNewJob({ instansi: '', jabatan: '', bidang: '', kota: '', periode: '' });
    } else {
      if (!newEdu.institusi.trim()) {
        notify('Nama perguruan tinggi/institusi wajib diisi.', 'error');
        return;
      }
      const updated: AlumniRecord = {
        ...historyTarget,
        riwayatPendidikan: [
          {
            id: generateId('edu'),
            ...newEdu,
          },
          ...historyTarget.riwayatPendidikan,
        ],
        updatedAt: new Date().toISOString(),
      };
      onUpdateAlumni(
        updated,
        `Menambah riwayat pendidikan ${newEdu.jenjang} ${newEdu.institusi} untuk ${historyTarget.namaLengkap}`
      );
      setHistoryTarget(updated);
      setNewEdu({ jenjang: 'S1', institusi: '', prodi: '', tahunMasuk: '', tahunLulus: '' });
    }
  };

  return (
    <div id="printable-area" className="space-y-6">
      {/* Toolbar */}
      <div className="print-hidden flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#DFE3DA] bg-white p-4">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="rounded-md border border-[#CBD3C4] bg-white px-3 py-2 text-xs text-[#171D18]"
          >
            <option value="">Semua Status Tracer Study</option>
            {CATEGORIES.map((c) => (
              <option key={c.key} value={c.key}>
                {c.key}
              </option>
            ))}
          </select>
          <p className="text-xs text-[#556056]">
            {filtered.length} alumni ditampilkan
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              exportTracerStudyToExcel(
                filtered,
                `Laporan_Tracer_Study_Miftahul_Ihsan_${new Date().toISOString().slice(0, 10)}.xlsx`
              );
              notify('Laporan Tracer Study berhasil diekspor ke Excel.', 'success');
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#14532D] bg-white px-3.5 py-2 text-xs font-medium whitespace-nowrap text-[#14532D] hover:bg-[#14532D]/5"
          >
            <FileSpreadsheet className="h-4 w-4" />
            Export Excel
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#14532D] px-4 py-2 text-xs font-semibold whitespace-nowrap text-white hover:bg-[#0E3A20]"
          >
            <Printer className="h-4 w-4" />
            Cetak Laporan
          </button>
        </div>
      </div>

      {/* Print-only Heading */}
      <div className="hidden print:block border-b-2 border-[#14532D] pb-3">
        <h2 className="font-serif text-xl font-bold text-[#0E3A20]">
          Laporan Tracer Study Alumni — {institution.namaLembaga}
        </h2>
        <p className="text-xs text-[#556056]">Total Responden: {filtered.length} Alumni</p>
      </div>

      {/* 6 Category Counters */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {statsByStatus.map((item) => {
          const active = filterStatus === item.full;
          return (
            <button
              key={item.full}
              type="button"
              onClick={() => setFilterStatus(active ? '' : item.full)}
              className={`cursor-pointer rounded-lg border p-4 text-left transition-colors ${
                active
                  ? 'border-[#14532D] bg-[#14532D]/6'
                  : 'border-[#DFE3DA] bg-white hover:border-[#B08D3B]/60'
              }`}
            >
              <p className="font-serif text-2xl font-bold tabular-nums text-[#171D18]">
                {item.jumlah}
              </p>
              <p className="mt-1 text-xs leading-snug text-[#556056]">{item.full}</p>
            </button>
          );
        })}
      </div>

      {/* Distribution Chart */}
      <section className="rounded-lg border border-[#DFE3DA] bg-white p-5">
        <h3 className="font-serif text-base font-semibold text-[#171D18]">
          Grafik Sebaran Status Alumni Setelah Lulus
        </h3>
        <p className="mt-0.5 text-xs text-[#556056]">
          Klik salah satu kartu kategori di atas untuk menyaring tabel responden.
        </p>
        <div className="mt-4 h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={statsByStatus} margin={{ top: 8, right: 16, left: -12, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E8E0" />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#3B463C' }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#3B463C' }} />
              <Tooltip
                formatter={(value) => [`${value} alumni`, 'Jumlah']}
                contentStyle={{
                  borderRadius: '6px',
                  border: '1px solid #DFE3DA',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="jumlah" radius={[4, 4, 0, 0]} maxBarSize={52}>
                {statsByStatus.map((entry) => (
                  <Cell key={entry.full} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Tracer Detail Table */}
      <section className="overflow-hidden rounded-lg border border-[#DFE3DA] bg-white">
        <div className="border-b border-[#ECEEE8] px-5 py-3.5">
          <h3 className="font-serif text-base font-semibold text-[#171D18]">
            Riwayat Pendidikan Lanjutan & Perubahan Pekerjaan
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#DFE3DA] bg-[#F5F6F3] font-semibold text-[#3B463C]">
                <th className="px-4 py-3">Alumni</th>
                <th className="px-4 py-3">Status Tracer</th>
                <th className="px-4 py-3">Pendidikan Lanjutan</th>
                <th className="px-4 py-3">Pekerjaan Saat Ini</th>
                <th className="px-4 py-3">Riwayat Tercatat</th>
                <th className="print-hidden px-4 py-3 text-right">Kelola</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEEE8]">
              {filtered.map((a) => (
                <tr key={a.id} className="hover:bg-[#F9FAF7]">
                  <td className="px-4 py-3 align-top">
                    <p className="text-sm font-medium text-[#171D18]">{a.namaLengkap}</p>
                    <p className="font-mono text-[11px] text-[#556056]">
                      {a.nia} · Lulus {a.tahunKelulusan}
                    </p>
                  </td>
                  <td className="px-4 py-3 align-top font-medium text-[#14532D]">
                    {a.statusAlumni}
                  </td>
                  <td className="px-4 py-3 align-top text-[#171D18]">
                    <p>{a.pendidikanTerakhir}</p>
                    <p className="mt-0.5 text-[11px] text-[#556056]">
                      {a.namaPerguruanTinggi || '-'} {a.programStudi ? `· ${a.programStudi}` : ''}
                    </p>
                  </td>
                  <td className="px-4 py-3 align-top text-[#171D18]">
                    <p>{a.jabatan || '-'}</p>
                    <p className="mt-0.5 text-[11px] text-[#556056]">
                      {a.namaInstansi || '-'} {a.kotaTempatKerja ? `· ${a.kotaTempatKerja}` : ''}
                    </p>
                  </td>
                  <td className="px-4 py-3 align-top text-[#556056]">
                    <p>
                      <span className="tabular-nums font-semibold text-[#171D18]">
                        {a.riwayatPekerjaan.length}
                      </span>{' '}
                      kerja ·{' '}
                      <span className="tabular-nums font-semibold text-[#171D18]">
                        {a.riwayatPendidikan.length}
                      </span>{' '}
                      pendidikan
                    </p>
                  </td>
                  <td className="print-hidden px-4 py-3 align-top text-right">
                    <button
                      type="button"
                      onClick={() => setHistoryTarget(a)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-[#14532D] px-2.5 py-1.5 text-xs font-medium whitespace-nowrap text-[#14532D] hover:bg-[#14532D] hover:text-white"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Riwayat
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Modal Tambah Riwayat */}
      {historyTarget && (
        <div
          className="print-hidden fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-lg border border-[#DFE3DA] bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#DFE3DA] bg-[#0E3A20] px-5 py-4 text-white">
              <div>
                <h3 className="font-serif text-base font-semibold">
                  Kelola Riwayat Tracer Study
                </h3>
                <p className="text-xs text-[#DCE5DD]">
                  {historyTarget.namaLengkap} · <span className="font-mono">{historyTarget.nia}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setHistoryTarget(null)}
                className="cursor-pointer rounded p-1 text-white/80 hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-6 p-5">
              {/* Tambah Riwayat Pekerjaan */}
              <div>
                <h4 className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-[#14532D]">
                  <Briefcase className="h-4 w-4" />
                  Riwayat Perubahan Pekerjaan ({historyTarget.riwayatPekerjaan.length})
                </h4>
                <div className="grid gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    placeholder="Nama Instansi / Perusahaan *"
                    value={newJob.instansi}
                    onChange={(e) => setNewJob({ ...newJob, instansi: e.target.value })}
                    className="rounded-md border border-[#CBD3C4] px-3 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Jabatan / Posisi *"
                    value={newJob.jabatan}
                    onChange={(e) => setNewJob({ ...newJob, jabatan: e.target.value })}
                    className="rounded-md border border-[#CBD3C4] px-3 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Bidang"
                    value={newJob.bidang}
                    onChange={(e) => setNewJob({ ...newJob, bidang: e.target.value })}
                    className="rounded-md border border-[#CBD3C4] px-3 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Periode (mis. 2021–2024)"
                    value={newJob.periode}
                    onChange={(e) => setNewJob({ ...newJob, periode: e.target.value })}
                    className="rounded-md border border-[#CBD3C4] px-3 py-1.5 text-xs"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => handleAddHistory('job')}
                  className="mt-2 cursor-pointer rounded-md bg-[#14532D] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#0E3A20]"
                >
                  + Tambah Riwayat Pekerjaan
                </button>
                {historyTarget.riwayatPekerjaan.length > 0 && (
                  <ul className="mt-3 divide-y divide-[#ECEEE8] rounded border border-[#DFE3DA] text-xs">
                    {historyTarget.riwayatPekerjaan.map((j) => (
                      <li key={j.id} className="px-3 py-2">
                        <span className="font-semibold text-[#171D18]">{j.jabatan}</span> · {j.instansi}{' '}
                        <span className="text-[#556056]">({j.periode || '-'})</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Tambah Riwayat Pendidikan */}
              <div className="border-t border-[#ECEEE8] pt-5">
                <h4 className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-[#14532D]">
                  <GraduationCap className="h-4 w-4" />
                  Riwayat Pendidikan Lanjutan ({historyTarget.riwayatPendidikan.length})
                </h4>
                <div className="grid gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    placeholder="Jenjang (S1/S2/Ma'had Aly)"
                    value={newEdu.jenjang}
                    onChange={(e) => setNewEdu({ ...newEdu, jenjang: e.target.value })}
                    className="rounded-md border border-[#CBD3C4] px-3 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Nama Perguruan Tinggi / Institusi *"
                    value={newEdu.institusi}
                    onChange={(e) => setNewEdu({ ...newEdu, institusi: e.target.value })}
                    className="rounded-md border border-[#CBD3C4] px-3 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Program Studi"
                    value={newEdu.prodi}
                    onChange={(e) => setNewEdu({ ...newEdu, prodi: e.target.value })}
                    className="rounded-md border border-[#CBD3C4] px-3 py-1.5 text-xs"
                  />
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Masuk"
                      value={newEdu.tahunMasuk}
                      onChange={(e) => setNewEdu({ ...newEdu, tahunMasuk: e.target.value })}
                      className="w-1/2 rounded-md border border-[#CBD3C4] px-3 py-1.5 text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Lulus"
                      value={newEdu.tahunLulus}
                      onChange={(e) => setNewEdu({ ...newEdu, tahunLulus: e.target.value })}
                      className="w-1/2 rounded-md border border-[#CBD3C4] px-3 py-1.5 text-xs"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleAddHistory('edu')}
                  className="mt-2 cursor-pointer rounded-md bg-[#14532D] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#0E3A20]"
                >
                  + Tambah Riwayat Pendidikan
                </button>
                {historyTarget.riwayatPendidikan.length > 0 && (
                  <ul className="mt-3 divide-y divide-[#ECEEE8] rounded border border-[#DFE3DA] text-xs">
                    {historyTarget.riwayatPendidikan.map((ed) => (
                      <li key={ed.id} className="px-3 py-2">
                        <span className="font-semibold text-[#171D18]">{ed.jenjang}</span> · {ed.institusi}{' '}
                        <span className="text-[#556056]">
                          ({ed.prodi || '-'}, {ed.tahunMasuk}–{ed.tahunLulus})
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
