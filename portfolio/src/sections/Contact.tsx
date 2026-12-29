import { personalInfo } from '../data/links'
import { useI18n } from '../features/i18n/useI18n'

export default function Contact() {
  const { t } = useI18n()

  return (
    <section id="contact" className="max-w-5xl mx-auto px-4 md:px-6 py-12 scroll-mt-20">
      <div className="rounded-3xl bg-blue-600 text-white p-7 md:p-12">
        <h2 className="font-display font-medium tracking-tight text-3xl md:text-5xl mb-4 whitespace-pre-line">{t('contact.title')}</h2>
        <p className="text-blue-100 max-w-md mb-8 whitespace-pre-line">{t('contact.subtitle')}</p>
        <a href={`mailto:${personalInfo.email}`} className="inline-block bg-white text-slate-900 font-medium px-6 py-3 rounded-full break-all">{personalInfo.email} &rarr;</a>
      </div>
    </section>
  )
}