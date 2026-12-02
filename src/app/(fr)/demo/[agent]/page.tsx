import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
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
import { demoPath } from "@/i18n/config";

type Params = { params: Promise<{ agent: string }> };

// The agents of the list and nothing else: any other address is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return AGENT_LIST.map((agent) => ({ agent: agent.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const agent = agentBySlug((await params).agent);
  if (!agent) return { title: "404" };

  const url = `${demoPath}/${agent.slug}`;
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
            href={demoPath}
            className="go go-back self-start font-normal text-ink-muted"
          >
            <ArrowLeft aria-hidden="true" className="ico" />
            <span className="link-underline">Toutes les démos</span>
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
      </Container>

      <CTA locale="fr" />

      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Accueil", path: "/" },
          { name: "Démos", path: demoPath },
          { name: agent.name, path: `${demoPath}/${agent.slug}` },
        ])}
      />
    </>
  );
}
