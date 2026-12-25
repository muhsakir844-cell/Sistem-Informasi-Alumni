import { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { MasterCategoryKey, MasterDataStore, MasterItem } from '../types';
import { generateId } from '../utils/security';

interface MasterDataViewProps {
  masterData: MasterDataStore;
  onUpdateCategory: (key: MasterCategoryKey, next: MasterItem[], logText: string) => void;
}

const CATEGORIES: { key: MasterCategoryKey; label: string; hasParent?: boolean }[] = [
  { key: 'angkatan', label: 'Data Angkatan' },
  { key: 'tahunMasuk', label: 'Tahun Masuk' },
  { key: 'tahunLulus', label: 'Tahun Keluar/Lulus' },
  { key: 'jenjangPendidikan', label: 'Jenjang Pendidikan' },
  { key: 'programPendidikan', label: 'Program Pendidikan' },
  { key: 'pekerjaan', label: 'Data Pekerjaan' },
  { key: 'provinsi', label: 'Data Provinsi' },
  { key: 'kabupatenKota', label: 'Kabupaten / Kota', hasParent: true },
  { key: 'statusAlumni', label: 'Status Alumni' },
];

export function MasterDataView({
  masterData,
  onUpdateCategory,
}: MasterDataViewProps) {
  const [activeKey, setActiveKey] = useState<MasterCategoryKey>('angkatan');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [kode, setKode] = useState('');
  const [nama, setNama] = useState('');
  const [parent, setParent] = useState('');
  const [keterangan, setKeterangan] = useState('');

  const activeMeta = CATEGORIES.find((c) => c.key === activeKey)!;
  const items = masterData[activeKey];

  const resetForm = () => {
    setEditingId(null);
    setKode('');
    setNama('');
    setParent('');
    setKeterangan('');
  };

  const startEdit = (item: MasterItem) => {
    setEditingId(item.id);
    setKode(item.kode);
    setNama(item.nama);
    setParent(item.parent || '');
    setKeterangan(item.keterangan || '');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!kode.trim() || !nama.trim()) return;

    if (editingId) {
      const next = items.map((i) =>
        i.id === editingId
          ? {
              ...i,
              kode: kode.trim(),
              nama: nama.trim(),
              parent: activeMeta.hasParent ? parent.trim() || undefined : undefined,
              keterangan: keterangan.trim() || undefined,
            }
          : i
      );
      onUpdateCategory(
        activeKey,
        next,
        `Memperbarui ${activeMeta.label}: ${nama.trim()} (${kode.trim()})`
      );
    } else {
      const newItem: MasterItem = {
        id: generateId('mst'),
        kode: kode.trim(),
        nama: nama.trim(),
        parent: activeMeta.hasParent ? parent.trim() || undefined : undefined,
        keterangan: keterangan.trim() || undefined,
      };
      onUpdateCategory(
        activeKey,
        [...items, newItem],
        `Menambahkan ${activeMeta.label}: ${nama.trim()} (${kode.trim()})`
      );
    }
    resetForm();
  };

  const handleDelete = (item: MasterItem) => {
    const next = items.filter((i) => i.id !== item.id);
    onUpdateCategory(
      activeKey,
      next,
      `Menghapus ${activeMeta.label}: ${item.nama} (${item.kode})`
    );
    if (editingId === item.id) resetForm();
  };

  return (
    <div className="space-y-6">
      {/* Category Selector */}
      <div className="flex flex-wrap gap-1.5 rounded-lg border border-[#DFE3DA] bg-white p-2">
        {CATEGORIES.map((cat) => {
          const active = activeKey === cat.key;
          return (
            <button
              key={cat.key}
              type="button"
              onClick={() => {
                setActiveKey(cat.key);
                resetForm();
              }}
              className={`cursor-pointer rounded-md px-3 py-2 text-xs font-medium whitespace-nowrap transition-colors ${
                active
                  ? 'bg-[#14532D] text-white'
                  : 'text-[#556056] hover:bg-[#ECEEE8] hover:text-[#171D18]'
              }`}
            >
              {cat.label} ({masterData[cat.key].length})
            </button>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Form Add / Edit */}
        <form
          onSubmit={handleSubmit}
          className="h-fit space-y-4 rounded-lg border border-[#DFE3DA] bg-white p-5 lg:col-span-4"
        >
          <div className="border-b border-[#DFE3DA] pb-3">
            <h2 className="font-serif text-lg font-semibold text-[#171D18]">
              {editingId ? `Ubah ${activeMeta.label}` : `Tambah ${activeMeta.label}`}
            </h2>
            <p className="mt-0.5 text-xs text-[#556056]">
              Perubahan langsung terhubung dengan dropdown formulir Buku Induk.
            </p>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#556056]">
              Kode *
            </label>
            <input
              type="text"
              required
              value={kode}
              onChange={(e) => setKode(e.target.value)}
              placeholder="Contoh: ANG-41"
              className="h-10 w-full rounded-md border border-[#DFE3DA] px-3 font-mono text-sm focus:border-[#14532D] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#556056]">
              Nama / Label *
            </label>
            <input
              type="text"
              required
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              placeholder={`Nama ${activeMeta.label.toLowerCase()}`}
              className="h-10 w-full rounded-md border border-[#DFE3DA] px-3 text-sm focus:border-[#14532D] focus:outline-none"
            />
          </div>

          {activeMeta.hasParent && (
            <div>
              <label className="mb-1 block text-xs font-medium text-[#556056]">
                Provinsi Induk
              </label>
              <select
                value={parent}
                onChange={(e) => setParent(e.target.value)}
                className="h-10 w-full rounded-md border border-[#DFE3DA] bg-white px-3 text-sm focus:border-[#14532D] focus:outline-none"
              >
                <option value="">Pilih Provinsi</option>
                {masterData.provinsi.map((pv) => (
                  <option key={pv.id} value={pv.nama}>
                    {pv.nama}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-medium text-[#556056]">
              Keterangan (Opsional)
            </label>
            <input
              type="text"
              value={keterangan}
              onChange={(e) => setKeterangan(e.target.value)}
              placeholder="Catatan tambahan"
              className="h-10 w-full rounded-md border border-[#DFE3DA] px-3 text-sm focus:border-[#14532D] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2 pt-2">
            <button
              type="submit"
              className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-md bg-[#14532D] px-4 py-2 text-sm font-medium text-white hover:bg-[#0E3A20]"
            >
              <Plus className="h-4 w-4" />
              {editingId ? 'Simpan Perubahan' : 'Tambahkan'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="cursor-pointer rounded-md border border-[#DFE3DA] px-3 py-2 text-sm text-[#556056] hover:bg-[#ECEEE8]"
              >
                Batal
              </button>
            )}
          </div>
        </form>

        {/* Table */}
        <div className="overflow-x-auto rounded-lg border border-[#DFE3DA] bg-white lg:col-span-8">
          <table className="w-full min-w-[560px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#DFE3DA] bg-[#F5F6F3] text-xs font-medium text-[#556056]">
                <th className="px-4 py-3">Kode</th>
                <th className="px-4 py-3">Nama</th>
                {activeMeta.hasParent && <th className="px-4 py-3">Provinsi</th>}
                <th className="px-4 py-3">Keterangan</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DFE3DA]">
              {items.map((item) => (
                <tr key={item.id} className="hover:bg-[#F5F6F3]/60">
                  <td className="px-4 py-3 font-mono text-xs font-medium text-[#14532D] whitespace-nowrap">
                    {item.kode}
                  </td>
                  <td className="px-4 py-3 font-medium text-[#171D18]">{item.nama}</td>
                  {activeMeta.hasParent && (
                    <td className="px-4 py-3 text-xs text-[#556056]">
                      {item.parent || '-'}
                    </td>
                  )}
                  <td className="px-4 py-3 text-xs text-[#556056]">
                    {item.keterangan || '-'}
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => startEdit(item)}
                        aria-label={`Ubah ${item.nama}`}
                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded text-[#556056] hover:bg-[#ECEEE8] hover:text-[#171D18]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item)}
                        aria-label={`Hapus ${item.nama}`}
                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded text-[#556056] hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
