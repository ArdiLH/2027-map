import { FormEvent, ReactNode, useState } from 'react'
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { addDays, format, getISOWeek, parseISO, startOfWeek } from 'date-fns'
import { BookText, Calendar, Check, ChevronLeft, ChevronRight, Flag, LayoutGrid, Plus, Sparkle, Target, X, Zap } from 'lucide-react'
import { day, progress, sample, streak, uid, useApp, Goal, Habit, Item } from './store'

const iso = (d: Date) => format(d, 'yyyy-MM-dd')
const week = (offset = 0) => Array.from({ length: 7 }, (_, i) => addDays(startOfWeek(new Date(), { weekStartsOn: 1 }), i + offset * 7))
const cats = ['Health', 'Learning', 'Creativity', 'Money', 'Reflection']
const best = (hs: Habit[]) => Math.max(0, ...hs.map(streak))
const consistency = (hs: Habit[]) => {
  const last = Array.from({ length: 7 }, (_, i) => day(i))
  return hs.length ? hs.reduce((a, h) => a + h.dates.filter(d => last.includes(d)).length, 0) / (hs.length * 7) : 0
}
const complete = (g: Goal) => g.steps.length > 0 && progress(g) === 1

const Bar = ({ v, c = 'bg-lav' }: { v: number; c?: string }) => <div className="h-1 rounded-full bg-line"><div className={`h-1 rounded-full ${c}`} style={{ width: `${v * 100}%` }} /></div>
const Del = ({ on }: { on: () => void }) => <button aria-label="Delete" className="text-mute p-1" onClick={() => confirm('Delete this?') && on()}><X size={14} /></button>
const Tick = ({ on, click, label }: { on?: boolean; click: () => void; label: string }) => <button aria-label={label} aria-pressed={!!on} onClick={click} className={`box ${on ? 'bg-lime' : 'bg-bg border border-line'}`}>{on && <Check size={14} />}</button>
const Empty = ({ children }: { children: ReactNode }) => <p className="text-mute py-4">{children}</p>
const Head = ({ title, sub, badge }: { title: string; sub: string; badge: ReactNode }) => <div className="flex flex-wrap justify-between items-end gap-3">
  <div><h1 className="text-4xl md:text-5xl font-extrabold tracking-tighter">{title}</h1><p className="text-mute text-base mt-2">{sub}</p></div>
  <div className="bg-lav2 rounded-xl px-4 py-2 font-bold">{badge}</div></div>

type Field = [name: string, label: string, type?: string]
function Form({ title, fields, save, close }: { title: string; fields: Field[]; save: (v: Record<string, string>) => void; close: () => void }) {
  const submit = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); save(Object.fromEntries(new FormData(e.currentTarget) as unknown as Iterable<[string, string]>)); close() }
  return <div className="fixed inset-0 z-10 bg-black/40 grid place-items-center p-4">
    <form onSubmit={submit} className="card w-full max-w-sm space-y-3">
      <div className="flex justify-between"><h2 className="h2">{title}</h2><button type="button" aria-label="Close" onClick={close}><X size={18} /></button></div>
      {fields.map(([n, label, type]) => <label key={n} className="block space-y-1"><span>{label}</span>
        {type === 'cat' ? <select name={n} className="inp">{cats.map(c => <option key={c}>{c}</option>)}</select>
          : <input name={n} type={type || 'text'} required={n === 'title'} defaultValue={type === 'date' ? day() : ''} className="inp" />}</label>)}
      <button className="btn w-full">Save</button>
    </form></div>
}

