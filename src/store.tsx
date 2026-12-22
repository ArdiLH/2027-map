import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { format, subDays } from 'date-fns'

export type Step = { id: string; text: string; done: boolean }
export type Goal = { id: string; title: string; steps: Step[] }
export type Habit = { id: string; name: string; dates: string[] }
export type Note = { date: string; text: string }
type Data = { goals: Goal[]; habits: Habit[]; notes: Note[] }

const KEY = 'life-map-2027'
const empty: Data = { goals: [], habits: [], notes: [] }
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
