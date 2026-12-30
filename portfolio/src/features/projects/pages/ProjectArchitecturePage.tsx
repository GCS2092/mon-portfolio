import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import mermaid from 'mermaid'
import { useProjects } from '../hooks/useProjects'
import { useI18n } from '../../i18n/useI18n'
import { getProjectArchitectureDescription, getProjectTitle, getTechRole } from '../i18n'
import { TechLogo } from '../components/TechLogo'
import { groupOf, stackOrder } from '../components/StackGroups'

const layers: Record<string, { fr: string; en: string; color: string }> = {
  Interface: { fr: 'Ce que voit le client', en: 'What the customer sees', color: 'bg-blue-600' },
  Serveur: { fr: 'Le moteur', en: 'The engine', color: 'bg-[#101826]' },
  'Données': { fr: 'Les informations', en: 'The data', color: 'bg-emerald-600' },
  'Services et outils': { fr: 'Les services connectés', en: 'Connected services', color: 'bg-amber-600' },
}

export default function ProjectArchitecturePage() {
  const { slug } = useParams()
  const { projects } = useProjects()
  const project = projects.find((p) => p.slug === slug)
  const { t, lang } = useI18n()
  const [svg, setSvg] = useState('')
  const source = project?.architecture?.diagram ?? ''

  useEffect(() => {
    let active = true
    setSvg('')
    const code = source.replace(/```(mermaid)?/g, '').replace(/\\n/g, '\n').trim()
    if (!code) return
    mermaid.initialize({ startOnLoad: false, theme: 'neutral' })
    mermaid.parse(code, { suppressErrors: true })
      .then(async (ok) => {
        if (!ok) return
        const result = await mermaid.render(`schema-${Date.now()}`, code)
        if (active) setSvg(result.svg)
      })
      .catch(() => {})
    return () => { active = false }
  }, [source])

  if (!project) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center">
        <p className="text-sm text-slate-600 mb-4">{t('architecture.notFound')}</p>
        <Link to="/" className="text-sm text-blue-600">{t('project.backHome')}</Link>
      </div>
    )
  }

  const stack = project.stack ?? []
  const steps = stackOrder
    .map((group) => ({ group, items: stack.filter((tech) => groupOf(tech.name) === group) }))
    .filter((step) => step.items.length)

  return (
    <div className="min-h-screen bg-[#f6f3ec]">
      <section className="max-w-3xl mx-auto px-3 pt-16 md:pt-28 pb-16">
        <Link to={`/project/${project.slug}`} className="inline-block text-sm text-slate-600 mb-4 px-2">
          &larr; {t('architecture.backToProject').replace('\u2190 ', '')}
        </Link>
        <div className="rounded-3xl bg-[#101826] text-white p-6 md:p-10 mb-4">
          <h1 className="font-display font-semibold text-2xl md:text-4xl tracking-tight break-words">
            {t('architecture.title', { title: getProjectTitle(project, lang) })}
          </h1>
          {project.architecture && (
            <p className="text-sm text-slate-300 leading-relaxed mt-3">{getProjectArchitectureDescription(project.architecture, lang)}</p>
          )}
        </div>

        {steps.map((step, index) => (
          <div key={step.group}>
            {index > 0 && <div aria-hidden="true" className="w-px h-6 bg-slate-300 mx-auto" />}
            <div className="rounded-3xl bg-white border border-slate-200 p-4 md:p-6">
              <div className="flex items-center gap-3 mb-4">
                <span className={`w-8 h-8 rounded-full text-white text-sm font-semibold flex items-center justify-center shrink-0 ${layers[step.group].color}`}>{index + 1}</span>
                <h2 className="font-display font-medium">{lang === 'fr' ? layers[step.group].fr : layers[step.group].en}</h2>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {step.items.map((tech) => (
                  <div key={tech.name} className="flex items-center gap-2 min-w-0 rounded-2xl bg-slate-100 p-3">
                    <TechLogo name={tech.name} className="w-5 h-5 shrink-0" fallback />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold truncate">{tech.name}</div>
                      <div className="text-[11px] text-slate-500 truncate">{getTechRole(tech, lang)}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}

        {svg && (
          <div className="mt-4 overflow-auto rounded-3xl bg-white border border-slate-200 p-4 [&_svg]:mx-auto" dangerouslySetInnerHTML={{ __html: svg }} />
        )}
        {!steps.length && !svg && <p className="text-sm text-slate-600 text-center py-8">{t('architecture.unavailable')}</p>}
      </section>
    </div>
  )
}