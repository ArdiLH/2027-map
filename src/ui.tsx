import { createContext, ReactNode, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { AlertTriangle, Check, CheckCircle2, ChevronDown, Info, X } from 'lucide-react'

type ToastKind = 'ok' | 'err' | 'info'
type ToastItem = { id: number; text: string; kind: ToastKind }

type ConfirmOpts = {
  title: string
  message: string
  confirmLabel?: string
  cancelLabel?: string
  danger?: boolean
}

type UICtxType = {
  notify: (text: string, kind?: ToastKind) => void
  confirm: (opts: ConfirmOpts) => Promise<boolean>
}

const UICtx = createContext<UICtxType>(null!)
export const useUI = () => useContext(UICtx)

export function UIProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const [dialog, setDialog] = useState<(ConfirmOpts & { resolve: (v: boolean) => void }) | null>(null)
  const nextId = useRef(1)

  const notify = useCallback((text: string, kind: ToastKind = 'ok') => {
    const id = nextId.current++
    setToasts(t => [...t, { id, text, kind }])
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3200)
  }, [])

  const confirm = useCallback((opts: ConfirmOpts) => {
    return new Promise<boolean>(resolve => {
      setDialog({ ...opts, resolve })
    })
  }, [])

  const closeDialog = (val: boolean) => {
    dialog?.resolve(val)
    setDialog(null)
  }

  return (
    <UICtx.Provider value={{ notify, confirm }}>
      {children}

      {/* Modern Toast Stack */}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-xs w-full pointer-events-none px-4 sm:px-0">
        {toasts.map(t => (
          <div
            key={t.id}
            role="status"
            className="pointer-events-auto flex items-center gap-2.5 rounded-2xl border border-line bg-card/95 backdrop-blur-md px-4 py-3 shadow-lg text-sm font-medium text-ink"
          >
            {t.kind === 'ok' && <CheckCircle2 size={17} className="text-ok shrink-0" />}
            {t.kind === 'err' && <AlertTriangle size={17} className="text-red-500 shrink-0" />}
            {t.kind === 'info' && <Info size={17} className="text-orange shrink-0" />}
            <span className="flex-1">{t.text}</span>
            <button
              type="button"
              aria-label="Tutup notifikasi"
              onClick={() => setToasts(list => list.filter(x => x.id !== t.id))}
              className="text-mute hover:text-ink transition"
            >
              <X size={14} />
            </button>
          </div>
        ))}
      </div>

      {/* Modern Confirm Modal */}
      {dialog && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] grid place-items-center p-4"
          onClick={() => closeDialog(false)}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            onClick={e => e.stopPropagation()}
            className="card w-full max-w-sm space-y-4 shadow-2xl"
          >
            <div className="flex items-start gap-3">
              <span className={`w-10 h-10 rounded-xl grid place-items-center shrink-0 ${dialog.danger ? 'bg-red-500/15 text-red-500' : 'bg-cream text-orange'}`}>
                <AlertTriangle size={18} />
              </span>
              <div className="space-y-1 flex-1">
                <h2 className="h2 text-lg">{dialog.title}</h2>
                <p className="text-mute text-sm leading-relaxed">{dialog.message}</p>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => closeDialog(false)}
                className="rounded-xl border border-line bg-bg px-4 py-2 font-semibold text-ink hover:bg-cream transition"
              >
                {dialog.cancelLabel ?? 'Batal'}
              </button>
              <button
                type="button"
                onClick={() => closeDialog(true)}
                className={`rounded-xl px-4 py-2 font-semibold transition ${dialog.danger ? 'bg-red-600 text-white hover:bg-red-700' : 'bg-ink text-bg hover:opacity-90'}`}
              >
                {dialog.confirmLabel ?? 'Lanjutkan'}
              </button>
            </div>
          </div>
        </div>
      )}
    </UICtx.Provider>
  )
}

export type SelectOption = { value: string; label: string }

export function Select({
  value,
  onChange,
  options,
  name,
  ariaLabel,
  className = '',
}: {
  value: string
  onChange: (val: string) => void
  options: SelectOption[]
  name?: string
  ariaLabel?: string
  className?: string
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const current = options.find(o => o.value === value) ?? options[0]

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    addEventListener('mousedown', close)
    addEventListener('keydown', esc)
    return () => {
      removeEventListener('mousedown', close)
      removeEventListener('keydown', esc)
    }
  }, [])

  return (
    <div ref={ref} className={`relative ${className}`}>
      {name && <input type="hidden" name={name} value={value} />}
      <button
        type="button"
        aria-label={ariaLabel}
        aria-expanded={open}
        onClick={() => setOpen(o => !o)}
        className="inp flex items-center justify-between gap-2 text-left"
      >
        <span className="truncate">{current?.label ?? 'Pilih…'}</span>
        <ChevronDown size={15} className={`text-mute shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <ul
          role="listbox"
          className="absolute z-30 mt-1.5 w-full min-w-[160px] max-h-60 overflow-auto rounded-xl border border-line bg-card p-1 shadow-xl"
        >
          {options.map(opt => {
            const active = opt.value === value
            return (
              <li key={opt.value}>
                <button
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => { onChange(opt.value); setOpen(false) }}
                  className={`w-full flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm transition ${active ? 'bg-cream text-ink font-semibold' : 'text-ink hover:bg-bg'}`}
                >
                  <span className="truncate">{opt.label}</span>
                  {active && <Check size={14} className="text-orange shrink-0" />}
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
