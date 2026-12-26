import { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Printer,
  Upload,
  XCircle,
} from 'lucide-react';
import { AlumniRecord, MasterDataStore } from '../types';
import { BatchImportResult } from '../services/firestoreSync';
import {
  downloadExcelTemplate,
  exportAlumniToExcel,
  ImportPreviewRow,
  parseAlumniImportFile,
} from '../utils/excelHelper';

interface ImportExportViewProps {
  alumni: AlumniRecord[];
  masterData: MasterDataStore;
  onImportBatch: (
    records: AlumniRecord[],
    fileName: string,
    onProgress?: (processed: number, total: number) => void
  ) => Promise<BatchImportResult>;
  onPrintReport: (records: AlumniRecord[], filterSummary: string) => void;
  notify: (text: string, type?: 'success' | 'info' | 'error') => void;
}

export function ImportExportView({
  alumni,
  masterData,
  onImportBatch,
  onPrintReport,
  notify,
}: ImportExportViewProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [selectedFileName, setSelectedFileName] = useState('');
  const [previewRows, setPreviewRows] = useState<ImportPreviewRow[]>([]);
  const [isParsing, setIsParsing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveProgress, setSaveProgress] = useState('');
  const [importError, setImportError] = useState('');
  const [skipDuplicates, setSkipDuplicates] = useState(true);
  const [exportAngkatan, setExportAngkatan] = useState('');
  const [exportTahun, setExportTahun] = useState('');

  const uniqueYears = useMemo(
    () => Array.from(new Set(alumni.map((a) => a.tahunKelulusan))).sort((a, b) => b - a),
    [alumni]
  );

  const summary = useMemo(() => {
    let valid = 0;
    let duplicate = 0;
    let error = 0;
    for (const row of previewRows) {
      if (row.status === 'valid') valid += 1;
      else if (row.status === 'duplicate') duplicate += 1;
      else error += 1;
    }
    return { valid, duplicate, error };
  }, [previewRows]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsParsing(true);
    setImportError('');
    setSelectedFileName(file.name);
    try {
      const rows = await parseAlumniImportFile(file, alumni);
      setPreviewRows(rows);
      if (rows.length === 0) {
        const msg = 'File berhasil dibaca tetapi tidak ada baris data alumni yang terisi.';
        setImportError(msg);
        notify(msg, 'info');
      } else {
        const validCount = rows.filter((r) => r.status === 'valid').length;
        const dupCount = rows.filter((r) => r.status === 'duplicate').length;
        const errCount = rows.filter((r) => r.status === 'error').length;
        notify(
          `Preview siap: ${validCount} valid, ${dupCount} duplikat, ${errCount} error.`,
          validCount > 0 ? 'success' : 'info'
        );
      }
    } catch (err) {
      const msg =
        err instanceof Error
          ? `Gagal membaca file: ${err.message}`
          : 'Gagal membaca file Excel/CSV. Pastikan file tidak rusak atau terproteksi sandi.';
      setImportError(msg);
      notify(msg, 'error');
      setPreviewRows([]);
    } finally {
      setIsParsing(false);
      e.target.value = '';
    }
  };

  const handleCommitImport = async () => {
    const rowsToSave = previewRows.filter(
      (r) => r.status === 'valid' || (!skipDuplicates && r.status === 'duplicate')
    );
    if (rowsToSave.length === 0) {
      const msg = 'Tidak ada baris valid untuk disimpan. Periksa kolom bertanda Error atau Duplikat.';
      setImportError(msg);
      notify(msg, 'info');
      return;
    }
    setIsSaving(true);
    setSaveProgress(`0/${rowsToSave.length}`);
    setImportError('');
    try {
      const result = await onImportBatch(
        rowsToSave.map((r) => r.record),
        selectedFileName || 'import.xlsx',
        (processed, total) => setSaveProgress(`${processed}/${total}`)
      );
      if (result.failed.length === 0) {
        setPreviewRows([]);
        setSelectedFileName('');
      } else {
        setPreviewRows(
          result.failed.map((f, idx) => ({
            rowNum: idx + 1,
            status: 'error',
            reason: f.error,
            record: f.record,
          }))
        );
        setImportError(
          `${result.savedRecords.length} data tersimpan, ${result.failed.length} data gagal disimpan. Penyebab: ${result.firstError}`
        );
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setImportError(`Gagal menyimpan ke database online: ${msg}`);
    } finally {
      setIsSaving(false);
      setSaveProgress('');
    }
  };

  const handleExportAll = () => {
    exportAlumniToExcel(
      alumni,
      `Buku_Induk_Alumni_Miftahul_Ihsan_Semua_${new Date().toISOString().slice(0, 10)}.xlsx`
    );
    notify(`Berhasil mengekspor ${alumni.length} data alumni ke Excel.`, 'success');
  };

  const handleExportAngkatan = () => {
    if (!exportAngkatan) return;
    const filtered = alumni.filter((a) => a.angkatan === exportAngkatan);
    if (filtered.length === 0) {
      notify(`Tidak ada alumni pada ${exportAngkatan}.`, 'info');
      return;
    }
    exportAlumniToExcel(
      filtered,
      `Alumni_${exportAngkatan.replace(/\s+/g, '_')}_Miftahul_Ihsan.xlsx`
    );
    notify(`Mengekspor ${filtered.length} alumni (${exportAngkatan}).`, 'success');
  };

  const handleExportTahun = () => {
    if (!exportTahun) return;
    const filtered = alumni.filter((a) => String(a.tahunKelulusan) === exportTahun);
    if (filtered.length === 0) {
      notify(`Tidak ada alumni lulus tahun ${exportTahun}.`, 'info');
      return;
    }
    exportAlumniToExcel(
      filtered,
      `Alumni_Lulus_${exportTahun}_Miftahul_Ihsan.xlsx`
    );
    notify(`Mengekspor ${filtered.length} alumni lulus tahun ${exportTahun}.`, 'success');
  };

  return (
    <div className="space-y-6">
      {/* Top 2-Column Operations */}
      <div className="grid gap-5 lg:grid-cols-2">
        {/* Import Card */}
        <section className="rounded-lg border border-[#DFE3DA] bg-white p-5 sm:p-6">
          <div className="flex items-start gap-3 border-b border-[#ECEEE8] pb-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[#14532D]/10 text-[#14532D]">
              <Upload className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-serif text-base font-semibold text-[#171D18]">
                Import Data Alumni dari Excel
              </h2>
              <p className="mt-0.5 text-xs text-[#556056]">
                Unggah file `.xlsx` atau `.csv` sesuai template resmi. Sistem akan memvalidasi kolom wajib dan mendeteksi duplikasi NIA, NIS, atau nama & tanggal lahir.
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                downloadExcelTemplate();
                notify('Template Excel resmi berhasil diunduh.', 'success');
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#14532D] bg-white px-3.5 py-2 text-xs font-medium whitespace-nowrap text-[#14532D] hover:bg-[#14532D]/5"
            >
              <Download className="h-4 w-4" />
              Unduh Template Excel
            </button>

            <input
              ref={fileRef}
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              disabled={isParsing}
              onClick={() => fileRef.current?.click()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#14532D] px-4 py-2 text-xs font-semibold whitespace-nowrap text-white hover:bg-[#0E3A20] disabled:opacity-60"
            >
              <FileSpreadsheet className="h-4 w-4" />
              {isParsing ? 'Membaca File...' : 'Pilih File Import'}
            </button>
          </div>

          <p className="mt-3 text-[11px] text-[#6B766C]">
            Tip: Biarkan kolom <span className="font-mono">NIA</span> kosong agar sistem membuat Nomor Induk Alumni otomatis. Mendukung file <span className="font-mono">.xlsx</span>, <span className="font-mono">.xls</span>, dan <span className="font-mono">.csv</span> (koma atau titik koma).
          </p>
          {importError && (
            <div className="mt-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs leading-relaxed font-medium text-red-700">
              {importError}
            </div>
          )}
        </section>

        {/* Export Card */}
        <section className="rounded-lg border border-[#DFE3DA] bg-white p-5 sm:p-6">
          <div className="flex items-start gap-3 border-b border-[#ECEEE8] pb-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[#B08D3B]/15 text-[#9A782C]">
              <Download className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-serif text-base font-semibold text-[#171D18]">
                Export Excel & Laporan PDF
              </h2>
              <p className="mt-0.5 text-xs text-[#556056]">
                Unduh seluruh buku induk, per angkatan, atau per tahun kelulusan dalam format Excel (`.xlsx`), atau cetak rekapitulasi resmi ke PDF.
              </p>
            </div>
          </div>

          <div className="mt-4 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleExportAll}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#14532D] px-4 py-2 text-xs font-semibold whitespace-nowrap text-white hover:bg-[#0E3A20]"
              >
                <FileSpreadsheet className="h-4 w-4" />
                Export Seluruh Data ({alumni.length})
              </button>
              <button
                type="button"
                onClick={() => onPrintReport(alumni, 'Seluruh Data Alumni')}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#CBD3C4] bg-white px-3.5 py-2 text-xs font-medium whitespace-nowrap text-[#171D18] hover:bg-[#F5F6F3]"
              >
                <Printer className="h-4 w-4" />
                Cetak PDF Data Alumni
              </button>
            </div>

            <div className="grid gap-2.5 border-t border-[#ECEEE8] pt-3 sm:grid-cols-2">
              <div className="flex gap-1.5">
                <select
                  value={exportAngkatan}
                  onChange={(e) => setExportAngkatan(e.target.value)}
                  className="min-w-0 flex-1 rounded-md border border-[#CBD3C4] bg-white px-2.5 py-1.5 text-xs text-[#171D18]"
                >
                  <option value="">Pilih Angkatan</option>
                  {masterData.angkatan.map((a) => (
                    <option key={a.id} value={a.nama}>
                      {a.nama}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={!exportAngkatan}
                  onClick={handleExportAngkatan}
                  className="cursor-pointer rounded-md border border-[#14532D] px-2.5 py-1.5 text-xs font-medium whitespace-nowrap text-[#14532D] hover:bg-[#14532D]/5 disabled:opacity-45"
                >
                  Excel
                </button>
                <button
                  type="button"
                  disabled={!exportAngkatan}
                  onClick={() => {
                    const filtered = alumni.filter((a) => a.angkatan === exportAngkatan);
                    if (filtered.length === 0) {
                      notify(`Tidak ada alumni pada ${exportAngkatan}.`, 'info');
                      return;
                    }
                    onPrintReport(filtered, exportAngkatan);
                  }}
                  className="cursor-pointer rounded-md border border-[#CBD3C4] px-2.5 py-1.5 text-xs font-medium whitespace-nowrap text-[#171D18] hover:bg-[#F5F6F3] disabled:opacity-45"
                >
                  PDF
                </button>
              </div>

              <div className="flex gap-1.5">
                <select
                  value={exportTahun}
                  onChange={(e) => setExportTahun(e.target.value)}
                  className="min-w-0 flex-1 rounded-md border border-[#CBD3C4] bg-white px-2.5 py-1.5 text-xs text-[#171D18]"
                >
                  <option value="">Pilih Tahun Lulus</option>
                  {uniqueYears.map((y) => (
                    <option key={y} value={String(y)}>
                      {y}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={!exportTahun}
                  onClick={handleExportTahun}
                  className="cursor-pointer rounded-md border border-[#14532D] px-2.5 py-1.5 text-xs font-medium whitespace-nowrap text-[#14532D] hover:bg-[#14532D]/5 disabled:opacity-45"
                >
                  Excel
                </button>
                <button
                  type="button"
                  disabled={!exportTahun}
                  onClick={() => {
                    const filtered = alumni.filter((a) => String(a.tahunKelulusan) === exportTahun);
                    if (filtered.length === 0) {
                      notify(`Tidak ada alumni lulus tahun ${exportTahun}.`, 'info');
                      return;
                    }
                    onPrintReport(filtered, `Lulus Tahun ${exportTahun}`);
                  }}
                  className="cursor-pointer rounded-md border border-[#CBD3C4] px-2.5 py-1.5 text-xs font-medium whitespace-nowrap text-[#171D18] hover:bg-[#F5F6F3] disabled:opacity-45"
                >
                  PDF
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Preview Table */}
      {previewRows.length > 0 && (
        <section className="overflow-hidden rounded-lg border border-[#DFE3DA] bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DFE3DA] bg-[#F5F6F3] px-5 py-3.5">
            <div>
              <h3 className="font-serif text-base font-semibold text-[#171D18]">
                Preview & Validasi Import: {selectedFileName}
              </h3>
              <p className="mt-0.5 text-xs text-[#556056]">
                <span className="font-semibold text-[#14532D]">{summary.valid} Valid</span> ·{' '}
                <span className="font-semibold text-[#9A782C]">{summary.duplicate} Duplikat</span> ·{' '}
                <span className="font-semibold text-red-600">{summary.error} Error</span>
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-[#3B463C]">
                <input
                  type="checkbox"
                  checked={skipDuplicates}
                  onChange={(e) => setSkipDuplicates(e.target.checked)}
                  className="rounded border-[#CBD3C4] text-[#14532D]"
                />
                Lewati baris duplikat
              </label>
              <button
                type="button"
                disabled={isSaving}
                onClick={() => {
                  setPreviewRows([]);
                  setSelectedFileName('');
                  setImportError('');
                }}
                className="cursor-pointer rounded-md border border-[#CBD3C4] bg-white px-3 py-1.5 text-xs font-medium text-[#556056] hover:bg-[#ECEEE8] disabled:opacity-50"
              >
                Batalkan
              </button>
              <button
                type="button"
                disabled={isSaving}
                onClick={() => void handleCommitImport()}
                className="cursor-pointer rounded-md bg-[#14532D] px-4 py-1.5 text-xs font-semibold whitespace-nowrap text-white hover:bg-[#0E3A20] disabled:opacity-60"
              >
                {isSaving
                  ? `Menyimpan ${saveProgress}...`
                  : 'Simpan ke Buku Induk'}
              </button>
            </div>
          </div>

          <div className="max-h-[420px] overflow-auto">
            <table className="w-full min-w-[720px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#DFE3DA] bg-[#F9FAF7] font-semibold text-[#3B463C]">
                  <th className="px-4 py-2.5">Baris</th>
                  <th className="px-4 py-2.5">Validasi</th>
                  <th className="px-4 py-2.5">NIA</th>
                  <th className="px-4 py-2.5">Nama Lengkap</th>
                  <th className="px-4 py-2.5">Angkatan / Lulus</th>
                  <th className="px-4 py-2.5">Keterangan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECEEE8]">
                {previewRows.map((row) => (
                  <tr
                    key={`${row.rowNum}-${row.record.id}`}
                    className={
                      row.status === 'error'
                        ? 'bg-red-50/60'
                        : row.status === 'duplicate'
                        ? 'bg-amber-50/60'
                        : ''
                    }
                  >
                    <td className="px-4 py-2 font-mono tabular-nums text-[#556056]">
                      #{row.rowNum}
                    </td>
                    <td className="px-4 py-2">
                      {row.status === 'valid' && (
                        <span className="inline-flex items-center gap-1 font-medium text-[#14532D]">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Valid
                        </span>
                      )}
                      {row.status === 'duplicate' && (
                        <span className="inline-flex items-center gap-1 font-medium text-[#9A782C]">
                          <AlertTriangle className="h-3.5 w-3.5" /> Duplikat
                        </span>
                      )}
                      {row.status === 'error' && (
                        <span className="inline-flex items-center gap-1 font-medium text-red-600">
                          <XCircle className="h-3.5 w-3.5" /> Error
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-2 font-mono text-[#171D18]">{row.record.nia}</td>
                    <td className="px-4 py-2 font-medium text-[#171D18]">
                      {row.record.namaLengkap || '-'}
                    </td>
                    <td className="px-4 py-2 text-[#556056]">
                      {row.record.angkatan} · {row.record.tahunKelulusan}
                    </td>
                    <td className="px-4 py-2 text-[#556056]">{row.reason || 'Siap diimpor'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
