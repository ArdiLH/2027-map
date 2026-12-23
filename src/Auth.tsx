import { FormEvent, ReactNode, useEffect, useRef, useState } from 'react'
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
  return <div className="min-h-[100dvh] flex flex-col lg:grid lg:grid-cols-2 bg-bg">
    <style>{css}</style>
    <section className="bg-lav flex items-center justify-between gap-3 px-5 py-3 lg:flex-col lg:justify-center lg:p-8 overflow-hidden">
      <div className="lg:w-full max-w-lg">
        <h1 className="text-2xl lg:text-5xl xl:text-8xl font-extrabold tracking-tighter leading-none">Jadikan ini<br />tahunmu.</h1>
        <p className="mt-1 lg:mt-4 text-xs lg:text-lg">Tahunmu. Tujuanmu. Perjalananmu.</p>
      </div>
      <Karakter />
    </section>
    <main className="flex-1 grid place-items-center p-3 lg:p-6">
      <form onSubmit={submit} className="card w-full max-w-md !p-5 lg:!p-8 !rounded-3xl">
        <div className="hidden lg:flex gap-3 items-center"><span className="w-12 h-12 rounded-xl bg-ink text-lime grid place-items-center"><Sparkle fill="currentColor" /></span><b className="text-base">2027 LIFE MAP</b></div>
        <div key={String(daftar)} className="masuk space-y-3 lg:space-y-4 lg:mt-7">
          <h2 className="text-2xl lg:text-3xl font-extrabold">{daftar ? 'Buat akun' : 'Masuk'}</h2>
          <label className="block space-y-1"><span>Email</span><input name="email" type="email" autoComplete="email" required className="inp isian" /></label>
          <label className="block space-y-1"><span>Kata sandi (minimal 6 karakter)</span><input name="password" type="password" minLength={6} autoComplete={daftar ? 'new-password' : 'current-password'} required className="inp isian" /></label>
          {msg && <p role="status" className="masuk">{msg}</p>}
          <button className="tombol" disabled={busy}>{busy ? <><i className="putar" />Memproses…</> : <>{daftar ? 'Daftar' : 'Masuk'}<span className="panah">→</span></>}</button>
          <p className="text-center pt-1">{daftar ? 'Sudah punya akun?' : 'Belum punya akun?'} <button type="button" className="tautan" disabled={busy} onClick={() => { setDaftar(!daftar); setMsg('') }}>{daftar ? 'Masuk' : 'Daftar'}</button></p>
        </div>
      </form>
    </main>
  </div>
}

// ============================================================
// CATATAN: KARAKTER INI MASIH DUMMY, NANTI GANTI DENGAN DESAINMU
// 1. Buat folder "public" di root proyek (sejajar index.html).
// 2. Taruh gambarmu di sana, misalnya public/karakter.gif
//    (GIF, PNG, WebP, atau SVG, sebaiknya latar transparan).
// 3. Isi baris di bawah: const GAMBAR = 'karakter.gif'
// ============================================================
const GAMBAR = ''

