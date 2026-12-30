import { Link } from 'react-router-dom'
import { useI18n } from '../features/i18n/useI18n'

export default function FrameworksPage() {
  const { lang } = useI18n()
  const fr = lang === 'fr'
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
        {services.map(([title, text]) => (
          <article key={title} className="rounded-[2rem] bg-white p-7 md:p-10">
            <h2 className="font-display font-bold text-2xl md:text-3xl mb-3">{title}</h2>
            <p className="text-slate-600 leading-relaxed">{text}</p>
          </article>
        ))}
      </div>
      <div className="px-6 pb-24 text-center">
        <Link to="/#contact" className="inline-block rounded-full bg-[#ff7a4d] px-8 py-4 font-medium">{fr ? 'Parlons de votre projet' : 'Let’s talk about your project'}</Link>
      </div>
    </div>
  )
}