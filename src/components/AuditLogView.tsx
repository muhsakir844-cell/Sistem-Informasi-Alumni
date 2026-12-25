import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { AuditLogEntry } from '../types';
import { formatDateTimeID } from '../utils/security';

interface AuditLogViewProps {
  logs: AuditLogEntry[];
}

export function AuditLogView({ logs }: AuditLogViewProps) {
  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('Semua');

  const actions = ['Semua', 'LOGIN', 'TAMBAH', 'UBAH', 'HAPUS', 'VERIFIKASI', 'IMPORT', 'EXPORT', 'BACKUP', 'RESTORE'];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return logs.filter((l) => {
      const matchAction = actionFilter === 'Semua' || l.aksi === actionFilter;
      const matchQ =
        !q ||
        l.actorNama.toLowerCase().includes(q) ||
        l.deskripsi.toLowerCase().includes(q) ||
        l.modul.toLowerCase().includes(q);
      return matchAction && matchQ;
    });
  }, [logs, search, actionFilter]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 rounded-lg border border-[#DFE3DA] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#556056]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari pengguna, modul, atau aktivitas..."
            className="h-9 w-full rounded-md border border-[#DFE3DA] pr-3 pl-9 text-sm focus:border-[#14532D] focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-3">
          <select
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            aria-label="Filter jenis aktivitas"
            className="h-9 rounded-md border border-[#DFE3DA] bg-white px-3 text-xs focus:border-[#14532D] focus:outline-none"
          >
            {actions.map((a) => (
              <option key={a} value={a}>
                {a === 'Semua' ? 'Semua Aktivitas' : a}
              </option>
            ))}
          </select>
          <span className="font-mono text-xs text-[#556056] tabular-nums whitespace-nowrap">
            {filtered.length} log
          </span>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border border-[#DFE3DA] bg-white">
        <table className="w-full min-w-[780px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[#DFE3DA] bg-[#F5F6F3] text-xs font-medium text-[#556056]">
              <th className="px-4 py-3">Waktu</th>
              <th className="px-4 py-3">Pengguna</th>
              <th className="px-4 py-3">Peran</th>
              <th className="px-4 py-3">Aksi</th>
              <th className="px-4 py-3">Modul</th>
              <th className="px-4 py-3">Rincian Aktivitas</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DFE3DA]">
            {filtered.map((l) => (
              <tr key={l.id} className="hover:bg-[#F5F6F3]/60">
                <td className="px-4 py-3 font-mono text-xs text-[#556056] tabular-nums whitespace-nowrap">
                  {formatDateTimeID(l.waktu)}
                </td>
                <td className="px-4 py-3 font-medium text-[#171D18] whitespace-nowrap">
                  {l.actorNama}
                </td>
                <td className="px-4 py-3 text-xs text-[#556056] whitespace-nowrap">
                  {l.actorRole}
                </td>
                <td className="px-4 py-3 font-mono text-xs font-medium text-[#14532D] whitespace-nowrap">
                  {l.aksi}
                </td>
                <td className="px-4 py-3 text-xs text-[#556056] whitespace-nowrap">
                  {l.modul}
                </td>
                <td className="px-4 py-3 text-xs text-[#171D18]">{l.deskripsi}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
