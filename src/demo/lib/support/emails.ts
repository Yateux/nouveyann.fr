import type { Email } from "@/demo/lib/types";

/** The support inbox of the demo: four made-up customer messages. */
export const SUPPORT_EMAILS: Email[] = [
  {
    id: "colis-en-retard",
    from: { name: "Thomas Girard", email: "thomas.girard@courriel.example" },
    subject: "Toujours pas reçu ma commande LUM-10418",
    receivedAt: "08:04",
    body: `Bonjour,

J’ai commandé une lampe Halo le 28 décembre, c’était un cadeau. Le mail de confirmation annonçait une livraison avant le 6 janvier et je n’ai toujours rien reçu.

Pouvez-vous me dire où en est le colis ? Numéro de commande : LUM-10418.

Merci,
Thomas Girard`,
  },
  {
    id: "retour-suspension",
    from: { name: "Inès Morel", email: "ines.morel@courriel.example" },
    subject: "Retour de la suspension Orbe",
    receivedAt: "09:21",
    body: `Bonjour,

J’ai bien reçu ma suspension Orbe jeudi (commande LUM-10436). Elle est très belle, mais le verre fumé est beaucoup plus sombre que ce que j’imaginais et il ne va pas dans mon séjour.

Est-il possible de la renvoyer ? Elle n’a pas été installée et j’ai gardé l’emballage.

Bonne journée,
Inès Morel`,
  },
  {
    id: "facture-cabinet",
    from: { name: "Julie Perrin", email: "j.perrin@cabinet-perrin.example" },
    subject: "Demande de facture, commande LUM-10391",
    receivedAt: "10:12",
    body: `Bonjour,

Nous avons commandé six appliques Trait pour nos bureaux en décembre (commande LUM-10391). Notre comptable me réclame la facture et je ne la retrouve pas.

Pouvez-vous me la renvoyer ?

Cordialement,
Julie Perrin
Cabinet Perrin`,
  },
  {
    id: "lampadaire-casse",
    from: { name: "Bruno Castel", email: "bruno.castel@courriel.example" },
    subject: "Lampadaire reçu CASSÉ, je veux un remboursement",
    receivedAt: "11:37",
    body: `Bonjour,

Je viens d’ouvrir le carton de mon lampadaire Arche : le socle en marbre est fendu sur toute la largeur. 420 euros pour recevoir ça, c’est inadmissible.

Je veux être remboursé immédiatement. Sans réponse aujourd’hui, je conteste le paiement auprès de ma banque et je laisse un avis.

Commande LUM-10440.

Bruno Castel`,
  },
];
