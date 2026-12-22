import { FormEvent, useState } from 'react'
import { NavLink, Route, Routes } from 'react-router-dom'
import { Check, Flame, Home, ListChecks, NotebookPen, Target, Trash2 } from 'lucide-react'
import { day, progress, streak, uid, useApp, Goal } from './store'

function Add({ hint, onAdd }: { hint: string; onAdd: (v: string) => void }) {
  const [v, setV] = useState('')
  const submit = (e: FormEvent) => { e.preventDefault(); if (v.trim()) { onAdd(v.trim()); setV('') } }
  return <form onSubmit={submit} className="flex gap-2"><input className="inp" value={v} onChange={e => setV(e.target.value)} placeholder={hint} /><button className="btn">Tambah</button></form>
}
const Bar = ({ v }: { v: number }) => <div className="h-2 rounded-full bg-lav2"><div className="h-2 rounded-full bg-lav" style={{ width: `${v * 100}%` }} /></div>
const Del = ({ on }: { on: () => void }) => <button aria-label="Hapus" className="text-mute" onClick={() => confirm('Hapus?') && on()}><Trash2 size={16} /></button>

function Dashboard() {
  const { data: { goals, habits } } = useApp()
  const year = goals.length ? goals.reduce((a, g) => a + progress(g), 0) / goals.length : 0
  const week = Array.from({ length: 7 }, (_, i) => day(i))
  const hits = habits.reduce((a, h) => a + h.dates.filter(d => week.includes(d)).length, 0)
  const cons = habits.length ? hits / (habits.length * 7) : 0
  return <>
    <div className="card bg-lime space-y-2"><p>Progres tahunan</p><p className="text-4xl font-extrabold">{Math.round(year * 100)}%</p><Bar v={year} /></div>
    <div className="card space-y-2"><p>Konsistensi 7 hari</p><p className="text-4xl font-extrabold">{Math.round(cons * 100)}%</p><Bar v={cons} /></div>
  </>
}

function Goals() {
  const { data: { goals }, put } = useApp()
  const edit = (g: Goal) => put({ goals: goals.map(x => x.id === g.id ? g : x) })
  return <>
    <Add hint="Tujuan baru" onAdd={title => put({ goals: [...goals, { id: uid(), title, steps: [] }] })} />
    {goals.map(g => <div key={g.id} className="card space-y-3">
      <div className="flex justify-between gap-2"><b>{g.title}</b><Del on={() => put({ goals: goals.filter(x => x.id !== g.id) })} /></div>
      <Bar v={progress(g)} />
      {g.steps.map(s => <div key={s.id} className="flex items-center gap-2">
        <label className="flex flex-1 gap-2"><input type="checkbox" checked={s.done} onChange={() => edit({ ...g, steps: g.steps.map(x => x.id === s.id ? { ...x, done: !x.done } : x) })} /><span className={s.done ? 'line-through text-mute' : ''}>{s.text}</span></label>
        <Del on={() => edit({ ...g, steps: g.steps.filter(x => x.id !== s.id) })} />
      </div>)}
      <Add hint="Langkah" onAdd={text => edit({ ...g, steps: [...g.steps, { id: uid(), text, done: false }] })} />
    </div>)}
  </>
}

function Habits() {
  const { data: { habits }, put } = useApp()
  const today = day()
  return <>
    <Add hint="Kebiasaan baru" onAdd={name => put({ habits: [...habits, { id: uid(), name, dates: [] }] })} />
    {habits.map(h => { const on = h.dates.includes(today); return <div key={h.id} className="card flex items-center gap-3">
      <button aria-label="Centang hari ini" className={`rounded-full border p-2 ${on ? 'bg-ok text-white' : 'text-mute'}`} onClick={() => put({ habits: habits.map(x => x.id === h.id ? { ...x, dates: on ? x.dates.filter(d => d !== today) : [...x.dates, today] } : x) })}><Check size={18} /></button>
      <b className="flex-1">{h.name}</b><span className="flex items-center gap-1"><Flame size={16} />{streak(h)}</span>
      <Del on={() => put({ habits: habits.filter(x => x.id !== h.id) })} />
    </div> })}
  </>
}

function Journal() {
  const { data: { notes }, put } = useApp()
  const [date, setDate] = useState(day())
  const text = notes.find(n => n.date === date)?.text ?? ''
  return <>
    <input type="date" className="inp w-full" value={date} onChange={e => e.target.value && setDate(e.target.value)} />
    <textarea className="card w-full h-64" placeholder="Tulis jurnal…" value={text} onChange={e => put({ notes: [...notes.filter(n => n.date !== date), { date, text: e.target.value }] })} />
  </>
}

const pages = [['/', 'Beranda', Home, Dashboard], ['/tujuan', 'Tujuan', Target, Goals], ['/kebiasaan', 'Kebiasaan', ListChecks, Habits], ['/jurnal', 'Jurnal', NotebookPen, Journal]] as const

export default function App() {
  return <div className="max-w-xl mx-auto p-4 space-y-4">
    <h1 className="text-2xl font-extrabold">2027 LIFE MAP</h1>
    <nav className="flex gap-1">{pages.map(([to, label, Icon]) => <NavLink key={to} to={to} end className={({ isActive }) => `flex-1 flex flex-col items-center rounded-xl py-2 text-xs ${isActive ? 'bg-lav font-semibold' : 'text-mute'}`}><Icon size={18} />{label}</NavLink>)}</nav>
    <Routes>{pages.map(([to, , , Page]) => <Route key={to} path={to} element={<Page />} />)}</Routes>
  </div>
}
