import type { Price } from "./api";
import { hasAll, norm } from "./match";
import { parse } from "./scale";

export const UNIT_OPTIONS = ["ml", "l", "tsp", "tbsp", "cup", "g", "kg", "oz", "lb", "piece", "clove", "can", "pack", "slice", "bunch"];
export const SOURCES = ["Supermarket", "Palengke", "Delivery App"];
export const unitLabel = (u: string) => (u === "l" ? "L" : u === "ml" ? "mL" : u);
export const peso = (n: number) => "₱" + n.toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// unit -> [family, size in the family's base unit]. Only units in the same family convert.
// Volume is in mL, weight in g. Clove/can/pack/slice/bunch only match their own kind.
const UNITS: Record<string, [string, number]> = {
  ml: ["vol", 1], l: ["vol", 1000], tsp: ["vol", 5], tbsp: ["vol", 15], cup: ["vol", 240],
  g: ["wt", 1], kg: ["wt", 1000], oz: ["wt", 28.3495], lb: ["wt", 453.592],
  piece: ["cnt", 1], clove: ["clove", 1], can: ["can", 1], pack: ["pack", 1], slice: ["slice", 1], bunch: ["bunch", 1],
};
const ALIAS: Record<string, string> = {
  ml: "ml", milliliter: "ml", millilitre: "ml", l: "l", liter: "l", litre: "l",
  tsp: "tsp", teaspoon: "tsp", tbsp: "tbsp", tablespoon: "tbsp", cup: "cup",
  g: "g", gram: "g", kg: "kg", kilogram: "kg", oz: "oz", ounce: "oz", lb: "lb", lbs: "lb", pound: "lb",
  piece: "piece", pc: "piece", pcs: "piece", clove: "clove", can: "can", pack: "pack", package: "pack", slice: "slice", bunch: "bunch",
};
const unitOf = (w: string) => {
  const x = w.toLowerCase();
  return ALIAS[x] ?? ALIAS[x.replace(/es$/, "")] ?? ALIAS[x.replace(/s$/, "")];
};

const QTY = /^\s*(\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:\.\d+)?[½¼¾⅓⅔⅛]?|[½¼¾⅓⅔⅛])(?:\s*[-–]\s*\d+(?:\.\d+)?)?\s*([a-zA-Z]+)?/;

// Splits "1 1/2 cups of flour, sifted" into quantity 1.5, unit "cup", name "flour".
export function parseLine(line: string) {
  const m = line.match(QTY);
  if (!m) return { qty: NaN, unit: undefined as string | undefined, name: line.trim() };
  const unit = m[2] ? unitOf(m[2]) : undefined;
  const name = ((unit || !m[2] ? "" : m[2]) + line.slice(m[0].length))
    .replace(/\(.*?\)/g, "").split(",")[0].replace(/^\s*of\s+/i, "").trim();
  return { qty: parse(m[1]), unit, name };
}

// ok: priced | noqty: no amount ("salt to taste") so ignored | unpriced: no price entry | unit: price exists but in an incompatible unit
export type LineCost = { status: "ok" | "noqty" | "unpriced" | "unit"; cost: number; price?: Price };

export function lineCost(line: string, prices: Price[]): LineCost {
  const p = parseLine(line);
  const tokens = norm(p.name);
  if (Number.isNaN(p.qty) || !tokens.length) return { status: "noqty", cost: 0 };
  const cands = prices
    .filter((x) => { const t = norm(x.name); return hasAll(t, tokens) || hasAll(tokens, t); })
    .sort((a, b) => norm(b.name).length - norm(a.name).length);
  if (!cands.length) return { status: "unpriced", cost: 0 };
  const [fam, base] = UNITS[p.unit ?? "piece"];
  const fits = cands.filter((c) => UNITS[c.unit]?.[0] === fam);
  if (!fits.length) return { status: "unit", cost: 0, price: cands[0] };
  const costOf = (c: Price) => (c.price * p.qty * base) / (c.amount * UNITS[c.unit][1]);
  // Prefer the most specific name; if several stores sell it, use the cheapest.
  const hit = fits.sort((a, b) => norm(b.name).length - norm(a.name).length || costOf(a) - costOf(b))[0];
  return { status: "ok", cost: costOf(hit), price: hit };
}

// Totals are for the recipe as written; multiply by (servings / recipe.servings) to scale.
export function recipeCost(lines: string[], prices: Price[]) {
  const items = lines.map((l) => lineCost(l, prices));
  return {
    items,
    total: items.reduce((s, c) => s + (c.status === "ok" ? c.cost : 0), 0),
    unpriced: items.filter((c) => c.status === "unpriced" || c.status === "unit").length,
  };
}

// Starting values for the "add price" form opened from an ingredient line.
export function prefill(line: string, c: LineCost) {
  const p = parseLine(line);
  return { name: c.price?.name ?? p.name, amount: "", unit: p.unit ?? "piece", price: "", source: SOURCES[0], note: "" };
}
