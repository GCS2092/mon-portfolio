import { StackGroups } from '../components/StackGroups'
import { Link, useParams } from 'react-router-dom'
import Shot from '../../../components/Shot'
import { useProjects } from '../hooks/useProjects'
import { useI18n } from '../../i18n/useI18n'
import { getProjectFullDescription, getProjectShortDescription, getProjectTitle } from '../i18n'

export default function ProjectDetailPage() {
  const { slug } = useParams()
  const { projects } = useProjects()
  const { t, lang } = useI18n()
  const fr = lang === 'fr'
  const project = projects.find((p) => p.slug === slug)

  if (!project) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-6">
        <p>{t('project.notFound')}</p>
        <Link to="/">{t('project.backHome')}</Link>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#f6f3ec] text-[#101826]">
      <header className="bg-[#101826] text-[#f6f3ec] px-6 pt-20 pb-16 md:pt-32">
        <div className="max-w-5xl mx-auto">
          <Link to="/#projects" className="text-sm text-slate-400 hover:text-white">← {t('project.backAll')}</Link>
          <h1 className="mt-6 font-display font-bold tracking-tight text-4xl md:text-7xl break-words">{getProjectTitle(project, lang)}</h1>
          <p className="mt-5 max-w-2xl text-lg text-slate-300 leading-relaxed">{getProjectShortDescription(project, lang)}</p>
          {project.status && <p className="mt-3 text-sm text-emerald-300">{project.status}</p>}
          {project.link?.startsWith('http') && (
            <a href={project.link} target="_blank" rel="noopener noreferrer" className="mt-8 inline-block rounded-full bg-[#ff7a4d] text-[#101826] px-7 py-3.5 font-medium">{fr ? 'Voir le site en ligne' : 'Visit the live site'} ↗</a>
          )}
        </div>
      </header>
      <div className="max-w-5xl mx-auto px-4 md:px-6 py-12">
        <div className="aspect-[16/10] overflow-hidden rounded-2xl shadow-xl"><Shot key={project.slug} project={project} /></div>
        <details className="group mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-6 md:px-8 hover:bg-slate-50 [&::-webkit-details-marker]:hidden">
            <span>
              <span className="block font-display font-bold text-xl md:text-2xl tracking-tight">{fr ? 'Détails techniques (pour les curieux)' : 'Technical details'}</span>
              <span className="mt-1 block text-sm text-slate-500">{fr ? 'Fonctionnement, architecture et outils' : 'How it works, architecture and tools'}</span>
            </span>
            <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#101826] text-white transition-transform group-open:rotate-180">↓</span>
          </summary>
          <div className="border-t border-slate-200 p-6 md:p-8">
            <div className="grid gap-8 md:grid-cols-[1fr_15rem]">
              <div>
                <h3 className="text-sm font-semibold text-[#a9502f]">{fr ? 'Le projet en détail' : 'The project in detail'}</h3>
                <p className="mt-3 text-slate-600 leading-relaxed">{getProjectFullDescription(project, lang)}</p>
                <ul className="mt-5 flex flex-wrap gap-2">
                  {project.tags.map((tag) => <li key={tag} className="rounded-full border border-slate-200 bg-slate-50 px-4 py-1.5 text-sm">{tag}</li>)}
                </ul>
              </div>
              <div className="flex flex-col gap-3 self-start rounded-2xl bg-[#f6f3ec] p-4 text-center text-sm font-medium">
                <Link to={`/project/${project.slug}/architecture`} className="rounded-full bg-[#101826] text-white px-5 py-3">{t('project.architecture')} →</Link>
                {project.repoUrl && <a href={project.repoUrl} target="_blank" rel="noopener noreferrer" className="rounded-full border border-slate-300 bg-white px-5 py-3">{t('project.viewCode')} ↗</a>}
              </div>
            </div>
            {(project.stack?.length ?? 0) > 0 && (
              <div className="mt-8 border-t border-slate-200 pt-6">
                <h3 className="mb-4 text-sm font-semibold text-[#a9502f]">{t('project.stackTitle')}</h3>
                <StackGroups names={(project.stack ?? []).map((s) => s.name)} lang={lang} />
              </div>
            )}
          </div>
        </details>
        <div className="mt-12 text-center">
          <p className="font-display font-bold text-3xl mb-5">{fr ? 'Un projet similaire ?' : 'A similar project?'}</p>
          <Link to="/#contact" className="inline-block rounded-full bg-[#101826] text-white px-8 py-4 font-medium">{t('nav.cta')}</Link>
        </div>
      </div>
    </div>
  )
}