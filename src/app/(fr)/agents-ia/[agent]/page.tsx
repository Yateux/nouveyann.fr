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

        <section className="sec" aria-labelledby="chez-vous-title">
          <div className="grid gap-x-[clamp(24px,4vw,64px)] gap-y-5 min-[901px]:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
            <div className="flex flex-col items-start gap-3">
              <h2 id="chez-vous-title" className="text-headline-lg">
                Et chez vous ?
              </h2>
              <p className="text-ink-muted">
                Cette démo tourne sur des données fictives. Chez vous, je
                branche le même agent sur vos outils et vos règles.
              </p>
              <Link href={path("contact", "fr")} className="go">
                <span className="link-underline">Parlons de votre cas</span>
                <ArrowRight aria-hidden="true" className="ico" />
              </Link>
            </div>
            <ul>
              {agent.plugs.map((plug) => (
                <li
                  key={plug}
                  className="border-t border-rule py-4 text-body-lg first:border-t-0 first:pt-0"
                >
                  {plug}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <div className="sec">
          <HowItWorks />
        </div>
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
