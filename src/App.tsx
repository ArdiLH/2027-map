import { FormEvent, ReactNode, useState } from 'react'
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { addDays, format, getISOWeek, parseISO, setDefaultOptions, startOfWeek } from 'date-fns'
import { id } from 'date-fns/locale'
import { BookText, Calendar, Check, ChevronLeft, ChevronRight, Flag, LayoutGrid, Plus, Target, User, X, Zap } from 'lucide-react'
import { day, progress, sample, streak, uid, useApp, Goal, Habit, Item } from './store'
import { supabase } from './supabase'
import GoalsChart from './GoalsChart'
import Profile, { AvatarIcon } from './Profile'

setDefaultOptions({ locale: id })
const labels: Record<string, string> = { Health: 'Kesehatan', Learning: 'Belajar', Creativity: 'Kreativitas', Money: 'Keuangan', Reflection: 'Refleksi', Goal: 'Tujuan', 'All goals': 'Semua', 'In progress': 'Berjalan', Complete: 'Selesai', Restful: 'Santai', Steady: 'Stabil', Energized: 'Semangat', Heavy: 'Berat' }
const t = (v: string) => labels[v] ?? v
const iso = (d: Date) => format(d, 'yyyy-MM-dd')
const week = (offset = 0) => Array.from({ length: 7 }, (_, i) => addDays(startOfWeek(new Date(), { weekStartsOn: 1 }), i + offset * 7))
const cats = ['Health', 'Learning', 'Creativity', 'Money', 'Reflection']
const best = (hs: Habit[]) => Math.max(0, ...hs.map(streak))
const consistency = (hs: Habit[]) => {
  const last = Array.from({ length: 7 }, (_, i) => day(i))
  return hs.length ? hs.reduce((a, h) => a + h.dates.filter(d => last.includes(d)).length, 0) / (hs.length * 7) : 0
}
const complete = (g: Goal) => g.steps.length > 0 && progress(g) === 1

const Bar = ({ v, c = 'bg-orange' }: { v: number; c?: string }) => <div className="h-1.5 rounded-full bg-line"><div className={`h-1.5 rounded-full ${c}`} style={{ width: `${v * 100}%` }} /></div>
const Del = ({ on }: { on: () => void }) => <button aria-label="Hapus" className="text-mute p-1 hover:text-ink transition" onClick={() => confirm('Hapus ini?') && on()}><X size={14} /></button>
const Tick = ({ on, click, label }: { on?: boolean; click: () => void; label: string }) => <button aria-label={label} aria-pressed={!!on} onClick={click} className={`box ${on ? 'bg-lime text-ink' : 'bg-bg border border-line'}`}>{on && <Check size={14} />}</button>
const Empty = ({ children }: { children: ReactNode }) => <p className="text-mute py-4">{children}</p>
const Head = ({ title, sub, badge }: { title: string; sub: string; badge: ReactNode }) => <div className="flex flex-wrap justify-between items-end gap-3">
  <div><h1 className="text-4xl md:text-5xl font-extrabold tracking-tighter">{title}</h1><p className="text-mute text-base mt-2">{sub}</p></div>
  <div className="bg-cream border border-line rounded-xl px-4 py-2 font-bold">{badge}</div></div>

type Field = [name: string, label: string, type?: string]
function Form({ title, fields, save, close }: { title: string; fields: Field[]; save: (v: Record<string, string>) => void; close: () => void }) {
  const submit = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); save(Object.fromEntries(new FormData(e.currentTarget) as unknown as Iterable<[string, string]>)); close() }
  return <div className="fixed inset-0 z-10 bg-black/40 grid place-items-center p-4">
    <form onSubmit={submit} className="card w-full max-w-sm space-y-3">
      <div className="flex justify-between"><h2 className="h2">{title}</h2><button type="button" aria-label="Tutup" onClick={close}><X size={18} /></button></div>
      {fields.map(([n, label, type]) => <label key={n} className="block space-y-1"><span>{label}</span>
        {type === 'cat' ? <select name={n} className="inp">{cats.map(c => <option key={c} value={c}>{t(c)}</option>)}</select>
          : <input name={n} type={type || 'text'} required={n === 'title'} defaultValue={type === 'date' ? day() : ''} className="inp" />}</label>)}
      <button className="btn w-full">Simpan</button>
    </form></div>
}

