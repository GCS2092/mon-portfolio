import { useProfile } from '../features/profile/useProfile'

export default function Footer() {
  const [profile] = useProfile()
  return (
    <footer className="border-t border-slate-200 pt-8 pb-28 md:pb-8 px-6">
      <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
        <span className="font-mono text-xs text-slate-600">© {new Date().getFullYear()} {profile.name}</span>
        <span className="font-mono text-xs text-slate-600">{profile.location}</span>
      </div>
    </footer>
  )
}