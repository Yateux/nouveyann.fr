export const siteConfig = {
  name: "Yann Nouve",
  role: "Développeur freelance",
  domain: "nouveyann.fr",
  url: "https://nouveyann.fr",
  location: "Île-de-France, France",
  region: "Île-de-France",
  country: "FR",
  email: "hello@nouveyann.fr",
  calendly: "https://calendly.com/evolspire/appel-decouverte",
  codeur: "[CODEUR_URL]",
  x: "https://x.com/yateux",
  xHandle: "yateux",
  evolspire: "https://evolspire.com",
  linkedin: "https://www.linkedin.com/in/nouve-yann/",
  malt: "https://www.malt.fr/profile/nouveyann",
  description:
    "Lead développeur fullstack freelance en Île-de-France et à distance : sites, e-commerce, applications web et mobiles, intégration de l’IA dans vos outils.",
} as const;

/**
 * The availability line of the hero and of the contact page. Set `enabled`
 * to false to remove it from both.
 */
export const availability = {
  enabled: true,
  text: {
    fr: "Disponible pour une mission freelance à partir de janvier 2027",
    en: "Available for a freelance engagement from January 2027",
  },
  linkLabel: {
    fr: "Voir mon profil Malt",
    en: "View my Malt profile",
  },
  href: siteConfig.malt,
} as const;

export const externalLinks = [
  { label: "LinkedIn", href: siteConfig.linkedin },
  { label: "Malt", href: siteConfig.malt },
  { label: "X", href: siteConfig.x },
  { label: "Evolspire", href: siteConfig.evolspire },
] as const;

export const profileUrls = [
  siteConfig.linkedin,
  siteConfig.malt,
  siteConfig.x,
  siteConfig.evolspire,
  siteConfig.codeur,
] as const;

export function isPlaceholder(value: string): boolean {
  return /^\[[A-Z_]+\]$/.test(value.trim());
}
