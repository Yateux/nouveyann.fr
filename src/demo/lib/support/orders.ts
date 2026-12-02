import type { Order } from "@/demo/lib/support/types";

/**
 * The order book of the demo: what the shop's back office would return.
 * Made-up orders, tracking numbers included.
 */
export const ORDERS: Order[] = [
  {
    number: "LUM-10418",
    customer: "Thomas Girard",
    placedOn: "2026-12-28",
    shippedOn: "2026-12-30",
    promisedOn: "2027-01-06",
    deliveredOn: null,
    status: "en-transit",
    carrier: "Colissimo",
    tracking: "6A 000 000 0001",
    items: [{ label: "Lampe à poser Halo, laiton", quantity: 1, unitPrice: 8_900 }],
    total: 9_490,
    invoiceNumber: "FA-2026-1203",
  },
  {
    number: "LUM-10436",
    customer: "Inès Morel",
    placedOn: "2027-01-03",
    shippedOn: "2027-01-04",
    promisedOn: "2027-01-11",
    deliveredOn: "2027-01-07",
    status: "livrée",
    carrier: "Colissimo",
    tracking: "6A 000 000 0002",
    items: [{ label: "Suspension Orbe, verre fumé", quantity: 1, unitPrice: 14_900 }],
    total: 14_900,
    invoiceNumber: "FA-2027-0009",
  },
  {
    number: "LUM-10391",
    customer: "Cabinet Perrin",
    placedOn: "2026-12-15",
    shippedOn: "2026-12-16",
    promisedOn: "2026-12-23",
    deliveredOn: "2026-12-19",
    status: "livrée",
    carrier: "Chronopost",
    tracking: "XY 000 000 0003",
    items: [{ label: "Applique Trait, noir mat", quantity: 6, unitPrice: 5_900 }],
    total: 35_400,
    invoiceNumber: "FA-2026-1184",
  },
  {
    number: "LUM-10440",
    customer: "Bruno Castel",
    placedOn: "2027-01-04",
    shippedOn: "2027-01-05",
    promisedOn: "2027-01-12",
    deliveredOn: "2027-01-08",
    status: "livrée",
    carrier: "Chronopost",
    tracking: "XY 000 000 0004",
    items: [{ label: "Lampadaire Arche, socle en marbre", quantity: 1, unitPrice: 42_000 }],
    total: 42_000,
    invoiceNumber: "FA-2027-0014",
  },
];

export function findOrder(number: string | null): Order | undefined {
  if (!number) return undefined;
  return ORDERS.find((order) => order.number === number);
}
