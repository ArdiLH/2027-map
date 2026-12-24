import { FormEvent, useState } from 'react'
import { Sparkle } from 'lucide-react'
import { supabase } from '../supabase'

type Mode = 'login' | 'signup' | 'forgot'

const translate = (m: string) =>
  /invalid login/i.test(m) ? 'Email atau kata sandi salah.'
  : /not confirmed/i.test(m) ? 'Email belum dikonfirmasi. Cek kotak masuk Anda.'
  : /already registered/i.test(m) ? 'Email sudah terdaftar. Silakan masuk.'
  : /rate limit|too many/i.test(m) ? 'Batas pengiriman email tercapai. Pastikan Custom SMTP aktif atau coba lagi nanti.'
  : /fetch|network/i.test(m) ? 'Tidak bisa terhubung. Periksa internet Anda.'
  : m

export default function LoginCard() {
  const [mode, setMode] = useState<Mode>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({})
  const [info, setInfo] = useState('')
  const [busy, setBusy] = useState(false)

  const switchMode = (next: Mode) => {
    setMode(next)
    setErrors({})
    setInfo('')
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const bad = {
      email: /^\S+@\S+\.\S+$/.test(email.trim()) ? undefined : 'Masukkan email yang valid.',
      password: mode === 'forgot' || password.length >= 6 ? undefined : 'Kata sandi minimal 6 karakter.',
    }
    setErrors(bad); setInfo('')
    if (bad.email || bad.password) return
    setBusy(true)
    try {
      const redirectTo = location.origin + import.meta.env.BASE_URL
      if (mode === 'forgot') {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo })
        if (error) throw error
        setInfo('Tautan reset kata sandi telah dikirim ke email Anda. Cek kotak masuk atau spam.')
      } else {
        const cred = { email: email.trim(), password }
        const { data, error } = mode === 'signup'
          ? await supabase.auth.signUp({ ...cred, options: { emailRedirectTo: redirectTo } })
          : await supabase.auth.signInWithPassword(cred)
        if (error) throw error
        if (!data.session) setInfo('Cek email Anda untuk konfirmasi, lalu masuk.')
      }
    } catch (err) {
      setErrors({ form: translate((err as Error).message) })
    } finally { setBusy(false) }
  }

  const heading = mode === 'signup' ? 'Buat akun' : mode === 'forgot' ? 'Reset kata sandi' : 'Masuk'
  const submitLabel = mode === 'signup' ? 'Daftar →' : mode === 'forgot' ? 'Kirim Tautan Reset →' : 'Masuk →'

  return (
    <form className="ob-card" onSubmit={submit} noValidate>
      <div className="ob-brand"><span><Sparkle size={18} fill="currentColor" /></span>2027 LIFE MAP</div>
      <h2>{heading}</h2>

      <label className="ob-field">Email
        <input
          type="email"
          value={email}
          autoComplete="email"
          aria-invalid={!!errors.email}
          onChange={e => { setEmail(e.target.value); setErrors({ ...errors, email: undefined, form: undefined }) }}
        />
        {errors.email && <small role="alert">{errors.email}</small>}
      </label>

      {mode !== 'forgot' && (
        <label className="ob-field">
          <span className="flex justify-between items-center">
            <span>Kata sandi (minimal 6 karakter)</span>
            {mode === 'login' && (
              <button
                type="button"
                disabled={busy}
                onClick={() => switchMode('forgot')}
                className="text-xs font-bold text-[#FF993F] hover:underline"
              >
                Lupa?
              </button>
            )}
          </span>
          <input
            type="password"
            value={password}
            autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
            aria-invalid={!!errors.password}
            onChange={e => { setPassword(e.target.value); setErrors({ ...errors, password: undefined, form: undefined }) }}
          />
          {errors.password && <small role="alert">{errors.password}</small>}
        </label>
      )}

      {errors.form && <p role="alert" className="ob-alert">{errors.form}</p>}
      {info && <p role="status" className="ob-info">{info}</p>}

      <button className="ob-btn ob-dark" disabled={busy}>
        {busy ? <><i className="ob-spin" />Memproses…</> : submitLabel}
      </button>

      {mode === 'forgot' ? (
        <p className="ob-switch">
          Ingat kata sandi? <button type="button" disabled={busy} onClick={() => switchMode('login')}>Kembali ke Masuk</button>
        </p>
      ) : (
        <p className="ob-switch">
          {mode === 'signup' ? 'Sudah punya akun?' : 'Belum punya akun?'}{' '}
          <button type="button" disabled={busy} onClick={() => switchMode(mode === 'signup' ? 'login' : 'signup')}>
            {mode === 'signup' ? 'Masuk' : 'Daftar'}
          </button>
        </p>
      )}
    </form>
  )
}
