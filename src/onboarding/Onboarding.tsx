import { useRef, useState } from 'react'
import { Moon, Sun } from 'lucide-react'
import Mascot from './Mascot'
import LoginCard from './LoginCard'
import { useTheme } from '../theme'
import './onboarding.css'

const Title = () => <header className="ob-title"><h1>Jadikan ini<br />Tahunmu</h1><p>Tahunmu, Tujuanmu, Perjalananmu</p></header>

export default function Onboarding() {
  const [slide, setSlide] = useState(0)
  const { theme, toggle } = useTheme()
  const start = useRef<{ x: number; y: number } | null>(null)
  const go = (n: number) => setSlide(Math.max(0, Math.min(2, n)))

  return <div className="ob"
    onTouchStart={e => { start.current = { x: e.touches[0].clientX, y: e.touches[0].clientY } }}
    onTouchEnd={e => {
      if (!start.current) return
      const dx = e.changedTouches[0].clientX - start.current.x, dy = e.changedTouches[0].clientY - start.current.y
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) go(slide + (dx < 0 ? 1 : -1))
      start.current = null
    }}>
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,600;12..96,800&display=swap" />
    <button
      type="button"
      onClick={toggle}
      aria-label={theme === 'dark' ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
      className="ob-theme"
    >
      {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
    </button>
    <div className="ob-track" style={{ transform: `translateX(-${slide * 100}%)` }}>
      <section className={`ob-slide ob-welcome ${slide === 0 ? 'on' : ''}`} onClick={() => go(1)}>
        <Title />
        <button className="ob-btn ob-orange" onClick={() => go(1)}>Lanjut →</button>
        <Mascot pose="welcome" className="ob-big" />
      </section>
      <section className={`ob-slide ob-journey ${slide === 1 ? 'on' : ''}`}>
        <Title />
        <Mascot pose="wave" className="ob-stand" />
        <button className="ob-btn ob-orange" onClick={() => go(2)}>Mulai Perjalananmu</button>
      </section>
      <section className={`ob-slide ob-login ${slide === 2 ? 'on' : ''}`}>
        <Mascot pose="login" className="ob-peek" />
        <LoginCard />
      </section>
    </div>
    <nav className="ob-dots" aria-label="Slide">{['Sambutan', 'Mulai', 'Masuk'].map((n, i) =>
      <button key={n} aria-label={n} aria-current={i === slide} onClick={() => go(i)} />)}</nav>
  </div>
}