import { useState, type FormEvent } from 'react'
import { useProfile } from '../features/profile/useProfile'
import { useLinks } from '../features/links/hooks/useLinks'
import { useI18n } from '../features/i18n/useI18n'

export default function Contact() {
  const [profile] = useProfile()
  const { links } = useLinks()
  const { t, lang } = useI18n()
  const [data, setData] = useState({ name: '', email: '', message: '' })
  const fr = lang === 'fr'
  const labels = { name: fr ? 'Votre nom' : 'Your name', email: fr ? 'Votre e-mail' : 'Your email', message: 'Message' }
  const field = 'mt-1 w-full rounded-md bg-slate-100 px-3 py-3 text-sm'

  function send(e: FormEvent) {
    e.preventDefault()
    const subject = encodeURIComponent(`Portfolio : ${data.name}`)
    const body = encodeURIComponent(`${data.message}\n\n${data.name} (${data.email})`)
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`
  }

  return (
    <section id="contact" className="bg-[#101826] text-white py-24 scroll-mt-10">
      <div className="max-w-5xl mx-auto px-6 grid md:grid-cols-2 gap-12 items-center">
        <form onSubmit={send} className="rounded-xl bg-white text-slate-900 p-7 space-y-4">
          <h3 className="font-display text-2xl">{fr ? 'Un projet en tête ?' : 'Have a project in mind?'}</h3>
          {(['name', 'email', 'message'] as const).map((k) => (
            <label key={k} className="block text-xs font-medium">
              {labels[k]}
              {k === 'message'
                ? <textarea required rows={4} value={data[k]} onChange={(e) => setData({ ...data, [k]: e.target.value })} className={field} />
                : <input required type={k === 'email' ? 'email' : 'text'} value={data[k]} onChange={(e) => setData({ ...data, [k]: e.target.value })} className={field} />}
            </label>
          ))}
          <button type="submit" className="w-full rounded-full bg-[#101826] text-white py-3 text-sm font-semibold">{t('nav.cta')}</button>
        </form>
        <div className="order-first md:order-last">
          <h2 className="font-display font-semibold text-5xl md:text-7xl mb-8 whitespace-pre-line">{t('contact.title')}</h2>
          <a href={`mailto:${profile.email}`} className="block break-all text-slate-300">{profile.email}</a>
          <p className="text-slate-400 mt-1">{profile.location}</p>
          <div className="mt-10 flex flex-wrap gap-6">
            {links.filter((l) => l.url).map((l) => (
              <a key={l.id} href={l.url} target="_blank" rel="noopener noreferrer" className="min-w-24 border-t border-white/30 pt-2 text-sm">{l.label} &#8599;</a>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}