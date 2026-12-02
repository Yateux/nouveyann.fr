import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { JsonLd } from "@/components/ui/JsonLd";
import { NewTab } from "@/components/ui/NewTab";
import { TrackedLink } from "@/components/ui/TrackedLink";
import { CTA } from "@/components/sections/CTA";
import { ServiceVisual } from "@/components/sections/ServiceVisuals";
import { AgentPreview } from "@/demo/components/AgentPreview";
import theme from "@/demo/components/theme.module.css";
import { AGENT_LIST, SURFACE_LABELS } from "@/demo/lib/agents";
import { AGENT_FAQ, OTHER_TASKS } from "@/demo/lib/offer";
import {
  agentsServiceJsonLd,
  breadcrumbJsonLd,
  faqJsonLd,
} from "@/lib/jsonLd";
import { calendlyHref } from "@/lib/links";
import { agentsPath } from "@/i18n/config";

const TITLE = "Agents IA sur mesure : trois exemples à essayer";
const DESCRIPTION =
  "Je mets en place des agents IA dans vos outils : mail, site, agenda. Trois démos à essayer (devis et facture, assistant de boutique, agenda à la voix), avec validation humaine.";

// The demos exist in French only: no English alternate to announce.
export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: agentsPath },
  openGraph: {
    type: "website",
    locale: "fr_FR",
    url: agentsPath,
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
      {/* The opening: what is offered, and the same drawing as on the
          services, mails and documents going through one node. */}
      <Container className="in grid items-center gap-[clamp(28px,5vw,72px)] pt-[clamp(36px,6vw,80px)] min-[901px]:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-[18px]">
          <h1 className="max-w-[14ch] text-display-lg">
            Je mets des agents IA dans vos outils.
          </h1>
          <p
            className="max-w-[34rem] text-body-lg text-ink-muted"
            style={{ "--i": 1 } as CSSProperties}
          >
            Un agent prend en charge une tâche qui revient tous les jours, là
            où elle se fait : votre boîte mail, votre site, votre agenda.
          </p>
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
        </div>
        <div style={{ "--i": 3 } as CSSProperties}>
          <ServiceVisual kind="flow" locale="fr" />
        </div>
      </Container>

      <Container className={theme.root}>
        <section
          id="exemples"
          className="sec scroll-mt-24"
          aria-labelledby="exemples-title"
        >
          <div className="sec-head">
            <h2 id="exemples-title" className="text-headline-md">
              Trois agents à essayer
            </h2>
            <p className="text-ink-muted">
              Démos simulées, entreprises fictives
            </p>
          </div>

          <ul>
            {AGENT_LIST.map((agent) => (
              <li
                key={agent.id}
                className="grid items-center gap-[clamp(20px,4vw,64px)] border-t border-rule py-[clamp(28px,4vw,48px)] min-[901px]:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]"
              >
                <div className="flex min-w-0 flex-col items-start gap-3">
                  <p className="tag">{SURFACE_LABELS[agent.surface]}</p>
                  <h3 className="text-headline-lg">{agent.name}</h3>
                  <p className="max-w-[26rem] text-ink-muted">
                    {agent.pitch}
                  </p>
                  <Link href={`${agentsPath}/${agent.slug}`} className="go">
                    <span className="link-underline">
                      Essayer la démo
                      <span className="sr-only"> {agent.name}</span>
                    </span>
                    <ArrowRight aria-hidden="true" className="ico" />
                  </Link>
                </div>
                <Link
                  href={`${agentsPath}/${agent.slug}`}
                  tabIndex={-1}
                  aria-hidden="true"
                  className="block min-w-0"
                >
                  <AgentPreview surface={agent.surface} />
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="sec" aria-labelledby="autres-title">
          <div className="grid gap-x-[clamp(24px,4vw,64px)] gap-y-8 min-[901px]:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
            <div className="flex flex-col gap-2">
              <h2 id="autres-title" className="text-headline-md">
                Et aussi
              </h2>
              <p className="max-w-[26rem] text-ink-muted">
                Le même principe vaut pour toute tâche répétitive dont on
                connaît les règles.
              </p>
            </div>
            <dl>
              {OTHER_TASKS.map((task) => (
                <div
                  key={task.name}
                  className="grid gap-x-8 gap-y-1 border-t border-rule py-4 first:border-t-0 first:pt-0 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"
                >
                  <dt className="font-display text-[1.1rem] leading-[1.35] font-semibold">
                    {task.name}
                  </dt>
                  <dd className="text-ink-muted">{task.text}</dd>
                </div>
              ))}
            </dl>
          </div>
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

        <section className="sec" aria-labelledby="faq-title">
          <div className="grid gap-x-[clamp(24px,4vw,64px)] gap-y-8 min-[901px]:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
            <h2 id="faq-title" className="text-headline-md">
              Questions fréquentes
            </h2>
            <dl>
              {AGENT_FAQ.map((item) => (
                <div
                  key={item.question}
                  className="border-t border-rule py-5 first:border-t-0 first:pt-0"
                >
                  <dt className="font-display text-[1.15rem] leading-[1.35] font-semibold">
                    {item.question}
                  </dt>
                  <dd className="mt-1.5 max-w-[40rem] text-ink-muted">
                    {item.answer}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      </Container>

      <CTA
        locale="fr"
        title="Une tâche qui revient tous les jours ?"
        description="Trente minutes au téléphone, sans engagement : vous me décrivez la tâche, je vous dis si un agent peut la prendre en charge, et comment."
      />

      <JsonLd data={agentsServiceJsonLd()} />
      <JsonLd data={faqJsonLd(AGENT_FAQ)} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Accueil", path: "/" },
          { name: "Agents IA", path: agentsPath },
        ])}
      />
    </>
  );
}
