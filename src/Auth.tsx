import { FormEvent, ReactNode, useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import Brand from './Brand'
import { supabase } from './supabase'
import { Provider } from './store'
import Onboarding from './onboarding/Onboarding'
import './onboarding/onboarding.css'

function ResetPasswordCard({ onDone }: { onDone: () => void }) {
  const [password, setPassword] = useState('')
  const [confirmPwd, setConfirmPwd] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (password.length < 6) return setErr('Kata sandi minimal 6 karakter.')
    if (password !== confirmPwd) return setErr('Konfirmasi kata sandi tidak cocok.')
    setErr(''); setBusy(true)
    try {
      const { error } = await supabase.auth.updateUser({ password })
      if (error) throw error
      onDone()
    } catch (error) {
      setErr((error as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="ob ob-slide on ob-login">
      <form className="ob-card" onSubmit={submit} noValidate>
        <Brand tagline />
        <h2>Buat kata sandi baru</h2>
        <label className="ob-field">Kata sandi baru (minimal 6 karakter)
          <input type="password" value={password} autoComplete="new-password" onChange={e => { setPassword(e.target.value); setErr('') }} />
        </label>
        <label className="ob-field">Ulangi kata sandi baru
          <input type="password" value={confirmPwd} autoComplete="new-password" onChange={e => { setConfirmPwd(e.target.value); setErr('') }} />
        </label>
        {err && <p role="alert" className="ob-alert">{err}</p>}
        <button className="ob-btn ob-dark" disabled={busy}>
          {busy ? <><i className="ob-spin" />Menyimpan…</> : 'Simpan kata sandi →'}
        </button>
      </form>
    </div>
  )
}

// Akun terakhir, agar aplikasi tetap bisa dibuka saat offline
const LAST = 'leovia-last-user'
type LastUser = { id: string; email: string; createdAt: string }
const lastUser = (): LastUser | null => {
  try { return JSON.parse(localStorage.getItem(LAST) || 'null') } catch { return null }
}

export default function Auth({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null | undefined>(undefined)
  const [recovery, setRecovery] = useState(false)

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event, s) => {
      if (event === 'PASSWORD_RECOVERY') setRecovery(true)
      try {
        if (s) localStorage.setItem(LAST, JSON.stringify({ id: s.user.id, email: s.user.email ?? '', createdAt: s.user.created_at ?? '' }))
        if (event === 'SIGNED_OUT') {
          const id = lastUser()?.id
          // data yang belum terkirim tetap disimpan sampai akun ini masuk lagi
          if (id && !JSON.parse(localStorage.getItem(`leovia-cache-${id}`) || 'null')?.pending) localStorage.removeItem(`leovia-cache-${id}`)
          localStorage.removeItem(LAST)
        }
      } catch { /* penyimpanan diblokir */ }
      setSession(s)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  // Offline: jangan menunggu server, buka dengan akun terakhir
  const offline = !session && !navigator.onLine ? lastUser() : null
  if (offline) return <Provider key={offline.id} userId={offline.id} userEmail={offline.email} createdAt={offline.createdAt}>{children}</Provider>
  if (session === undefined) return <p className="p-8">Memuat…</p>
  if (recovery && session) return <ResetPasswordCard onDone={() => setRecovery(false)} />
  if (!session) return <Onboarding />
  return <Provider key={session.user.id} userId={session.user.id} userEmail={session.user.email ?? ''} createdAt={session.user.created_at ?? ''}>{children}</Provider>
}