function Overview() {
  const { data: { goals, habits, plan, wins } } = useApp()
  const done = goals.filter(complete).length
  const today = plan.filter(p => p.date === day()).sort((a, b) => (a.time || '').localeCompare(b.time || ''))
  const stats = [['Tujuan aktif', goals.length - done, `${done} dari ${goals.length} selesai`, goals.length ? done / goals.length : 0, 'bg-orange'],
    ['Konsistensi kebiasaan', `${Math.round(consistency(habits) * 100)}%`, '7 hari terakhir', consistency(habits), 'bg-ok'],
    ['Pencapaian', wins.length, 'Tercatat sejauh ini', Math.min(wins.length / 10, 1), 'bg-gold']] as const
  return <>
    <section className="card !p-0 overflow-hidden grid lg:grid-cols-2">
      <div className="p-8 space-y-4"><h1 className="text-5xl md:text-7xl font-extrabold tracking-tighter leading-[.95]">Jadikan ini<br />tahunmu.</h1><p className="text-mute text-base">Tahunmu. Tujuanmu. Perjalananmu.</p><Link to="/goals" className="inline-block bg-orange text-ink rounded-full px-5 py-2.5 font-bold hover:shadow-[0_10px_20px_rgba(163,80,0,0.22)] transition">Lihat tujuanmu →</Link></div>
      <svg viewBox="0 0 500 280" className="bg-gradient-to-br from-cream via-gold/60 to-orange/70 w-full h-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        {Array.from({ length: 11 }, (_, i) => <ellipse key={i} cx={320 - i * 3} cy={120 + i * 3} rx={30 + i * 22} ry={20 + i * 14} transform="rotate(12 320 120)" fill="none" stroke="#171412" opacity=".2" />)}
        <path d="M70 225Q130 205 170 205T220 165T310 190T345 165T440 62" fill="none" stroke="#171412" strokeWidth="1.5" strokeDasharray="5 5" />
        <circle cx="70" cy="225" r="5" fill="none" stroke="#171412" /><circle cx="170" cy="205" r="5" fill="none" stroke="#171412" /><circle cx="440" cy="62" r="5" fill="#171412" />
        <circle cx="345" cy="165" r="15" fill="#D9F27C" stroke="#171412" /><path d="M337 165h16M345 157v16" stroke="#171412" />
        <rect x="362" y="177" width="92" height="20" rx="4" fill="#D9F27C" /><text x="370" y="191" fontSize="10" fill="#171412" className="font-mono">KAMU DI SINI</text>
      </svg>
    </section>
    <div className="flex justify-between items-end"><h2 className="h2">Sekilas tahun ini</h2><span className="meta">Minggu {getISOWeek(new Date())}</span></div>
    <div className="grid md:grid-cols-3 gap-4">{stats.map(([l, v, s, p, c]) => <div key={l} className="card space-y-3"><p className="meta">{l}</p><div className="flex justify-between items-end"><b className="text-4xl">{v}</b><span className="text-mute text-xs">{s}</span></div><Bar v={p} c={c} /></div>)}</div>
    <div className="grid lg:grid-cols-5 gap-4">
      <div className="card lg:col-span-3"><div className="flex justify-between"><h2 className="h2">Rencana hari ini</h2><Link to="/planner" className="font-semibold">Buka rencana</Link></div>
        {today.map(p => <div key={p.id} className="flex gap-3 items-center py-3 border-t border-line mt-1"><span className="meta w-12">{p.time}</span><span className="flex-1 font-medium">{p.title}</span><span className="tag">{t(p.category)}</span></div>)}
        {!today.length && <Empty>Belum ada rencana hari ini.</Empty>}</div>
      <div className="card lg:col-span-2 space-y-3"><div className="flex justify-between"><h2 className="h2">Denyut kebiasaan</h2><Link to="/habits" className="font-semibold">Lihat kebiasaan</Link></div>
        {habits.map(h => <div key={h.id} className="flex items-center gap-1"><span className="flex-1">{h.name}</span>{week().map(d => <span key={iso(d)} className={`w-5 h-5 rounded ${h.dates.includes(iso(d)) ? 'bg-lime' : 'bg-bg'}`} />)}</div>)}
        <p className="text-mute border-t border-line pt-3">Streak terbaik: {best(habits)} hari</p></div>
    </div>
  </>
}

