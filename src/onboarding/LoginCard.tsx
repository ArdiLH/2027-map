import { FormEvent, useState } from 'react'
import { Sparkle } from 'lucide-react'
import { supabase } from '../supabase'

const translate = (m: string) =>
  /invalid login/i.test(m) ? 'Email atau kata sandi salah.'
  : /not confirmed/i.test(m) ? 'Email belum dikonfirmasi. Cek kotak masuk Anda.'
  : /already registered/i.test(m) ? 'Email sudah terdaftar. Silakan masuk.'
  : /fetch|network/i.test(m) ? 'Tidak bisa terhubung. Periksa internet Anda.'
  : m

export default function LoginCard() {
  const [signUp, setSignUp] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({})
  const [info, setInfo] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const bad = {
      email: /^\S+@\S+\.\S+$/.test(email.trim()) ? undefined : 'Masukkan email yang valid.',
      password: password.length >= 6 ? undefined : 'Kata sandi minimal 6 karakter.',
    }
    setErrors(bad); setInfo('')
    if (bad.email || bad.password) return
    setBusy(true)
    try {
      const cred = { email: email.trim(), password }
      const { data, error } = signUp
        ? await supabase.auth.signUp({ ...cred, options: { emailRedirectTo: location.origin + import.meta.env.BASE_URL } })
        : await supabase.auth.signInWithPassword(cred)
      if (error) throw error
      if (!data.session) setInfo('Cek email Anda untuk konfirmasi, lalu masuk.')
    } catch (err) {
      setErrors({ form: translate((err as Error).message) })
    } finally { setBusy(false) }
  }

  const field = (id: 'email' | 'password', label: string, value: string, set: (v: string) => void, auto: string) =>
    <label className="ob-field">{label}
      <input type={id} value={value} autoComplete={auto} aria-invalid={!!errors[id]} onChange={e => { set(e.target.value); setErrors({ ...errors, [id]: undefined, form: undefined }) }} />
      {errors[id] && <small role="alert">{errors[id]}</small>}
    </label>

  return <form className="ob-card" onSubmit={submit} noValidate>
    <div className="ob-brand"><span><Sparkle size={18} fill="currentColor" /></span>2027 LIFE MAP</div>
    <h2>{signUp ? 'Buat akun' : 'Masuk'}</h2>
    {field('email', 'Email', email, setEmail, 'email')}
    {field('password', 'Kata sandi (minimal 6 karakter)', password, setPassword, signUp ? 'new-password' : 'current-password')}
    {errors.form && <p role="alert" className="ob-alert">{errors.form}</p>}
    {info && <p role="status" className="ob-info">{info}</p>}
    <button className="ob-btn ob-dark" disabled={busy}>{busy ? <><i className="ob-spin" />Memproses…</> : `${signUp ? 'Daftar' : 'Masuk'} →`}</button>
    <p className="ob-switch">{signUp ? 'Sudah punya akun?' : 'Belum punya akun?'} <button type="button" disabled={busy} onClick={() => { setSignUp(!signUp); setErrors({}); setInfo('') }}>{signUp ? 'Masuk' : 'Daftar'}</button></p>
  </form>
}