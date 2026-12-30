import { Link } from 'react-router-dom'
import Shot from '../components/Shot'
import { useProjects } from '../features/projects/hooks/useProjects'
import { useI18n } from '../features/i18n/useI18n'
import { getProjectShortDescription, getProjectTitle } from '../features/projects/i18n'

const tints = ['bg-[#e9e2d3]', 'bg-[#dce5e1]', 'bg-[#f1ddd3]', 'bg-[#dde2ec]']

export default function Projects() {
  const { t, lang } = useI18n()
  const { projects } = useProjects()
  const fr = lang === 'fr'

  return (
    <section id="projects" className="bg-[#f6f3ec] text-[#101826] px-4 md:px-6 py-20 md:py-28 scroll-mt-10">
      <div className="max-w-6xl mx-auto">
        <h2 className="font-display font-bold tracking-tight text-5xl md:text-7xl mb-12">{t('projects.title')}</h2>
        <div className="space-y-6">
          {projects.map((p, i) => (
            <article key={p.slug} className={`group grid md:grid-cols-5 gap-8 items-center rounded-[2rem] p-5 md:p-10 ${tints[i % tints.length]}`}>
              <Link to={`/project/${p.slug}`} className={`md:col-span-3 block aspect-[16/10] overflow-hidden rounded-xl shadow-xl ${i % 2 ? 'md:order-last' : ''}`}>
                <div className="w-full h-full transition-transform duration-500 group-hover:scale-105"><Shot project={p} /></div>
              </Link>
              <div className="md:col-span-2 min-w-0">
                <p className="text-sm text-slate-600 mb-3">{p.year}</p>
                <h3 className="font-display font-bold text-3xl md:text-4xl tracking-tight mb-4 break-words">{getProjectTitle(p, lang)}</h3>
                <p className="text-slate-700 leading-relaxed mb-5">{getProjectShortDescription(p, lang)}</p>
                <div className="flex flex-wrap items-center gap-5 text-sm font-medium">
                  <Link to={`/project/${p.slug}`} className="rounded-full bg-[#101826] text-white px-6 py-3 transition-transform active:scale-95">{t('projects.viewProjectCta')}</Link>
                  {p.link?.startsWith('http') && <a href={p.link} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">{fr ? 'Site en ligne' : 'Live site'} ↗</a>}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}