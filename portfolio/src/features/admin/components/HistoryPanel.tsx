import { useEffect, useState } from 'react'

type Version = { id: string; date: number; count: number | null }

export function HistoryPanel() {
  const [type, setType] = useState('projects')
  const [versions, setVersions] = useState<Version[]>([])
  const [message, setMessage] = useState('')

  useEffect(() => {
    let active = true
    setVersions([])
    setMessage('Chargement...')
    fetch(`/api/history?type=${type}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => {
        if (!active) return
        setVersions(d.versions)
        setMessage(d.versions.length ? '' : 'Aucune version pour le moment.')
      })
      .catch(() => { if (active) setMessage('Historique indisponible. Reconnecte-toi et réessaie.') })
    return () => { active = false }
  }, [type])

  async function restore(v: Version) {
    if (!window.confirm('Restaurer cette version ? Elle sera visible sur le site.')) return
    const r = await fetch('/api/history', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type, id: v.id }),
    }).catch(() => null)
    if (!r?.ok) return setMessage('La restauration a échoué.')
    localStorage.setItem(`admin:dirty:${type}`, '0')
    window.location.reload()
  }

  return (
    <div className="mt-6 bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
        <h2 className="font-semibold">Historique des publications</h2>
        <select value={type} onChange={(e) => setType(e.target.value)} className="border border-slate-200 rounded-lg px-3 py-1.5 text-sm">
          <option value="projects">Projets</option>
          <option value="links">Liens</option>
          <option value="frameworks">Frameworks</option>
        </select>
      </div>
      {message && <p className="text-sm text-slate-500">{message}</p>}
      {versions.map((v) => (
        <div key={v.id} className="flex flex-wrap items-center justify-between gap-3 py-2 border-t border-slate-100 text-sm">
          <span>{new Date(v.date).toLocaleString('fr-FR')}{v.count !== null && ` (${v.count} éléments)`}</span>
          <button type="button" onClick={() => void restore(v)} className="text-[#a9502f] font-medium hover:underline">Restaurer</button>
        </div>
      ))}
    </div>
  )
}