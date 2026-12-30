import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Toaster } from './Toaster'
import type { Project } from '../../projects/types'

export type AdminTab = 'home' | 'projects' | 'links' | 'frameworks'

const items: { id: AdminTab; label: string; icon: string; active: string }[] = [
  { id: 'home', label: "Vue d'ensemble", icon: 'M3 12l9-9 9 9M5 10v10h14V10', active: 'bg-[#ff7a4d] !text-[#101826]' },
  { id: 'projects', label: 'Projets', icon: 'M3 7h6l2 2h10v10H3z', active: 'bg-[#ff7a4d] !text-[#101826]' },
  { id: 'links', label: 'Liens', icon: 'M10 14a4 4 0 006 0l3-3a4 4 0 00-6-6l-1 1M14 10a4 4 0 00-6 0l-3 3a4 4 0 006 6l1-1', active: 'bg-[#ff7a4d] !text-[#101826]' },
  { id: 'frameworks', label: 'Frameworks', icon: 'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5', active: 'bg-[#ff7a4d] !text-[#101826]' },
]

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  )
}

export function AdminShell({ tab, onTab, onLogout, onPublish, dirty, children }: {
  tab: AdminTab
  onTab: (t: AdminTab) => void
  onLogout?: () => void
  onPublish: () => void
  dirty: Partial<Record<AdminTab, boolean>>
  children: ReactNode
}) {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const close = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [])

  return (
    <div className="fixed inset-0 z-[100] overflow-y-auto bg-[#f6f3ec] text-[#101826]">
      {open && <div className="fixed inset-0 z-20 bg-slate-900/50 lg:hidden" onClick={() => setOpen(false)} />}

      <aside className={`fixed inset-y-0 left-0 z-30 w-64 flex flex-col bg-[#101826] text-slate-300 p-4 transition-transform lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full invisible lg:visible'}`}>
        <div className="flex items-center gap-3 px-2 py-3 mb-4">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#ff7a4d] to-[#a9502f]" />
          <div>
            <div className="font-semibold text-white">Mon portfolio</div>
            <div className="text-xs text-slate-400">Administration</div>
          </div>
        </div>

        <nav className="flex flex-col gap-1">
          {items.map((i) => (
            <button key={i.id} type="button" onClick={() => { onTab(i.id); setOpen(false) }}
              aria-current={tab === i.id ? 'page' : undefined}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-2xl text-sm font-medium text-left transition-colors ${tab === i.id ? `${i.active} text-white` : 'hover:bg-slate-800 hover:text-white'}`}>
              <Icon d={i.icon} />
              <span className="flex-1">{i.label}</span>
              {dirty[i.id] && <span title="Modifs non publiées" className="w-2 h-2 rounded-full bg-amber-400" />}
            </button>
          ))}
        </nav>

        <div className="mt-auto flex flex-col gap-1 border-t border-slate-800 pt-4">
          <Link to="/" className="px-3 py-2 rounded-2xl text-sm hover:bg-slate-800 hover:text-white">Voir le site</Link>
          {onLogout && (
            <button type="button" onClick={onLogout} className="px-3 py-2 rounded-2xl text-sm text-left text-rose-400 hover:bg-rose-500/10">
              Se déconnecter
            </button>
          )}
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-10 flex items-center gap-3 bg-white/90 backdrop-blur border-b border-slate-200 px-4 py-3">
          <button type="button" onClick={() => setOpen(true)} className="lg:hidden p-2 rounded-lg hover:bg-slate-100" aria-label="Ouvrir le menu" aria-expanded={open}>
            <Icon d="M4 6h16M4 12h16M4 18h16" />
          </button>
          <h1 className="font-display text-xl font-bold">{items.find((i) => i.id === tab)?.label}</h1>
        </header>
        <Toaster />
        <main className="max-w-6xl mx-auto p-4 md:p-8">{children}</main>
        {items.some((i) => dirty[i.id]) && (
          <div role="status" className="sticky bottom-0 z-10 flex flex-wrap items-center justify-between gap-3 bg-amber-50 border-t border-amber-300 px-4 md:px-8 py-3">
            <div className="text-sm text-amber-900">
              <span className="font-semibold">Modifications non publiées : </span>
              {items.filter((i) => dirty[i.id]).map((i) => i.label).join(', ')}
            </div>
            <button type="button" onClick={onPublish} className="bg-[#ff7a4d] hover:bg-[#ff9470] text-[#101826] text-sm font-medium px-4 py-2 rounded-full">
              Tout publier
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export function AdminOverview({ projects, linksCount, onOpen, onNew, onTab }: {
  projects: Project[]
  linksCount: number
  onOpen: (slug: string) => void
  onNew: () => void
  onTab: (t: AdminTab) => void
}) {
  const stats = [
    { label: 'Projets', value: projects.length, style: 'border-t-[#101826]' },
    { label: 'Liens', value: linksCount, style: 'border-t-[#ff7a4d]' },
    { label: 'Technologies', value: new Set(projects.flatMap((p) => (p.stack ?? []).map((t) => t.name))).size, style: 'border-t-sky-500' },
    { label: 'Tags', value: new Set(projects.flatMap((p) => p.tags)).size, style: 'border-t-amber-500' },
  ]

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <div key={s.label} className={`rounded-2xl p-5 bg-white border border-slate-200 border-t-4 shadow-sm ${s.style}`}>
            <div className="font-display text-3xl font-bold">{s.value}</div>
            <div className="text-sm text-slate-500">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={onNew} className="bg-[#101826] hover:bg-[#243447] text-white text-sm font-medium px-4 py-2 rounded-full">+ Nouveau projet</button>
        <button type="button" onClick={() => onTab('links')} className="bg-[#ff7a4d] hover:bg-[#ff9470] text-[#101826] text-sm font-medium px-4 py-2 rounded-full">Gérer les liens</button>
        <button type="button" onClick={() => onTab('frameworks')} className="bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 text-sm font-medium px-4 py-2 rounded-full">Page Frameworks</button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <h2 className="px-5 py-4 font-semibold border-b border-slate-200">Projets récents</h2>
        {[...projects].sort((a, b) => Number(b.year) - Number(a.year)).slice(0, 5).map((p) => (
          <button key={p.slug} type="button" onClick={() => onOpen(p.slug)} className="w-full flex items-center justify-between gap-3 px-5 py-3 text-left border-b border-slate-100 hover:bg-slate-50">
            <span className="min-w-0 truncate text-sm font-medium">{p.title}</span>
            <span className="shrink-0 text-xs text-slate-500">{p.status || p.year}</span>
          </button>
        ))}
      </div>
    </div>
  )
}