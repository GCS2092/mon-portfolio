import { useEffect, useState } from 'react'

export default function CvButton({ label }: { label: string }) {
  const [exists, setExists] = useState(false)
  useEffect(() => {
    fetch('/api/cv?check=1').then((r) => r.json()).then((d) => setExists(Boolean(d.exists))).catch(() => {})
  }, [])
  if (!exists) return null
  return <a href="/api/cv" className="rounded-full border border-white/25 px-7 py-3.5 hover:bg-white/10">{label}</a>
}