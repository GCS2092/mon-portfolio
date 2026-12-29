import { useI18n } from '../features/i18n/useI18n'

function renderLines(text: string) {
  return text.split('\n').map((line, idx, arr) => (
    <span key={idx}>
      {line}
      {idx < arr.length - 1 ? <br /> : null}
    </span>
  ))
}

export default function About() {
  const { t } = useI18n()

  return (
    <section id="about" className="py-12 max-w-5xl mx-auto px-6">
      <div className="mb-12">
        <h2 className="text-3xl md:text-4xl font-display font-medium text-slate-900 tracking-tight">
          {t('about.title')}
        </h2>
        <p className="text-slate-600 text-sm mt-3 max-w-2xl leading-relaxed">
          {renderLines(t('about.body'))}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div id="hire" className="p-6 rounded-3xl border border-slate-200 bg-white">
          <p className="font-mono text-xs text-blue-600 mb-2">{t('about.hire.kicker')}</p>
          <h3 className="text-xl font-medium text-slate-900 mb-3">{t('about.hire.title')}</h3>
          <p className="text-sm text-slate-600 leading-relaxed">{renderLines(t('about.hire.body'))}</p>
        </div>

        <div id="services" className="p-6 rounded-3xl border border-slate-200 bg-white">
          <p className="font-mono text-xs text-blue-600 mb-2">{t('about.services.kicker')}</p>
          <h3 className="text-xl font-medium text-slate-900 mb-3">{t('about.services.title')}</h3>
          <p className="text-sm text-slate-600 leading-relaxed">{renderLines(t('about.services.body'))}</p>
        </div>
      </div>
    </section>
  )
}