function Overview() {
  const { data: { goals, habits, plan, wins } } = useApp()
  const done = goals.filter(complete).length
  const today = plan.filter(p => p.date === day()).sort((a, b) => (a.time || '').localeCompare(b.time || ''))
  const stats = [['Active goals', goals.length - done, `${done} of ${goals.length} complete`, goals.length ? done / goals.length : 0, 'bg-lav'],
    ['Habit consistency', `${Math.round(consistency(habits) * 100)}%`, 'Last 7 days', consistency(habits), 'bg-ok'],
    ['Milestones reached', wins.length, 'Logged so far', Math.min(wins.length / 10, 1), 'bg-warn']] as const
  return <>
    <section className="card !p-0 overflow-hidden grid lg:grid-cols-2">
      <div className="p-8 space-y-4"><h1 className="text-5xl md:text-7xl font-extrabold tracking-tighter leading-[.95]">Make it<br />your year.</h1><p className="text-mute text-base">Your year. Your goals. Your journey.</p><Link to="/goals" className="inline-block bg-lime rounded-lg px-4 py-2 font-semibold">View your goals</Link></div>
      <svg viewBox="0 0 500 280" className="bg-lav w-full h-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        {Array.from({ length: 11 }, (_, i) => <ellipse key={i} cx={320 - i * 3} cy={120 + i * 3} rx={30 + i * 22} ry={20 + i * 14} transform="rotate(12 320 120)" fill="none" stroke="#171717" opacity=".25" />)}
        <path d="M70 225Q130 205 170 205T220 165T310 190T345 165T440 62" fill="none" stroke="#171717" strokeWidth="1.5" strokeDasharray="5 5" />
        <circle cx="70" cy="225" r="5" fill="none" stroke="#171717" /><circle cx="170" cy="205" r="5" fill="none" stroke="#171717" /><circle cx="440" cy="62" r="5" />
        <circle cx="345" cy="165" r="15" fill="#D5F078" stroke="#171717" /><path d="M337 165h16M345 157v16" stroke="#171717" />
        <rect x="362" y="177" width="92" height="20" rx="4" fill="#D5F078" /><text x="370" y="191" fontSize="10" className="font-mono">YOU ARE HERE</text>
      </svg>
    </section>
    <div className="flex justify-between items-end"><h2 className="h2">Year at a glance</h2><span className="meta">Week {getISOWeek(new Date())}</span></div>
    <div className="grid md:grid-cols-3 gap-4">{stats.map(([l, v, s, p, c]) => <div key={l} className="card space-y-3"><p className="meta">{l}</p><div className="flex justify-between items-end"><b className="text-4xl">{v}</b><span className="text-mute text-xs">{s}</span></div><Bar v={p} c={c} /></div>)}</div>
    <div className="grid lg:grid-cols-5 gap-4">
      <div className="card lg:col-span-3"><div className="flex justify-between"><h2 className="h2">Today’s plan</h2><Link to="/planner" className="font-semibold">Open planner</Link></div>
        {today.map(p => <div key={p.id} className="flex gap-3 items-center py-3 border-t border-line mt-1"><span className="meta w-12">{p.time}</span><span className="flex-1 font-medium">{p.title}</span><span className="tag">{p.category}</span></div>)}
        {!today.length && <Empty>Nothing planned today yet.</Empty>}</div>
      <div className="card lg:col-span-2 space-y-3"><div className="flex justify-between"><h2 className="h2">Habit pulse</h2><Link to="/habits" className="font-semibold">View habits</Link></div>
        {habits.map(h => <div key={h.id} className="flex items-center gap-1"><span className="flex-1">{h.name}</span>{week().map(d => <span key={iso(d)} className={`w-5 h-5 rounded ${h.dates.includes(iso(d)) ? 'bg-lime' : 'bg-bg'}`} />)}</div>)}
        <p className="text-mute border-t border-line pt-3">Best streak: {best(habits)} days</p></div>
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
    <Head title="Goals for 2027." sub="Set your direction, then take it one step at a time." badge={`${goals.filter(complete).length} of ${goals.length} complete`} />
    <div className="flex flex-wrap gap-2 justify-end"><h2 className="h2 mr-auto">Your goals</h2>{['All goals', 'In progress', 'Complete'].map(f => <button key={f} onClick={() => setFilter(f)} className={`rounded-lg border border-line px-3 py-1 ${f === filter ? 'bg-ink text-white' : 'bg-white'}`}>{f}</button>)}</div>
    <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-3">{list.map(x => <button key={x.id} onClick={() => setSel(x.id)} className={`card text-left flex flex-col gap-3 ${x.id === g?.id ? '!border-lav ring-1 ring-lav' : ''}`}><span className="tag self-start">{x.category || 'Goal'}</span><b className="text-base">{x.title}</b><span className="text-mute flex-1">{x.desc}</span><Bar v={progress(x)} c={complete(x) ? 'bg-ok' : 'bg-lav'} /><span className="text-xs text-mute">{x.steps.filter(s => s.done).length} of {x.steps.length} steps</span></button>)}</div>
    {!g && <Empty>No goals here. Use “New goal” to add one.</Empty>}
    {g && <div className="card"><div className="flex justify-between border-b border-line pb-3 mb-2"><h2 className="h2">{g.title}</h2><Del on={() => put({ goals: goals.filter(x => x.id !== g.id) })} /></div>
      {g.steps.map(s => <div key={s.id} className="flex items-center gap-3 py-1"><Tick label={s.text} on={s.done} click={() => edit({ ...g, steps: g.steps.map(x => x.id === s.id ? { ...x, done: !x.done } : x) })} /><span className="flex-1">{s.text}</span><span className="meta">{s.due && format(parseISO(s.due), 'MMM dd')}</span><Del on={() => edit({ ...g, steps: g.steps.filter(x => x.id !== s.id) })} /></div>)}
      <button className="font-semibold mt-3" onClick={() => setStep(true)}>Add a step</button></div>}
    {step && g && <Form title="Add a step" fields={[['title', 'Step'], ['due', 'Target date', 'date']]} close={() => setStep(false)} save={v => edit({ ...g, steps: [...g.steps, { id: uid(), text: v.title, due: v.due, done: false }] })} />}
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
    <Head title="Plan your day." sub="Make time for what moves you forward." badge={`${format(days[0], 'MMM d')} – ${format(days[6], 'MMM d')}`} />
    <div className="card space-y-3"><div className="flex gap-2 items-center"><h2 className="h2 mr-auto">{format(days[0], 'MMMM yyyy')}</h2><button aria-label="Previous week" onClick={() => move(-1)}><ChevronLeft /></button><button onClick={() => { setOff(0); setSel(day()) }}>Today</button><button aria-label="Next week" onClick={() => move(1)}><ChevronRight /></button></div>
      <div className="grid grid-cols-7 gap-1">{days.map(d => <button key={iso(d)} onClick={() => setSel(iso(d))} className={`rounded-lg border border-line p-2 text-left ${iso(d) === sel ? 'bg-lav2' : 'bg-bg'}`}><span className="meta block">{format(d, 'EEE')}</span><b className="text-base">{format(d, 'd')}</b></button>)}</div></div>
    <div className="grid lg:grid-cols-3 gap-4">
      <div className="card lg:col-span-2 space-y-2"><h2 className="h2">{format(parseISO(sel), 'EEEE, MMMM d')}</h2><p className="meta">{items.filter(i => i.done).length} of {items.length} complete</p>
        {items.map(i => <div key={i.id} className="flex items-center gap-3"><span className="meta w-12">{i.time}</span><div className="flex-1 flex items-center bg-lav2 rounded-lg p-3"><div className="flex-1"><b>{i.title}</b><p className="text-xs text-mute">{i.category}</p></div><Tick label={i.title} on={i.done} click={() => put({ plan: plan.map(p => p.id === i.id ? { ...p, done: !p.done } : p) })} /></div><Del on={() => put({ plan: plan.filter(p => p.id !== i.id) })} /></div>)}
        {!items.length && <Empty>No activities. Use “Add activity” to plan this day.</Empty>}</div>
      <div className="card !bg-lav2 space-y-3 self-start"><p className="meta">Next focus</p><h2 className="text-2xl font-bold">{next?.title ?? 'A little practice goes a long way.'}</h2></div>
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
    <Head title="Build your rhythm." sub="Small actions make the year you want." badge={`Best streak: ${best(habits)} days`} />
    <div className="grid sm:grid-cols-3 gap-3">{[['Consistency', `${Math.round(consistency(habits) * 100)}%`, 'bg-white'], ['Habits in rotation', habits.length, 'bg-lav2'], ['Check-ins this week', checks, 'bg-lime/40']].map(([l, v, c]) => <div key={l} className={`card ${c === 'bg-white' ? '' : `!${c}`}`}><p className="meta">{l}</p><b className="text-3xl">{v}</b></div>)}</div>
    <div className="card overflow-x-auto"><div className="flex gap-2"><h2 className="h2 mr-auto">Weekly check-ins</h2><button aria-label="Previous week" onClick={() => setOff(off - 1)}><ChevronLeft /></button><button aria-label="Next week" onClick={() => setOff(off + 1)}><ChevronRight /></button></div>
      <table className="w-full min-w-[560px] mt-3"><thead><tr className="meta"><th className="text-left">Habit</th>{days.map(d => <th key={iso(d)} className="py-2">{format(d, 'EEE d')}</th>)}<th>Streak</th><th /></tr></thead>
        <tbody>{habits.map(h => <tr key={h.id} className="border-t border-line text-center"><td className="text-left py-2"><b>{h.name}</b><p className="text-xs text-mute">{h.desc}</p></td>{days.map(d => { const k = iso(d), on = h.dates.includes(k); return <td key={k}><button aria-label={`${h.name} ${k}`} aria-pressed={on} disabled={k > day()} onClick={() => toggle(h, k)} className={`box mx-auto disabled:opacity-40 ${on ? (k === day() ? 'bg-lime' : 'bg-lav2') : 'bg-bg'}`}>{on && <Check size={14} />}</button></td> })}<td>{streak(h)} days</td><td><Del on={() => put({ habits: habits.filter(x => x.id !== h.id) })} /></td></tr>)}</tbody></table>
      {!habits.length && <Empty>No habits yet. Use “New habit” to start.</Empty>}</div>
    <div className="card !bg-lav2"><p className="meta">A note on consistency</p><b>Missing a day doesn’t erase the days you showed up.</b></div>
  </>
}

