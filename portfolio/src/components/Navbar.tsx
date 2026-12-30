import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useProfile } from '../features/profile/useProfile'
import { useI18n } from '../features/i18n/useI18n'

export default function Navbar() {
  const [profile] = useProfile()
  const { t, lang, toggleLang } = useI18n()
  const { pathname } = useLocation()
  const [section, setSection] = useState('hero')
  const [hidden, setHidden] = useState(false)

  useEffect(() => {
    let last = window.scrollY
    const update = () => {
      const y = window.scrollY
      if (Math.abs(y - last) > 8) { setHidden(y > last && y > 80); last = y }
      let current = 'hero'
      for (const id of ['projects', 'contact']) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.5) current = id
      }
      setSection(current)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [pathname])

  const items = [
    { to: '/#hero', label: lang === 'fr' ? 'Accueil' : 'Home', icon: 'M3 11l9-8 9 8M5 10v10h14V10', active: pathname === '/' && section === 'hero' },
    { to: '/#projects', label: t('nav.projects'), icon: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z', active: (pathname === '/' && section === 'projects') || pathname.startsWith('/project') },
    { to: '/frameworks', label: t('nav.frameworks'), icon: 'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5', active: pathname === '/frameworks' },
    { to: '/#contact', label: t('nav.contact'), icon: 'M3 6h18v12H3zM3 7l9 7 9-7', active: pathname === '/' && section === 'contact' },
  ]
  const scrollTo = (to: string) => document.getElementById(to.split('#')[1] ?? '')?.scrollIntoView({ behavior: 'smooth' })

  return (
    <>
      <header className={`pointer-events-none fixed top-6 md:top-3 inset-x-0 z-50 px-7 md:px-6 transition-transform duration-300 motion-reduce:transition-none ${hidden ? '-translate-y-24 md:translate-y-0' : ''}`}>
        <nav className="pointer-events-auto ml-auto w-fit md:mx-auto md:w-full md:max-w-5xl flex items-center md:justify-between gap-3 bg-white/90 backdrop-blur-md shadow-sm rounded-full p-1.5 md:px-5 md:py-2">
          <Link to="/#hero" onClick={() => scrollTo('/#hero')} aria-label="Coeurson GAMA"><img src="/favicon.svg" alt="" className="w-8 h-8" /></Link>
          <div className="hidden md:flex items-center gap-6 text-sm">
            {items.map((i) => (
              <Link key={i.to} to={i.to} onClick={() => scrollTo(i.to)} className={i.active ? 'text-[#a9502f] font-medium' : 'text-slate-600 hover:text-slate-900'}>{i.label}</Link>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={toggleLang} aria-label="Toggle language" className="text-xs px-3 py-2 rounded-full bg-slate-100">{t('nav.lang')}</button>
            <a href={`mailto:${profile.email}`} className="hidden md:inline-block text-sm bg-slate-900 text-white px-4 py-2 rounded-full hover:bg-[#a9502f]">{t('nav.cta')}</a>
          </div>
        </nav>
      </header>

      <nav aria-label="Navigation" className="md:hidden fixed inset-x-3 z-50 mx-auto max-w-sm grid grid-cols-4 rounded-[28px] bg-white/95 backdrop-blur-md border border-slate-200 p-1.5 shadow-[0_8px_30px_rgba(15,23,42,0.18)]" style={{ bottom: 'calc(env(safe-area-inset-bottom) + 10px)' }}>
        {items.some((i) => i.active) && (
          <span aria-hidden="true" className="absolute top-1.5 bottom-1.5 left-1.5 w-[calc((100%-0.75rem)/4)] rounded-[22px] bg-slate-900 transition-transform duration-300 ease-out"
            style={{ transform: `translateX(${items.findIndex((i) => i.active) * 100}%)` }} />
        )}
        {items.map((i) => (
          <Link key={i.to} to={i.to} onClick={() => scrollTo(i.to)} aria-current={i.active ? 'page' : undefined}
            className={`relative flex flex-col items-center gap-0.5 py-2 min-w-0 text-[11px] font-semibold transition-colors active:scale-95 ${i.active ? 'text-white' : 'text-slate-500'}`}>
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={i.icon} /></svg>
            <span className="truncate max-w-full px-1">{i.label}</span>
          </Link>
        ))}
      </nav>
    </>
  )
}