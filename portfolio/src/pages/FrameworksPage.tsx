import { useProjects } from '../features/projects/hooks/useProjects'
import { Link } from 'react-router-dom'
import { useI18n } from '../features/i18n/useI18n'

export default function FrameworksPage() {
  const { lang } = useI18n()
  const fr = lang === 'fr'
  const { projects } = useProjects()
  const examples = [/cam\s*cong/i, /vtc/i, /future/i].map((re, i) => ({ index: [0, 1, 3][i], project: projects.find((p) => re.test(p.title)) }))
  const icons = [
    'M3 5h18v14H3zM3 9h18',
    'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5M9 15l2 2 4-4',
    'M7 3h10v18H7zM11 18h2',
    'M4 6h10M18 6h2M14 4v4M4 12h4M12 12h8M8 10v4M4 18h12M16 16v4',
  ]
  const services = fr
    ? [
        ['Site vitrine', 'Présentez votre activité et permettez à vos clients de vous contacter facilement.'],
        ['Réservation en ligne', 'Vos clients réservent depuis leur téléphone, vous suivez les demandes.'],
        ['Application mobile', 'Votre service à portée de main, sur le téléphone de vos clients.'],
        ['Espace de gestion', 'Modifiez vous-même vos contenus, vos tarifs et vos informations.'],
      ]
    : [
        ['Showcase website', 'Present your business and let customers reach you easily.'],
        ['Online booking', 'Customers book from their phone, you follow the requests.'],
        ['Mobile app', 'Your service right on your customers’ phones.'],
        ['Management area', 'Update your content, prices and details yourself.'],
      ]

  return (
    <div className="min-h-screen bg-[#f6f3ec] text-[#101826]">
      <header className="bg-[#101826] text-[#f6f3ec] px-6 pt-24 pb-16 md:pt-36 md:pb-24">
        <h1 className="max-w-6xl mx-auto font-display font-bold tracking-tight text-5xl md:text-7xl">
          {fr ? 'Ce que je peux faire ' : 'What I can do '}
          <span className="text-[#ff7a4d]">{fr ? 'pour vous.' : 'for you.'}</span>
        </h1>
      </header>
      <div className="max-w-6xl mx-auto px-4 md:px-6 py-16 grid md:grid-cols-2 gap-4">
        {services.map(([title, text], i) => {
          const example = examples.find((e) => e.index === i)?.project
          return (
            <article key={title} className="flex flex-col items-start rounded-[2rem] bg-white p-7 md:p-10">
              <span className="mb-5 grid h-12 w-12 place-items-center rounded-2xl bg-[#ff7a4d]/15 text-[#a9502f]">
                <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={icons[i]} /></svg>
              </span>
              <h2 className="font-display font-bold text-2xl md:text-3xl mb-3">{title}</h2>
              <p className="text-slate-700 leading-relaxed">{text}</p>
              {example && (
                <Link to={`/project/${example.slug}`} className="mt-5 text-sm font-medium text-[#a9502f] underline underline-offset-4">{fr ? 'Voir un exemple' : 'See an example'} →</Link>
              )}
            </article>
          )
        })}
      </div>
      <div className="px-6 pb-24 text-center">
        <Link to="/#contact" className="inline-block rounded-full bg-[#ff7a4d] px-8 py-4 font-medium">{fr ? 'Parlons de votre projet' : 'Let’s talk about your project'}</Link>
      </div>
    </div>
  )
}