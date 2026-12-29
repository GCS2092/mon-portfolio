import { StackGroups } from '../features/projects/components/StackGroups'
import { personalInfo } from '../data/links'
import { useLinks } from '../features/links/hooks/useLinks'
import { detectSocialIconKey, socialIcons } from '../features/links/icons'
import { useProjects } from '../features/projects/hooks/useProjects'
import { useI18n } from '../features/i18n/useI18n'

export default function Hero() {
  const { links } = useLinks()
  const { projects } = useProjects()
  const { t, lang } = useI18n()
  const tools = Array.from(new Set(projects.flatMap((p) => (p.stack ?? []).map((s) => s.name))))

  return (
    <section id="hero" className="max-w-5xl mx-auto px-4 md:px-6 pt-24 md:pt-28">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="md:col-span-3 rounded-3xl bg-slate-900 text-white p-7 md:p-12">
          <div className="flex items-center gap-2 text-xs text-emerald-300 mb-8">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 animate-pulse" />
            {t('hero.available')}
          </div>
          <h1 className="font-display font-semibold tracking-tight leading-[1.1] text-4xl md:text-6xl max-w-3xl mb-6">
            {lang === 'fr' ? 'Votre activité mérite ' : 'Your business deserves '}
            <span className="bg-gradient-to-r from-blue-400 to-emerald-300 bg-clip-text text-transparent">
              {lang === 'fr' ? 'd’être vue.' : 'to be seen.'}
            </span>
          </h1>
          <p className="text-slate-300 text-base md:text-lg max-w-xl leading-relaxed mb-8">{t('hero.subtitle')}</p>
          <div className="flex flex-wrap gap-3 text-sm">
            <a href="#projects" className="bg-white text-slate-900 font-medium px-6 py-3 rounded-full hover:bg-blue-100 transition-colors">{t('hero.ctaProjects')} &rarr;</a>
            <a href={`mailto:${personalInfo.email}`} className="border border-slate-700 hover:border-slate-400 px-6 py-3 rounded-full transition-colors break-all">{personalInfo.email}</a>
          </div>
        </div>

        <div className="rounded-3xl bg-blue-600 text-white p-7 flex flex-col justify-between gap-4">
          <div className="font-display text-6xl">{projects.length}</div>
          <div className="text-sm">{t('projects.count', { count: projects.length })}</div>
        </div>

        <div className="md:col-span-2 rounded-3xl bg-white p-7">
          {tools.length > 0 && (
            <>
              <div className="text-xs text-slate-500 mb-3">{t('project.stackKicker')}</div>
              <StackGroups names={tools} lang={lang} />
            </>
          )}
          <div className="flex flex-wrap gap-4 mt-4">
            {links.filter((l) => l.url).map((link) => (
              <a key={link.id} href={link.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900">
                {socialIcons[detectSocialIconKey(link.url)]}
                <span>{link.label}</span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}