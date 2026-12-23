import { FormEvent, ReactNode, useEffect, useState } from 'react'
import { createClient, Session } from '@supabase/supabase-js'
import { SUPABASE_KEY, SUPABASE_URL } from './config'
import { Provider } from './store'

export const supabase = SUPABASE_URL && SUPABASE_KEY ? createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { flowType: 'pkce' } }) : null

function Login() {
  const [signup, setSignup] = useState(false)
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = e.currentTarget.elements as unknown as Record<'email' | 'password', HTMLInputElement>
    const cred = { email: f.email.value, password: f.password.value }
    setBusy(true); setMsg('')
    const { data, error } = signup
      ? await supabase!.auth.signUp({ ...cred, options: { emailRedirectTo: location.origin + location.pathname } })
      : await supabase!.auth.signInWithPassword(cred)
    setBusy(false)
    if (error) setMsg(error.message)
    else if (!data.session) setMsg('Cek email kamu untuk konfirmasi, lalu masuk.')
  }
  return <div className="min-h-screen grid place-items-center p-4">
    <form onSubmit={submit} className="card w-full max-w-sm space-y-3">
      <h1 className="h2">{signup ? 'Daftar' : 'Masuk'} · 2027 Life Map</h1>
      <input name="email" type="email" required placeholder="Email" aria-label="Email" className="inp" />
      <input name="password" type="password" required minLength={6} placeholder="Kata sandi (min. 6 karakter)" aria-label="Kata sandi" className="inp" />
      {msg && <p role="alert">{msg}</p>}
      <button className="btn w-full" disabled={busy}>{busy ? 'Tunggu…' : signup ? 'Daftar' : 'Masuk'}</button>
      <button type="button" className="underline w-full" onClick={() => { setSignup(!signup); setMsg('') }}>{signup ? 'Sudah punya akun? Masuk' : 'Belum punya akun? Daftar'}</button>
    </form>
  </div>
}

export function Gate({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null | undefined>(supabase ? undefined : null)
  useEffect(() => {
    const sub = supabase?.auth.onAuthStateChange((_, s) => setSession(s)).data.subscription
    return () => sub?.unsubscribe()
  }, [])
  if (!supabase) return <Provider>{children}</Provider>
  if (session === undefined) return <p className="p-6">Memuat…</p>
  if (!session) return <Login />
  return <Provider key={session.user.id} userId={session.user.id}>{children}</Provider>
}
