import { ChangeEvent } from 'react'
import { Download, Upload } from 'lucide-react'
import { day, useApp } from './store'
import { useUI } from './ui'

const KEYS = ['goals', 'habits', 'notes', 'plan', 'wins'] as const
const isDate = (v: unknown) => typeof v === 'string' && /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(v)

// Tolak file yang bentuknya salah agar aplikasi tidak rusak
function valid(d: any) {
  return !!d && KEYS.every(k => Array.isArray(d[k]) && d[k].every((x: any) => x && typeof x === 'object'))
    && d.goals.every((g: any) => typeof g.title === 'string' && Array.isArray(g.steps) && g.steps.every((s: any) => s && typeof s.text === 'string' && (!s.due || isDate(s.due))))
    && d.habits.every((h: any) => typeof h.name === 'string' && Array.isArray(h.dates))
    && [...d.notes, ...d.plan, ...d.wins].every((x: any) => isDate(x.date))
    && (d.profile === undefined || (typeof d.profile === 'object' && d.profile !== null))
}

export default function Backup() {
  const { data, put } = useApp()
  const { confirm, notify } = useUI()

  const exportData = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify({ app: 'LEOVIA', version: 1, data }, null, 2)], { type: 'application/json' }))
    const a = Object.assign(document.createElement('a'), { href: url, download: `leovia-backup-${day()}.json` })
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    notify('Cadangan diunduh.')
  }

  const importData = async (e: ChangeEvent<HTMLInputElement>) => {
    const input = e.target, file = input.files?.[0]
    if (!file) return
    try {
      if (file.size > 5_000_000) throw new Error()
      const d = JSON.parse(await file.text()).data
      if (!valid(d)) throw new Error()
      const ok = await confirm({ title: 'Ganti semua data?', message: `Data sekarang akan diganti: ${d.goals.length} tujuan, ${d.habits.length} kebiasaan, ${d.plan.length} rencana, ${d.wins.length} pencapaian, ${d.notes.length} refleksi. Ekspor dulu kalau data lama masih dibutuhkan.`, confirmLabel: 'Ganti', danger: true })
      if (ok) { put({ goals: d.goals, habits: d.habits, notes: d.notes, plan: d.plan, wins: d.wins, profile: d.profile }); notify('Data berhasil diimpor. Muat ulang untuk memperbarui isian profil.') }
    } catch {
      notify('File tidak bisa dibaca. Pilih cadangan LEOVIA (.json).', 'err')
    } finally { input.value = '' }
  }

  const style = 'inline-flex items-center gap-2 rounded-xl border border-line bg-cream px-4 py-2 font-semibold hover:border-orange transition cursor-pointer'
  return <section className="card space-y-3 lg:col-span-12">
    <h2 className="h2">Cadangan data</h2>
    <p className="text-mute">Simpan semua tujuan, rencana, kebiasaan, pencapaian, refleksi, dan profil ke satu file, atau pulihkan dari file itu.</p>
    <div className="flex flex-wrap gap-2">
      <button type="button" className={style} onClick={exportData}><Download size={16} />Ekspor</button>
      <label className={style}><Upload size={16} />Impor<input type="file" accept="application/json,.json" className="sr-only" onChange={importData} /></label>
    </div>
  </section>
}