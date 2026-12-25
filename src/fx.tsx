import { useEffect, useRef, useState } from 'react'

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** 0..1: seberapa jauh bagian ini sudah digulir */
export function useScrollProgress<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [p, setP] = useState(0)
  useEffect(() => {
    let frame = 0
    const update = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const r = ref.current?.getBoundingClientRect()
        if (!r) return
        const sticky = r.height > innerHeight * 1.2
        const v = sticky ? -r.top / (r.height - innerHeight) : (innerHeight - r.top) / (innerHeight * .8)
        setP(still() ? 1 : Math.max(0, Math.min(1, v)))
      })
    }
    update()
    addEventListener('scroll', update, { passive: true }); addEventListener('resize', update)
    return () => { cancelAnimationFrame(frame); removeEventListener('scroll', update); removeEventListener('resize', update) }
  }, [])
  return [ref, p] as const
}

export function CountUp({ to, suffix = '' }: { to: number; suffix?: string }) {
  const [v, setV] = useState(0)
  useEffect(() => {
    if (still()) return setV(to)
    let frame = 0
    const start = performance.now()
    const tick = (now: number) => {
      const k = Math.max(0, Math.min(1, (now - start) / 900))
      setV(Math.round(to * (1 - (1 - k) ** 3)))
      if (k < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [to])
  return <>{v}{suffix}</>
}

export function Ring({ v }: { v: number }) {
  return <svg viewBox="0 0 80 80" className="w-20 h-20 shrink-0" role="img" aria-label={`${Math.round(v * 100)}%`}>
    <circle cx="40" cy="40" r="33" fill="none" strokeWidth="9" className="stroke-line" />
    <circle cx="40" cy="40" r="33" fill="none" strokeWidth="9" strokeLinecap="round" pathLength="100" strokeDasharray={`${v * 100} 100`} transform="rotate(-90 40 40)" className={`fx-ring ${v === 1 ? 'stroke-ok' : 'stroke-orange'}`} opacity={v ? 1 : 0} />
    <text x="40" y="45" textAnchor="middle" fontSize="16" fontWeight="800" fill="currentColor">{Math.round(v * 100)}%</text>
  </svg>
}