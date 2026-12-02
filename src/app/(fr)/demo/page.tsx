import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { JsonLd } from "@/components/ui/JsonLd";
import { NewTab } from "@/components/ui/NewTab";
import { PageHeader } from "@/components/ui/PageHeader";
import { TrackedLink } from "@/components/ui/TrackedLink";
import { CTA } from "@/components/sections/CTA";
import theme from "@/demo/components/theme.module.css";
import { AGENT_LIST, SURFACE_LABELS } from "@/demo/lib/agents";
import { breadcrumbJsonLd } from "@/lib/jsonLd";
import { calendlyHref } from "@/lib/links";
import { demoPath } from "@/i18n/config";

const TITLE = "Agents IA sur mesure : trois exemples à essayer";
const DESCRIPTION =
  "Je mets en place des agents IA dans vos outils : mail, site, agenda. Trois démos à essayer (devis et facture, assistant de boutique, agenda à la voix), avec validation humaine.";

// The demos exist in French only: no English alternate to announce.
export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: demoPath },
  openGraph: {
    type: "website",
    locale: "fr_FR",
    url: demoPath,
    title: `${TITLE} | Yann Nouve`,
    description: DESCRIPTION,
    images: ["/opengraph-image"],
  },
  twitter: {
    card: "summary_large_image",
    title: `${TITLE} | Yann Nouve`,
    description: DESCRIPTION,
  },
};

/** Tasks an agent can take on, beyond the three shown. Examples, not a catalogue. */
const OTHER_TASKS = [
  {
    name: "Relancer les factures impayées",
    text: "Il repère les retards, adapte le ton à leur ancienneté et prépare chaque relance.",
  },
  {
    name: "Trier les demandes entrantes",
    text: "Il lit chaque demande, la qualifie et l’oriente vers la bonne personne, avec un résumé.",
  },
  {
    name: "Saisir les factures fournisseurs",
    text: "Il lit la facture, la rapproche du bon de commande et signale les écarts.",
  },
  {
    name: "Chercher dans vos documents",
    text: "Il répond aux questions de l’équipe à partir de vos procédures et de vos contrats, en citant la source.",
  },
  {
    name: "Rédiger les comptes rendus",
    text: "Il transforme une réunion en décisions, en tâches et en relances datées.",
  },
  {
    name: "Suivre les papiers et les échéances",
    text: "Il lit factures et avis d’échéance, note quoi payer et pour quand, et pose les rappels.",
  },
];

const METHOD = [
  {
    name: "On choisit une tâche",
    text: "Une seule, répétitive, dont on connaît les règles. Un appel suffit pour savoir si un agent peut la prendre en charge.",
  },
  {
    name: "Je le branche sur vos outils",
    text: "Votre messagerie, votre site, votre base, votre agenda. Vos règles sont écrites dans le code : l’IA comprend la demande, elle ne décide ni d’un prix ni d’un remboursement.",
  },
  {
    name: "Vous gardez la main",
    text: "L’agent prépare et propose, vous validez. Chaque action est tracée, et ce qui sort du cadre vous revient.",
  },
];

export default function AgentsPage() {
  return (
    <>
      <PageHeader
        title="Je mets des agents IA dans vos outils."
        lead="Un agent prend en charge une tâche qui revient tous les jours, là où elle se fait : votre boîte mail, votre site, votre agenda. Trois exemples à essayer, puis parlons du vôtre."
      >
        <div
          className="flex flex-wrap gap-3 pt-2"
          style={{ "--i": 2 } as CSSProperties}
        >
          <a href="#exemples" className="btn btn-solid">
            Essayer un agent
            <ArrowRight aria-hidden="true" className="ico" />
          </a>
          <TrackedLink
            event="booking_click"
            payload={{ from: "agents" }}
            href={calendlyHref}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-line"
          >
            Réserver un appel
            <NewTab label="nouvel onglet" />
          </TrackedLink>
        </div>
      </PageHeader>

      <Container className={theme.root}>
        <section
          id="exemples"
          className="sec scroll-mt-24"
          aria-labelledby="exemples-title"
        >
          <h2 id="exemples-title" className="text-headline-md">
            Trois agents à essayer
          </h2>
          <p className="mt-2 max-w-[40rem] text-ink-muted">
            Trois démos simulées, sur des entreprises fictives : aucune IA
            n’est appelée, mais tout le reste fonctionne comme en production.
          </p>

          <ul className="mt-[clamp(20px,3vw,32px)]">
            {AGENT_LIST.map((agent) => (
              <li
                key={agent.id}
                className="grid gap-x-[clamp(24px,4vw,64px)] gap-y-3 border-t border-rule py-[clamp(24px,3.5vw,40px)] min-[901px]:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]"
              >
                <div className="flex min-w-0 flex-col gap-1">
                  <p className="tag">{SURFACE_LABELS[agent.surface]}</p>
                  <h3 className="text-headline-lg">{agent.name}</h3>
                  <p className="text-ink-muted">
                    {agent.company.name} ({agent.company.fictional}),{" "}
                    {agent.company.activity.toLowerCase()}
                  </p>
                </div>
                <div className="flex min-w-0 flex-col items-start gap-3">
                  <p className="max-w-[40rem] text-body-lg">
                    {agent.page.lede}
                  </p>
                  <p className="max-w-[40rem] text-ink-muted">
                    Pour qui : {agent.audience.charAt(0).toLowerCase()}
                    {agent.audience.slice(1)}.
                  </p>
                  <Link href={`${demoPath}/${agent.slug}`} className="go">
                    <span className="link-underline">
                      Essayer la démo {agent.name}
                    </span>
                    <ArrowRight aria-hidden="true" className="ico" />
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="sec" aria-labelledby="autres-title">
          <h2 id="autres-title" className="text-headline-md">
            Ce qu’un agent peut aussi prendre en charge
          </h2>
          <p className="mt-2 max-w-[40rem] text-ink-muted">
            Les trois démos sont des exemples. Le même principe s’applique à
            toute tâche répétitive dont on connaît les règles.
          </p>
          <dl className="mt-[clamp(20px,3vw,32px)] grid gap-x-[clamp(24px,4vw,64px)] md:grid-cols-2">
            {OTHER_TASKS.map((task) => (
              <div key={task.name} className="border-t border-rule py-5">
                <dt className="font-display text-[1.15rem] leading-[1.3] font-semibold">
                  {task.name}
                </dt>
                <dd className="mt-1 max-w-[34rem] text-ink-muted">
                  {task.text}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="sec" aria-labelledby="methode-title">
          <h2 id="methode-title" className={theme.title}>
            Comment je m’y prends
          </h2>
          <p className={theme.text}>
            Je développe depuis 2023 les interfaces de la plateforme MLOps de
            BNP Paribas Personal Finance, au sein de l’équipe plateforme IA.
            Pour vous, la même exigence : un agent qu’on peut vérifier.
          </p>
          <ol className={theme.steps}>
            {METHOD.map((step, index) => (
              <li key={step.name} className={theme.step}>
                <span className={theme.stepRank} aria-hidden="true">
                  {index + 1}
                </span>
                <span className={theme.stepWho}>{step.name}</span>
                <span className={theme.stepWhat}>{step.text}</span>
              </li>
            ))}
          </ol>
        </section>
      </Container>

      <CTA
        locale="fr"
        title="Une tâche qui revient tous les jours ?"
        description="Trente minutes au téléphone, sans engagement : vous me décrivez la tâche, je vous dis si un agent peut la prendre en charge, et comment."
      />

      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Accueil", path: "/" },
          { name: "Agents IA", path: demoPath },
        ])}
      />
    </>
  );
}
