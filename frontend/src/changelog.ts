// Keep in sync with CHANGELOG.md at the project root. Newest first.
export type Release = { version: string; title: string; items: string[] };

export const RELEASES: Release[] = [
  {
    version: "0.10.0",
    title: "Live updates",
    items: [
      "New or changed recipes, notes, shopping items, pantry and prices show up on your other open devices within about 10 seconds, with no manual refresh",
      "Your place is kept: servings you picked and forms you are typing in aren't reset by an update",
    ],
  },
  {
    version: "0.9.0",
    title: "Private access and GitHub hosting",
    items: [
      "The app now asks for a pairing code the first time it is opened on a device, then remembers the device",
      "Menu has Pair a new device, which shows a one-time code that lasts 10 minutes",
      "Photos load faster: the recipe grid uses small versions of each photo",
      "Can be hosted as a static site on GitHub Pages and talk to the backend at your own address",
    ],
  },
  {
    version: "0.8.0",
    title: "Notes in shopping list, pantry suggestions, version history",
    items: [
      "Price notes now also show beside items on the shopping list, in a larger font",
      "What can I make? suggests ingredients taken from your own recipes (most used first, skipping ones your pantry already covers), with common staples as the fallback",
      "Side menu shows the app version and a Version history button",
    ],
  },
  {
    version: "0.7.0",
    title: "Price stores and notes",
    items: [
      "Ingredient prices have a store dropdown (Supermarket, Palengke, Delivery App) and an optional note",
      "A price's note shows beside the matching ingredient on the recipe page",
      "When several stores sell an ingredient in the same unit, the cheapest is used for cost estimates",
    ],
  },
  {
    version: "0.6.0",
    title: "Ingredient prices and cost estimates",
    items: [
      "Ingredient prices page with amounts and units (mL, L, tsp, tbsp, cup, g, kg, oz, lb, piece, and more)",
      "Recipes estimate total cost and cost per serving, scaling with the servings stepper",
      "Unpriced or incompatible-unit ingredients are flagged with an inline fix",
      "Recipe cards show approximate cost per serving",
      "Shopping list shows an estimated total and what's left to buy",
    ],
  },
  {
    version: "0.5.0",
    title: "Pantry / What can I make?",
    items: [
      "Keep a pantry list and see which recipes you can make, ranked by how much you already have",
      "Forgiving matching on free-text ingredient lines",
      "Add missing ingredients to the shopping list",
    ],
  },
  {
    version: "0.4.0",
    title: "Side menu",
    items: [
      "3-bar menu with a side panel: All recipes, Add new recipe, Shopping list, Dark mode",
      "Back button moved to the top right of the header",
    ],
  },
  {
    version: "0.3.0",
    title: "Shopping list and share",
    items: [
      "Shopping list with checkboxes grouped by dish, one-off items, and clear options",
      "Share button copies the ingredients and method to the clipboard",
    ],
  },
  {
    version: "0.2.1",
    title: "Sticky back button",
    items: ["Back button stays pinned while scrolling"],
  },
  {
    version: "0.2.0",
    title: "Navigation, form cleanup, dark mode",
    items: [
      "Back button on the recipe page and form",
      "Prep time, cook time and rating removed from the new-recipe form",
      "Dark mode",
    ],
  },
  {
    version: "0.1.0",
    title: "Initial scaffold",
    items: [
      "Recipes with photos, servings scaler, notes, and cooking mode",
      "Installable PWA on React + Vite, FastAPI and PostgreSQL",
    ],
  },
];

export const VERSION = RELEASES[0].version;
