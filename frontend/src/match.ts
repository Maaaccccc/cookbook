import type { Recipe } from "./api";

// Words that describe quantity, prep or filler rather than the ingredient itself.
const SKIP = new Set(
  ("g kg mg ml cup tbsp tsp tablespoon teaspoon oz ounce lb lbs pound pinch dash clove can pack package slice piece pcs pc " +
    "bunch handful small medium large fresh chopped diced minced sliced grated ground crushed cooked boiled optional " +
    "of and or to taste for into finely roughly about some thinly whole dried peeled melted softened plus extra more " +
    "water ice the with").split(" ")
);

const stem = (t: string) =>
  t.length <= 3 ? t
  : t.endsWith("ies") ? t.slice(0, -3) + "y"
  : t.endsWith("oes") ? t.slice(0, -2)
  : t.endsWith("s") && !t.endsWith("ss") ? t.slice(0, -1)
  : t;

export function norm(s: string): string[] {
  return s
    .toLowerCase()
    .replace(/\(.*?\)/g, " ")
    .split(/[^a-zñáéíóúü]+/)
    .map(stem)
    .filter((t) => t.length > 1 && !SKIP.has(t));
}

// True when a and b differ by at most one edit (typo tolerance).
function oneEdit(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0, edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++edits > 1) return false;
    if (a.length > b.length) i++;
    else if (a.length < b.length) j++;
    else { i++; j++; }
  }
  return edits + (a.length - i) + (b.length - j) <= 1;
}

const same = (a: string, b: string) => a === b || (a.length >= 5 && b.length >= 5 && oneEdit(a, b));
export const hasAll = (need: string[], from: string[]) => need.length > 0 && need.every((n) => from.some((f) => same(n, f)));

export type Match = { recipe: Recipe; have: string[]; missing: string[] };

// An ingredient line counts as covered when a pantry item's words all appear in it
// ("chicken" covers "500g chicken breast"), or the line's words all appear in a pantry item
// ("oil" is covered by "olive oil").
export function matchRecipes(recipes: Recipe[], pantryNames: string[]): Match[] {
  const pantry = pantryNames.map(norm).filter((t) => t.length > 0);
  return recipes.map((recipe) => {
    const have: string[] = [];
    const missing: string[] = [];
    for (const line of recipe.ingredients) {
      if (/:\s*$/.test(line)) continue; // section headings like "For the sauce:"
      const t = norm(line);
      if (!t.length) continue;
      (pantry.some((p) => hasAll(p, t) || hasAll(t, p)) ? have : missing).push(line);
    }
    return { recipe, have, missing };
  });
}
