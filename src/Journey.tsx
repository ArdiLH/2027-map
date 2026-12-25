import { useEffect, useRef, useState } from 'react'
import { parseISO } from 'date-fns'
import { progress, useApp } from './store'
import { useScrollProgress } from './fx'

const PATH = 'M60 240C120 190 170 250 230 190S300 90 360 140S450 120 540 50'

/** Bagian menempel: parallax peta + kartu kuartal yang bergeser horizontal */
export default function Journey() {
  const { data: { goals, wins, plan } } = useApp()
  const [ref, p] = useScrollProgress<HTMLElement>()
  const path = useRef<SVGPathElement>(null)
  const [pos, setPos] = useState({ x: 60, y: 240 })
  const year = goals.length ? goals.reduce((a, g) => a + progress(g), 0) / goals.length : 0

  useEffect(() => {
    const el = path.current
    if (el) { const pt = el.getPointAtLength(el.getTotalLength() * year * p); setPos({ x: pt.x, y: pt.y }) }
  }, [p, year])

  const inQ = (date: string | undefined, q: number) => !!date && Math.floor(parseISO(date).getMonth() / 3) === q
  return <section ref={ref} className="fx-journey">
    <div className="fx-pin space-y-4">
      <div className="flex justify-between items-end gap-2"><h2 className="h2">Perjalanan tahunmu</h2><span className="meta">{Math.round(year * p * 100)}% ditempuh</span></div>
      <div className="card !p-0 overflow-hidden">
        <svg viewBox="0 0 600 300" className="block w-full max-h-[42vh] bg-gradient-to-br from-cream via-gold/50 to-orange/60" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <g style={{ transform: `translate(${-p * 30}px,${p * 14}px)` }} opacity=".18" fill="none" stroke="#171412">
            {Array.from({ length: 12 }, (_, i) => <ellipse key={i} cx="420" cy="110" rx={30 + i * 28} ry={18 + i * 17} />)}
          </g>
          <g style={{ transform: `translate(${p * 36}px,${-p * 20}px)` }} fill="#fff" opacity=".35"><circle cx="80" cy="70" r="34" /><circle cx="470" cy="250" r="54" /></g>
          <path ref={path} d={PATH} fill="none" stroke="#171412" strokeWidth="2" strokeDasharray="6 7" opacity=".55" />
          <path d={PATH} fill="none" stroke="#171412" strokeWidth="4" strokeLinecap="round" pathLength="100" strokeDasharray={`${year * p * 100} 100`} opacity={year * p ? 1 : 0} />
          <image href={`${import.meta.env.BASE_URL}logo.svg`} x={pos.x - 28} y={pos.y - 28} width="56" height="56" />
        </svg>
      </div>
      <div className="fx-window">
        <div className="fx-track" style={{ '--p': p } as React.CSSProperties}>
          {['Jan – Mar', 'Apr – Jun', 'Jul – Sep', 'Okt – Des'].map((months, q) => <article key={months} className="card fx-quarter space-y-2">
            <p className="meta">Kuartal {q + 1}</p><b className="block text-2xl font-display">{months}</b>
            <p className="text-mute">{goals.filter(g => inQ(g.endDate, q)).length} target tujuan · {plan.filter(x => inQ(x.date, q)).length} rencana · {wins.filter(x => inQ(x.date, q)).length} pencapaian</p>
          </article>)}
        </div>
      </div>
    </div>
  </section>
}