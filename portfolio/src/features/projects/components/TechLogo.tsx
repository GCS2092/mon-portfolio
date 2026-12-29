import { useState } from 'react'

const slugs: Record<string, string> = {
  nextjs: 'nextdotjs', nodejs: 'nodedotjs', node: 'nodedotjs', vuejs: 'vuedotjs', expressjs: 'express',
  reactnative: 'react', tailwind: 'tailwindcss', postgres: 'postgresql', socketio: 'socketdotio',
  html: 'html5', css3: 'css', shadcn: 'shadcnui', neonpostgres: 'neon', vercelblob: 'vercel',
}

export function TechLogo({ name, className = 'w-5 h-5', fallback = false }: { name: string; className?: string; fallback?: boolean }) {
  const [failed, setFailed] = useState(false)
  const key = name.toLowerCase().replace(/[^a-z0-9]/g, '')
  const slug = slugs[key] ?? (key === 'html5' ? key : key.replace(/\d+$/, ''))

  if (failed || !slug) {
    return fallback ? <span className={`${className} inline-flex items-center justify-center font-display font-medium`}>{name.charAt(0)}</span> : null
  }
  return <img src={`https://cdn.simpleicons.org/${slugs[slug] ?? slug}`} alt="" loading="lazy" onError={() => setFailed(true)} className={`${className} object-contain shrink-0`} />
}