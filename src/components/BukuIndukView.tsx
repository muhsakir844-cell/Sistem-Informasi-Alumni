import { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Eye,
  Mail,
  Pencil,
  Plus,
  Printer,
  Search,
  Trash2,
} from 'lucide-react';
import { AlumniRecord, MasterDataStore, UserRole } from '../types';
import { getInitials } from '../utils/security';

interface BukuIndukViewProps {
  alumni: AlumniRecord[];
  masterData: MasterDataStore;
  userRole: UserRole;
  onAdd: () => void;
  onEdit: (record: AlumniRecord) => void;
  onDelete: (record: AlumniRecord) => void;
  onViewSheet: (record: AlumniRecord) => void;
  onViewCard: (record: AlumniRecord) => void;
  onToggleVerify: (record: AlumniRecord) => void;
  onPrintReport: (records: AlumniRecord[], filterSummary: string) => void;
  onOpenInvitation: (ids: string[]) => void;
}

type SortKey = 'namaLengkap' | 'nia' | 'tahunKelulusan' | 'angkatan';

export function BukuIndukView({
  alumni,
  masterData,
  userRole,
  onAdd,
  onEdit,
  onDelete,
  onViewSheet,
  onViewCard,
  onToggleVerify,
  onPrintReport,
  onOpenInvitation,
}: BukuIndukViewProps) {
  const [search, setSearch] = useState('');
  const [filterAngkatan, setFilterAngkatan] = useState('');
  const [filterTahun, setFilterTahun] = useState('');
  const [filterProvinsi, setFilterProvinsi] = useState('');
  const [filterPendidikan, setFilterPendidikan] = useState('');
  const [filterPekerjaan, setFilterPekerjaan] = useState('');
  const [filterGender, setFilterGender] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('tahunKelulusan');
  const [sortAsc, setSortAsc] = useState(false);
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);

  const canDelete = userRole === 'Super Administrator' || userRole === 'Administrator';
  const canVerify = canDelete;

  const uniqueYears = useMemo(
    () => Array.from(new Set(alumni.map((a) => a.tahunKelulusan))).sort((a, b) => b - a),
    [alumni]
  );

  const uniquePendidikan = useMemo(
    () => Array.from(new Set(alumni.map((a) => a.pendidikanTerakhir).filter(Boolean))).sort(),
    [alumni]
  );

  const uniqueBidang = useMemo(
    () =>
      Array.from(
        new Set([...masterData.pekerjaan.map((p) => p.nama), ...alumni.map((a) => a.bidangPekerjaan)].filter(Boolean))
      ).sort(),
    [alumni, masterData.pekerjaan]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return alumni
      .filter((a) => {
        if (q) {
          const hit =
            a.namaLengkap.toLowerCase().includes(q) ||
            a.nia.toLowerCase().includes(q) ||
            a.nisSebelumnya.toLowerCase().includes(q) ||
            a.noIjazah.toLowerCase().includes(q) ||
            a.kabupaten.toLowerCase().includes(q);
          if (!hit) return false;
        }
        if (filterAngkatan && a.angkatan !== filterAngkatan) return false;
        if (filterTahun && String(a.tahunKelulusan) !== filterTahun) return false;
        if (filterProvinsi && a.provinsi !== filterProvinsi) return false;
        if (filterPendidikan && a.pendidikanTerakhir !== filterPendidikan) return false;
        if (filterPekerjaan && a.bidangPekerjaan !== filterPekerjaan) return false;
        if (filterGender && a.jenisKelamin !== filterGender) return false;
        return true;
      })
      .sort((a, b) => {
        const av = a[sortKey];
        const bv = b[sortKey];
        let cmp = 0;
        if (typeof av === 'number' && typeof bv === 'number') {
          cmp = av - bv;
        } else {
          cmp = String(av).localeCompare(String(bv), 'id');
        }
        return sortAsc ? cmp : -cmp;
      });
  }, [
    alumni,
    search,
    filterAngkatan,
    filterTahun,
    filterProvinsi,
    filterPendidikan,
    filterPekerjaan,
    filterGender,
    sortKey,
    sortAsc,
  ]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortAsc((prev) => !prev);
    } else {
      setSortKey(key);
      setSortAsc(key === 'namaLengkap' || key === 'nia');
    }
  };

  const resetFilters = () => {
    setSearch('');
    setFilterAngkatan('');
    setFilterTahun('');
    setFilterProvinsi('');
    setFilterPendidikan('');
    setFilterPekerjaan('');
    setFilterGender('');
    setPage(1);
  };

  const hasFilters = Boolean(
    search ||
      filterAngkatan ||
      filterTahun ||
      filterProvinsi ||
      filterPendidikan ||
      filterPekerjaan ||
      filterGender
  );

  const filterSummary = [
    filterAngkatan,
    filterTahun ? `Lulus ${filterTahun}` : '',
    filterProvinsi,
    filterPendidikan,
    filterPekerjaan,
    filterGender,
    search.trim() ? `Cari "${search.trim()}"` : '',
  ]
    .filter(Boolean)
    .join(' · ');

  const selectCls =
    'rounded-md border border-[#CBD3C4] bg-white px-2.5 py-2 text-xs text-[#171D18] focus:border-[#14532D] focus:outline-none focus:ring-2 focus:ring-[#14532D]/15';

  return (
    <div className="space-y-4">
      {/* Toolbar & Search */}
      <div className="rounded-lg border border-[#DFE3DA] bg-white p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#6B766C]" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Cari nama, NIA, NIS lama, nomor ijazah, atau kabupaten..."
              className="w-full rounded-md border border-[#CBD3C4] bg-white py-2 pr-3 pl-9 text-sm text-[#171D18] placeholder:text-[#7A847B] focus:border-[#14532D] focus:outline-none focus:ring-2 focus:ring-[#14532D]/15"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="cursor-pointer rounded-md border border-[#CBD3C4] bg-white px-3 py-2 text-xs font-medium whitespace-nowrap text-[#556056] hover:bg-[#F5F6F3]"
              >
                Reset Filter
              </button>
            )}
            <button
              type="button"
              onClick={() => onOpenInvitation(filtered.map((a) => a.id))}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#CBD3C4] bg-white px-3.5 py-2 text-xs font-medium whitespace-nowrap text-[#171D18] hover:bg-[#F5F6F3]"
            >
              <Mail className="h-4 w-4 text-[#14532D]" />
              Undangan
            </button>
            <button
              type="button"
              onClick={() => onPrintReport(filtered, filterSummary)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#14532D] bg-white px-3.5 py-2 text-xs font-medium whitespace-nowrap text-[#14532D] hover:bg-[#14532D]/5"
            >
              <Printer className="h-4 w-4" />
              Cetak PDF
            </button>
            <button
              type="button"
              onClick={onAdd}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#14532D] px-4 py-2 text-xs font-semibold whitespace-nowrap text-white hover:bg-[#0E3A20]"
            >
              <Plus className="h-4 w-4" />
              Tambah Alumni
            </button>
          </div>
        </div>

        {/* Multi-Filter Grid */}
        <div className="mt-3 grid grid-cols-2 gap-2 border-t border-[#ECEEE8] pt-3 sm:grid-cols-3 lg:grid-cols-6">
          <select
            value={filterAngkatan}
            onChange={(e) => {
              setFilterAngkatan(e.target.value);
              setPage(1);
            }}
            className={selectCls}
            aria-label="Filter angkatan"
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
            onChange={(e) => {
              setFilterTahun(e.target.value);
              setPage(1);
            }}
            className={selectCls}
            aria-label="Filter tahun kelulusan"
          >
            <option value="">Semua Tahun Lulus</option>
            {uniqueYears.map((y) => (
              <option key={y} value={String(y)}>
                {y}
              </option>
            ))}
          </select>

          <select
            value={filterProvinsi}
            onChange={(e) => {
              setFilterProvinsi(e.target.value);
              setPage(1);
            }}
            className={selectCls}
            aria-label="Filter provinsi"
          >
            <option value="">Semua Provinsi</option>
            {masterData.provinsi.map((p) => (
              <option key={p.id} value={p.nama}>
                {p.nama}
              </option>
            ))}
          </select>

          <select
            value={filterPendidikan}
            onChange={(e) => {
              setFilterPendidikan(e.target.value);
              setPage(1);
            }}
            className={selectCls}
            aria-label="Filter pendidikan terakhir"
          >
            <option value="">Semua Pendidikan</option>
            {uniquePendidikan.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>

          <select
            value={filterPekerjaan}
            onChange={(e) => {
              setFilterPekerjaan(e.target.value);
              setPage(1);
            }}
            className={selectCls}
            aria-label="Filter bidang pekerjaan"
          >
            <option value="">Semua Pekerjaan</option>
            {uniqueBidang.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>

          <select
            value={filterGender}
            onChange={(e) => {
              setFilterGender(e.target.value);
              setPage(1);
            }}
            className={selectCls}
            aria-label="Filter jenis kelamin"
          >
            <option value="">Semua Gender</option>
            <option value="Laki-laki">Laki-laki</option>
            <option value="Perempuan">Perempuan</option>
          </select>
        </div>
      </div>

      {/* Data Table */}
      <div className="overflow-hidden rounded-lg border border-[#DFE3DA] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ECEEE8] px-4 py-2.5 text-xs text-[#556056]">
          <p>
            Menampilkan <strong className="tabular-nums text-[#171D18]">{paged.length}</strong> dari{' '}
            <strong className="tabular-nums text-[#171D18]">{filtered.length}</strong> catatan alumni
          </p>
          <div className="flex items-center gap-2">
            <span>Baris per halaman:</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
              className="rounded border border-[#CBD3C4] bg-white px-2 py-1 text-xs text-[#171D18]"
            >
              {[5, 10, 25, 50].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[880px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#DFE3DA] bg-[#F5F6F3] text-xs font-semibold text-[#3B463C]">
                <th className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => handleSort('nia')}
                    className="inline-flex cursor-pointer items-center gap-1 hover:text-[#14532D]"
                  >
                    NIA
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => handleSort('namaLengkap')}
                    className="inline-flex cursor-pointer items-center gap-1 hover:text-[#14532D]"
                  >
                    Nama Alumni
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => handleSort('angkatan')}
                    className="inline-flex cursor-pointer items-center gap-1 hover:text-[#14532D]"
                  >
                    Angkatan
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => handleSort('tahunKelulusan')}
                    className="inline-flex cursor-pointer items-center gap-1 hover:text-[#14532D]"
                  >
                    Lulus
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-4 py-3">Domisili</th>
                <th className="px-4 py-3">Pendidikan / Status</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEEE8]">
              {paged.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-sm text-[#556056]">
                    Tidak ada data alumni yang cocok dengan pencarian atau filter aktif.
                  </td>
                </tr>
              ) : (
                paged.map((a) => (
                  <tr key={a.id} className="transition-colors hover:bg-[#F9FAF7]">
                    <td className="px-4 py-3 align-middle">
                      <p className="font-mono text-xs font-semibold text-[#14532D]">{a.nia}</p>
                      <p className="mt-0.5 font-mono text-[11px] text-[#6B766C]">
                        {a.nisSebelumnya || '-'}
                      </p>
                    </td>
                    <td className="px-4 py-3 align-middle">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-8 shrink-0 overflow-hidden rounded border border-[#DFE3DA]">
                          {a.fotoUrl ? (
                            <img
                              src={a.fotoUrl}
                              alt={a.namaLengkap}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div
                              className="flex h-full w-full items-center justify-center font-serif text-xs font-semibold text-white"
                              style={{ backgroundColor: a.warnaMonogram }}
                            >
                              {getInitials(a.namaLengkap)}
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-[#171D18]">
                            {a.namaLengkap}
                          </p>
                          <p className="truncate text-[11px] text-[#556056]">
                            {a.jenisKelamin} · {a.statusVerifikasi}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 align-middle text-xs text-[#171D18]">
                      <p>{a.angkatan}</p>
                      <p className="mt-0.5 text-[11px] text-[#556056]">{a.jenjangPesantren}</p>
                    </td>
                    <td className="px-4 py-3 align-middle font-mono text-xs tabular-nums text-[#171D18]">
                      {a.tahunKelulusan}
                    </td>
                    <td className="px-4 py-3 align-middle text-xs text-[#171D18]">
                      <p>{a.kabupaten || '-'}</p>
                      <p className="mt-0.5 text-[11px] text-[#556056]">{a.provinsi || '-'}</p>
                    </td>
                    <td className="px-4 py-3 align-middle text-xs text-[#171D18]">
                      <p>
                        {a.pendidikanTerakhir} · {a.statusAlumni}
                      </p>
                      <p className="mt-0.5 truncate max-w-[190px] text-[11px] text-[#556056]">
                        {a.namaInstansi || a.namaPerguruanTinggi || '-'}
                      </p>
                    </td>
                    <td className="px-4 py-3 align-middle text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          title="Lembar Buku Induk"
                          onClick={() => onViewSheet(a)}
                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-[#14532D] hover:bg-[#14532D]/10"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          title="Kartu Identitas Alumni"
                          onClick={() => onViewCard(a)}
                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-[#9A782C] hover:bg-[#B08D3B]/15"
                        >
                          <CreditCard className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          title="Cetak Undangan Pertemuan Akbar"
                          onClick={() => onOpenInvitation([a.id])}
                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-[#14532D] hover:bg-[#14532D]/10"
                        >
                          <Mail className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          title="Edit Data"
                          onClick={() => onEdit(a)}
                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-[#3B463C] hover:bg-[#ECEEE8]"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        {canVerify && (
                          <button
                            type="button"
                            title={
                              a.statusVerifikasi === 'Terverifikasi'
                                ? 'Ubah ke Menunggu'
                                : 'Verifikasi Data'
                            }
                            onClick={() => onToggleVerify(a)}
                            className={`inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md hover:bg-[#14532D]/10 ${
                              a.statusVerifikasi === 'Terverifikasi'
                                ? 'text-[#14532D]'
                                : 'text-[#8C958D]'
                            }`}
                          >
                            <CheckCircle2 className="h-4 w-4" />
                          </button>
                        )}
                        {canDelete && (
                          <button
                            type="button"
                            title="Hapus Data"
                            onClick={() => onDelete(a)}
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#ECEEE8] bg-[#F9FAF7] px-4 py-3 text-xs text-[#556056]">
          <p>
            Halaman <strong className="tabular-nums text-[#171D18]">{safePage}</strong> dari{' '}
            <strong className="tabular-nums text-[#171D18]">{totalPages}</strong>
          </p>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex cursor-pointer items-center gap-1 rounded border border-[#CBD3C4] bg-white px-2.5 py-1.5 text-xs font-medium text-[#171D18] hover:bg-[#ECEEE8] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Sebelumnya
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex cursor-pointer items-center gap-1 rounded border border-[#CBD3C4] bg-white px-2.5 py-1.5 text-xs font-medium text-[#171D18] hover:bg-[#ECEEE8] disabled:cursor-not-allowed disabled:opacity-45"
            >
              Berikutnya
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