function Milestones() {
  const { data: { wins }, put } = useApp()
  const [cat, setCat] = useState('')
  const sorted = [...wins].sort((a, b) => b.date.localeCompare(a.date))
  const last = sorted[0]
  return <>
    <Head title="Notice the wins." sub="A record of what you did, not just what you planned." badge={`${wins.length} milestones`} />
    {last && <div className="rounded-2xl bg-ink text-white p-6 flex items-center gap-4"><div className="flex-1 space-y-2"><p className="meta !text-lime">Latest win / {format(parseISO(last.date), 'MMM dd, yyyy')}</p><h2 className="text-2xl font-bold">{last.title}</h2><p>{last.desc}</p></div><div className="w-16 h-16 rounded-xl bg-lime text-ink grid place-items-center"><Flag /></div></div>}
    <div className="flex justify-between"><h2 className="h2">The wins so far</h2><select aria-label="Category" className="rounded-lg border border-line px-2" value={cat} onChange={e => setCat(e.target.value)}><option value="">All categories</option>{cats.map(c => <option key={c}>{c}</option>)}</select></div>
    <div className="card">{sorted.filter(w => !cat || w.category === cat).map(w => <div key={w.id} className="flex gap-4 items-center py-3 border-b border-line last:border-0"><span className="meta w-14">{format(parseISO(w.date), 'MMM dd')}</span><div className="flex-1"><b>{w.title}</b><p className="text-mute text-xs">{w.desc}</p></div><span className="tag">{w.category}</span><Del on={() => put({ wins: wins.filter(x => x.id !== w.id) })} /></div>)}
      {!wins.length && <Empty>No wins logged yet. Use “Log a win”.</Empty>}</div>
  </>
}

