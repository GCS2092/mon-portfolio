import { useEffect, useState } from 'react'
import { personalInfo } from '../../data/links'

export type Profile = { name: string; titleFr: string; titleEn: string; email: string; location: string }

const defaultProfile: Profile = {
  name: personalInfo.name,
  titleFr: 'D\u00e9veloppeur web et mobile \u00e0 Dakar',
  titleEn: 'Web and mobile developer in Dakar',
  email: personalInfo.email,
  location: personalInfo.location,
}

const KEY = 'portfolio:profile:v1'

function cached(): Profile {
  try {
    return { ...defaultProfile, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }
  } catch {
    return defaultProfile
  }
}

export function useProfile() {
  const [profile, setProfile] = useState<Profile>(cached)

  useEffect(() => {
    let active = true
    fetch('/api/profile')
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => {
        if (!active || !d.profile) return
        const next = { ...defaultProfile, ...d.profile }
        localStorage.setItem(KEY, JSON.stringify(next))
        setProfile(next)
      })
      .catch(() => {})
    return () => { active = false }
  }, [])

  return [profile, setProfile] as const
}