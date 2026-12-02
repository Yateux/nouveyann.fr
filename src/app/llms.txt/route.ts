import { siteConfig } from "@/data/site";
import { AGENT_LIST } from "@/demo/lib/agents";
import { projects, categories } from "@/data/projects";
import { jobs } from "@/data/experience";
import { getSkills } from "@/data/skills";
import { agentsPath, path, projectPath } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";

export const dynamic = "force-static";

const url = (p: string) => `${siteConfig.url}${p === "/" ? "" : p}`;

export function GET() {
  const body = [
    `# ${siteConfig.name}`,
    "",
    `> ${getDictionary("fr").home.headline.name} ${getDictionary("fr").home.headline.role} ${siteConfig.description}`,
    "",
    "## Pages",
    "",
    `- [Accueil](${url(path("home", "fr"))}) : présentation et sélection de projets`,
    `- [Projets](${url(path("projects", "fr"))}) : les 12 réalisations, par catégorie`,
    `- [Expertise](${url(path("expertise", "fr"))}) : types de projets, méthode, technologies`,
    `- [À propos](${url(path("about", "fr"))}) : présentation, parcours, compétences`,
    `- [Contact](${url(path("contact", "fr"))}) : formulaire et réservation d'appel`,
    `- [Agents IA](${url(agentsPath)}) : mise en place d’agents IA dans les outils d’une entreprise, avec trois exemples à essayer (par mail, sur un site, à la voix), simulés avec des données fictives`,
    ...AGENT_LIST.map(
      (a) => `  - [${a.name}](${url(`${agentsPath}/${a.slug}`)}) : ${a.page.lede}`,
    ),
    "",
    "## English",
    "",
    "The same site exists in English, with the same projects and the same wording.",
    "",
    `- [Home](${url(path("home", "en"))})`,
    `- [Work](${url(path("projects", "en"))})`,
    `- [Expertise](${url(path("expertise", "en"))})`,
    `- [About](${url(path("about", "en"))})`,
    `- [Contact](${url(path("contact", "en"))})`,
    "",
    "## Compétences",
    "",
    ...getSkills("fr").map((g) => `### ${g.title}\n\n${g.text}\n`),
    "",
    "## Projets",
    "",
    ...projects.map(
      (p) =>
        `- [${p.name}](${url(projectPath(p.slug, "fr"))}) : ${p.tagline} ` +
        `Type : ${categories[p.category].label}. Technologies : ${p.tech.join(", ")}.`,
    ),
    "",
    "## Parcours",
    "",
    ...jobs.map(
      (j) => `- ${j.period} : ${j.role}${j.team ? ` — ${j.team}` : ""}, ${j.company}. ${j.description}`,
    ),
    "",
    "## Contact",
    "",
    `- E-mail : ${siteConfig.email}`,
    `- Appel de trente minutes : ${siteConfig.calendly}`,
    `- LinkedIn : ${siteConfig.linkedin}`,
    `- Malt : ${siteConfig.malt}`,
    `- Localisation : ${siteConfig.location}, à distance partout en France`,
    "",
  ].join("\n");

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