function Reflections() {
  const { data: { notes }, put } = useApp()
  const cur = notes.find(n => n.date === day())
  const [text, setText] = useState(cur?.text ?? '')
  const [mood, setMood] = useState(cur?.mood ?? 'Steady')
  const [saved, setSaved] = useState(false)
  return <>
    <Head title="Look back, grow forward." sub="Make a little room to notice what’s changing." badge={`Week ${getISOWeek(new Date())}`} />
    <div className="grid lg:grid-cols-3 gap-4">
      <div className="card lg:col-span-2 space-y-3"><h2 className="h2">Weekly check-in</h2><p>How has this week felt so far?</p>
        <div className="flex flex-wrap gap-2">{['Restful', 'Steady', 'Energized', 'Heavy'].map(m => <button key={m} onClick={() => { setMood(m); setSaved(false) }} className={`rounded-lg border border-line px-3 py-1 ${m === mood ? 'bg-ink text-white' : ''}`}>{m}</button>)}</div>
        <textarea aria-label="What moved you forward?" placeholder="What moved you forward?" className="inp h-32 !bg-bg" value={text} onChange={e => { setText(e.target.value); setSaved(false) }} />
        <div className="flex justify-between items-center"><span className="text-mute text-xs">Saved only in this browser.</span><button className="btn" onClick={() => { if (!text.trim()) return; put({ notes: [...notes.filter(n => n.date !== day()), { date: day(), text, mood }] }); setSaved(true) }}>{saved ? 'Saved' : 'Save reflection'}</button></div></div>
      <div className="card !bg-lav2 self-start space-y-3"><p className="meta">Prompt of the week</p><h2 className="text-2xl font-bold">What felt easier this week than it did in January?</h2></div>
    </div>
    <h2 className="h2">Past reflections</h2>
    <div className="card">{[...notes].sort((a, b) => b.date.localeCompare(a.date)).map(n => <div key={n.date} className="flex gap-4 items-center py-3 border-b border-line last:border-0"><span className="meta w-14">{format(parseISO(n.date), 'MMM dd')}</span><p className="flex-1 whitespace-pre-wrap">{n.text}</p>{n.mood && <span className="tag">{n.mood}</span>}<Del on={() => put({ notes: notes.filter(x => x.date !== n.date) })} /></div>)}
      {!notes.length && <Empty>Your saved reflections will appear here.</Empty>}</div>
  </>
}

