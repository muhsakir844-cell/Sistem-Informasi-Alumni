import { AlumniRecord } from '../types';

export function fallbackDigest(input: string): string {
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  for (let i = 0; i < input.length; i += 1) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `sh_${(h2 >>> 0).toString(16).padStart(8, '0')}${(h1 >>> 0).toString(16).padStart(8, '0')}`;
}

export async function hashPassword(plain: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    try {
      const encoder = new TextEncoder();
      const buf = await crypto.subtle.digest('SHA-256', encoder.encode(`mi_salt_2026:${plain}`));
      const hex = Array.from(new Uint8Array(buf))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
      return `sha256_${hex}`;
    } catch {
      return fallbackDigest(`mi_salt_2026:${plain}`);
    }
  }
  return fallbackDigest(`mi_salt_2026:${plain}`);
}

export function verifyPasswordSync(plain: string, storedHash: string): boolean {
  if (storedHash.startsWith('sh_')) {
    return fallbackDigest(`mi_salt_2026:${plain}`) === storedHash;
  }
  return false;
}

export async function verifyPassword(plain: string, storedHash: string): Promise<boolean> {
  if (storedHash.startsWith('sh_')) {
    return fallbackDigest(`mi_salt_2026:${plain}`) === storedHash;
  }
  const hashed = await hashPassword(plain);
  if (storedHash.startsWith('sha256_')) {
    return hashed === storedHash;
  }
  // Backwards compatibility with previously saved unprefixed 64-char SHA-256 hex hashes
  return hashed === `sha256_${storedHash}` || hashed === storedHash;
}

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function generateAutoNIA(tahunLulus: number, existing: AlumniRecord[]): string {
  const yearPrefix = `MI-${tahunLulus}-`;
  let maxSeq = 0;
  for (const rec of existing) {
    if (rec.nia.startsWith(yearPrefix)) {
      const seq = Number(rec.nia.slice(yearPrefix.length));
      if (!Number.isNaN(seq) && seq > maxSeq) maxSeq = seq;
    }
  }
  return `${yearPrefix}${String(maxSeq + 1).padStart(4, '0')}`;
}

export function getInitials(name: string): string {
  const cleaned = name
    .replace(/\b(Dr|KH|H|Hj|Ust|dr|Ir|Drs|Dra)\.\s*/gi, '')
    .replace(/,.*$/g, '')
    .trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'MI';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function formatTanggalID(isoDate?: string): string {
  if (!isoDate) return '-';
  const datePart = isoDate.includes('T') ? isoDate.slice(0, 10) : isoDate;
  const parsed = new Date(`${datePart}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(parsed);
}

export function formatDateTimeID(isoDateTime?: string): string {
  if (!isoDateTime) return '-';
  const parsed = new Date(isoDateTime);
  if (Number.isNaN(parsed.getTime())) return isoDateTime;
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(parsed);
}

export function fileToDataUrl(file: File, maxDimension = 380): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      reject(new Error('Format foto harus JPG, PNG, atau WebP.'));
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      reject(new Error('Ukuran file maksimal 3 MB.'));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const rawUrl = String(reader.result);
      const img = new Image();
      img.onload = () => {
        try {
          let { width, height } = img;
          if (width > maxDimension || height > maxDimension) {
            if (width >= height) {
              height = Math.round((height * maxDimension) / width);
              width = maxDimension;
            } else {
              width = Math.round((width * maxDimension) / height);
              height = maxDimension;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(rawUrl);
            return;
          }
          ctx.drawImage(img, 0, 0, width, height);
          const isPng = file.type === 'image/png';
          let compressed = canvas.toDataURL(isPng ? 'image/webp' : 'image/jpeg', 0.78);
          if (compressed.length > 180000) {
            compressed = canvas.toDataURL('image/jpeg', 0.62);
          }
          if (compressed.length > 220000) {
            reject(new Error('Gambar terlalu besar untuk disimpan. Gunakan gambar lebih kecil.'));
            return;
          }
          resolve(compressed);
        } catch {
          if (rawUrl.length > 220000) {
            reject(new Error('Gagal mengompres gambar. Gunakan file di bawah 150 KB.'));
            return;
          }
          resolve(rawUrl);
        }
      };
      img.onerror = () => reject(new Error('File gambar tidak valid.'));
      img.src = rawUrl;
    };
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.readAsDataURL(file);
  });
}

export const MONOGRAM_COLORS = [
  '#14532D',
  '#1E4631',
  '#2E4D3C',
  '#26404D',
  '#5A4929',
  '#3A4A42',
  '#4A3F32',
];
