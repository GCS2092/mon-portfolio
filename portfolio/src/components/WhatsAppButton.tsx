import { useLinks } from '../features/links/hooks/useLinks'

export default function WhatsAppButton() {
  const { links } = useLinks()
  const link = links.find((l) => /^https:\/\/(wa\.me|api\.whatsapp\.com)\//i.test(l.url.trim()))
  if (!link) return null
  return (
    <a href={link.url.trim()} target="_blank" rel="noopener noreferrer" className="fixed right-4 bottom-[calc(env(safe-area-inset-bottom)+90px)] md:bottom-6 z-40 rounded-full bg-[#25D366] text-[#101826] px-5 py-3 text-sm font-semibold shadow-lg">WhatsApp</a>
  )
}