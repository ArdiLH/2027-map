import { useEffect, useRef, useState } from 'react'

/* Animasi maskot: public/mascot/mascot.webp. lion.png tampil selama webp dimuat. */
const folder = `${import.meta.env.BASE_URL}mascot/`
export type Pose = 'welcome' | 'login' | 'wave'

export default function Mascot({ pose, className = '' }: { pose: Pose; className?: string }) {
  // Slide login punya karakter sendiri
  const anim = pose === 'login' ? 'login.webp' : 'mascot.webp'
  const still = pose === 'login' ? 'login.png' : 'lion.png'
  const [gif, setGif] = useState(false)
  const look = useRef<HTMLDivElement>(null)

  // Ukur posisi singa di dalam gambar, agar ruang kosong di GIF tidak membuatnya kecil
  const measure = (img: HTMLImageElement) => {
    const w = 200, h = Math.round(200 * img.naturalHeight / img.naturalWidth)
    const c = Object.assign(document.createElement('canvas'), { width: w, height: h })
    const ctx = c.getContext('2d')!
    ctx.drawImage(img, 0, 0, w, h)
    const d = ctx.getImageData(0, 0, w, h).data
    let x1 = w, x2 = 0, y1 = h
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 40 || (d[i] > 240 && d[i + 1] > 240 && d[i + 2] > 240)) continue
      const x = (i / 4) % w, y = Math.floor(i / 4 / w)
      x1 = Math.min(x1, x); x2 = Math.max(x2, x); y1 = Math.min(y1, y)
    }
    if (x2 <= x1) return
    const box = img.closest<HTMLElement>('.ob-mascot')!
    box.style.setProperty('--w', String(w / (x2 - x1)))
    box.style.setProperty('--x', String((x1 + x2) / 2 / w))
    box.style.setProperty('--y', String(y1 / w))
  }

  useEffect(() => {
    const img = new Image()
    img.onload = () => setGif(true)
    img.src = `${folder}${anim}`
    return () => { img.onload = null }
  }, [anim])

  // Menengok ringan ke arah kursor (hanya mouse, bukan sentuhan)
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let frame = 0
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5
        if (look.current) look.current.style.transform = `translate(${x * 16}px,${y * 10}px) rotate(${x * 6}deg)`
      })
    }
    addEventListener('pointermove', move)
    return () => { removeEventListener('pointermove', move); cancelAnimationFrame(frame) }
  }, [])

  return <div className={`ob-mascot ${className}`}>
    <div ref={look} className="ob-look"><img className="ob-float" src={`${folder}${gif ? anim : still}`} alt="LIONBYTE, maskot singa berkepala komputer" draggable={false} onLoad={e => measure(e.currentTarget)} /></div>
  </div>
}