const pages = [['/', 'Overview', LayoutGrid, Overview], ['/goals', 'Goals', Target, Goals], ['/planner', 'Daily planner', Calendar, Planner], ['/habits', 'Habits', Zap, Habits], ['/milestones', 'Milestones', Flag, Milestones], ['/reflections', 'Reflections', BookText, Reflections]] as const

export default function App() {
  const { data, put } = useApp()
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const name = pages.find(p => p[0] === pathname)?.[1] ?? 'Overview'
  const item = (v: Record<string, string>): Item => ({ id: uid(), date: v.date, title: v.title, category: v.category, time: v.time, desc: v.desc })
  const title: Field = ['title', 'Title'], cat: Field = ['category', 'Category', 'cat'], desc: Field = ['desc', 'Description']
  const goal = { label: 'New goal', fields: [title, cat, desc], save: (v: Record<string, string>) => put({ goals: [...data.goals, { id: uid(), title: v.title, category: v.category, desc: v.desc, steps: [] }] }) }
  const actions: Record<string, typeof goal> = {
    '/goals': goal,
    '/planner': { label: 'Add activity', fields: [title, ['date', 'Date', 'date'], ['time', 'Time', 'time'], cat], save: v => put({ plan: [...data.plan, item(v)] }) },
    '/habits': { label: 'New habit', fields: [title, desc], save: v => put({ habits: [...data.habits, { id: uid(), name: v.title, desc: v.desc, dates: [] }] }) },
    '/milestones': { label: 'Log a win', fields: [title, ['date', 'Date', 'date'], cat, desc], save: v => put({ wins: [...data.wins, item(v)] }) },
  }
  const action = actions[pathname] ?? (pathname === '/' ? { ...goal, label: 'Quick add' } : null)
  const isEmpty = Object.values(data).every(a => !a.length)
  return <div className="md:flex min-h-screen">
    <aside className="bg-white border-b md:border-b-0 md:border-r border-line p-4 md:w-56 shrink-0 md:h-screen md:sticky md:top-0 flex flex-col gap-4">
      <div className="flex gap-3 items-center"><span className="w-9 h-9 rounded-lg bg-ink text-lime grid place-items-center"><Sparkle size={18} fill="currentColor" /></span><div><b>2027 LIFE MAP</b><p className="meta !text-[9px]">Personal planner</p></div></div>
      <nav className="flex md:flex-col gap-1 overflow-x-auto">{pages.map(([to, label, Icon]) => <NavLink key={to} to={to} end className={({ isActive }) => `flex gap-3 items-center whitespace-nowrap rounded-lg px-3 py-2.5 font-medium ${isActive ? 'bg-lav2' : 'text-mute'}`}><Icon size={16} />{label}</NavLink>)}</nav>
      <div className="hidden md:block mt-auto bg-bg rounded-xl p-3"><p className="meta !text-[9px]">The year of following through</p><p className="font-semibold mt-2">Your year. Your goals. Your journey.</p></div>
    </aside>
    <div className="flex-1 min-w-0">
      <header className="flex justify-between items-center gap-3 border-b border-line px-4 md:px-8 py-3"><span className="text-mute">My workspace / <b className="text-ink">{name}</b></span><span className="meta ml-auto hidden sm:block">{format(new Date(), 'EEE, MMM d, yyyy')}</span>{action && <button className="btn flex gap-2 items-center" onClick={() => setOpen(true)}><Plus size={16} />{action.label}</button>}</header>
      <main className="p-4 md:p-8 space-y-6 max-w-6xl">
        {isEmpty && <button className="underline" onClick={() => put(sample())}>Fill with example data</button>}
        <Routes>{pages.map(([to, , , Page]) => <Route key={to} path={to} element={<Page />} />)}</Routes>
      </main>
    </div>
    {open && action && <Form title={action.label} fields={action.fields} save={action.save} close={() => setOpen(false)} />}
  </div>
}
