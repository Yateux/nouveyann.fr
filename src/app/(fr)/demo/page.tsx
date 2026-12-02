import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHeader } from "@/components/ui/PageHeader";
import { CTA } from "@/components/sections/CTA";
import { DemoBadge } from "@/demo/components/DemoBadge";
import { HowItWorks } from "@/demo/components/HowItWorks";
import theme from "@/demo/components/theme.module.css";
import { AGENT_LIST } from "@/demo/lib/agents";
import { breadcrumbJsonLd } from "@/lib/jsonLd";
import { demoPath } from "@/i18n/config";

const TITLE = "Démos : trois agents IA à essayer";
const DESCRIPTION =
  "Trois démos simulées d’agents IA : du mail au devis puis à la facture, le support client d’une boutique, les papiers et les échéances. Validation humaine, données fictives.";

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

export default function DemosPage() {
  return (
    <>
      <PageHeader
        title="Trois agents à essayer."
        lead="Chacun travaille sur la boîte mail d’une entreprise fictive : il lit, prépare, puis s’arrête avant d’agir. C’est vous qui validez."
      />

      <Container className={theme.root}>
        <DemoBadge />

        <ul className="pt-[clamp(20px,3vw,32px)]">
          {AGENT_LIST.map((agent) => (
            <li
              key={agent.id}
              className="grid gap-x-[clamp(24px,4vw,64px)] gap-y-3 border-t border-rule py-[clamp(24px,3.5vw,40px)] min-[901px]:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]"
            >
              <div className="flex min-w-0 flex-col gap-1">
                <h2 className="text-headline-lg">{agent.name}</h2>
                <p className="text-ink-muted">
                  {agent.company.name} ({agent.company.fictional}),{" "}
                  {agent.company.activity.toLowerCase()}
                </p>
              </div>
              <div className="flex min-w-0 flex-col items-start gap-3">
                <p className="max-w-[40rem] text-body-lg">{agent.page.lede}</p>
                <p className="max-w-[40rem] text-ink-muted">
                  Pour qui : {agent.audience.toLowerCase()}.
                </p>
                <Link href={`${demoPath}/${agent.slug}`} className="go">
                  <span className="link-underline">
                    Essayer l’agent {agent.name}
                  </span>
                  <ArrowRight aria-hidden="true" className="ico" />
                </Link>
              </div>
            </li>
          ))}
        </ul>

        <div className="sec">
          <HowItWorks />
        </div>
      </Container>

      <CTA locale="fr" />

      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Accueil", path: "/" },
          { name: "Démos", path: demoPath },
        ])}
      />
    </>
  );
}
