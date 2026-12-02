export type ProductKind = "poser" | "suspension" | "applique" | "lampadaire";

export const KIND_LABELS: Record<ProductKind, string> = {
  poser: "Lampes à poser",
  suspension: "Suspensions",
  applique: "Appliques",
  lampadaire: "Lampadaires",
};

/** Prices are integers, in euro cents, tax included. */
export type Product = {
  id: string;
  name: string;
  kind: ProductKind;
  material: string;
  price: number;
  /** The colour of its drawing: there are no photos in the demo. */
  tint: string;
};

/** The catalogue of the demo shop. Made up, like the shop. */
export const CATALOGUE: Product[] = [
  { id: "halo", name: "Lampe Halo", kind: "poser", material: "Laiton", price: 8_900, tint: "#b98b3e" },
  { id: "galet", name: "Lampe Galet", kind: "poser", material: "Céramique", price: 6_400, tint: "#b9b2a6" },
  { id: "mira", name: "Lampe Mira", kind: "poser", material: "Laiton", price: 12_900, tint: "#a37a34" },
  { id: "orbe", name: "Suspension Orbe", kind: "suspension", material: "Verre fumé", price: 14_900, tint: "#5d5852" },
  { id: "trait", name: "Applique Trait", kind: "applique", material: "Métal noir", price: 5_900, tint: "#2b2f33" },
  { id: "arche", name: "Lampadaire Arche", kind: "lampadaire", material: "Marbre", price: 42_000, tint: "#8d9499" },
];

/** What a visitor is looking for, as fields the catalogue can be filtered on. */
export type Criteria = {
  kind: ProductKind | null;
  material: string | null;
  /** Euro cents. */
  maxPrice: number | null;
};

/**
 * The catalogue filtered on criteria. `near` holds what matches everything
 * but the budget: worth a mention, never passed off as a match.
 */
export function search(criteria: Criteria): { matches: Product[]; near: Product[] } {
  const fits = (product: Product) =>
    (criteria.kind === null || product.kind === criteria.kind) &&
    (criteria.material === null || product.material === criteria.material);
  const candidates = CATALOGUE.filter(fits);
  const inBudget = (product: Product) =>
    criteria.maxPrice === null || product.price <= criteria.maxPrice;

  return {
    matches: candidates.filter(inBudget),
    near: candidates.filter((product) => !inBudget(product)),
  };
}
