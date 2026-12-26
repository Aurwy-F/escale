import { useEffect, useRef, useState, type ReactNode } from 'react'
import { getData, setData } from './store'

export const buzz = (ms = 12) => navigator.vibrate?.(ms)

/* ---------- Toast avec annulation ---------- */
type Toast = { id: number; text: string; undo?: () => void }
let pushToast: (t: Omit<Toast, 'id'>) => void = () => {}
export const toast = (text: string, undo?: () => void) => pushToast({ text, undo })

/** Supprime en gardant un instantané pour « Annuler ». */
export function removeWithUndo(text: string, mutate: () => void) {
  const before = getData()
  mutate()
  const after = getData()
  toast(text, () => {
    // On n'annule que si rien d'autre n'a changé depuis.
    if (getData() === after) setData(before)
    else toast('Trop tard pour annuler : d’autres changements ont été faits.')
  })
}

export function Toaster() {
  const [t, setT] = useState<Toast | null>(null)
  pushToast = (x) => setT({ ...x, id: Date.now() })
  useEffect(() => {
    if (!t) return
    const h = setTimeout(() => setT(null), 5000)
    return () => clearTimeout(h)
  }, [t])
  return (
    <div className="toast-zone" role="status">
      {t && (
        <div className="toast" key={t.id}>
          <span>{t.text}</span>
          {t.undo && <button onClick={() => { t.undo!(); buzz(); setT(null) }}>Annuler</button>}
        </div>
      )}
    </div>
  )
}

/* ---------- Feuille qui monte du bas ---------- */
export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal()
  }, [])
  return (
    <dialog ref={ref} className="sheet" onClose={onClose} onClick={(e) => e.target === ref.current && onClose()}>
      <div className="sheet-body">
        <header className="row between">
          <h2>{title}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Fermer">✕</button>
        </header>
        {children}
      </div>
    </dialog>
  )
}

export function Confetti() {
  return (
    <div className="confetti" aria-hidden="true">
      {Array.from({ length: 36 }, (_, i) => (
        <i key={i} style={{ left: `${(i * 37) % 100}%`, background: ['#ff5a36', '#4fe0b0', '#ffc53d', '#7c6cff'][i % 4], animationDelay: `${(i % 9) * 0.07}s` }} />
      ))}
    </div>
  )
}

export function Empty({ icon, title, children }: { icon: string; title: string; children?: ReactNode }) {
  return (
    <div className="empty">
      <div className="empty-icon" aria-hidden="true">{icon}</div>
      <h3>{title}</h3>
      {children}
    </div>
  )
}
