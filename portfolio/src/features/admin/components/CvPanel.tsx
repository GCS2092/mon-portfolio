import { useEffect, useState } from 'react'

const headers = { 'Content-Type': 'application/json', Authorization: 'Bearer session' }

export function CvPanel() {
  const [exists, setExists] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    fetch('/api/cv?check=1').then((r) => r.json()).then((d) => setExists(Boolean(d.exists))).catch(() => {})
  }, [])

  function upload(file: File) {
    if (file.type !== 'application/pdf' || file.size > 3000000) { setMessage('Choisis un PDF de moins de 3 Mo.'); return }
    const reader = new FileReader()
    reader.onload = async () => {
      setMessage('Envoi...')
      const res = await fetch('/api/cv', { method: 'PUT', headers, body: JSON.stringify({ data: reader.result }) }).catch(() => null)
      if (res?.ok) setExists(true)
      setMessage(res?.ok ? 'CV en ligne.' : 'Envoi impossible.')
    }
    reader.readAsDataURL(file)
  }

  async function remove() {
    if (!window.confirm('Retirer le CV du site ?')) return
    const res = await fetch('/api/cv', { method: 'DELETE', headers }).catch(() => null)
    if (res?.ok) setExists(false)
    setMessage(res?.ok ? 'CV retiré.' : 'Suppression impossible.')
  }

  return (
    <div className="my-6 rounded-2xl border border-slate-200 bg-white p-6">
      <h2 className="text-sm font-semibold text-slate-500">CV (PDF)</h2>
      <p className="mt-1 text-sm text-slate-500">{exists ? 'Un CV est en ligne.' : 'Aucun CV pour le moment.'} Le fichier envoyé est public.</p>
      <div className="mt-3 flex flex-wrap items-center gap-4">
        <label className="cursor-pointer rounded-full border border-slate-800 px-4 py-2 text-sm font-medium">
          {exists ? 'Remplacer le CV' : 'Ajouter un CV'}
          <input type="file" accept="application/pdf" className="hidden"
            onChange={(e) => { const file = e.target.files?.[0]; e.currentTarget.value = ''; if (file) upload(file) }} />
        </label>
        {exists && <a href="/api/cv" className="text-sm underline">Télécharger</a>}
        {exists && <button type="button" onClick={() => void remove()} className="text-sm text-red-600">Retirer</button>}
        {message && <span className="text-sm text-slate-600">{message}</span>}
      </div>
    </div>
  )
}