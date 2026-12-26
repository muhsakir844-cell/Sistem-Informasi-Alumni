import { useState } from 'react';
import { Eye, EyeOff, KeyRound, Pencil, Plus, Trash2, UserCheck, UserX, X } from 'lucide-react';
import { AlumniRecord, AppUser, UserRole } from '../types';
import { formatDateTimeID, generateId, hashPassword } from '../utils/security';

interface UsersViewProps {
  users: AppUser[];
  alumni: AlumniRecord[];
  currentUserId: string;
  onSaveUser: (user: AppUser, isEdit: boolean) => void;
  onDeleteUser: (user: AppUser) => void;
  notify: (text: string, type?: 'success' | 'info' | 'error') => void;
}

const ROLES: UserRole[] = [
  'Super Administrator',
  'Administrator',
  'Operator',
  'Alumni',
];

export function UsersView({
  users,
  alumni,
  currentUserId,
  onSaveUser,
  onDeleteUser,
  notify,
}: UsersViewProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AppUser | null>(null);
  const [username, setUsername] = useState('');
  const [nama, setNama] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole>('Operator');
  const [password, setPassword] = useState('');
  const [alumniId, setAlumniId] = useState('');
  const [aktif, setAktif] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const openAdd = () => {
    setEditing(null);
    setUsername('');
    setNama('');
    setEmail('');
    setRole('Operator');
    setPassword('');
    setAlumniId('');
    setAktif(true);
    setShowPassword(false);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (u: AppUser) => {
    setEditing(u);
    setUsername(u.username);
    setNama(u.nama);
    setEmail(u.email);
    setRole(u.role);
    setPassword('');
    setAlumniId(u.alumniId ?? '');
    setAktif(u.aktif);
    setShowPassword(false);
    setFormError('');
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    const cleanUsername = username.trim();
    const cleanNama = nama.trim();
    const cleanEmail = email.trim();

    if (!cleanUsername || !cleanNama || !cleanEmail) {
      setFormError('Username, nama lengkap, dan email wajib diisi.');
      return;
    }
    if (/\s/.test(cleanUsername)) {
      setFormError('Username tidak boleh mengandung spasi.');
      return;
    }
    const dup = users.find(
      (u) =>
        u.username.toLowerCase() === cleanUsername.toLowerCase() &&
        u.id !== editing?.id
    );
    if (dup) {
      setFormError('Username sudah digunakan oleh akun lain.');
      return;
    }
    if (!editing && password && password.length < 6) {
      setFormError('Kata sandi minimal 6 karakter jika diisi.');
      return;
    }
    if (editing && password && password.length < 6) {
      setFormError('Kata sandi baru minimal 6 karakter.');
      return;
    }

    setIsSaving(true);
    try {
      const passwordChanged = password.length > 0;
      const passwordHash = passwordChanged
        ? await hashPassword(password)
        : editing?.passwordHash ?? '';

      const userRecord: AppUser = {
        id: editing ? editing.id : generateId('usr'),
        username: cleanUsername,
        nama: cleanNama,
        email: cleanEmail,
        role,
        passwordHash,
        aktif,
        alumniId: role === 'Alumni' ? alumniId || undefined : undefined,
        lastLogin: editing?.lastLogin,
        createdAt: editing ? editing.createdAt : new Date().toISOString(),
      };
      onSaveUser(userRecord, Boolean(editing));
      if (editing && passwordChanged) {
        notify(`Password untuk akun "${cleanUsername}" telah diperbarui.`, 'info');
      }
      setModalOpen(false);
    } finally {
      setIsSaving(false);
    }
  };

  const toggleActive = (u: AppUser) => {
    if (u.id === currentUserId) {
      notify('Anda tidak dapat menonaktifkan akun yang sedang login.', 'error');
      return;
    }
    onSaveUser({ ...u, aktif: !u.aktif }, true);
  };

  const inputCls =
    'w-full rounded-md border border-[#CBD3C4] bg-white px-3 py-2 text-sm text-[#171D18] focus:border-[#14532D] focus:outline-none focus:ring-2 focus:ring-[#14532D]/15';

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#DFE3DA] bg-white p-4">
        <div>
          <h2 className="font-serif text-base font-semibold text-[#171D18]">
            Hak Akses & Akun Pengguna Sistem
          </h2>
          <p className="mt-0.5 text-xs text-[#556056]">
            Daftarkan alamat email Google untuk memberi hak akses Super Administrator, Administrator, Operator, atau Alumni di database online.
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#14532D] px-4 py-2 text-xs font-semibold whitespace-nowrap text-white hover:bg-[#0E3A20]"
        >
          <Plus className="h-4 w-4" />
          Tambah Pengguna
        </button>
      </div>

      {/* Role Summary Matrix */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {ROLES.map((r) => {
          const count = users.filter((u) => u.role === r).length;
          const desc =
            r === 'Super Administrator'
              ? 'Akses penuh seluruh fitur & sistem'
              : r === 'Administrator'
              ? 'Kelola alumni, master data & audit'
              : r === 'Operator'
              ? 'Input & pembaruan data alumni'
              : 'Hanya lihat & edit profil pribadi';
          return (
            <div key={r} className="rounded-lg border border-[#DFE3DA] bg-white p-4">
              <p className="font-serif text-xl font-bold tabular-nums text-[#14532D]">{count}</p>
              <p className="mt-1 text-xs font-semibold text-[#171D18]">{r}</p>
              <p className="mt-0.5 text-[11px] text-[#556056]">{desc}</p>
            </div>
          );
        })}
      </div>

      {/* Users Table */}
      <div className="overflow-hidden rounded-lg border border-[#DFE3DA] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#DFE3DA] bg-[#F5F6F3] font-semibold text-[#3B463C]">
                <th className="px-4 py-3">Pengguna</th>
                <th className="px-4 py-3">Username</th>
                <th className="px-4 py-3">Hak Akses</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Login Terakhir</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEEE8]">
              {users.map((u) => {
                const linkedAlumni = u.alumniId
                  ? alumni.find((a) => a.id === u.alumniId)
                  : undefined;
                return (
                  <tr key={u.id} className="hover:bg-[#F9FAF7]">
                    <td className="px-4 py-3">
                      <p className="text-sm font-medium text-[#171D18]">{u.nama}</p>
                      <p className="text-[11px] text-[#556056]">{u.email}</p>
                    </td>
                    <td className="px-4 py-3 font-mono text-[#14532D]">{u.username}</td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-[#171D18]">{u.role}</p>
                      {linkedAlumni && (
                        <p className="text-[11px] text-[#556056]">
                          Terkait: {linkedAlumni.nia}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className={u.aktif ? 'font-medium text-[#14532D]' : 'text-[#7A847B]'}>
                        {u.aktif ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[#556056]">
                      {u.lastLogin ? formatDateTimeID(u.lastLogin) : '-'}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          title="Edit / Reset Password"
                          onClick={() => openEdit(u)}
                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-[#14532D] hover:bg-[#14532D]/10"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          title={u.aktif ? 'Nonaktifkan Akun' : 'Aktifkan Akun'}
                          onClick={() => toggleActive(u)}
                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-[#9A782C] hover:bg-[#B08D3B]/15"
                        >
                          {u.aktif ? (
                            <UserX className="h-4 w-4" />
                          ) : (
                            <UserCheck className="h-4 w-4" />
                          )}
                        </button>
                        {u.id !== currentUserId && (
                          <button
                            type="button"
                            title="Hapus Akun"
                            onClick={() => onDeleteUser(u)}
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-lg overflow-hidden rounded-lg border border-[#DFE3DA] bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#DFE3DA] bg-[#0E3A20] px-5 py-4 text-white">
              <h3 className="font-serif text-base font-semibold">
                {editing ? 'Edit Akun Pengguna' : 'Tambah Pengguna Baru'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="cursor-pointer rounded p-1 text-white/80 hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4 p-5">
              {formError && (
                <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                  {formError}
                </p>
              )}
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#3B463C]">
                    Username *
                  </label>
                  <input
                    type="text"
                    required
                    autoComplete="off"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className={`${inputCls} font-mono`}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#3B463C]">
                    Hak Akses *
                  </label>
                  <select
                    value={role}
                    disabled={
                      editing !== null &&
                      (editing.id === currentUserId ||
                        (editing.role === 'Super Administrator' &&
                          users.filter((u) => u.role === 'Super Administrator' && u.aktif)
                            .length <= 1))
                    }
                    onChange={(e) => setRole(e.target.value as UserRole)}
                    className={`${inputCls} disabled:bg-[#F5F6F3] disabled:text-[#6B766C]`}
                  >
                    {ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#3B463C]">
                  Nama Lengkap *
                </label>
                <input
                  type="text"
                  required
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  className={inputCls}
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#3B463C]">
                  Email Google * (dipakai untuk login online)
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@gmail.com"
                  className={inputCls}
                />
              </div>

              {role === 'Alumni' && (
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#3B463C]">
                    Tautkan ke Catatan Buku Induk Alumni
                  </label>
                  <select
                    value={alumniId}
                    onChange={(e) => setAlumniId(e.target.value)}
                    className={inputCls}
                  >
                    <option value="">— Pilih Alumni —</option>
                    {alumni.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.nia} · {a.namaLengkap}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="mb-1 flex items-center gap-1.5 text-xs font-medium text-[#3B463C]">
                  <KeyRound className="h-3.5 w-3.5" />
                  {editing
                    ? 'Kata Sandi Cadangan cPanel (opsional)'
                    : 'Kata Sandi Cadangan cPanel (opsional, min. 6 karakter)'}
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimal 6 karakter"
                    className={`${inputCls} pr-10`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? 'Sembunyikan sandi' : 'Lihat sandi'}
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer text-[#556056] hover:text-[#14532D]"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#3B463C]">
                <input
                  type="checkbox"
                  checked={aktif}
                  disabled={
                    editing !== null &&
                    (editing.id === currentUserId ||
                      (editing.role === 'Super Administrator' &&
                        users.filter((u) => u.role === 'Super Administrator' && u.aktif)
                          .length <= 1))
                  }
                  onChange={(e) => setAktif(e.target.checked)}
                  className="rounded border-[#CBD3C4] text-[#14532D] disabled:opacity-60"
                />
                Akun aktif dan diizinkan masuk ke sistem
              </label>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-[#ECEEE8] bg-[#F5F6F3] px-5 py-3">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="cursor-pointer rounded-md px-3 py-2 text-xs font-medium text-[#556056] hover:bg-[#E4E8DF]"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="cursor-pointer rounded-md bg-[#14532D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0E3A20] disabled:opacity-60"
              >
                {isSaving ? 'Menyimpan...' : 'Simpan Akun'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