function Goals() {
  const { data: { goals }, put } = useApp()
  const [filter, setFilter] = useState('All goals')
  const [sel, setSel] = useState('')
  const [step, setStep] = useState(false)
  const list = goals.filter(g => filter === 'All goals' || complete(g) === (filter === 'Complete'))
  const g = list.find(x => x.id === sel) ?? list[0]
  const edit = (n: Goal) => put({ goals: goals.map(x => x.id === n.id ? n : x) })
  return <>
    <Head title="Tujuan 2027." sub="Tentukan arah, lalu jalani selangkah demi selangkah." badge={`${goals.filter(complete).length} dari ${goals.length} selesai`} />
    <GoalsChart goals={goals} selectedId={g?.id} onSelect={setSel} translateCategory={t} />
    <div className="flex flex-wrap gap-2 justify-end"><h2 className="h2 mr-auto">Tujuanmu</h2>{['All goals', 'In progress', 'Complete'].map(f => <button key={f} onClick={() => setFilter(f)} className={`rounded-xl border border-line px-3 py-1 transition ${f === filter ? 'bg-ink text-white' : 'bg-white hover:bg-cream/50'}`}>{t(f)}</button>)}</div>
    <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-3">{list.map(x => <button key={x.id} onClick={() => setSel(x.id)} className={`card text-left flex flex-col gap-3 transition ${x.id === g?.id ? '!border-orange ring-2 ring-orange/30' : 'hover:border-orange/50'}`}><span className="tag self-start">{t(x.category || 'Goal')}</span><b className="text-base">{x.title}</b><span className="text-mute flex-1">{x.desc}</span><Bar v={progress(x)} c={complete(x) ? 'bg-ok' : 'bg-orange'} /><span className="text-xs text-mute">{x.steps.filter(s => s.done).length} dari {x.steps.length} langkah</span></button>)}</div>
    {!g && <Empty>Belum ada tujuan di sini. Tambahkan lewat “Tujuan baru”.</Empty>}
    {g && <div className="card"><div className="flex justify-between border-b border-line pb-3 mb-2"><h2 className="h2">{g.title}</h2><Del on={() => put({ goals: goals.filter(x => x.id !== g.id) })} /></div>
      {g.steps.map(s => <div key={s.id} className="flex items-center gap-3 py-1"><Tick label={s.text} on={s.done} click={() => edit({ ...g, steps: g.steps.map(x => x.id === s.id ? { ...x, done: !x.done } : x) })} /><span className="flex-1">{s.text}</span><span className="meta">{s.due && format(parseISO(s.due), 'MMM dd')}</span><Del on={() => edit({ ...g, steps: g.steps.filter(x => x.id !== s.id) })} /></div>)}
      <button className="font-semibold mt-3" onClick={() => setStep(true)}>Tambah langkah</button></div>}
    {step && g && <Form title="Tambah langkah" fields={[['title', 'Langkah'], ['due', 'Target tanggal', 'date']]} close={() => setStep(false)} save={v => edit({ ...g, steps: [...g.steps, { id: uid(), text: v.title, due: v.due, done: false }] })} />}
  </>
}

function Planner() {
  const { data: { plan }, put } = useApp()
  const [off, setOff] = useState(0)
  const [sel, setSel] = useState(day())
  const days = week(off)
  const items = plan.filter(p => p.date === sel).sort((a, b) => (a.time || '').localeCompare(b.time || ''))
  const move = (n: number) => { setOff(off + n); setSel(iso(addDays(parseISO(sel), n * 7))) }
  const next = items.find(i => !i.done)
  return <>
    <Head title="Rencanakan harimu." sub="Luangkan waktu untuk hal yang membuatmu maju." badge={`${format(days[0], 'MMM d')} – ${format(days[6], 'MMM d')}`} />
    <div className="card space-y-3"><div className="flex gap-2 items-center"><h2 className="h2 mr-auto">{format(days[0], 'MMMM yyyy')}</h2><button aria-label="Previous week" onClick={() => move(-1)}><ChevronLeft /></button><button onClick={() => { setOff(0); setSel(day()) }}>Hari ini</button><button aria-label="Next week" onClick={() => move(1)}><ChevronRight /></button></div>
      <div className="grid grid-cols-7 gap-1">{days.map(d => <button key={iso(d)} onClick={() => setSel(iso(d))} className={`rounded-xl border p-2 text-left transition ${iso(d) === sel ? 'bg-cream border-orange font-semibold' : 'bg-bg border-line'}`}><span className="meta block">{format(d, 'EEE')}</span><b className="text-base">{format(d, 'd')}</b></button>)}</div></div>
    <div className="grid lg:grid-cols-3 gap-4">
      <div className="card lg:col-span-2 space-y-2"><h2 className="h2">{format(parseISO(sel), 'EEEE, MMMM d')}</h2><p className="meta">{items.filter(i => i.done).length} dari {items.length} selesai</p>
        {items.map(i => <div key={i.id} className="flex items-center gap-3"><span className="meta w-12">{i.time}</span><div className="flex-1 flex items-center bg-cream border border-line rounded-xl p-3"><div className="flex-1"><b>{i.title}</b><p className="text-xs text-mute">{t(i.category)}</p></div><Tick label={i.title} on={i.done} click={() => put({ plan: plan.map(p => p.id === i.id ? { ...p, done: !p.done } : p) })} /></div><Del on={() => put({ plan: plan.filter(p => p.id !== i.id) })} /></div>)}
        {!items.length && <Empty>Belum ada kegiatan. Tambahkan lewat “Tambah kegiatan”.</Empty>}</div>
      <div className="card !bg-cream space-y-3 self-start"><p className="meta">Fokus berikutnya</p><h2 className="text-2xl font-bold">{next?.title ?? 'Sedikit latihan, dampaknya besar.'}</h2></div>
    </div>
  </>
}

