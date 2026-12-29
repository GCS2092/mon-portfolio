export async function errorMessage(res: Response) {
  if (res.status === 401) {
    return 'Session expirée : ouvre /admin dans un nouvel onglet, reconnecte-toi, puis reviens publier ici.'
  }
  const data = await res.json().catch(() => null)
  const messages: Record<string, string> = {
    invalid_links: 'Un lien a une URL vide ou invalide (https://, mailto: ou tel:).',
    invalid_projects: 'Chaque projet doit avoir un titre et un slug unique.',
    invalid_frameworks: 'Le contenu Frameworks est mal formé.',
  }
  return messages[data?.error] ?? `La publication a échoué (erreur ${res.status}).`
}