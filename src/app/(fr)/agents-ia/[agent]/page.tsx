import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { JsonLd } from "@/components/ui/JsonLd";
import { CTA } from "@/components/sections/CTA";
import { DemoBadge } from "@/demo/components/DemoBadge";
import { HowItWorks } from "@/demo/components/HowItWorks";
import { MailAgent } from "@/demo/components/MailAgent";
import { ShopAssistant } from "@/demo/components/ShopAssistant";
import { VoiceAgenda } from "@/demo/components/VoiceAgenda";
import theme from "@/demo/components/theme.module.css";
import { AGENT_LIST, agentBySlug } from "@/demo/lib/agents";
import { breadcrumbJsonLd } from "@/lib/jsonLd";
import { agentsPath, path } from "@/i18n/config";

type Params = { params: Promise<{ agent: string }> };

// The agents of the list and nothing else: any other address is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return AGENT_LIST.map((agent) => ({ agent: agent.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const agent = agentBySlug((await params).agent);
  if (!agent) return { title: "404" };

  const url = `${agentsPath}/${agent.slug}`;
  const { metaTitle: title, metaDescription: description } = agent.page;

  // The demos exist in French only: no English alternate to announce.
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      locale: "fr_FR",
      url,
      title: `${title} | Yann Nouve`,
      description,
      images: ["/opengraph-image"],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | Yann Nouve`,
      description,
    },
  };
}

export default async function AgentDemoPage({ params }: Params) {
  const agent = agentBySlug((await params).agent);
  if (!agent) notFound();

  return (
    <>
      <Container className={theme.root}>
        <DemoBadge />

        <header className="in flex flex-col gap-4 pt-[clamp(24px,4vw,44px)] pb-[clamp(20px,3vw,32px)]">
          <Link
            href={agentsPath}
            className="go go-back self-start font-normal text-ink-muted"
          >
            <ArrowLeft aria-hidden="true" className="ico" />
            <span className="link-underline">Agents IA : tous les exemples</span>
          </Link>
          <h1 className="max-w-[20ch] text-display-lg">{agent.page.title}</h1>
          <p className="max-w-[40rem] text-body-lg text-ink-muted">
            {agent.page.lede}
          </p>
        </header>

        {agent.surface === "mail" ? (
          <MailAgent />
        ) : agent.surface === "site" ? (
          <ShopAssistant />
        ) : (
          <VoiceAgenda />
        )}

        <div className="sec">
          <HowItWorks />
        </div>

        <section className="sec" aria-labelledby="chez-vous-title">
          <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
            <div className="flex flex-col gap-2.5">
              <h2 id="chez-vous-title" className="text-headline-lg">
                Et chez vous ?
              </h2>
              <p className="max-w-[34rem] text-body-lg text-ink-muted">
                Ce que vous venez d’essayer tourne sur des données fictives.
                Chez vous, je branche le même agent sur vos outils.
              </p>
            </div>
            <Link href={path("contact", "fr")} className="btn btn-line">
              Parlons de votre cas
              <ArrowRight aria-hidden="true" className="ico" />
            </Link>
          </div>

          {/* Row by row: what stands in the demo, what replaces it. */}
          <div className="mt-[clamp(24px,3.5vw,40px)] overflow-hidden rounded-[20px] border border-line-strong">
            <div
              aria-hidden="true"
              className="hidden grid-cols-[minmax(0,2.4fr)_minmax(0,4fr)_28px_minmax(0,5.6fr)] gap-x-5 border-b border-line-strong bg-soft px-[clamp(16px,2.4vw,28px)] py-3 text-[0.82rem] font-semibold tracking-[0.04em] text-ink-muted uppercase md:grid"
            >
              <span />
              <span>Dans cette démo</span>
              <span />
              <span>Chez vous</span>
            </div>
            <dl>
              {agent.atHome.map((row) => (
                <div
                  key={row.topic}
                  className="grid items-baseline gap-x-5 gap-y-1.5 border-t border-rule px-[clamp(16px,2.4vw,28px)] py-[clamp(16px,2vw,22px)] first:border-t-0 md:grid-cols-[minmax(0,2.4fr)_minmax(0,4fr)_28px_minmax(0,5.6fr)]"
                >
                  <dt className="font-display text-[1.15rem] leading-[1.3] font-semibold">
                    {row.topic}
                  </dt>
                  <dd className="text-ink-muted">
                    <span className="sr-only">Dans cette démo : </span>
                    {row.demo}
                  </dd>
                  <ArrowRight
                    aria-hidden="true"
                    className="size-[18px] self-center text-ink-muted max-md:hidden"
                  />
                  <dd className="text-body-lg font-medium">
                    <span className="sr-only">Chez vous : </span>
                    {row.real}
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

      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Accueil", path: "/" },
          { name: "Agents IA", path: agentsPath },
          { name: agent.name, path: `${agentsPath}/${agent.slug}` },
        ])}
      />
    </>
  );
}