function Habits() {
  const { data: { habits }, put } = useApp()
  const [off, setOff] = useState(0)
  const days = week(off)
  const toggle = (h: Habit, d: string) => put({ habits: habits.map(x => x.id === h.id ? { ...x, dates: x.dates.includes(d) ? x.dates.filter(y => y !== d) : [...x.dates, d] } : x) })
  const checks = week().reduce((a, d) => a + habits.filter(h => h.dates.includes(iso(d))).length, 0)
  return <>
    <Head title="Bangun ritmemu." sub="Langkah kecil membentuk tahun yang kamu mau." badge={`Streak terbaik: ${best(habits)} hari`} />
    <div className="grid sm:grid-cols-3 gap-3">{[['Konsistensi', `${Math.round(consistency(habits) * 100)}%`, 'bg-white'], ['Kebiasaan berjalan', habits.length, 'bg-cream'], ['Centang minggu ini', checks, 'bg-gold/40']].map(([l, v, c]) => <div key={l} className={`card ${c === 'bg-white' ? '' : `!${c}`}`}><p className="meta">{l}</p><b className="text-3xl">{v}</b></div>)}</div>
    <div className="card overflow-x-auto"><div className="flex gap-2"><h2 className="h2 mr-auto">Catatan mingguan</h2><button aria-label="Previous week" onClick={() => setOff(off - 1)}><ChevronLeft /></button><button aria-label="Next week" onClick={() => setOff(off + 1)}><ChevronRight /></button></div>
      <table className="w-full min-w-[560px] mt-3"><thead><tr className="meta"><th className="text-left">Kebiasaan</th>{days.map(d => <th key={iso(d)} className="py-2">{format(d, 'EEE d')}</th>)}<th>Streak</th><th /></tr></thead>
        <tbody>{habits.map(h => <tr key={h.id} className="border-t border-line text-center"><td className="text-left py-2"><b>{h.name}</b><p className="text-xs text-mute">{h.desc}</p></td>{days.map(d => { const k = iso(d), on = h.dates.includes(k); return <td key={k}><button aria-label={`${h.name} ${k}`} aria-pressed={on} disabled={k > day()} onClick={() => toggle(h, k)} className={`box mx-auto disabled:opacity-40 ${on ? (k === day() ? 'bg-lime text-ink' : 'bg-gold/70 text-ink') : 'bg-bg border border-line'}`}>{on && <Check size={14} />}</button></td> })}<td>{streak(h)} hari</td><td><Del on={() => put({ habits: habits.filter(x => x.id !== h.id) })} /></td></tr>)}</tbody></table>
      {!habits.length && <Empty>Belum ada kebiasaan. Mulai lewat “Kebiasaan baru”.</Empty>}</div>
    <div className="card !bg-cream"><p className="meta">Soal konsistensi</p><b>Terlewat sehari tidak menghapus hari-hari yang sudah kamu jalani.</b></div>
  </>
}

