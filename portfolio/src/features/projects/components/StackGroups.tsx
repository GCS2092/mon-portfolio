import { TechLogo } from './TechLogo'

export const stackOrder = ['Interface', 'Serveur', 'Données', 'Services et outils']

export function groupOf(name: string) {
  if (/postgres|mysql|mongo|sqlite|prisma|redis|supabase|neon|firebase/i.test(name)) return 'Données'
  if (/react|next(?!auth|-auth)|vue|angular|svelte|tailwind|css|html|typescript|javascript|vite|pwa|leaflet|flutter|bootstrap/i.test(name)) return 'Interface'
  if (/nest|node|express|strapi|laravel|django|php|python|socket|jwt|auth|api/i.test(name)) return 'Serveur'
  return 'Services et outils'
}

export function groupLabel(group: string, lang: string) {
  const english: Record<string, string> = { Interface: 'Frontend', Serveur: 'Backend', 'Données': 'Data', 'Services et outils': 'Services and tools' }
  return lang === 'fr' ? group : english[group]
}

export function StackGroups({ names, lang }: { names: string[]; lang: string }) {
  const unique = new Map<string, string>()
  for (const name of names) {
    const clean = name.trim().replace(/\s+\d+(\.\d+)*$/, '')
    if (clean) unique.set(clean.toLowerCase(), clean)
  }
  const list = [...unique.values()].sort((a, b) => a.localeCompare(b))

  return (
    <div className="flex flex-col gap-4">
      {stackOrder.map((group) => {
        const items = list.filter((n) => groupOf(n) === group)
        if (!items.length) return null
        return (
          <div key={group}>
            <h3 className="text-xs font-medium text-slate-500 mb-2">{groupLabel(group, lang)}</h3>
            <ul className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {items.map((name) => (
                <li key={name} title={name} className="flex items-center gap-2 min-w-0 rounded-xl bg-slate-100 px-3 py-2 text-xs">
                  <TechLogo name={name} className="w-4 h-4 shrink-0" fallback />
                  <span className="truncate">{name}</span>
                </li>
              ))}
            </ul>
          </div>
        )
      })}
    </div>
  )
}