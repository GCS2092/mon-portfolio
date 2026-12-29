import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { Project } from '../types'
import { useI18n } from '../../i18n/useI18n'
import { getProjectShortDescription, getProjectTitle } from '../i18n'

const covers = ['bg-blue-100 text-blue-900', 'bg-emerald-100 text-emerald-900', 'bg-amber-100 text-amber-900', 'bg-slate-200 text-slate-900']

export default function ProjectCard({ project, index }: { project: Project; index: number }) {
  const { t, lang } = useI18n()
  const [failed, setFailed] = useState('')
  const title = getProjectTitle(project, lang)
  const link = project.link?.trim() ?? ''
  const src = project.image?.trim() || (/^https?:\/\//i.test(link) ? `https://s.wordpress.com/mshots/v1/${encodeURIComponent(link)}?w=800` : '')

  return (
    <Link to={`/project/${project.slug}`} className="group flex flex-col h-full min-w-0 rounded-2xl sm:rounded-3xl bg-white p-2 sm:p-3 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
      <div className={`aspect-[4/3] overflow-hidden rounded-xl sm:rounded-2xl flex items-end ${covers[index % covers.length]}`}>
        {src && src !== failed ? (
          <img src={src} alt={title} loading="lazy" onError={() => setFailed(src)} className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500" />
        ) : (
          <span className="p-3 sm:p-5 font-display font-medium text-base sm:text-2xl [overflow-wrap:anywhere]">{title}</span>
        )}
      </div>
      <div className="flex flex-col flex-1 p-1.5 sm:p-3">
        <h3 className="font-display font-medium text-sm sm:text-lg text-slate-900 mb-1 [overflow-wrap:anywhere]">{title}</h3>
        <div className="flex flex-col sm:flex-row sm:justify-between gap-1 text-xs text-slate-500 mb-2">
          <span>{project.status}</span>
          <span>{project.year}</span>
        </div>
        <p className="hidden sm:block text-sm text-slate-600 leading-relaxed mb-4">{getProjectShortDescription(project, lang)}</p>
        <div className="hidden sm:flex flex-wrap gap-2 mb-4">
          {project.tags.map((tag) => <span key={tag} className="text-xs px-3 py-1 rounded-full bg-slate-100 text-slate-600">{tag}</span>)}
        </div>
        <span className="mt-auto text-xs sm:text-sm font-medium text-blue-600">{t('projects.viewProjectCta')} &rarr;</span>
      </div>
    </Link>
  )
}