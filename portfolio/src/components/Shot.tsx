import { useState } from 'react'
import type { Project } from '../features/projects/types'

export default function Shot({ project, mobile = false }: { project: Project; mobile?: boolean }) {
  const [failed, setFailed] = useState('')
  const [loaded, setLoaded] = useState('')
  const link = project.link?.trim() ?? ''
  const size = mobile ? 'w=390&h=844&vpw=390&vph=844' : 'w=1200&h=750&vpw=1280&vph=800'
  const src = project.image?.trim() || (link.startsWith('http') ? `https://s.wordpress.com/mshots/v1/${encodeURIComponent(link)}?${size}` : '')

  if (!src || failed === src) {
    return <div className="w-full h-full flex items-center justify-center p-4 text-center font-display text-2xl bg-gradient-to-br from-[#243447] to-[#e4572e] text-white">{project.title}</div>
  }
  return (
    <div className={`w-full h-full ${loaded === src ? '' : 'bg-slate-300 animate-pulse motion-reduce:animate-none'}`}>
      <img src={src} alt={project.title} loading="lazy" onLoad={() => setLoaded(src)} onError={() => setFailed(src)} className={`w-full h-full object-cover object-top transition-opacity duration-500 ${loaded === src ? 'opacity-100' : 'opacity-0'}`} />
    </div>
  )
}