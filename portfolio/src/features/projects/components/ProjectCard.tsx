import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { Project } from '../types'
import { useI18n } from '../../i18n/useI18n'
import { getProjectShortDescription, getProjectTitle } from '../i18n'

export default function ProjectCard({ project }: { project: Project; index: number }) {
  const { lang } = useI18n()
  const [failed, setFailed] = useState('')
  const title = getProjectTitle(project, lang)
  const link = project.link?.trim() ?? ''
  const external = /^https?:\/\//i.test(link)
  const src = project.image?.trim() || (external ? `https://s.wordpress.com/mshots/v1/${encodeURIComponent(link)}?w=1000` : '')
  const detail = `/project/${project.slug}`

  return (
    <article className="group min-w-0">
      <Link to={detail} className="flex aspect-[4/3] items-center justify-center overflow-hidden bg-slate-200">
        {src && src !== failed ? (
          <img src={src} alt={title} loading="lazy" onError={() => setFailed(src)} className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500" />
        ) : (
          <span className="font-display text-3xl text-slate-700">{title}</span>
        )}
      </Link>
      <h3 className="mt-4 font-display font-semibold text-xl"><Link to={detail}>{title}</Link></h3>
      <p className="mt-1 text-sm text-slate-500 leading-relaxed">{getProjectShortDescription(project, lang)}</p>
      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
        {project.tags.slice(0, 3).map((tag) => <span key={tag} className="border border-slate-200 rounded px-2 py-1">{tag}</span>)}
        {external && <a href={link} target="_blank" rel="noopener noreferrer" className="ml-auto text-sm font-medium underline underline-offset-4">{lang === 'fr' ? 'Voir le site' : 'Visit site'}</a>}
      </div>
    </article>
  )
}