import Backup from './Backup'
import { FormEvent, useState } from 'react'
import { format, parseISO } from 'date-fns'
import { Check, Moon, Sparkle, Sun } from 'lucide-react'
import { useApp } from './store'
import { supabase } from './supabase'
import { useTheme } from './theme'
import { useUI } from './ui'

export const AVATAR_BGS = [
  { id: 'cream', hex: '#FFF4E2', label: 'Krem' },
  { id: 'gold', hex: '#FEDA82', label: 'Emas' },
  { id: 'orange', hex: '#FF993F', label: 'Oranye' },
  { id: 'lime', hex: '#D9F27C', label: 'Lime' },
  { id: 'ink', hex: '#171412', label: 'Gelap' },
  { id: 'line', hex: '#EADFCE', label: 'Pasir' },
] as const

export const AVATARS = [
  { id: 'lion', label: 'Lionbyte' },
  { id: 'cat', label: 'Kucing' },
  { id: 'fox', label: 'Rubah' },
  { id: 'panda', label: 'Panda' },
  { id: 'bunny', label: 'Kelinci' },
  { id: 'owl', label: 'Burung Hantu' },
  { id: 'bot', label: 'Robot' },
  { id: 'spark', label: 'Bintang' },
] as const

function CharacterSvg({ id, dark }: { id: string; dark: boolean }) {
  const stroke = dark ? '#FFF4E2' : '#171412'
  switch (id) {
    case 'lion':
      return (
        <svg viewBox="0 0 48 48" className="w-full h-full">
          <circle cx="24" cy="25" r="15" fill="#FF993F" stroke={stroke} strokeWidth="2" />
          <circle cx="13" cy="14" r="4" fill="#FEDA82" stroke={stroke} strokeWidth="2" />
          <circle cx="35" cy="14" r="4" fill="#FEDA82" stroke={stroke} strokeWidth="2" />
          <rect x="13" y="15" width="22" height="19" rx="7" fill="#FFF4E2" stroke={stroke} strokeWidth="2" />
          <circle cx="19" cy="23" r="2" fill="#171412" />
          <circle cx="29" cy="23" r="2" fill="#171412" />
          <path d="M22 27h4l-2 2.5z" fill="#171412" />
          <path d="M21 30.5c1.5 1.5 4.5 1.5 6 0" fill="none" stroke="#171412" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      )
    case 'cat':
      return (
        <svg viewBox="0 0 48 48" className="w-full h-full">
          <path d="M12 20L14 10l8 6h4l8-6 2 10c1 8-4 15-12 15s-13-7-12-15z" fill="#FEDA82" stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
          <circle cx="19" cy="24" r="2" fill="#171412" />
          <circle cx="29" cy="24" r="2" fill="#171412" />
          <path d="M22.5 27.5h3l-1.5 2z" fill="#FF993F" />
          <path d="M10 25h5M10 28h5M33 25h5M33 28h5" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      )
    case 'fox':
      return (
        <svg viewBox="0 0 48 48" className="w-full h-full">
          <path d="M11 19L14 9l8 6h4l8-6 3 10c0 9-6 16-13 16s-13-7-13-16z" fill="#FF993F" stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
          <path d="M13 24c3 0 6 4 11 10 5-6 8-10 11-10-1 7-6 12-11 12s-10-5-11-12z" fill="#FFF4E2" />
          <circle cx="19" cy="23" r="2" fill="#171412" />
          <circle cx="29" cy="23" r="2" fill="#171412" />
          <circle cx="24" cy="29" r="2" fill="#171412" />
        </svg>
      )
    case 'panda':
      return (
        <svg viewBox="0 0 48 48" className="w-full h-full">
          <circle cx="14" cy="14" r="5" fill="#171412" />
          <circle cx="34" cy="14" r="5" fill="#171412" />
          <circle cx="24" cy="25" r="13" fill="#FFFBF5" stroke={stroke} strokeWidth="2" />
          <ellipse cx="18.5" cy="23.5" rx="3.5" ry="4.5" transform="rotate(-15 18.5 23.5)" fill="#171412" />
          <ellipse cx="29.5" cy="23.5" rx="3.5" ry="4.5" transform="rotate(15 29.5 23.5)" fill="#171412" />
          <circle cx="19" cy="23" r="1.2" fill="#fff" />
          <circle cx="29" cy="23" r="1.2" fill="#fff" />
          <path d="M22 29h4l-2 2z" fill="#171412" />
        </svg>
      )
    case 'bunny':
      return (
        <svg viewBox="0 0 48 48" className="w-full h-full">
          <rect x="15" y="7" width="6" height="14" rx="3" fill="#FFF4E2" stroke={stroke} strokeWidth="2" />
          <rect x="27" y="7" width="6" height="14" rx="3" fill="#FFF4E2" stroke={stroke} strokeWidth="2" />
          <circle cx="24" cy="28" r="11" fill="#FFF4E2" stroke={stroke} strokeWidth="2" />
          <circle cx="20" cy="27" r="1.8" fill="#171412" />
          <circle cx="28" cy="27" r="1.8" fill="#171412" />
          <circle cx="16.5" cy="30" r="2" fill="#FF993F" opacity=".6" />
          <circle cx="31.5" cy="30" r="2" fill="#FF993F" opacity=".6" />
          <path d="M22.5 30.5h3" stroke="#171412" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      )
    case 'owl':
      return (
        <svg viewBox="0 0 48 48" className="w-full h-full">
          <path d="M13 15l4 3h14l4-3v11c0 8-5 13-11 13s-11-5-11-13V15z" fill="#EADFCE" stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
          <circle cx="19" cy="24" r="4.5" fill="#fff" stroke={stroke} strokeWidth="1.8" />
          <circle cx="29" cy="24" r="4.5" fill="#fff" stroke={stroke} strokeWidth="1.8" />
          <circle cx="19" cy="24" r="1.8" fill="#171412" />
          <circle cx="29" cy="24" r="1.8" fill="#171412" />
          <path d="M22 28h4l-2 3z" fill="#FF993F" stroke={stroke} strokeWidth="1.4" strokeLinejoin="round" />
        </svg>
      )
    case 'bot':
      return (
        <svg viewBox="0 0 48 48" className="w-full h-full">
          <path d="M24 9v5" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
          <circle cx="24" cy="8" r="2.2" fill="#D9F27C" stroke={stroke} strokeWidth="1.6" />
          <rect x="12" y="14" width="24" height="21" rx="6" fill="#D9F27C" stroke={stroke} strokeWidth="2" />
          <rect x="16" y="19" width="16" height="8" rx="3" fill="#171412" />
          <circle cx="20.5" cy="23" r="1.6" fill="#FF993F" />
          <circle cx="27.5" cy="23" r="1.6" fill="#FF993F" />
          <path d="M19 31h10" stroke="#171412" strokeWidth="2" strokeLinecap="round" />
        </svg>
      )
    default:
      return (
        <div className="w-full h-full grid place-items-center text-lime">
          <Sparkle size={20} fill="currentColor" />
        </div>
      )
  }
}

