import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useI18n } from '../features/i18n/useI18n'
import { useProjects } from '../features/projects/hooks/useProjects'
import { getProjectTitle } from '../features/projects/i18n'
import { groupLabel, groupOf, stackOrder } from '../features/projects/components/StackGroups'
import { TechLogo } from '../features/projects/components/TechLogo'
import type { Project } from '../features/projects/types'

export default function TechStack() {
  const { t, lang } = useI18n()
  const { projects } = useProjects()
  const [picked, setPicked] = useState('')

  const map = new Map<string, { name: string; used: Project[] }>()
  for (const p of projects) {
    for (const s of p.stack ?? []) {
      const name = s.name.trim().replace(/\s+\d+(\.\d+)*$/, '')
      if (!name) continue
      const item = map.get(name.toLowerCase()) ?? { name, used: [] }
      if (!item.used.includes(p)) item.used.push(p)
      map.set(name.toLowerCase(), item)
    }
  }
  const list = [...map.values()].sort((a, b) => b.used.length - a.used.length || a.name.localeCompare(b.name))
  const current = list.find((i) => i.name === picked) ?? list[0]
  if (!current) return null

  return (
    <div className="mt-6 rounded-[2rem] bg-[#101826] text-[#f6f3ec] p-5 md:p-10">
      <h3 className="font-display font-bold text-3xl md:text-4xl tracking-tight mb-2">{t('project.stackTitle')}</h3>
      <p className="text-sm text-slate-400 mb-8">
        {lang === 'fr' ? 'Touchez une technologie pour voir où je l’ai utilisée.' : 'Tap a technology to see where I used it.'}
      </p>
      <div className="grid lg:grid-cols-[2fr_1fr] gap-8 items-start">
        <div className="space-y-6 min-w-0">
          {stackOrder.map((group) => {
            const items = list.filter((i) => groupOf(i.name) === group)
            if (!items.length) return null
            return (
              <div key={group}>
                <h4 className="text-sm font-medium text-[#ff7a4d] mb-3">{groupLabel(group, lang)}</h4>
                <div className="flex flex-wrap gap-2">
                  {items.map((i) => (
                    <button key={i.name} type="button" aria-pressed={current.name === i.name} onClick={() => setPicked(i.name)}
                      className={`flex items-center gap-2 rounded-full py-1.5 pl-1.5 pr-4 text-sm border transition-colors ${current.name === i.name ? 'bg-[#f6f3ec] text-[#101826] border-[#f6f3ec]' : 'border-white/15 hover:border-white/50'}`}>
                      <span className="w-7 h-7 rounded-full bg-white text-[#101826] flex items-center justify-center">
                        <TechLogo name={i.name} className="w-4 h-4" fallback />
                      </span>
                      {i.name}
                      <span className="text-xs opacity-60">{i.used.length}</span>
                    </button>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
        <div aria-live="polite" className="rounded-2xl bg-white/5 border border-white/10 p-5 lg:sticky lg:top-24">
          <p className="font-display font-bold text-2xl break-words">{current.name}</p>
          <p className="text-sm text-slate-400 mb-4">
            {lang === 'fr' ? `Utilisé dans ${current.used.length} projet(s)` : `Used in ${current.used.length} project(s)`}
          </p>
          <ul className="divide-y divide-white/10">
            {current.used.map((p) => (
              <li key={p.slug}>
                <Link to={`/project/${p.slug}`} className="flex justify-between gap-3 py-3 hover:text-[#ff7a4d]">
                  <span>{getProjectTitle(p, lang)}</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}