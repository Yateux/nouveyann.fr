import type { Email } from "@/demo/lib/types";

/**
 * The inbox of the demo. Five made-up requests, written the way customers
 * write: the phone numbers are in the range reserved for fiction, the
 * addresses on a reserved domain.
 */
export const EMAILS: Email[] = [
  {
    id: "fuite-evier",
    from: { name: "Claire Martin", email: "claire.martin@courriel.example" },
    subject: "Fuite sous l’évier de la cuisine, urgent",
    receivedAt: "07:42",
    body: `Bonjour,

Depuis hier soir, ça goutte sous l’évier de ma cuisine. J’ai mis une bassine et fermé le robinet d’arrêt, mais du coup je n’ai plus d’eau dans la cuisine.

Est-ce que vous pourriez passer rapidement ? Je suis disponible demain matin, ou jeudi après 17 h.

J’habite au 12 rue des Lilas, 69003 Lyon. Vous pouvez me joindre au 06 39 98 01 01.

Merci d’avance,
Claire Martin`,
  },
  {
    id: "chauffe-eau",
    from: { name: "Marc Lefèvre", email: "marc.lefevre@courriel.example" },
    subject: "Devis pour le remplacement d’un chauffe-eau",
    receivedAt: "08:15",
    body: `Bonjour,

Mon chauffe-eau électrique de 200 litres a une quinzaine d’années et il commence à suinter par le bas. Je préfère le faire remplacer avant qu’il ne lâche.

Pouvez-vous m’envoyer un devis pour un modèle équivalent, fourniture et pose ? Je suis disponible toute la semaine prochaine, plutôt en matinée.

Adresse : 8 avenue des Tilleuls, 69100 Villeurbanne.

Cordialement,
Marc Lefèvre`,
  },
  {
    id: "wc-suspendu",
    from: { name: "Sophie Bernard", email: "sophie.bernard@courriel.example" },
    subject: "Pose d’un WC suspendu",
    receivedAt: "09:03",
    body: `Bonjour,

Nous voulons remplacer le WC du rez-de-chaussée par un WC suspendu. Nous n’avons rien acheté pour l’instant : pouvez-vous nous faire un devis avec la fourniture et la pose ?

Nous sommes à la maison les lundis et les vendredis.

Sophie Bernard
27 chemin des Vignes, 69300 Caluire-et-Cuire
06 39 98 01 03`,
  },
  {
    id: "canalisation-bouchee",
    from: { name: "Karim Benali", email: "karim.benali@courriel.example" },
    subject: "douche et lavabo bouchés",
    receivedAt: "10:27",
    body: `Bonjour

la douche et le lavabo de ma salle de bain ne s’évacuent presque plus depuis 2 jours, l’eau remonte dans la douche. J’ai essayé un produit déboucheur, ça n’a rien changé.

Vous pouvez venir dans les 48h ? Je suis là en fin de journée à partir de 18h, sinon samedi matin.

Karim Benali, 5 rue de la Guillotière 69007 Lyon
tel 06 39 98 01 04`,
  },
  {
    id: "salle-de-bain",
    from: { name: "Hélène Rousseau", email: "helene.rousseau@courriel.example" },
    subject: "Rénovation complète de notre salle de bain",
    receivedAt: "11:50",
    body: `Bonjour,

Nous souhaitons refaire entièrement notre salle de bain, environ 5 m² : remplacer la baignoire par une douche à l’italienne, poser un meuble vasque et reprendre la robinetterie.

Pourriez-vous nous donner une idée du prix et des délais ? L’idéal serait que les travaux soient terminés au printemps. Nous sommes disponibles en semaine après 17 h et le samedi.

Hélène Rousseau
14 rue du Stade, 69500 Bron
06 39 98 01 05`,
  },
];
