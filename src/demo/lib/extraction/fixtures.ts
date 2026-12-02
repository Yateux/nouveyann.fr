import type { Extraction } from "@/demo/lib/types";

/**
 * What the extraction returns for each email of the demo, written by hand.
 * No model produced these: they stand for what one would return.
 */
export const EXTRACTIONS: Record<string, Extraction> = {
  "fuite-evier": {
    emailId: "fuite-evier",
    client: {
      name: "Claire Martin",
      email: "claire.martin@courriel.example",
      phone: "06 39 98 01 01",
      address: "12 rue des Lilas, 69003 Lyon",
      city: "Lyon",
    },
    request: {
      type: "fuite",
      description:
        "Fuite sous l’évier de la cuisine depuis la veille. Robinet d’arrêt fermé, plus d’eau dans la cuisine.",
      urgency: "urgente",
      availability: "Demain matin, ou jeudi après 17 h",
    },
    missing: [
      "Origine de la fuite : siphon, raccord ou robinet",
      "Une photo de l’installation sous l’évier",
    ],
    confidence: 0.93,
  },
  "chauffe-eau": {
    emailId: "chauffe-eau",
    client: {
      name: "Marc Lefèvre",
      email: "marc.lefevre@courriel.example",
      phone: null,
      address: "8 avenue des Tilleuls, 69100 Villeurbanne",
      city: "Villeurbanne",
    },
    request: {
      type: "chauffe-eau",
      description:
        "Remplacement d’un chauffe-eau électrique de 200 L d’une quinzaine d’années, qui suinte par le bas. Fourniture et pose d’un modèle équivalent.",
      urgency: "normale",
      availability: "Toute la semaine prochaine, plutôt en matinée",
    },
    missing: [
      "Numéro de téléphone",
      "Type de pose : mural vertical, horizontal ou sur socle",
      "Accès : étage, ascenseur, emplacement du chauffe-eau",
    ],
    confidence: 0.88,
  },
  "wc-suspendu": {
    emailId: "wc-suspendu",
    client: {
      name: "Sophie Bernard",
      email: "sophie.bernard@courriel.example",
      phone: "06 39 98 01 03",
      address: "27 chemin des Vignes, 69300 Caluire-et-Cuire",
      city: "Caluire-et-Cuire",
    },
    request: {
      type: "wc-suspendu",
      description:
        "Remplacement du WC du rez-de-chaussée par un WC suspendu. Fourniture et pose, aucun matériel acheté.",
      urgency: "normale",
      availability: "Les lundis et les vendredis",
    },
    missing: [
      "Nature du mur derrière le WC : porteur ou cloison",
      "Type d’évacuation actuelle : au sol ou murale",
    ],
    confidence: 0.9,
  },
  "canalisation-bouchee": {
    emailId: "canalisation-bouchee",
    client: {
      name: "Karim Benali",
      email: "karim.benali@courriel.example",
      phone: "06 39 98 01 04",
      address: "5 rue de la Guillotière, 69007 Lyon",
      city: "Lyon",
    },
    request: {
      type: "debouchage",
      description:
        "Douche et lavabo de la salle de bain qui ne s’évacuent presque plus depuis deux jours, l’eau remonte dans la douche. Produit déboucheur sans effet.",
      urgency: "sous-48h",
      availability: "En fin de journée à partir de 18 h, ou samedi matin",
    },
    missing: [
      "D’autres évacuations du logement sont-elles touchées (évier, WC) ?",
      "Appartement ou maison, et à quel étage",
    ],
    confidence: 0.86,
  },
  "salle-de-bain": {
    emailId: "salle-de-bain",
    client: {
      name: "Hélène Rousseau",
      email: "helene.rousseau@courriel.example",
      phone: "06 39 98 01 05",
      address: "14 rue du Stade, 69500 Bron",
      city: "Bron",
    },
    request: {
      type: "renovation-sdb",
      description:
        "Rénovation complète d’une salle de bain d’environ 5 m² : baignoire remplacée par une douche à l’italienne, meuble vasque, robinetterie. Fin souhaitée au printemps.",
      urgency: "normale",
      availability: "En semaine après 17 h, et le samedi",
    },
    missing: [
      "Photos ou plan de la salle de bain actuelle",
      "Budget envisagé",
      "Gamme de matériaux souhaitée (carrelage, robinetterie)",
    ],
    confidence: 0.81,
  },
};
