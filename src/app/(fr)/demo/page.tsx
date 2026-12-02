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

const TITLE = "Démo : agent devis → facture";
const DESCRIPTION =
  "Démo simulée : de la demande de devis reçue par mail au devis, puis à la facture, avec validation humaine. Entreprise et données fictives, aucune IA appelée.";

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
