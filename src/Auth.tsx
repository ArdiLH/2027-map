import { FormEvent, ReactNode, useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { Sparkle } from 'lucide-react'
import { supabase } from './supabase'
import { Provider } from './store'

function Login() {
  const [daftar, setDaftar] = useState(false)
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const email = String(f.get('email')), password = String(f.get('password'))
    setBusy(true); setMsg('')
    const { data, error } = daftar
      ? await supabase.auth.signUp({ email, password, options: { emailRedirectTo: location.origin + import.meta.env.BASE_URL } })
      : await supabase.auth.signInWithPassword({ email, password })
    setBusy(false)
    if (error) setMsg(`Gagal: ${error.message}`)
    else if (daftar && !data.session) setMsg('Cek email Anda untuk konfirmasi, lalu masuk.')
  }
  return <div className="min-h-screen grid lg:grid-cols-2">
    <div className="hidden lg:flex flex-col justify-center bg-lav p-16"><h1 className="text-7xl font-extrabold tracking-tighter leading-none">Jadikan ini<br />tahunmu.</h1><p className="mt-4 text-lg">Tahunmu. Tujuanmu. Perjalananmu.</p></div>
    <div className="grid place-items-center p-6">
      <form onSubmit={submit} className="card w-full max-w-sm space-y-4">
        <div className="flex gap-3 items-center"><span className="w-9 h-9 rounded-lg bg-ink text-lime grid place-items-center"><Sparkle size={18} fill="currentColor" /></span><b>2027 LIFE MAP</b></div>
        <h2 className="text-2xl font-bold">{daftar ? 'Buat akun' : 'Masuk'}</h2>
        <label className="block space-y-1"><span>Email</span><input name="email" type="email" autoComplete="email" required className="inp" /></label>
        <label className="block space-y-1"><span>Kata sandi (minimal 6 karakter)</span><input name="password" type="password" minLength={6} autoComplete={daftar ? 'new-password' : 'current-password'} required className="inp" /></label>
        {msg && <p role="status">{msg}</p>}
        <button className="btn w-full disabled:opacity-50" disabled={busy}>{busy ? 'Memproses…' : daftar ? 'Daftar' : 'Masuk'}</button>
        <button type="button" className="w-full underline" onClick={() => { setDaftar(!daftar); setMsg('') }}>{daftar ? 'Sudah punya akun? Masuk' : 'Belum punya akun? Daftar'}</button>
      </form>
    </div>
  </div>
}

export default function Auth({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null | undefined>(undefined)
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])
  if (session === undefined) return <p className="p-8">Memuat…</p>
  if (!session) return <Login />
  return <Provider key={session.user.id} userId={session.user.id}>{children}</Provider>
}
