import { useEffect, useState } from 'react'
import { Coffee, X } from 'lucide-react'
import Leo from './onboarding/Leo'
import './onboarding/onboarding.css'

const REKENING = '6801178160'
// Isi nama pemilik rekening agar pengirim bisa mencocokkan, contoh: 'Budi Santoso'
const ATAS_NAMA = ''
const KEY = 'leovia-support-seen'

export default function Support({ active }: { active: boolean }) {
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState('')

  const copy = async () => {
    try { await navigator.clipboard.writeText(REKENING); setCopied('Tersalin ✓') }
    catch { setCopied('Gagal, salin manual') }
    setTimeout(() => setCopied(''), 2000)
  }

  // Muncul sendiri sekali, setelah 1 menit memakai aplikasi (maksimal tiap 14 hari)
  useEffect(() => {
    if (!active) return
    const t = setTimeout(() => {
      try {
        if (Date.now() - Number(localStorage.getItem(KEY) || 0) < 14 * 864e5) return
        localStorage.setItem(KEY, String(Date.now()))
        setOpen(true)
      } catch { /* penyimpanan diblokir: jangan tampilkan otomatis */ }
    }, 60_000)
    return () => clearTimeout(t)
  }, [active])

  useEffect(() => {
    if (!open) return
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    addEventListener('keydown', esc)
    return () => removeEventListener('keydown', esc)
  }, [open])

  return <>
    <button type="button" onClick={() => setOpen(true)} className="fixed bottom-4 right-4 z-30 flex items-center gap-2 rounded-full bg-orange px-4 py-3 font-bold text-[#171412] shadow-lg transition hover:-translate-y-1 active:scale-95"><Coffee size={18} />Traktir Kopi</button>
    {open && <div className="fixed inset-0 z-40 grid place-items-center bg-black/50 p-4" onClick={() => setOpen(false)}>
      <div role="dialog" aria-modal="true" aria-label="Traktir Kopi" onClick={e => e.stopPropagation()} className="card support-pop relative w-full max-w-xs max-h-[90vh] overflow-y-auto text-center space-y-3">
        <button type="button" aria-label="Tutup" onClick={() => setOpen(false)} className="absolute right-3 top-3 z-10"><X size={18} /></button>
        <Leo className="w-32 mx-auto" />
        <h2 className="text-xl font-extrabold">Traktir Lio Kopi ☕</h2>
        <p className="text-mute">Jika merasa aplikasi ini berguna, traktir kami kopi. Terima kasih!</p>
        <div className="rounded-xl border border-line bg-cream p-3">
          <p className="meta">Bank BCA</p>
          <p className="text-2xl font-extrabold tracking-wider select-all">{REKENING}</p>
          {ATAS_NAMA && <p className="text-mute">a.n. {ATAS_NAMA}</p>}
        </div>
        <button type="button" className="btn w-full" onClick={copy}><span role="status">{copied || 'Salin nomor rekening'}</span></button>
      </div>
    </div>}
  </>
}