export function AvatarIcon({ avatarId = 'lion', avatarBg = '#171412', size = 'md' }: { avatarId?: string; avatarBg?: string; size?: 'sm' | 'md' | 'lg' }) {
  const dims = size === 'sm' ? 'w-9 h-9 rounded-xl' : size === 'lg' ? 'w-20 h-20 rounded-2xl' : 'w-10 h-10 rounded-xl'
  const dark = avatarBg === '#171412'
  return (
    <span
      className={`${dims} shrink-0 grid place-items-center overflow-hidden border border-line/80 shadow-sm`}
      style={{ backgroundColor: avatarBg }}
    >
      <CharacterSvg id={avatarId} dark={dark} />
    </span>
  )
}

export default function Profile() {
  const { data, put, user, status } = useApp()
  const { theme, toggle } = useTheme()
  const { notify, confirm } = useUI()
  const current = data.profile ?? {}
  const [name, setName] = useState(current.name ?? '')
  const [bio, setBio] = useState(current.bio ?? '')
  const [avatarId, setAvatarId] = useState(current.avatarId ?? 'lion')
  const [avatarBg, setAvatarBg] = useState(current.avatarBg ?? '#FFF4E2')
  const [saved, setSaved] = useState(false)
  const [newPwd, setNewPwd] = useState('')
  const [pwdBusy, setPwdBusy] = useState(false)

  const save = (e: FormEvent) => {
    e.preventDefault()
    put({ profile: { name: name.trim(), bio: bio.trim(), avatarId, avatarBg } })
    setSaved(true)
    notify('Profil berhasil diperbarui.')
  }

  const updatePwd = async (e: FormEvent) => {
    e.preventDefault()
    if (newPwd.length < 6) return notify('Kata sandi minimal 6 karakter.', 'err')
    setPwdBusy(true)
    const { error } = await supabase.auth.updateUser({ password: newPwd })
    setPwdBusy(false)
    if (error) return notify(error.message, 'err')
    setNewPwd('')
    notify('Kata sandi berhasil diperbarui.')
  }

  const joined = user.createdAt ? format(parseISO(user.createdAt), 'dd MMM yyyy') : '—'

  return (
    <>
      <div className="flex flex-wrap justify-between items-end gap-3">
        <div>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tighter">Profil & Karakter.</h1>
          <p className="text-mute text-base mt-2">Sesuaikan avatar karakter dan detail akun perjalanan 2027-mu.</p>
        </div>
        <div className="bg-cream border border-line rounded-xl px-4 py-2 font-bold">{status}</div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Kustomisasi Avatar Karakter */}
        <section className="card lg:col-span-5 space-y-5">
          <div className="flex items-center gap-4">
            <AvatarIcon avatarId={avatarId} avatarBg={avatarBg} size="lg" />
            <div className="min-w-0">
              <p className="meta">Preview karakter</p>
              <h2 className="h2 truncate">{name.trim() || user.email.split('@')[0] || 'Penjelajah 2027'}</h2>
              <p className="text-xs text-mute truncate">{bio.trim() || 'Tahunmu. Tujuanmu. Perjalananmu.'}</p>
            </div>
          </div>

          <div className="space-y-2">
            <p className="meta">Pilih karakter</p>
            <div className="grid grid-cols-4 gap-2">
              {AVATARS.map(a => {
                const active = avatarId === a.id
                return (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => { setAvatarId(a.id); setSaved(false) }}
                    className={`flex flex-col items-center gap-1.5 rounded-xl border p-2 transition ${active ? 'border-orange bg-cream ring-2 ring-orange/30' : 'border-line bg-bg hover:bg-cream/50'}`}
                  >
                    <AvatarIcon avatarId={a.id} avatarBg={avatarBg} size="sm" />
                    <span className="text-[11px] font-medium truncate w-full text-center">{a.label}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="space-y-2">
            <p className="meta">Warna latar</p>
            <div className="flex flex-wrap gap-2">
              {AVATAR_BGS.map(bg => {
                const active = avatarBg === bg.hex
                return (
                  <button
                    key={bg.id}
                    type="button"
                    aria-label={bg.label}
                    onClick={() => { setAvatarBg(bg.hex); setSaved(false) }}
                    className={`w-9 h-9 rounded-xl border grid place-items-center transition ${active ? 'border-ink ring-2 ring-orange' : 'border-line'}`}
                    style={{ backgroundColor: bg.hex }}
                  >
                    {active && <Check size={14} className={bg.hex === '#171412' ? 'text-white' : 'text-ink'} />}
                  </button>
                )
              })}
            </div>
          </div>
        </section>

        {/* Detail Akun & Statistik */}
        <section className="card lg:col-span-7 space-y-5">
          <h2 className="h2">Detail akun</h2>
          <form onSubmit={save} className="space-y-4">
            <label className="block space-y-1">
              <span className="font-medium">Nama tampilan</span>
              <input
                className="inp"
                placeholder="Contoh: Raka Pratama"
                value={name}
                onChange={e => { setName(e.target.value); setSaved(false) }}
              />
            </label>
            <label className="block space-y-1">
              <span className="font-medium">Motto / Bio 2027</span>
              <input
                className="inp"
                placeholder="Fokus satu langkah kecil setiap hari"
                value={bio}
                onChange={e => { setBio(e.target.value); setSaved(false) }}
              />
            </label>

            <div className="grid sm:grid-cols-2 gap-3 pt-1">
              <div className="rounded-xl border border-line bg-bg p-3">
                <p className="meta">Email akun</p>
                <p className="font-semibold mt-1 truncate">{user.email || '—'}</p>
              </div>
              <div className="rounded-xl border border-line bg-bg p-3">
                <p className="meta">Bergabung sejak</p>
                <p className="font-semibold mt-1">{joined}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
              {[
                ['Tujuan', data.goals.length],
                ['Kebiasaan', data.habits.length],
                ['Pencapaian', data.wins.length],
                ['Refleksi', data.notes.length],
              ].map(([label, count]) => (
                <div key={label} className="rounded-xl bg-cream/70 border border-line px-3 py-2 text-center">
                  <p className="meta !text-[10px]">{label}</p>
                  <b className="text-xl font-display">{count}</b>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-line">
              <button type="submit" className="btn">
                {saved ? 'Profil tersimpan ✓' : 'Simpan profil'}
              </button>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={toggle}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-bg px-3 py-2 text-xs font-semibold hover:bg-cream transition"
                >
                  {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
                  {theme === 'dark' ? 'Mode Terang' : 'Mode Gelap'}
                </button>
                <button
                  type="button"
                  className="text-mute hover:text-ink underline text-sm"
                  onClick={async () => {
                    if (status === 'Tersimpan' || await confirm({ title: 'Keluar dari akun?', message: 'Perubahan terakhir belum tersimpan. Tetap keluar?', confirmLabel: 'Keluar', danger: true })) {
                      supabase.auth.signOut()
                    }
                  }}
                >
                  Keluar dari akun
                </button>
              </div>
            </div>
          </form>

          <form onSubmit={updatePwd} className="pt-4 border-t border-line flex flex-col sm:flex-row gap-2 sm:items-end">
            <label className="block space-y-1 flex-1">
              <span className="meta">Ubah kata sandi</span>
              <input
                type="password"
                className="inp"
                placeholder="Kata sandi baru (min. 6 karakter)"
                value={newPwd}
                onChange={e => setNewPwd(e.target.value)}
              />
            </label>
            <button type="submit" disabled={pwdBusy} className="rounded-xl border border-line bg-cream px-4 py-2 font-semibold hover:border-orange transition">
              {pwdBusy ? 'Menyimpan…' : 'Perbarui sandi'}
            </button>
          </form>
        </section>
        <Backup />
      </div>
    </>
  )
}