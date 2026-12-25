import { createContext, useContext, useEffect, useRef, useState, ReactNode } from 'react'
import { format, subDays } from 'date-fns'
import { supabase } from './supabase'

export type Step = { id: string; text: string; done: boolean; startDate?: string; due?: string }
export type Goal = { id: string; title: string; steps: Step[]; category?: string; desc?: string; startDate?: string; endDate?: string }
export type Habit = { id: string; name: string; desc?: string; dates: string[] }
export type Note = { date: string; text: string; mood?: string }
export type Item = { id: string; date: string; title: string; category: string; time?: string; desc?: string; done?: boolean }
export type Profile = { name?: string; bio?: string; avatarId?: string; avatarBg?: string }
export type UserInfo = { id: string; email: string; createdAt?: string }
type Data = { goals: Goal[]; habits: Habit[]; notes: Note[]; plan: Item[]; wins: Item[]; profile?: Profile }

const KEY = 'life-map-2027'
const empty: Data = { goals: [], habits: [], notes: [], plan: [], wins: [] }
const local = (): Data | null => {
  try { const v = localStorage.getItem(KEY); return v ? { ...empty, ...JSON.parse(v) } : null } catch { return null }
}

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
export const day = (ago = 0) => format(subDays(new Date(), ago), 'yyyy-MM-dd')
export const progress = (g: Goal) => g.steps.length ? g.steps.filter(s => s.done).length / g.steps.length : 0
export const streak = (h: Habit) => {
  let i = h.dates.includes(day()) ? 0 : 1, n = 0
  while (h.dates.includes(day(i++))) n++
  return n
}

// Salinan di HP per akun, dipakai saat offline
const cacheKey = (id: string) => `leovia-cache-${id}`
const readCache = (id: string): { data: Data; pending: boolean } | null => {
  try { return JSON.parse(localStorage.getItem(cacheKey(id)) || 'null') } catch { return null }
}
const writeCache = (id: string, data: Data, pending: boolean) => {
  try { localStorage.setItem(cacheKey(id), JSON.stringify({ data, pending })) } catch { /* penuh atau diblokir */ }
}

const Ctx = createContext<{ data: Data; put: (p: Partial<Data>) => void; status: string; user: UserInfo }>(null!)
export const useApp = () => useContext(Ctx)
export function Provider({ userId, userEmail = '', createdAt = '', children }: { userId: string; userEmail?: string; createdAt?: string; children: ReactNode }) {
  const [data, setData] = useState<Data | null>(null)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('Tersimpan')
  const [version, setVersion] = useState(0)
  const queue = useRef(Promise.resolve())
  const latest = useRef(0)

  const save = async (d: Data) => {
    const { error } = await supabase.from('life_data').upsert({ user_id: userId, data: d, updated_at: new Date().toISOString() })
    return !error
  }

  useEffect(() => {
    (async () => {
      const cached = readCache(userId)
      // Ada perubahan offline yang belum terkirim: pakai itu, lalu kirim
      if (cached?.pending) { setData({ ...empty, ...cached.data }); setVersion(1); return }
      if (cached && !navigator.onLine) return setData({ ...empty, ...cached.data })
      const { data: row, error } = await supabase.from('life_data').select('data').eq('user_id', userId).maybeSingle()
      if (error) return cached ? setData({ ...empty, ...cached.data }) : setError(error.message)
      if (row) { writeCache(userId, row.data, false); return setData({ ...empty, ...row.data }) }
      // Akun baru: pindahkan data lama di browser ini ke akun, sekali saja
      const old = local()
      if (old && await save(old)) localStorage.removeItem(KEY)
      writeCache(userId, old ?? empty, false)
      setData(old ?? empty)
    })()
  }, [])

  // Saat internet kembali, kirim ulang perubahan yang tertunda
  useEffect(() => {
    const retry = () => { if (readCache(userId)?.pending) setVersion(v => v + 1) }
    addEventListener('online', retry)
    return () => removeEventListener('online', retry)
  }, [])

  useEffect(() => {
    if (!data || !version) return
    latest.current = version
    writeCache(userId, data, true)
    setStatus('Menyimpan…')
    const timer = setTimeout(() => {
      queue.current = queue.current.then(async () => {
        const ok = navigator.onLine && await save(data)
        if (latest.current !== version) return
        if (ok) writeCache(userId, data, false)
        setStatus(ok ? 'Tersimpan' : navigator.onLine ? 'Gagal menyimpan' : 'Offline · di HP')
      })
    }, 600)
    return () => clearTimeout(timer)
  }, [version])

  useEffect(() => {
    if (status !== 'Menyimpan…' && status !== 'Gagal menyimpan') return
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = '' }
    addEventListener('beforeunload', warn)
    return () => removeEventListener('beforeunload', warn)
  }, [status])

  if (error) return <p className="p-8">Gagal memuat data: {error}. Muat ulang halaman.</p>
  if (!data) return <p className="p-8">Memuat data…</p>
  const put = (p: Partial<Data>) => { setData(d => ({ ...d!, ...p })); setVersion(v => v + 1) }
  return <Ctx.Provider value={{ data, put, status, user: { id: userId, email: userEmail, createdAt } }}>{children}</Ctx.Provider>
}

export const sample = (): Data => {
  const g = (title: string, category: string, desc: string, done: number, steps: string[]): Goal => ({ id: uid(), title, category, desc, steps: steps.map((text, i) => ({ id: uid(), text, done: i < done })) })
  const h = (name: string, desc: string, ago: number[]): Habit => ({ id: uid(), name, desc, dates: ago.map(day) })
  const it = (ago: number, title: string, category: string, time = '', desc = ''): Item => ({ id: uid(), date: day(ago), title, category, time, desc })
  return {
    goals: [g('Run my first half marathon', 'Health', 'Build up to the October city race.', 2, ['Choose a race and register', 'Run 5K without stopping', 'Build up to a comfortable 10K', 'Finish a 16K training run', 'Complete race day']),
      g('Hold a Spanish conversation', 'Learning', 'Get comfortable speaking for 20 minutes.', 1, ['Find a language partner', 'First 10 minute call', 'Practice twice a week', 'Speak for 20 minutes'])],
    habits: [h('Read 20 min', 'Read before bed.', [0, 1, 2]), h('Move my body', 'Walk, run, or stretch.', [1, 2]), h('Write a reflection', 'Capture one thing I learned.', [0, 2])],
    plan: [it(0, 'Morning pages', 'Reflection', '08:00'), it(0, 'Practice Spanish', 'Learning', '12:30'), it(0, 'Easy 5K run', 'Health', '17:30')],
    wins: [it(3, 'Published photo essay no. 4', 'Creativity', '', 'Shared a photo story about my Sunday walks.'), it(9, 'Finished my first Spanish call', 'Learning', '', 'Spoke with my language partner for 10 minutes.')],
    notes: [{ date: day(3), mood: 'Steady', text: 'A short run and a difficult conversation both felt a little less daunting.' }],
  }
}