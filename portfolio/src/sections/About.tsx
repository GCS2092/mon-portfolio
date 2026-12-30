import { useI18n } from '../features/i18n/useI18n'

export default function About() {
  const { t, lang } = useI18n()
  const steps = lang === 'fr'
    ? [
        ['On échange', 'Vous me parlez de votre activité et de votre besoin.'],
        ['Je propose', 'Nous fixons ensemble le contenu, le délai et le budget.'],
        ['Je réalise', 'Vous suivez l’avancement et donnez votre avis.'],
        ['On met en ligne', 'Votre projet est prêt à accueillir vos clients.'],
      ]
    : [
        ['We talk', 'You tell me about your business and your needs.'],
        ['I propose', 'We agree on content, timeline and budget.'],
        ['I build', 'You follow progress and give feedback.'],
        ['We launch', 'Your project is ready for your customers.'],
      ]

  return (
    <section id="about" className="max-w-6xl mx-auto px-4 md:px-6 py-16 md:py-24 scroll-mt-20">
      <h2 className="font-display font-bold text-4xl md:text-5xl tracking-tight text-[#101826] mb-3">{t('about.title')}</h2>
      <p className="max-w-2xl text-slate-600 leading-relaxed whitespace-pre-line mb-10">{t('about.body')}</p>
      <ol className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {steps.map(([title, text], i) => (
          <li key={title} className="rounded-2xl bg-white border border-slate-200 p-6">
            <span className="font-display text-4xl text-[#ff7a4d]">{i + 1}</span>
            <h3 className="mt-4 mb-2 font-display font-bold text-xl">{title}</h3>
            <p className="text-sm text-slate-600 leading-relaxed">{text}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}