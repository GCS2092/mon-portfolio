import { useEffect, useState } from 'react'

type Kind = 'success' | 'error' | 'warning'
type Toast = { id: number; kind: Kind; text: string }

const styles: Record<Kind, { box: string; title: string }> = {
  success: { box: 'border-l-emerald-500', title: 'Réussi' },
  error: { box: 'border-l-red-600', title: 'Erreur' },
  warning: { box: 'border-l-amber-500', title: 'Attention' },
}

export function notify(text: string, kind: Kind = 'warning') {
  window.dispatchEvent(new CustomEvent('admin-toast', { detail: { text, kind } }))
}

export function Toaster() {
  const [toasts, setToasts] = useState<Toast[]>([])
  const remove = (id: number) => setToasts((list) => list.filter((t) => t.id !== id))

  useEffect(() => {
    const add = (e: Event) => {
      const { text, kind } = (e as CustomEvent<{ text: string; kind: Kind }>).detail
      const id = Date.now() + Math.random()
      const clean = text.replace('Failed to fetch', 'connexion impossible, vérifie ton réseau')
      setToasts((list) => [...list.filter((t) => t.text !== clean), { id, kind, text: clean }].slice(-4))
      if (kind === 'success') window.setTimeout(() => remove(id), 4000)
    }
    window.addEventListener('admin-toast', add)
    return () => window.removeEventListener('admin-toast', add)
  }, [])

  return (
    <div className="fixed top-16 right-4 z-50 flex flex-col gap-3 w-[min(24rem,calc(100vw-2rem))]">
      {toasts.map((t) => (
        <div key={t.id} role={t.kind === 'success' ? 'status' : 'alert'}
          className={`flex gap-3 bg-white border border-slate-200 border-l-4 rounded-lg shadow-lg p-4 ${styles[t.kind].box}`}>
          <div className="flex-1">
            <div className="text-sm font-semibold text-slate-900">{styles[t.kind].title}</div>
            <div className="text-sm text-slate-600">{t.text}</div>
          </div>
          <button type="button" onClick={() => remove(t.id)} aria-label="Fermer" className="self-start text-slate-400 hover:text-slate-700">×</button>
        </div>
      ))}
    </div>
  )
}