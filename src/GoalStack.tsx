import { ReactNode, useState } from 'react'
import { Goal, progress } from './store'
import { Ring } from './fx'

const tint: Record<string, string> = { Health: '#69b883', Learning: '#8b7cf0', Creativity: '#ff7aa2', Money: '#e5b93c', Reflection: '#4fb0d8' }

type Props = { goals: Goal[]; label: (c: string) => string; range: (g: Goal) => string | undefined | null; actions: (g: Goal) => ReactNode; steps: (g: Goal, celebrate: () => void) => ReactNode }

/** Kartu tujuan yang menumpuk saat digulir */
export default function GoalStack({ goals, label, range, actions, steps }: Props) {
  const [party, setParty] = useState('')
  const celebrate = (id: string) => { setParty(id); setTimeout(() => setParty(''), 1400) }
  return <div className="space-y-6">
    {goals.map((g, i) => <article key={g.id} id={`goal-${g.id}`} className="card fx-stack" style={{ '--i': Math.min(i, 5), '--c': tint[g.category || ''] || '#ff993f' } as React.CSSProperties}>
      <header className="flex gap-4 items-center">
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap gap-2 items-center"><span className="tag">{label(g.category || 'Goal')}</span><span className="meta">{range(g)}</span></div>
          <h3 className="text-2xl md:text-3xl font-display font-extrabold mt-2 break-words">{g.title}</h3>
          <p className="text-mute">{g.desc}</p>
        </div>
        <Ring v={progress(g)} />
      </header>
      <div className="flex justify-end gap-1">{actions(g)}</div>
      <div className="fx-steps border-t border-line pt-2">{steps(g, () => celebrate(g.id))}</div>
      {party === g.id && <div className="fx-confetti" aria-hidden="true">{Array.from({ length: 24 }, (_, k) => <i key={k} style={{ left: `${(k * 37) % 100}%`, animationDelay: `${(k % 6) * 60}ms`, background: ['#ff993f', '#d9f27c', '#8b7cf0', '#ff7aa2'][k % 4] }} />)}</div>}
    </article>)}
  </div>
}