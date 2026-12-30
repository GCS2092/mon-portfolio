import type { FormEvent } from 'react'
import { useProfile, type Profile } from '../../profile/useProfile'
import { errorMessage } from '../errorMessage'
import { notify } from './Toaster'

const fields: [keyof Profile, string][] = [
  ['name', 'Nom'],
  ['titleFr', 'Titre (FR)'],
  ['titleEn', 'Titre (EN)'],
  ['email', 'E-mail'],
  ['location', 'Ville'],
]

export function ProfilePanel() {
  const [profile, setProfile] = useProfile()

  async function save(e: FormEvent) {
    e.preventDefault()
    const r = await fetch('/api/profile', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(profile),
    }).catch(() => null)
    if (!r) return notify('Connexion impossible.', 'error')
    if (!r.ok) return notify(await errorMessage(r), 'error')
    localStorage.setItem('portfolio:profile:v1', JSON.stringify(profile))
    notify('Profil : modifications en ligne.', 'success')
  }

  return (
    <form onSubmit={save} className="mt-6 bg-white rounded-2xl border border-slate-200 shadow-sm p-5 grid gap-4 md:grid-cols-2">
      <h2 className="font-semibold md:col-span-2">Mon profil</h2>
      {fields.map(([key, label]) => (
        <label key={key} className="flex flex-col gap-1">
          <span className="text-xs font-medium text-slate-500">{label}</span>
          <input required maxLength={120} type={key === 'email' ? 'email' : 'text'} value={profile[key]}
            onChange={(e) => setProfile({ ...profile, [key]: e.target.value })}
            className="px-3 py-2 rounded-2xl border border-slate-200 bg-slate-50" />
        </label>
      ))}
      <button type="submit" className="md:col-span-2 bg-[#101826] hover:bg-[#243447] text-white font-semibold px-5 py-3 rounded-2xl">
        Enregistrer et publier
      </button>
    </form>
  )
}