import { useRef, useState } from 'react';
import {
  AlertTriangle,
  Database,
  Download,
  FileCode2,
  HardDriveDownload,
  RotateCcw,
  Server,
} from 'lucide-react';
import { AlumniRecord, AppUser, BackupEntry, InstitutionSettings, MasterDataStore } from '../types';
import { formatDateTimeID } from '../utils/security';
import {
  downloadTextFile,
  generateMySQLSchema,
  generatePHPPdoStarter,
} from '../utils/sqlExport';

interface BackupRestoreViewProps {
  alumni: AlumniRecord[];
  masterData: MasterDataStore;
  users: AppUser[];
  institution: InstitutionSettings;
  backups: BackupEntry[];
  onCreateBackup: (fileName: string, sizeKb: number) => void;
  onRestoreData: (
    payload: {
      alumni: AlumniRecord[];
      masterData: MasterDataStore;
      users?: AppUser[];
      institution?: InstitutionSettings;
    },
    fileName: string
  ) => void;
  notify: (text: string, type?: 'success' | 'info' | 'error') => void;
}

interface PendingRestore {
  fileName: string;
  alumni: AlumniRecord[];
  masterData: MasterDataStore;
  users?: AppUser[];
  institution?: InstitutionSettings;
}

export function BackupRestoreView({
  alumni,
  masterData,
  users,
  institution,
  backups,
  onCreateBackup,
  onRestoreData,
  notify,
}: BackupRestoreViewProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [pendingRestore, setPendingRestore] = useState<PendingRestore | null>(null);

  const handleDownloadBackup = () => {
    const payload = {
      app: `Buku Induk Digital Alumni - ${institution.namaLembaga}`,
      version: '1.1',
      exportedAt: new Date().toISOString(),
      alumni,
      masterData,
      users,
      institution,
    };
    const json = JSON.stringify(payload, null, 2);
    const sizeKb = Math.max(1, Math.round(new Blob([json]).size / 1024));
    const fileName = `Backup_BukuInduk_MiftahulIhsan_${new Date()
      .toISOString()
      .slice(0, 19)
      .replace(/[:T]/g, '-')}.json`;
    downloadTextFile(json, fileName, 'application/json');
    onCreateBackup(fileName, sizeKb);
    notify(`Backup berhasil diunduh (${sizeKb} KB).`, 'success');
  };

  const handleSelectRestoreFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as {
        alumni?: AlumniRecord[];
        masterData?: MasterDataStore;
        users?: AppUser[];
        institution?: InstitutionSettings;
      };
      if (!Array.isArray(parsed.alumni) || !parsed.masterData) {
        notify('Format file backup tidak valid atau tidak lengkap.', 'error');
        return;
      }
      setPendingRestore({
        fileName: file.name,
        alumni: parsed.alumni,
        masterData: parsed.masterData,
        users: Array.isArray(parsed.users) ? parsed.users : undefined,
        institution: parsed.institution,
      });
    } catch {
      notify('Gagal membaca file JSON backup.', 'error');
    } finally {
      e.target.value = '';
    }
  };

  const confirmRestore = () => {
    if (!pendingRestore) return;
    onRestoreData(
      {
        alumni: pendingRestore.alumni,
        masterData: pendingRestore.masterData,
        users: pendingRestore.users,
        institution: pendingRestore.institution,
      },
      pendingRestore.fileName
    );
    setPendingRestore(null);
  };

  const handleDownloadSQL = () => {
    downloadTextFile(
      generateMySQLSchema(),
      'buku_induk_miftahul_ihsan_mysql.sql',
      'application/sql'
    );
    notify('Skema MySQL (.sql) siap cPanel berhasil diunduh.', 'success');
  };

  const handleDownloadPHP = () => {
    downloadTextFile(
      generatePHPPdoStarter(),
      'config_database_pdo.php',
      'application/x-httpd-php'
    );
    notify('Starter koneksi PHP Native PDO berhasil diunduh.', 'success');
  };

  return (
    <div className="space-y-6">
      {/* Backup & Restore Cards */}
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-lg border border-[#DFE3DA] bg-white p-5 sm:p-6">
          <div className="flex items-start gap-3 border-b border-[#ECEEE8] pb-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[#14532D]/10 text-[#14532D]">
              <HardDriveDownload className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-serif text-base font-semibold text-[#171D18]">
                Backup & Restore Database Lokal
              </h2>
              <p className="mt-0.5 text-xs text-[#556056]">
                Simpan seluruh data alumni, master data, dan akun pengguna dalam satu file arsip JSON, atau pulihkan data dari cadangan sebelumnya.
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleDownloadBackup}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#14532D] px-4 py-2 text-xs font-semibold whitespace-nowrap text-white hover:bg-[#0E3A20]"
            >
              <Download className="h-4 w-4" />
              Unduh Backup (.json)
            </button>

            <input
              ref={fileRef}
              type="file"
              accept=".json"
              onChange={handleSelectRestoreFile}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#14532D] bg-white px-3.5 py-2 text-xs font-medium whitespace-nowrap text-[#14532D] hover:bg-[#14532D]/5"
            >
              <RotateCcw className="h-4 w-4" />
              Restore dari File
            </button>
          </div>
          <p className="mt-3 text-[11px] text-[#6B766C]">
            Saat ini terdapat <strong className="tabular-nums">{alumni.length}</strong> data alumni dan{' '}
            <strong className="tabular-nums">{users.length}</strong> akun pengguna tersimpan.
          </p>
        </section>

        {/* cPanel MySQL & PHP Native Export */}
        <section className="rounded-lg border border-[#DFE3DA] bg-white p-5 sm:p-6">
          <div className="flex items-start gap-3 border-b border-[#ECEEE8] pb-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[#B08D3B]/15 text-[#9A782C]">
              <Server className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-serif text-base font-semibold text-[#171D18]">
                Paket Deployment cPanel (MySQL & PHP PDO)
              </h2>
              <p className="mt-0.5 text-xs text-[#556056]">
                Pratinjau ini berjalan di browser (localStorage). Unduh skema SQL relasional dan starter PHP Native PDO di bawah ini untuk migrasi ke hosting cPanel.
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleDownloadSQL}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#0E3A20] px-3.5 py-2 text-xs font-semibold whitespace-nowrap text-white hover:bg-[#14532D]"
            >
              <Database className="h-4 w-4 text-[#C7A348]" />
              Unduh Skema MySQL (.sql)
            </button>
            <button
              type="button"
              onClick={handleDownloadPHP}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#CBD3C4] bg-white px-3.5 py-2 text-xs font-medium whitespace-nowrap text-[#171D18] hover:bg-[#F5F6F3]"
            >
              <FileCode2 className="h-4 w-4" />
              Starter PHP PDO (.php)
            </button>
          </div>

          <ol className="mt-4 list-decimal space-y-1 pl-4 text-[11px] text-[#556056]">
            <li>Buat database & user baru di menu MySQL Databases pada cPanel.</li>
            <li>Buka phpMyAdmin lalu impor file <span className="font-mono">buku_induk_miftahul_ihsan_mysql.sql</span>.</li>
            <li>Sesuaikan konstanta <span className="font-mono">DB_NAME / DB_USER / DB_PASS</span> pada <span className="font-mono">config_database_pdo.php</span>.</li>
          </ol>
        </section>
      </div>

      {/* Backup History Table */}
      <section className="overflow-hidden rounded-lg border border-[#DFE3DA] bg-white">
        <div className="border-b border-[#ECEEE8] px-5 py-3.5">
          <h3 className="font-serif text-base font-semibold text-[#171D18]">
            Riwayat Backup Database ({backups.length})
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#DFE3DA] bg-[#F5F6F3] font-semibold text-[#3B463C]">
                <th className="px-4 py-3">Nama File</th>
                <th className="px-4 py-3">Tanggal Backup</th>
                <th className="px-4 py-3">Pelaksana</th>
                <th className="px-4 py-3 text-right">Jumlah Alumni</th>
                <th className="px-4 py-3 text-right">Ukuran</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEEE8]">
              {backups.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-[#556056]">
                    Belum ada riwayat backup tercatat. Klik &ldquo;Unduh Backup (.json)&rdquo; untuk membuat cadangan pertama.
                  </td>
                </tr>
              ) : (
                backups.map((b) => (
                  <tr key={b.id} className="hover:bg-[#F9FAF7]">
                    <td className="px-4 py-3 font-mono text-[#14532D]">{b.namaFile}</td>
                    <td className="px-4 py-3 text-[#171D18]">{formatDateTimeID(b.tanggal)}</td>
                    <td className="px-4 py-3 text-[#556056]">{b.actorNama}</td>
                    <td className="px-4 py-3 text-right tabular-nums text-[#171D18]">
                      {b.jumlahAlumni}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums text-[#556056]">
                      {b.ukuranKb} KB
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Confirm Restore Modal */}
      {pendingRestore && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-lg border border-[#DFE3DA] bg-white p-6 shadow-2xl">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-700">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-serif text-base font-semibold text-[#171D18]">
                  Konfirmasi Restore Database
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#556056]">
                  Data aktif saat ini akan digantikan oleh isi file{' '}
                  <strong className="font-mono text-[#171D18]">{pendingRestore.fileName}</strong>{' '}
                  yang memuat <strong className="tabular-nums">{pendingRestore.alumni.length}</strong> data alumni.
                </p>
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPendingRestore(null)}
                className="cursor-pointer rounded-md border border-[#CBD3C4] bg-white px-3.5 py-2 text-xs font-medium text-[#171D18] hover:bg-[#F5F6F3]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={confirmRestore}
                className="cursor-pointer rounded-md bg-amber-700 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-800"
              >
                Ya, Restore Sekarang
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
