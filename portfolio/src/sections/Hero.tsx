import Shot from '../components/Shot'
import InstallButton from '../components/InstallButton'
import CvButton from '../components/CvButton'
import { useProfile } from '../features/profile/useProfile'
import { useI18n } from '../features/i18n/useI18n'
import { useProjects } from '../features/projects/hooks/useProjects'

export default function Hero() {
  const [profile] = useProfile()
  const { t, lang } = useI18n()
  const { projects } = useProjects()
  const fr = lang === 'fr'
  const [main, second] = projects

  return (
    <section id="hero" className="overflow-hidden bg-[#101826] text-[#f6f3ec] px-6 pt-28 pb-20 md:pt-36 md:pb-28">
      <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-sm text-emerald-300 mb-6">
            <span className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse" />
            {t('hero.available')}
          </p>
          <h1 className="font-display font-bold tracking-tight leading-[0.95] text-5xl sm:text-6xl xl:text-7xl">
            {fr ? 'Votre activité mérite ' : 'Your business deserves '}
            <span className="text-[#ff7a4d]">{fr ? 'd’être vue.' : 'to be seen.'}</span>
          </h1>
          <p className="mt-6 max-w-lg text-lg text-slate-300 leading-relaxed">{t('hero.subtitle')}</p>
          <div className="mt-8 flex flex-wrap gap-3 font-medium">
            <a href="#contact" className="rounded-full bg-[#ff7a4d] text-[#101826] px-7 py-3.5 hover:bg-[#ff946f]">{t('nav.cta')}</a>
            <a href="#projects" className="rounded-full border border-white/25 px-7 py-3.5 hover:bg-white/10">{t('hero.ctaProjects')}</a>
            <InstallButton fr={fr} />
            <CvButton label={fr ? 'Télécharger mon CV' : 'Download my CV'} />
          </div>
          <p className="mt-10 pt-6 border-t border-white/10 text-sm text-slate-400">
            {profile.name} · {fr ? profile.titleFr : profile.titleEn}
          </p>
        </div>
        {main && (
          <div className="relative pb-10 pr-4">
            <div className="rounded-2xl overflow-hidden border border-white/15 bg-[#1b2638] shadow-2xl lg:-rotate-2">
              <div className="flex gap-1.5 p-3">
                <span className="w-2.5 h-2.5 rounded-full bg-[#ff7a4d]" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-300" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-300" />
              </div>
              <div className="aspect-[16/10]"><Shot key={main.slug} project={main} /></div>
            </div>
            {second && (
              <div className="absolute right-0 bottom-0 w-[27%] aspect-[9/18] overflow-hidden rounded-[1.75rem] border-[6px] border-[#05080d] bg-[#05080d] shadow-2xl rotate-3">
                <Shot key={second.slug} project={second} mobile />
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  )
}