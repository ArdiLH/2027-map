import { useState } from 'react'
import { Goal, progress } from './store'

type Props = {
  goals: Goal[]
  selectedId?: string
  onSelect?: (id: string) => void
  translateCategory: (cat: string) => string
}

export default function GoalsChart({ goals, selectedId, onSelect, translateCategory }: Props) {
  const [mode, setMode] = useState<'goal' | 'category'>('goal')

  const totalSteps = goals.reduce((acc, g) => acc + g.steps.length, 0)
  const doneSteps = goals.reduce((acc, g) => acc + g.steps.filter(s => s.done).length, 0)
  const avgGoalPct = goals.length
    ? Math.round((goals.reduce((acc, g) => acc + progress(g), 0) / goals.length) * 100)
    : 0
  const overallPct = totalSteps ? Math.round((doneSteps / totalSteps) * 100) : avgGoalPct

  const completedGoals = goals.filter(g => g.steps.length > 0 && progress(g) === 1).length
  const activeGoals = goals.filter(g => progress(g) > 0 && !(g.steps.length > 0 && progress(g) === 1)).length
  const notStartedGoals = goals.length - completedGoals - activeGoals

  const radius = 44
  const circumference = 2 * Math.PI * radius
  const dashOffset = circumference * (1 - overallPct / 100)

  const categoryMap = goals.reduce<Record<string, { sum: number; count: number }>>((acc, g) => {
    const key = g.category || 'Goal'
    if (!acc[key]) acc[key] = { sum: 0, count: 0 }
    acc[key].sum += progress(g)
    acc[key].count += 1
    return acc
  }, {})

  const categoryRows = Object.entries(categoryMap).map(([key, v]) => ({
    key,
    label: translateCategory(key),
    pct: Math.round((v.sum / v.count) * 100),
    count: v.count,
  }))

  if (!goals.length) {
    return (
      <section className="card bg-cream/40 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <p className="meta">Grafik target tahunan</p>
          <h2 className="h2 mt-1">Progres Target 2027</h2>
          <p className="text-mute mt-1">Tambahkan target pertamamu untuk melihat visualisasi progres tahunan.</p>
        </div>
        <div className="w-20 h-20 rounded-full border-4 border-dashed border-line grid place-items-center text-mute font-mono text-xs">
          0%
        </div>
      </section>
    )
  }

  return (
    <section className="card space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="meta">Grafik target tahunan</p>
          <h2 className="h2">Progres Target 2027</h2>
        </div>
        <div className="inline-flex rounded-xl border border-line bg-bg p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setMode('goal')}
            className={`rounded-lg px-3 py-1 transition ${mode === 'goal' ? 'bg-ink text-bg' : 'text-mute hover:text-ink'}`}
          >
            Per Target
          </button>
          <button
            type="button"
            onClick={() => setMode('category')}
            className={`rounded-lg px-3 py-1 transition ${mode === 'category' ? 'bg-ink text-bg' : 'text-mute hover:text-ink'}`}
          >
            Per Kategori
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-center">
        {/* Donut Chart: Ringkasan Progres Keseluruhan */}
        <div className="lg:col-span-4 flex sm:flex-row lg:flex-col xl:flex-row items-center gap-5 bg-bg rounded-2xl border border-line p-4">
          <div className="relative w-28 h-28 shrink-0">
            <svg viewBox="0 0 112 112" className="w-full h-full -rotate-90" aria-label={`Progres keseluruhan ${overallPct}%`}>
              <circle cx="56" cy="56" r={radius} fill="none" stroke="rgb(var(--c-line))" strokeWidth="12" />
              <circle
                cx="56"
                cy="56"
                r={radius}
                fill="none"
                stroke={overallPct === 100 ? '#68B684' : '#FF993F'}
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                className="transition-all duration-500"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-extrabold tracking-tight">{overallPct}%</span>
              <span className="text-[10px] font-mono uppercase text-mute">Tercapai</span>
            </div>
          </div>

          <div className="space-y-2 text-xs flex-1 w-full">
            <p className="font-semibold text-ink">
              {doneSteps} dari {totalSteps} langkah selesai
            </p>
            <div className="space-y-1.5 text-mute">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2"><i className="w-2.5 h-2.5 rounded-full bg-ok inline-block" />Selesai</span>
                <b className="text-ink">{completedGoals}</b>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2"><i className="w-2.5 h-2.5 rounded-full bg-orange inline-block" />Berjalan</span>
                <b className="text-ink">{activeGoals}</b>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2"><i className="w-2.5 h-2.5 rounded-full bg-line inline-block" />Belum mulai</span>
                <b className="text-ink">{notStartedGoals}</b>
              </div>
            </div>
          </div>
        </div>

        {/* Bar Chart: Progres per Target atau per Kategori */}
        <div className="lg:col-span-8 space-y-3">
          {mode === 'goal' ? (
            <div className="space-y-2.5">
              {goals.map(goal => {
                const pct = Math.round(progress(goal) * 100)
                const done = goal.steps.filter(s => s.done).length
                const isComplete = goal.steps.length > 0 && pct === 100
                const isSelected = goal.id === selectedId
                return (
                  <button
                    key={goal.id}
                    type="button"
                    onClick={() => onSelect?.(goal.id)}
                    className={`w-full text-left rounded-xl p-2 -mx-2 transition ${isSelected ? 'bg-cream/80' : 'hover:bg-bg'}`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs mb-1">
                      <span className="font-semibold truncate">{goal.title}</span>
                      <span className="font-mono text-mute shrink-0">
                        {done}/{goal.steps.length} • <b className="text-ink">{pct}%</b>
                      </span>
                    </div>
                    <div className="h-3 w-full rounded-full bg-bg border border-line/70 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${isComplete ? 'bg-ok' : 'bg-orange'}`}
                        style={{ width: `${Math.max(pct, pct > 0 ? 4 : 0)}%` }}
                      />
                    </div>
                  </button>
                )
              })}
            </div>
          ) : (
            <div className="space-y-3">
              {categoryRows.map(row => (
                <div key={row.key} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold">{row.label} <span className="text-mute font-normal">({row.count} target)</span></span>
                    <span className="font-mono font-bold">{row.pct}%</span>
                  </div>
                  <div className="h-3.5 w-full rounded-full bg-bg border border-line/70 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-orange to-gold transition-all duration-500"
                      style={{ width: `${Math.max(row.pct, row.pct > 0 ? 4 : 0)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="flex justify-between text-[10px] font-mono text-mute pt-1 border-t border-line">
            <span>0%</span>
            <span>25%</span>
            <span>50%</span>
            <span>75%</span>
            <span>100%</span>
          </div>
        </div>
      </div>
    </section>
  )
}
