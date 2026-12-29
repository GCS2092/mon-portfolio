import { groupOf, groupLabel, stackOrder } from '../components/StackGroups'
import { TechLogo } from '../components/TechLogo'
import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import type { ProjectTech } from '../types'
import { useProjects } from '../hooks/useProjects'
import { useI18n } from '../../i18n/useI18n'
import {
  getProjectFullDescription,
  getProjectTitle,
  getTechDescription,
  getTechHow,
  getTechRole,
} from '../i18n'
 
function getStatusDotClasses(status: string) {
  const s = status.trim().toLowerCase()
  const isProd = /production|prod\b|live|en ligne/.test(s)
  const isDev = /d[ée]veloppement|developp|dev\b|beta|b[ée]ta/.test(s)
  const isPaused = /pause|maintenance|hors ligne|offline/.test(s)

  if (isProd) return 'bg-green-500'
  if (isDev) return 'bg-amber-500 animate-pulse'
  if (isPaused) return 'bg-slate-400'
  return 'bg-blue-500'
}

function useVisible(): [React.RefObject<HTMLDivElement | null>, boolean] {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState<boolean>(false)
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { threshold: 0.1 }
    )
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])
  return [ref, visible]
}

function StackCard({ tech, index }: { tech: ProjectTech; index: number }) {
  const [ref, visible] = useVisible()
  const [open, setOpen] = useState(false)
  const { t, lang } = useI18n()

  return (
    <div ref={ref} style={{ transitionDelay: `${index * 60}ms` }}
      className={`min-w-0 transition-all duration-700 ${open ? 'col-span-2 md:col-span-1' : ''} ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}>
      <div className="h-full flex flex-col rounded-2xl sm:rounded-3xl bg-white p-3 sm:p-6 border-t-4 shadow-sm hover:shadow-lg transition-shadow [overflow-wrap:anywhere]" style={{ borderTopColor: tech.color }}>
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-3">
          <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: `${tech.color}1F` }}>
            <TechLogo name={tech.name} className="w-6 h-6" fallback />
          </div>
          <div className="min-w-0">
            <h3 className="font-display font-medium text-sm sm:text-base text-slate-900">{tech.name}</h3>
            <p className="text-xs text-slate-500">{getTechRole(tech, lang)}</p>
          </div>
        </div>
        <p className={`text-xs sm:text-sm text-slate-600 leading-relaxed ${open ? '' : 'line-clamp-3 md:line-clamp-none'}`}>{getTechDescription(tech, lang)}</p>
        <div className={`mt-4 rounded-xl bg-slate-100 p-3 ${open ? 'block' : 'hidden md:block'}`}>
          <p className="text-xs font-medium text-blue-600 mb-1">{t('project.tech.howItWorks')}</p>
          <p className="text-xs sm:text-sm text-slate-800 leading-relaxed">{getTechHow(tech, lang)}</p>
        </div>
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="md:hidden mt-auto pt-3 text-left text-xs font-medium text-blue-600">
          {open ? (lang === 'fr' ? 'Voir moins' : 'Show less') : (lang === 'fr' ? 'Voir plus' : 'Show more')}
        </button>
      </div>
    </div>
  )
}

export default function ProjectDetailPage() {
  const { slug } = useParams()
  const { projects } = useProjects()
  const project = projects.find((p) => p.slug === slug)
  const [heroRef, heroVisible] = useVisible()
  const [more, setMore] = useState(false)
  const { t, lang } = useI18n()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  if (!project) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center">
        <p className="font-mono text-sm text-slate-600 mb-4">{t('project.notFound')}</p>
        <Link to="/" className="text-sm text-blue-600 hover:underline">
          {t('project.backHome')}
        </Link>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <section
        ref={heroRef}
        className={`mt-20 md:mt-24 max-w-5xl mx-3 lg:mx-auto p-4 md:p-10 rounded-3xl bg-white transition-all duration-700 ${
          heroVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
        }`}
      >
        <Link
          to="/#projects"
          className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900 transition-colors mb-10 font-mono"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.5}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M19 12H5m7-7-7 7 7 7"
            />
          </svg>
          {t('project.backAll')}
        </Link>

        <div className="flex flex-wrap items-center gap-3 mb-6">
          <span className="font-mono text-xs text-blue-600">{project.year}</span>
          <span className="w-1 h-1 rounded-full bg-slate-200" />
          {project.status && (
            <span className="inline-flex items-center gap-1.5 font-mono text-xs text-slate-600">
              <span
                className={`w-1.5 h-1.5 rounded-full ${getStatusDotClasses(project.status)}`}
              />
              {project.status}
            </span>
          )}
        </div>

        <h1 className="rounded-2xl bg-slate-900 !text-white p-5 md:p-10 text-3xl md:text-5xl break-words font-display font-medium text-slate-900 tracking-tight mb-6">
          {getProjectTitle(project, lang)}
        </h1>

        <p className={`text-sm md:text-lg text-slate-600 max-w-2xl leading-relaxed mb-2 md:mb-8 ${more ? '' : 'line-clamp-5 md:line-clamp-none'}`}>
          {getProjectFullDescription(project, lang)}
        </p>
        <button type="button" onClick={() => setMore(!more)} aria-expanded={more} className="md:hidden mb-6 text-sm font-medium text-blue-600">
          {more ? (lang === 'fr' ? 'Réduire' : 'Show less') : (lang === 'fr' ? 'Lire la suite' : 'Read more')}
        </button>

        <div className="flex flex-wrap items-center gap-3">
          {project.tags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1.5 text-xs px-3 py-1 rounded-full bg-slate-100 text-slate-600"
            ><TechLogo name={tag} className="w-3.5 h-3.5" />{tag}</span>
          ))}

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto sm:ml-auto">
            <Link
              to={`/project/${project.slug}/architecture`}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 border border-slate-900 text-slate-900 text-sm font-medium px-5 py-2.5 rounded-full hover:bg-slate-900 hover:text-white transition-colors"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z"
                />
              </svg>
              {t('project.architecture')}
            </Link>

            <a
              href={project.link}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 bg-slate-900 text-white text-sm font-medium px-5 py-2.5 rounded-full hover:bg-blue-600 transition-colors"
            >
              {t('project.viewProject')}
              <svg
                className="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                />
              </svg>
            </a>
          </div>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-6">
        <div className="h-px bg-slate-200" />
      </div>

      {!!project.stack?.length && (
        <section className="py-6 md:py-12 pb-16 max-w-5xl mx-auto px-3 lg:px-0">
          <div className="rounded-3xl bg-slate-900 text-white p-6 md:p-10 mb-3 flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-xl">
              <p className="text-xs text-emerald-300 mb-2">{t('project.stackKicker')}</p>
              <h2 className="font-display font-medium text-2xl md:text-3xl tracking-tight">{t('project.stackTitle')}</h2>
              <p className="text-sm text-slate-400 mt-2">{t('project.stackSubtitle')}</p>
            </div>
            <span className="font-display text-5xl text-blue-400">{project.stack.length}</span>
          </div>
          {stackOrder.map((group) => {
            const items = (project.stack ?? []).filter((tech) => groupOf(tech.name) === group)
            if (!items.length) return null
            return (
              <div key={group} className="mt-6">
                <h3 className="text-sm font-medium text-slate-500 mb-3 px-2">{groupLabel(group, lang)}</h3>
                <div className="grid grid-cols-2 gap-2 sm:gap-3">
                  {items.map((tech, index) => <StackCard key={tech.name} tech={tech} index={index} />)}
                </div>
              </div>
            )
          })}
        </section>
      )}
    </div>
  )
}
