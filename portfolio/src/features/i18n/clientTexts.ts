import type { Lang } from './types'
import type { TranslationKey } from './translations'

export const clientTexts: Record<Lang, Partial<Record<TranslationKey, string>>> = {
  fr: {
    'hero.available': "Disponible pour votre projet",
    'hero.subtitle': "Sites web, applications mobiles et outils de gestion, pensés pour vos clients et simples à utiliser au quotidien.",
    'hero.ctaProjects': "Voir les réalisations",
    'about.title': "Votre projet, au centre",
    'about.body': "Chaque activité est différente. Je pars de la vôtre : vos clients, vos services et vos objectifs.",
    'about.hire.kicker': "Pour vous",
    'about.hire.title': "Être visible et facile à contacter",
    'about.hire.body': "Vos clients comprennent ce que vous proposez, vous trouvent et passent à l'action, sur téléphone comme sur ordinateur.",
    'about.services.kicker': "Ce que je réalise",
    'about.services.title': "Web, mobile et gestion",
    'about.services.body': "Site vitrine, plateforme de réservation, application mobile ou espace d'administration pour garder la main sur vos contenus.",
    'projects.title': "Réalisations",
    'contact.title': "Parlons de\nvotre activité.",
    'contact.subtitle': "Décrivez-moi votre besoin,\nmême s'il n'est pas encore précis.",
    'nav.cta': "Parlons-en",
  },
  en: {
    'hero.available': "Available for your project",
    'hero.subtitle': "Websites, mobile apps and management tools, designed for your customers and easy to use every day.",
    'hero.ctaProjects': "See the work",
    'about.title': "Your project comes first",
    'about.body': "Every business is different. I start from yours: your customers, your services and your goals.",
    'about.hire.kicker': "For you",
    'about.hire.title': "Be visible and easy to reach",
    'about.hire.body': "Your customers understand what you offer, find you and take action, on phone or computer.",
    'about.services.kicker': "What I build",
    'about.services.title': "Web, mobile and management",
    'about.services.body': "Showcase website, booking platform, mobile app or admin area to stay in control of your content.",
    'projects.title': "Work",
    'contact.title': "Let's talk about\nyour business.",
    'contact.subtitle': "Tell me what you need,\neven if it is not precise yet.",
    'nav.cta': "Get in touch",
  },
}