function Karakter() {
  const badan = useRef<HTMLDivElement>(null)
  const pupil = useRef<SVGGElement>(null)
  const tangan = useRef<SVGGElement>(null)
  useEffect(() => {
    const diam = matchMedia('(prefers-reduced-motion: reduce)').matches
    let tx = 0, ty = 0, x = 0, y = 0, frame = 0
    const adaMouse = matchMedia('(hover: hover) and (pointer: fine)').matches
    const arahkan = (px: number, py: number) => {
      const r = badan.current!.getBoundingClientRect()
      tx = px - (r.left + r.width / 2 - x * 30); ty = py - (r.top + r.height / 2 - y * 18)
    }
    const gerak = () => {
      // Di HP tidak mengikuti sentuhan: karakter menengok pelan dengan sendirinya
      if (!adaMouse && !diam) { const w = performance.now() / 1400; tx = Math.sin(w) * 300; ty = Math.sin(w / 2) * 120 }
      x += (Math.max(-1, Math.min(1, tx / 500)) - x) * .08
      y += (Math.max(-1, Math.min(1, ty / 400)) - y) * .08
      if (!diam) badan.current!.style.transform = `translate(${x * 30}px,${y * 18}px) rotate(${x * 7}deg)`
      pupil.current?.setAttribute('transform', `translate(${x * 11} ${y * 11})`)
      tangan.current?.setAttribute('transform', `rotate(${Math.max(-50, Math.min(50, Math.atan2(ty, Math.abs(tx) + 1) * 57))} 225 165)`)
      frame = requestAnimationFrame(gerak)
    }
    const gerakMouse = (e: PointerEvent) => { if (e.pointerType === 'mouse') arahkan(e.clientX, e.clientY) }
    addEventListener('pointermove', gerakMouse)
    gerak()
    return () => {
      cancelAnimationFrame(frame)
      removeEventListener('pointermove', gerakMouse)
    }
  }, [])
  return <div ref={badan} className="karakter w-28 shrink-0 lg:w-4/5 max-w-sm lg:mt-6">
    {GAMBAR ? <img src={import.meta.env.BASE_URL + GAMBAR} alt="" className="melayang w-full" /> :
    <svg viewBox="0 0 320 300" aria-hidden="true" className="melayang w-full">
      <ellipse cx="160" cy="282" rx="90" ry="10" fill="#181718" opacity=".15" />
      <path d="M125 225v45h-20M195 225v45h20" fill="none" stroke="#181718" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
      <g ref={tangan}><path d="M225 165h62" stroke="#181718" strokeWidth="12" strokeLinecap="round" /><circle cx="292" cy="165" r="13" fill="#ff9a3c" /></g>
      <rect x="70" y="60" width="180" height="175" rx="72" fill="#ff9a3c" />
      <path d="M160 62q-4-30 26-38q4 30-26 38" fill="#d9f27c" />
      <g className="mata"><circle cx="128" cy="135" r="24" fill="#fff" /><circle cx="192" cy="135" r="24" fill="#fff" />
        <g ref={pupil} fill="#181718"><circle cx="128" cy="135" r="11" /><circle cx="192" cy="135" r="11" /></g></g>
      <path d="M135 180q25 25 50 0" fill="none" stroke="#181718" strokeWidth="8" strokeLinecap="round" />
    </svg>}
  </div>
}

const css = `
@media (max-width:1023px) and (max-height:600px){.karakter{display:none}}
.melayang{animation:melayang 2.4s ease-in-out infinite}
@keyframes melayang{50%{transform:translateY(-12px)}}
.mata{animation:kedip 4s infinite;transform-box:fill-box;transform-origin:center}
@keyframes kedip{0%,93%,100%{transform:scaleY(1)}96%{transform:scaleY(.1)}}
.masuk{animation:masuk .35s ease both}
@keyframes masuk{from{opacity:0;transform:translateY(10px)}}
.isian{height:48px;transition:border-color .2s,box-shadow .2s}
.isian:focus{outline:none;border-color:#8b6fe0;box-shadow:0 0 0 4px #c9b6f066}
.tombol{position:relative;overflow:hidden;width:100%;height:50px;display:flex;gap:8px;align-items:center;justify-content:center;border-radius:12px;background:#181718;color:#fff;font-weight:600;transition:transform .2s,box-shadow .2s}
.tombol::after{content:'';position:absolute;inset:0;background:linear-gradient(110deg,transparent 30%,#c9b6f088 50%,transparent 70%);transform:translateX(-100%);transition:transform .6s}
.tombol:hover:enabled{transform:translateY(-2px);box-shadow:0 10px 24px #18171833}
.tombol:hover:enabled::after{transform:translateX(100%)}
.tombol:active:enabled{transform:scale(.97)}
.tombol:disabled{opacity:.7}
.panah{transition:transform .2s}
.tombol:hover .panah{transform:translateX(5px)}
.putar{width:16px;height:16px;border:2px solid #fff6;border-top-color:#fff;border-radius:50%;animation:putar .7s linear infinite}
@keyframes putar{to{transform:rotate(360deg)}}
.tautan{font-weight:700;background:linear-gradient(#8b6fe0,#8b6fe0) left bottom/0 2px no-repeat;transition:background-size .3s,color .3s}
.tautan:hover,.tautan:focus-visible{background-size:100% 2px;color:#6c4fd0}
.tombol:focus-visible,.tautan:focus-visible{outline:3px solid #8b6fe0;outline-offset:2px}
@media (prefers-reduced-motion:reduce){.melayang,.mata,.masuk{animation:none}.tombol,.tombol::after,.panah{transition:none}}
`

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