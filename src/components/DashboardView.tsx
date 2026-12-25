import { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowRight } from 'lucide-react';
import { AlumniRecord, AppRoute, AuditLogEntry } from '../types';
import { formatDateTimeID } from '../utils/security';

interface DashboardViewProps {
  alumni: AlumniRecord[];
  auditLogs: AuditLogEntry[];
  onNavigate: (route: AppRoute) => void;
}

const CHART_COLORS = ['#14532D', '#B08D3B', '#2E6B46', '#4A6E82', '#6E5A36', '#7A867C'];

export function DashboardView({
  alumni,
  auditLogs,
  onNavigate,
}: DashboardViewProps) {
  const stats = useMemo(() => {
    const total = alumni.length;
    const putra = alumni.filter((a) => a.jenisKelamin === 'Laki-laki').length;
    const putri = alumni.filter((a) => a.jenisKelamin === 'Perempuan').length;
    const bekerja = alumni.filter((a) => a.statusAlumni === 'Bekerja').length;
    const kuliah = alumni.filter(
      (a) =>
        a.statusAlumni === 'Melanjutkan Kuliah' ||
        a.statusAlumni === 'Melanjutkan Pendidikan Agama'
    ).length;
    const wirausaha = alumni.filter((a) => a.statusAlumni === 'Berwirausaha').length;
    const pending = alumni.filter((a) => a.statusVerifikasi === 'Menunggu').length;
    return { total, putra, putri, bekerja, kuliah, wirausaha, pending };
  }, [alumni]);

  const byYear = useMemo(() => {
    const map = new Map<number, number>();
    for (const a of alumni) {
      map.set(a.tahunKelulusan, (map.get(a.tahunKelulusan) || 0) + 1);
    }
    return Array.from(map.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([tahun, jumlah]) => ({ tahun: String(tahun), jumlah }));
  }, [alumni]);

  const byAngkatan = useMemo(() => {
    const map = new Map<string, number>();
    for (const a of alumni) {
      const label = a.angkatan.replace(/\s*\(\d{4}\)/, '');
      map.set(label, (map.get(label) || 0) + 1);
    }
    return Array.from(map.entries()).map(([angkatan, jumlah]) => ({
      angkatan,
      jumlah,
    }));
  }, [alumni]);

  const byTracer = useMemo(() => {
    const map = new Map<string, number>();
    for (const a of alumni) {
      map.set(a.statusAlumni, (map.get(a.statusAlumni) || 0) + 1);
    }
    return Array.from(map.entries()).map(([name, value]) => ({ name, value }));
  }, [alumni]);

  const byProvince = useMemo(() => {
    const map = new Map<string, number>();
    for (const a of alumni) {
      const key = a.provinsi || 'Lainnya';
      map.set(key, (map.get(key) || 0) + 1);
    }
    return Array.from(map.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 7)
      .map(([provinsi, jumlah]) => ({ provinsi, jumlah }));
  }, [alumni]);

  const byEducation = useMemo(() => {
    const map = new Map<string, number>();
    for (const a of alumni) {
      const key = a.pendidikanTerakhir || 'Lainnya';
      map.set(key, (map.get(key) || 0) + 1);
    }
    return Array.from(map.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([jenjang, jumlah]) => ({ jenjang, jumlah }));
  }, [alumni]);

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <div className="rounded-lg border border-[#DFE3DA] bg-white p-5">
          <p className="text-xs font-medium text-[#556056]">Total Seluruh Alumni</p>
          <p className="mt-2 font-mono text-3xl font-semibold text-[#171D18] tabular-nums">
            {stats.total}
          </p>
          <p className="mt-1.5 text-xs text-[#556056]">
            {stats.pending > 0 ? (
              <span className="text-[#8A6A2F]">{stats.pending} menunggu verifikasi</span>
            ) : (
              <span className="text-[#14532D]">Seluruh arsip terverifikasi</span>
            )}
          </p>
        </div>

        <div className="rounded-lg border border-[#DFE3DA] bg-white p-5">
          <p className="text-xs font-medium text-[#556056]">Putra / Putri</p>
          <p className="mt-2 font-mono text-3xl font-semibold text-[#171D18] tabular-nums">
            {stats.putra} <span className="text-xl text-[#556056]">/</span> {stats.putri}
          </p>
          <p className="mt-1.5 text-xs text-[#556056]">
            Laki-laki dan perempuan terdaftar
          </p>
        </div>

        <div className="rounded-lg border border-[#DFE3DA] bg-white p-5">
          <p className="text-xs font-medium text-[#556056]">Bekerja & Wirausaha</p>
          <p className="mt-2 font-mono text-3xl font-semibold text-[#14532D] tabular-nums">
            {stats.bekerja + stats.wirausaha}
          </p>
          <p className="mt-1.5 text-xs text-[#556056]">
            {stats.bekerja} bekerja · {stats.wirausaha} berwirausaha
          </p>
        </div>

        <div className="rounded-lg border border-[#DFE3DA] bg-white p-5">
          <p className="text-xs font-medium text-[#556056]">Melanjutkan Studi</p>
          <p className="mt-2 font-mono text-3xl font-semibold text-[#B08D3B] tabular-nums">
            {stats.kuliah}
          </p>
          <p className="mt-1.5 text-xs text-[#556056]">
            Kuliah & pendidikan agama lanjutan
          </p>
        </div>
      </div>

      {/* Charts Row 1 */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-lg border border-[#DFE3DA] bg-white p-5 lg:col-span-7">
          <div className="flex items-center justify-between gap-2 pb-4">
            <div>
              <h2 className="font-serif text-lg font-semibold text-[#171D18]">
                Jumlah Alumni per Tahun Kelulusan
              </h2>
              <p className="text-xs text-[#556056]">
                Distribusi lulusan tercatat berdasarkan tahun keluar
              </p>
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byYear} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8EBE4" vertical={false} />
                <XAxis dataKey="tahun" tick={{ fontSize: 12, fill: '#556056' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#556056' }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: 6,
                    border: '1px solid #DFE3DA',
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="jumlah" name="Alumni" fill="#14532D" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-lg border border-[#DFE3DA] bg-white p-5 lg:col-span-5">
          <div className="pb-2">
            <h2 className="font-serif text-lg font-semibold text-[#171D18]">
              Status Tracer Study Alumni
            </h2>
            <p className="text-xs text-[#556056]">
              Perbandingan aktivitas utama setelah lulus
            </p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={byTracer}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="45%"
                  innerRadius={48}
                  outerRadius={78}
                  paddingAngle={2}
                >
                  {byTracer.map((_, idx) => (
                    <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: 6,
                    border: '1px solid #DFE3DA',
                    fontSize: 12,
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-lg border border-[#DFE3DA] bg-white p-5 lg:col-span-6">
          <h2 className="font-serif text-lg font-semibold text-[#171D18]">
            Persebaran Alumni per Provinsi
          </h2>
          <p className="mb-4 text-xs text-[#556056]">
            Domisili alumni berdasarkan wilayah provinsi
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={byProvince}
                layout="vertical"
                margin={{ top: 4, right: 18, left: 20, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E8EBE4" horizontal={false} />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: '#556056' }} />
                <YAxis
                  type="category"
                  dataKey="provinsi"
                  width={105}
                  tick={{ fontSize: 11, fill: '#171D18' }}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: 6,
                    border: '1px solid #DFE3DA',
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="jumlah" name="Alumni" fill="#B08D3B" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-lg border border-[#DFE3DA] bg-white p-5 lg:col-span-6">
          <h2 className="font-serif text-lg font-semibold text-[#171D18]">
            Pendidikan Terakhir Alumni
          </h2>
          <p className="mb-4 text-xs text-[#556056]">
            Jenjang pendidikan lanjutan pasca pesantren
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={byEducation}
                margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E8EBE4" vertical={false} />
                <XAxis dataKey="jenjang" tick={{ fontSize: 11, fill: '#556056' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#556056' }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: 6,
                    border: '1px solid #DFE3DA',
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="jumlah" name="Alumni" fill="#2E6B46" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Split: Angkatan Breakdown + Recent Audit Logs */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-lg border border-[#DFE3DA] bg-white p-5 lg:col-span-5">
          <div className="flex items-center justify-between border-b border-[#DFE3DA] pb-3">
            <h2 className="font-serif text-lg font-semibold text-[#171D18]">
              Ringkasan per Angkatan
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('buku_induk')}
              className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-[#14532D] hover:underline"
            >
              Buku Induk
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-3 divide-y divide-[#DFE3DA]">
            {byAngkatan.map((row) => (
              <div
                key={row.angkatan}
                className="flex items-center justify-between py-2.5 text-sm"
              >
                <span className="text-[#171D18]">{row.angkatan}</span>
                <span className="font-mono text-xs font-semibold text-[#14532D] tabular-nums">
                  {row.jumlah} alumni
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-[#DFE3DA] bg-white p-5 lg:col-span-7">
          <div className="flex items-center justify-between border-b border-[#DFE3DA] pb-3">
            <h2 className="font-serif text-lg font-semibold text-[#171D18]">
              Aktivitas Pengelolaan Terbaru
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('audit_log')}
              className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-[#14532D] hover:underline"
            >
              Lihat semua
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-3 divide-y divide-[#DFE3DA]">
            {auditLogs.slice(0, 6).map((log) => (
              <div key={log.id} className="py-3">
                <p className="text-xs text-[#556056]">
                  <span className="font-medium text-[#171D18]">{log.actorNama}</span>
                  <span aria-hidden="true"> · </span>
                  <span>{log.aksi}</span>
                  <span aria-hidden="true"> · </span>
                  <span>{log.modul}</span>
                  <span aria-hidden="true"> · </span>
                  <span className="font-mono">{formatDateTimeID(log.waktu)}</span>
                </p>
                <p className="mt-1 text-sm text-[#171D18]">{log.deskripsi}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