function Milestones() {
  const { data: { wins }, put } = useApp()
  const [cat, setCat] = useState('')
  const sorted = [...wins].sort((a, b) => b.date.localeCompare(a.date))
  const last = sorted[0]
  return <>
    <Head title="Hargai kemenanganmu." sub="Catatan tentang yang sudah kamu lakukan, bukan hanya rencana." badge={`${wins.length} pencapaian`} />
    {last && <div className="rounded-2xl bg-ink text-white p-6 flex items-center gap-4"><div className="flex-1 space-y-2"><p className="meta !text-lime">Kemenangan terbaru / {format(parseISO(last.date), 'MMM dd, yyyy')}</p><h2 className="text-2xl font-bold">{last.title}</h2><p>{last.desc}</p></div><div className="w-16 h-16 rounded-xl bg-lime text-ink grid place-items-center"><Flag /></div></div>}
    <div className="flex justify-between"><h2 className="h2">Kemenangan sejauh ini</h2><select aria-label="Kategori" className="rounded-lg border border-line px-2" value={cat} onChange={e => setCat(e.target.value)}><option value="">Semua kategori</option>{cats.map(c => <option key={c} value={c}>{t(c)}</option>)}</select></div>
    <div className="card">{sorted.filter(w => !cat || w.category === cat).map(w => <div key={w.id} className="flex gap-4 items-center py-3 border-b border-line last:border-0"><span className="meta w-14">{format(parseISO(w.date), 'MMM dd')}</span><div className="flex-1"><b>{w.title}</b><p className="text-mute text-xs">{w.desc}</p></div><span className="tag">{t(w.category)}</span><Del on={() => put({ wins: wins.filter(x => x.id !== w.id) })} /></div>)}
      {!wins.length && <Empty>Belum ada kemenangan. Tambahkan lewat “Catat kemenangan”.</Empty>}</div>
  </>
}

function Reflections() {
  const { data: { notes }, put } = useApp()
  const cur = notes.find(n => n.date === day())
  const [text, setText] = useState(cur?.text ?? '')
  const [mood, setMood] = useState(cur?.mood ?? 'Steady')
  const [saved, setSaved] = useState(false)
  return <>
    <Head title="Lihat ke belakang, tumbuh ke depan." sub="Beri sedikit ruang untuk menyadari apa yang berubah." badge={`Minggu ${getISOWeek(new Date())}`} />
    <div className="grid lg:grid-cols-3 gap-4">
      <div className="card lg:col-span-2 space-y-3"><h2 className="h2">Refleksi mingguan</h2><p>Bagaimana rasanya minggu ini?</p>
        <div className="flex flex-wrap gap-2">{['Restful', 'Steady', 'Energized', 'Heavy'].map(m => <button key={m} onClick={() => { setMood(m); setSaved(false) }} className={`rounded-lg border border-line px-3 py-1 ${m === mood ? 'bg-ink text-white' : ''}`}>{t(m)}</button>)}</div>
        <textarea aria-label="Apa yang membuatmu maju?" placeholder="Apa yang membuatmu maju?" className="inp h-32 !bg-bg" value={text} onChange={e => { setText(e.target.value); setSaved(false) }} />
        <div className="flex justify-between items-center"><span className="text-mute text-xs">Tersimpan di akun Anda.</span><button className="btn" onClick={() => { if (!text.trim()) return; put({ notes: [...notes.filter(n => n.date !== day()), { date: day(), text, mood }] }); setSaved(true) }}>{saved ? 'Tersimpan' : 'Simpan refleksi'}</button></div></div>
      <div className="card !bg-cream self-start space-y-3"><p className="meta">Pertanyaan minggu ini</p><h2 className="text-2xl font-bold">Apa yang terasa lebih mudah minggu ini dibanding bulan Januari?</h2></div>
    </div>
    <h2 className="h2">Refleksi sebelumnya</h2>
    <div className="card">{[...notes].sort((a, b) => b.date.localeCompare(a.date)).map(n => <div key={n.date} className="flex gap-4 items-center py-3 border-b border-line last:border-0"><span className="meta w-14">{format(parseISO(n.date), 'MMM dd')}</span><p className="flex-1 whitespace-pre-wrap">{n.text}</p>{n.mood && <span className="tag">{t(n.mood)}</span>}<Del on={() => put({ notes: notes.filter(x => x.date !== n.date) })} /></div>)}
      {!notes.length && <Empty>Refleksi yang disimpan akan muncul di sini.</Empty>}</div>
  </>
}

const pages = [['/', 'Ringkasan', LayoutGrid, Overview], ['/goals', 'Tujuan', Target, Goals], ['/planner', 'Rencana harian', Calendar, Planner], ['/habits', 'Kebiasaan', Zap, Habits], ['/milestones', 'Pencapaian', Flag, Milestones], ['/reflections', 'Refleksi', BookText, Reflections]] as const

