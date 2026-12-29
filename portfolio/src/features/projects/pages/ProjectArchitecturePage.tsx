import { useEffect, useRef } from 'react'
import { Link, useParams } from 'react-router-dom'
import mermaid from 'mermaid'
import { useProjects } from '../hooks/useProjects'
import { useI18n } from '../../i18n/useI18n'
import { getProjectArchitectureDescription, getProjectTitle } from '../i18n'

export default function ProjectArchitecturePage() {
  const { slug } = useParams()
  const { projects } = useProjects()
  const project = projects.find((p) => p.slug === slug)
  const diagramRef = useRef<HTMLDivElement>(null)
  const { t, lang } = useI18n()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  useEffect(() => {
    if (!project?.architecture || !diagramRef.current) return
    mermaid.initialize({ startOnLoad: false, theme: 'default' })
    diagramRef.current.innerHTML = ''
    const mermaidEl = document.createElement('div')
    mermaidEl.className = 'mermaid'
    mermaidEl.textContent = project.architecture.diagram
    diagramRef.current.appendChild(mermaidEl)
    mermaid.run({ nodes: [mermaidEl] })
  }, [project])

  if (!project) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center">
        <p className="font-mono text-sm text-slate-600 mb-4">{t('architecture.notFound')}</p>
        <Link to="/" className="text-sm text-blue-600 hover:underline">
          {t('project.backHome')}
        </Link>
      </div>
    )
  }

  if (!project.architecture) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center">
        <p className="font-mono text-sm text-slate-600 mb-4">{t('architecture.unavailable')}</p>
        <Link
          to={`/project/${project.slug}`}
          className="text-sm text-blue-600 hover:underline"
        >
          {t('architecture.backToProject')}
        </Link>
      </div>
    )
  }
 
  return (
    <div className="min-h-screen bg-slate-50">
      <section className="pt-32 pb-16 max-w-5xl mx-auto px-6">
        <Link
          to={`/project/${project.slug}`}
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
          {t('architecture.backToProject').replace('← ', '')}
        </Link>

        <h1 className="text-3xl md:text-5xl font-display font-medium text-slate-900 tracking-tight mb-6">
          {t('architecture.title', { title: getProjectTitle(project, lang) })}
        </h1>

        <p className="text-slate-600 text-sm leading-relaxed mb-10">
          {getProjectArchitectureDescription(project.architecture, lang)}
        </p>

        <div
          ref={diagramRef}
          className="overflow-auto bg-white p-6 rounded-3xl border border-slate-200 shadow-sm"
        />
      </section>
    </div>
  )
}
