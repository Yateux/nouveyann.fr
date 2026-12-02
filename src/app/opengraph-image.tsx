import { OG_CONTENT_TYPE, OG_SIZE, renderOgImage } from "@/lib/ogImage";

export const alt =
  "Yann Nouve, lead développeur fullstack freelance en Île-de-France : sites, e-commerce, applications et intégration IA.";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function OpenGraphImage() {
  return renderOgImage({
    eyebrow: "Lead dev fullstack · Intégration IA",
    title: "Je mets vos idées en ligne.",
    subtitle: "Sites, e-commerce, applications sur mesure et agents IA.",
  });
}