export default function App() {
  const { data, put, status, user } = useApp()
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const name = pathname === '/profile' ? 'Profil' : (pages.find(p => p[0] === pathname)?.[1] ?? 'Ringkasan')
  const item = (v: Record<string, string>): Item => ({ id: uid(), date: v.date, title: v.title, category: v.category, time: v.time, desc: v.desc })
  const title: Field = ['title', 'Judul'], cat: Field = ['category', 'Kategori', 'cat'], desc: Field = ['desc', 'Deskripsi']
  const goal = { label: 'Tujuan baru', fields: [title, cat, desc], save: (v: Record<string, string>) => put({ goals: [...data.goals, { id: uid(), title: v.title, category: v.category, desc: v.desc, steps: [] }] }) }
  const actions: Record<string, typeof goal> = {
    '/goals': goal,
    '/planner': { label: 'Tambah kegiatan', fields: [title, ['date', 'Tanggal', 'date'], ['time', 'Jam', 'time'], cat], save: v => put({ plan: [...data.plan, item(v)] }) },
    '/habits': { label: 'Kebiasaan baru', fields: [title, desc], save: v => put({ habits: [...data.habits, { id: uid(), name: v.title, desc: v.desc, dates: [] }] }) },
    '/milestones': { label: 'Catat kemenangan', fields: [title, ['date', 'Tanggal', 'date'], cat, desc], save: v => put({ wins: [...data.wins, item(v)] }) },
  }
  const action = actions[pathname] ?? (pathname === '/' ? { ...goal, label: 'Tambah cepat' } : null)
  const isEmpty = [data.goals, data.habits, data.notes, data.plan, data.wins].every(a => !a.length)
  const displayName = data.profile?.name?.trim() || user.email.split('@')[0] || 'Profil Saya'
  return <div className="md:flex min-h-screen">
    <aside className="bg-white border-b md:border-b-0 md:border-r border-line p-4 md:w-56 shrink-0 md:h-screen md:sticky md:top-0 flex flex-col gap-4">
      <NavLink to="/profile" className={({ isActive }) => `flex gap-3 items-center rounded-xl p-1.5 -m-1.5 transition ${isActive ? 'bg-cream border border-line' : 'hover:bg-bg'}`}>
        <AvatarIcon avatarId={data.profile?.avatarId} avatarBg={data.profile?.avatarBg} size="md" />
        <div className="min-w-0 flex-1">
          <b className="block truncate font-display">{displayName}</b>
          <p className="meta !text-[9px] truncate">2027 LIFE MAP • PROFIL</p>
        </div>
        <User size={14} className="text-mute shrink-0" />
      </NavLink>
      <nav className="flex md:flex-col gap-1 overflow-x-auto">{pages.map(([to, label, Icon]) => <NavLink key={to} to={to} end className={({ isActive }) => `flex gap-3 items-center whitespace-nowrap rounded-xl px-3 py-2.5 font-medium transition ${isActive ? 'bg-cream text-ink font-semibold border border-line' : 'text-mute hover:bg-bg'}`}><Icon size={16} />{label}</NavLink>)}</nav>
      <div className="md:mt-auto flex justify-between items-center gap-2"><span role="status" className="meta">{status}</span><button className="underline disabled:opacity-50" disabled={status === 'Menyimpan…'} onClick={() => (status === 'Tersimpan' || confirm('Perubahan terakhir belum tersimpan. Tetap keluar?')) && supabase.auth.signOut()}>Keluar</button></div>
      <div className="hidden md:block bg-cream/60 border border-line rounded-xl p-3"><p className="meta !text-[9px]">Tahun untuk menuntaskan</p><p className="font-semibold mt-2">Tahunmu. Tujuanmu. Perjalananmu.</p></div>
    </aside>
    <div className="flex-1 min-w-0">
      <header className="flex justify-between items-center gap-3 border-b border-line px-4 md:px-8 py-3"><span className="text-mute">Ruang saya / <b className="text-ink">{name}</b></span><span className="meta ml-auto hidden sm:block">{format(new Date(), 'EEE, MMM d, yyyy')}</span>{action && <button className="btn flex gap-2 items-center" onClick={() => setOpen(true)}><Plus size={16} />{action.label}</button>}</header>
      <main className="p-4 md:p-8 space-y-6 max-w-6xl">
        {isEmpty && <button className="underline" onClick={() => put(sample())}>Isi dengan data contoh</button>}
        <Routes>{pages.map(([to, , , Page]) => <Route key={to} path={to} element={<Page />} />)}<Route path="/profile" element={<Profile />} /></Routes>
      </main>
    </div>
    {open && action && <Form title={action.label} fields={action.fields} save={action.save} close={() => setOpen(false)} />}
  </div>
}
