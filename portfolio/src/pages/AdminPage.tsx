import { useEffect, useState, type FormEvent } from 'react'
import AdminPage from '../features/admin/pages/AdminPage'

const messages: Record<string, string> = {
  invalid_credentials: 'Mot de passe ou code incorrect.',
  code_already_used: 'Code déjà utilisé : attends le suivant.',
  too_many_attempts: 'Trop de tentatives : réessaie dans 15 minutes.',
  missing_auth_config: 'Variables d’environnement manquantes sur le serveur.',
}

export default function Page() {
  const [authenticated, setAuthenticated] = useState<boolean | null>(null)
  const [password, setPassword] = useState('')
  const [code, setCode] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    fetch('/api/auth')
      .then((r) => r.json())
      .then((d) => setAuthenticated(d.authenticated === true))
      .catch(() => setAuthenticated(false))
  }, [])

  async function login(e: FormEvent) {
    e.preventDefault()
    setError('')
    try {
      const r = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password, code }),
      })
      if (r.ok) {
        setPassword('')
        setAuthenticated(true)
      } else {
        const d = await r.json()
        setError(messages[d.error] ?? 'Connexion impossible.')
      }
    } catch {
      setError('Connexion impossible.')
    }
    setCode('')
  }

  async function logout() {
    await fetch('/api/auth', { method: 'DELETE' })
    setAuthenticated(false)
  }

  if (authenticated === null) return <div className="min-h-screen" />

  if (authenticated) {
    return (
      <>
        <AdminPage onLogout={() => void logout()} />
      </>
    )
  }

  const field = 'px-4 py-3 rounded-2xl border border-[#E8E6E1] bg-white'
  return (
    <div className="min-h-screen bg-[#f6f3ec]"><form onSubmit={login} className="min-h-screen max-w-sm mx-auto px-6 pt-32 flex flex-col gap-4">
      <h1 className="font-display text-3xl font-bold">Espace admin</h1>
      <input type="password" autoComplete="current-password" placeholder="Mot de passe" required
        value={password} onChange={(e) => setPassword(e.target.value)} className={field} />
      <input inputMode="numeric" autoComplete="one-time-code" placeholder="Code à 6 chiffres" required
        pattern="[0-9]{6}" maxLength={6}
        value={code} onChange={(e) => setCode(e.target.value)} className={field} />
      <button type="submit" className="bg-[#101826] hover:bg-[#243447] text-white font-medium px-5 py-3 rounded-2xl">
        Se connecter
      </button>
      {error && <p role="alert" className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-4 py-3">{error}</p>}
    </form></div>
  )
}
