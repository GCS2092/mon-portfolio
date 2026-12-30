import { useEffect, useState } from 'react'

type InstallEvent = Event & { prompt: () => Promise<void> }

let pending: InstallEvent | null = null
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault()
  pending = e as InstallEvent
  window.dispatchEvent(new Event('pwa-ready'))
})

export default function InstallButton({ fr }: { fr: boolean }) {
  const [ready, setReady] = useState(Boolean(pending))
  useEffect(() => {
    const update = () => setReady(Boolean(pending))
    update()
    window.addEventListener('pwa-ready', update)
    return () => window.removeEventListener('pwa-ready', update)
  }, [])
  if (!ready) return null
  return (
    <button type="button" className="rounded-full px-4 py-3.5 underline underline-offset-4"
      onClick={async () => { await pending?.prompt(); pending = null; setReady(false) }}>
      {fr ? "Installer l'application" : 'Install the app'}
    </button>
  )
}