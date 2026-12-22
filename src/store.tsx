import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { format, subDays } from 'date-fns'

export type Step = { id: string; text: string; done: boolean; due?: string }
export type Goal = { id: string; title: string; steps: Step[]; category?: string; desc?: string }
export type Habit = { id: string; name: string; desc?: string; dates: string[] }
export type Note = { date: string; text: string; mood?: string }
export type Item = { id: string; date: string; title: string; category: string; time?: string; desc?: string; done?: boolean }
type Data = { goals: Goal[]; habits: Habit[]; notes: Note[]; plan: Item[]; wins: Item[] }

const KEY = 'life-map-2027'
const empty: Data = { goals: [], habits: [], notes: [], plan: [], wins: [] }
const load = (): Data => {
  try { return { ...empty, ...JSON.parse(localStorage.getItem(KEY) || '{}') } } catch { return empty }
}

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
export const day = (ago = 0) => format(subDays(new Date(), ago), 'yyyy-MM-dd')
export const progress = (g: Goal) => g.steps.length ? g.steps.filter(s => s.done).length / g.steps.length : 0
export const streak = (h: Habit) => {
  let i = h.dates.includes(day()) ? 0 : 1, n = 0
  while (h.dates.includes(day(i++))) n++
  return n
}

const Ctx = createContext<{ data: Data; put: (p: Partial<Data>) => void }>(null!)
export const useApp = () => useContext(Ctx)
export function Provider({ children }: { children: ReactNode }) {
  const [data, setData] = useState(load)
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(data)) } catch { /* penyimpanan penuh/diblokir */ } }, [data])
  return <Ctx.Provider value={{ data, put: p => setData(d => ({ ...d, ...p })) }}>{children}</Ctx.Provider>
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
