import { useEffect, type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { animate, inView } from 'motion'
import { motion, MotionConfig } from 'motion/react'

const targets = '.site section h2, .site section p, .site .grid > *, .site details'

export default function PageTransition({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  const admin = pathname.startsWith('/admin')

  useEffect(() => {
    if (admin || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const seen = new Set<HTMLElement>()
    const stops: (() => void)[] = []

    const scan = () => {
      document.querySelectorAll<HTMLElement>(targets).forEach((el) => {
        if (seen.has(el) || el.closest('header')) return
        for (let p = el.parentElement; p; p = p.parentElement) if (seen.has(p)) return
        seen.add(el)
        el.style.opacity = '0'
        const delay = Math.min(Array.from(el.parentElement?.children ?? []).indexOf(el), 5) * 0.09
        const stop = inView(el, () => {
          animate(el, { opacity: [0, 1], y: [40, 0] }, { duration: 0.7, delay, ease: [0.2, 0.7, 0.2, 1] })
          stop()
        }, { amount: 0.15 })
        stops.push(stop)
      })
    }

    scan()
    const observer = new MutationObserver(scan)
    observer.observe(document.body, { childList: true, subtree: true })
    return () => {
      observer.disconnect()
      stops.forEach((stop) => stop())
      seen.forEach((el) => { el.style.opacity = '' })
    }
  }, [pathname, admin])

  if (admin) return <>{children}</>
  return (
    <MotionConfig reducedMotion="user">
      <motion.div key={pathname} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: 'easeOut' }}>
        {children}
      </motion.div>
    </MotionConfig>
  )
}