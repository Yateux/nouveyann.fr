import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { JsonLd } from "@/components/ui/JsonLd";
import { CTA } from "@/components/sections/CTA";
import { DemoBadge } from "@/demo/components/DemoBadge";
import { HowItWorks } from "@/demo/components/HowItWorks";
import { Workspace } from "@/demo/components/Workspace";
import theme from "@/demo/components/theme.module.css";
import { breadcrumbJsonLd } from "@/lib/jsonLd";
import { demoPath } from "@/i18n/config";

const TITLE = "Démo : des agents IA sur une boîte mail";
const DESCRIPTION =
  "Démo simulée de deux agents : du mail au devis puis à la facture, et le support client d’une boutique en ligne. Validation humaine, entreprises et données fictives.";

// The demo exists in French only: no English alternate to announce.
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

export default function DemoPage() {
  return (
    <>
      <Container className={theme.root}>
        <DemoBadge />
        <Workspace />
        <div className="sec">
          <HowItWorks />
        </div>
      </Container>

      <CTA locale="fr" />

      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Accueil", path: "/" },
          { name: "Démo", path: demoPath },
        ])}
      />
    </>
  );
}
