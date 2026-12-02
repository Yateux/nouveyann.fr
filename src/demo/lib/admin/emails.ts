import type { Email } from "@/demo/lib/types";

/** The inbox of the paperwork demo: three papers to deal with, one to ignore. */
export const ADMIN_EMAILS: Email[] = [
  {
    id: "facture-energie",
    from: { name: "Volta Énergie", email: "factures@volta-energie.example" },
    subject: "Votre facture de janvier est disponible",
    receivedAt: "07:15",
    body: `Bonjour Madame Fontaine,

Votre facture n° VE-2027-004512 du 8 janvier 2027 est disponible dans votre espace client.

Montant à régler : 184,20 € TTC
Date limite de paiement : 25 janvier 2027
Contrat : local professionnel, 14 rue des Tanneurs

Vous pouvez la régler par carte ou par virement depuis votre espace client.

Votre service client Volta Énergie`,
  },
  {
    id: "echeance-assurance",
    from: {
      name: "Assurances Mérieux",
      email: "contrats@assurances-merieux.example",
    },
    subject: "Avis d’échéance, responsabilité civile professionnelle",
    receivedAt: "09:40",
    body: `Madame,

Votre contrat de responsabilité civile professionnelle n° RC-448 201 arrive à échéance.

Cotisation annuelle 2027 : 412,00 € TTC
Elle sera prélevée le 1er février 2027 sur le compte habituel.

Votre contrat est reconduit pour un an. Vous pouvez y mettre fin jusqu’au 20 janvier 2027, par lettre recommandée ou depuis votre espace assuré.

Assurances Mérieux`,
  },
  {
    id: "appel-cotisations",
    from: {
      name: "Caisse des indépendants",
      email: "ne-pas-repondre@caisse-independants.example",
    },
    subject: "Appel de cotisations du 1er trimestre 2027",
    receivedAt: "10:05",
    body: `Bonjour,

Votre appel de cotisations du 1er trimestre 2027 est émis.

Montant : 1 248,00 €
À payer au plus tard le 5 février 2027, par télépaiement depuis votre compte en ligne.
Référence : CI-2027-T1-88213

Ce message est envoyé automatiquement, merci de ne pas y répondre.`,
  },
  {
    id: "publicite-imprimante",
    from: { name: "Bureau Express", email: "offres@bureau-express.example" },
    subject: "-30 % sur les imprimantes jusqu’à dimanche",
    receivedAt: "11:22",
    body: `Bonjour,

Jusqu’à dimanche, profitez de -30 % sur toute notre gamme d’imprimantes laser, et de la livraison offerte dès 80 € d’achat.

Découvrez aussi nos nouveautés de rentrée : fauteuils, écrans, rangements.

L’équipe Bureau Express

Vous recevez ce message parce que vous êtes inscrite à notre lettre d’information.`,
  },
];
