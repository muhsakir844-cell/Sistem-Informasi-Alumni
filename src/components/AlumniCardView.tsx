import { useMemo, useState } from 'react';
import { Printer, Search } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { AlumniRecord, InstitutionSettings } from '../types';
import { getInitials } from '../utils/security';
import { PesantrenLogo } from './PesantrenLogo';

interface AlumniCardViewProps {
  alumni: AlumniRecord[];
  institution: InstitutionSettings;
  selectedId?: string | null;
  onSelectId: (id: string) => void;
  isAlumniRole?: boolean;
}

function AlumniDigitalCard({
  record,
  institution,
}: {
  record: AlumniRecord;
  institution: InstitutionSettings;
}) {
  const domain = institution.website || 'alumni.miftahulihsan.sch.id';
  const verifyUrl = `https://${domain}/verifikasi/${encodeURIComponent(record.nia)}`;

  return (
    <div
      className="relative flex aspect-[85.6/54] w-full max-w-[440px] flex-col justify-between overflow-hidden rounded-xl border border-[#B08D3B]/60 bg-[#0E3A20] p-4 text-white shadow-lg sm:p-5"
      style={{
        backgroundImage:
          'radial-gradient(circle at 92% 14%, rgba(199,163,72,0.22) 0%, rgba(14,58,32,0) 48%)',
      }}
    >
      {/* Top Gold Hairline */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-[#C7A348]" />

      {/* Header */}
      <div className="flex items-center gap-2.5 border-b border-white/15 pb-2.5">
        <PesantrenLogo
          className="h-9 w-9 shrink-0"
          variant="gold"
          logoUrl={institution.logoUrl}
          alt={institution.namaLembaga}
        />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[9px] font-semibold tracking-widest text-[#C7A348] uppercase">
            Kartu Identitas Alumni Digital
          </p>
          <p className="truncate font-serif text-sm font-semibold text-white">
            {institution.namaLembaga}
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex flex-1 items-center gap-3.5 py-2.5">
        <div className="h-20 w-16 shrink-0 overflow-hidden rounded-md border border-[#C7A348]/80 bg-white">
          {record.fotoUrl ? (
            <img
              src={record.fotoUrl}
              alt={record.namaLengkap}
              className="h-full w-full object-cover"
            />
          ) : (
            <div
              className="flex h-full w-full items-center justify-center font-serif text-lg font-semibold text-white"
              style={{ backgroundColor: record.warnaMonogram }}
            >
              {getInitials(record.namaLengkap)}
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1 space-y-1">
          <p className="line-clamp-2 font-serif text-sm leading-snug font-semibold text-white sm:text-[15px]">
            {record.namaLengkap}
          </p>
          <p className="font-mono text-xs font-semibold text-[#C7A348]">
            {record.nia}
          </p>
          <p className="text-[11px] text-[#DCE5DD]">
            {record.angkatan} · Lulus <span className="tabular-nums">{record.tahunKelulusan}</span>
          </p>
          <p className="truncate text-[10px] text-white/70">
            {record.jenjangPesantren}
          </p>
        </div>

        {/* Real Scannable QR Code */}
        <div className="shrink-0 rounded-md bg-white p-1.5 shadow-sm">
          <QRCodeSVG
            value={verifyUrl}
            size={64}
            level="M"
            fgColor="#0E3A20"
            bgColor="#FFFFFF"
          />
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between border-t border-white/15 pt-2 text-[9px] text-[#DCE5DD]/80">
        <span className="font-mono">{domain}</span>
        <span>Berlaku Selama Hayat</span>
      </div>
    </div>
  );
}

export function AlumniCardView({
  alumni,
  institution,
  selectedId,
  onSelectId,
  isAlumniRole = false,
}: AlumniCardViewProps) {
  const [search, setSearch] = useState('');
  const [batchMode, setBatchMode] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return alumni;
    return alumni.filter(
      (a) =>
        a.namaLengkap.toLowerCase().includes(q) ||
        a.nia.toLowerCase().includes(q) ||
        a.angkatan.toLowerCase().includes(q)
    );
  }, [alumni, search]);

  const activeRecord =
    alumni.find((a) => a.id === selectedId) ?? filtered[0] ?? alumni[0] ?? null;

  const handlePrint = () => {
    window.print();
  };

  if (alumni.length === 0) {
    return (
      <div className="rounded-lg border border-[#DFE3DA] bg-white p-10 text-center text-sm text-[#556056]">
        Belum ada data alumni untuk dicetak kartunya.
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Controls */}
      <div className="print-hidden flex flex-col gap-3 rounded-lg border border-[#DFE3DA] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        {!isAlumniRole ? (
          <div className="relative max-w-md flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#6B766C]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari alumni untuk dicetak kartunya..."
              className="w-full rounded-md border border-[#CBD3C4] py-2 pr-3 pl-9 text-sm text-[#171D18] focus:border-[#14532D] focus:outline-none focus:ring-2 focus:ring-[#14532D]/15"
            />
          </div>
        ) : (
          <p className="text-sm text-[#556056]">
            Kartu identitas resmi digital Anda siap dicetak atau disimpan sebagai PDF.
          </p>
        )}

        <div className="flex flex-wrap items-center gap-2">
          {!isAlumniRole && (
            <button
              type="button"
              onClick={() => setBatchMode((b) => !b)}
              className={`cursor-pointer rounded-md border px-3 py-2 text-xs font-medium whitespace-nowrap ${
                batchMode
                  ? 'border-[#14532D] bg-[#14532D]/10 text-[#14532D]'
                  : 'border-[#CBD3C4] bg-white text-[#171D18] hover:bg-[#F5F6F3]'
              }`}
            >
              {batchMode ? 'Mode Cetak Satuan' : `Cetak Massal (${filtered.length})`}
            </button>
          )}
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#14532D] px-4 py-2 text-xs font-semibold whitespace-nowrap text-white hover:bg-[#0E3A20]"
          >
            <Printer className="h-4 w-4" />
            {batchMode ? 'Cetak Semua Kartu' : 'Cetak Kartu Alumni'}
          </button>
        </div>
      </div>

      {batchMode && !isAlumniRole ? (
        <div
          id="printable-area"
          className="grid grid-cols-1 justify-items-center gap-5 rounded-lg border border-[#DFE3DA] bg-white p-6 md:grid-cols-2"
        >
          {filtered.map((rec) => (
            <div key={rec.id} className="w-full max-w-[440px] break-inside-avoid">
              <AlumniDigitalCard record={rec} institution={institution} />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-12">
          {/* Card Selector List */}
          {!isAlumniRole && (
            <div className="print-hidden rounded-lg border border-[#DFE3DA] bg-white lg:col-span-5">
              <div className="border-b border-[#ECEEE8] px-4 py-3">
                <p className="text-xs font-semibold text-[#3B463C]">
                  Pilih Alumni ({filtered.length})
                </p>
              </div>
              <div className="max-h-[460px] divide-y divide-[#ECEEE8] overflow-y-auto">
                {filtered.map((rec) => {
                  const active = activeRecord?.id === rec.id;
                  return (
                    <button
                      key={rec.id}
                      type="button"
                      onClick={() => onSelectId(rec.id)}
                      className={`flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-left transition-colors ${
                        active ? 'bg-[#14532D]/8' : 'hover:bg-[#F9FAF7]'
                      }`}
                    >
                      <div className="h-9 w-8 shrink-0 overflow-hidden rounded border border-[#DFE3DA]">
                        {rec.fotoUrl ? (
                          <img
                            src={rec.fotoUrl}
                            alt={rec.namaLengkap}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div
                            className="flex h-full w-full items-center justify-center font-serif text-xs font-semibold text-white"
                            style={{ backgroundColor: rec.warnaMonogram }}
                          >
                            {getInitials(rec.namaLengkap)}
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-[#171D18]">
                          {rec.namaLengkap}
                        </p>
                        <p className="truncate text-[11px] text-[#556056]">
                          <span className="font-mono">{rec.nia}</span> · {rec.angkatan}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Card Preview */}
          <div
            className={`flex flex-col items-center justify-center rounded-lg border border-[#DFE3DA] bg-white p-6 sm:p-10 ${
              isAlumniRole ? 'lg:col-span-12' : 'lg:col-span-7'
            }`}
          >
            {activeRecord && (
              <div id="printable-area" className="flex flex-col items-center gap-5">
                <AlumniDigitalCard record={activeRecord} institution={institution} />
                <div className="print-hidden max-w-md text-center text-xs text-[#556056]">
                  <p>
                    QR Code memuat tautan verifikasi resmi:{' '}
                    <span className="font-mono text-[#14532D]">
                      {institution.website || 'alumni.miftahulihsan.sch.id'}/verifikasi/{activeRecord.nia}
                    </span>
                  </p>
                  <p className="mt-1">
                    Ukuran standar kartu CR80 (85,6 mm × 54 mm). Pilih skala 100% saat mencetak.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
