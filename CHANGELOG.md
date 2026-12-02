# Changelog

## 0.10.0 - Live updates
- Open devices now pick up changes made elsewhere (new or edited recipes, notes, shopping list, pantry, ingredient prices) within about 10 seconds, and immediately when you switch back to the app or tab
- Backend: new GET /api/version endpoint backed by a write counter; the app asks it every 10 seconds while visible and reloads data only when the number changes (polling instead of a persistent connection, so it works reliably through Cloudflare Tunnel)
- Background refreshes are silent: the open recipe keeps your chosen servings, the shopping list keeps its current mode, and a failed refresh keeps the current screen
- Forms and cook mode are not refreshed, so nothing you are typing is overwritten

## 0.9.0 - Private access and GitHub hosting
- The API now requires a paired device. A device pairs once with a short one-time code (10 minutes, single use) and then keeps a long random token in the browser; only a hash of each token is stored on the server
- New "Pair a new device" button in the side menu shows a code for adding another phone or computer; the server can also print one with `python -m app.pair`, list devices with `--list` and remove them with `--revoke ID`
- Wrong pairing codes are rate limited (5 per 15 minutes)
- Photos are now served by a protected endpoint instead of the public /uploads folder, and the recipe grid loads small thumbnails (made on first request)
- Frontend can be hosted on GitHub Pages: API address from `VITE_API_URL`, site path from `VITE_BASE`, SPA deep-link fallback, and a GitHub Actions workflow that builds and deploys it
- Backend: `BASE_PATH` (e.g. /cookbook) so the API can share a hostname, `CORS_ORIGINS` to allow only your site, `ENABLE_DOCS` to turn off /docs, and new `docker-compose.prod.yml` for the home server (localhost-only port, no auto-reload, no frontend container)
- Backend: new devices and pairing_codes tables (created automatically on startup)
- Breaking: /uploads/... is no longer public and the API is now under BASE_PATH + /api
- docker-compose.prod.yml has an optional `tunnel` service (Cloudflare Tunnel in Docker, token in `TUNNEL_TOKEN`) so each project can have its own tunnel and hostname; `BASE_PATH` now defaults to empty
- Added DEPLOY.md with the server, Cloudflare Tunnel and GitHub steps and how to move existing data

## 0.8.0 - Notes in shopping list, pantry suggestions, version history
- Price notes now also show beside items on the shopping list, and notes use a larger font
- What can I make? suggests ingredients taken from your own recipes (most used first, skipping ones your pantry already covers), falling back to common staples when there are none
- Side menu shows the app version under Dark mode, with a Version history button listing all releases

## 0.7.0 - Price stores and notes
- Ingredient prices now have a store dropdown (Supermarket, Palengke, Delivery App) and an optional note
- A price's note shows beside the matching ingredient on the recipe page, in a faded color
- When an ingredient has prices from several stores in the same unit, the cheapest one is used for cost estimates
- Backend: adds source and note columns to ingredient_prices; existing databases are upgraded automatically on startup

## 0.6.0 - Ingredient prices and cost estimates
- Added an Ingredient prices page (side menu) to add, edit and delete store prices in pesos, by amount and unit (mL, L, tsp, tbsp, cup, g, kg, oz, lb, piece, plus clove, can, pack, slice, bunch)
- Recipes now estimate their total cost and cost per serving, with a price per ingredient line; costs scale with the servings stepper
- Quantities are parsed from the free-text ingredient lines (fractions like 1 1/2 and ½ included) and converted between compatible units (volume, weight, pieces)
- Ingredients without a matching price, or priced in an incompatible unit, are flagged ("Add price" / "Needs unit") with an inline form to fix it in place, and are left out of totals
- Recipe cards show an approximate cost per serving
- Shopping list shows an estimated total (and what's left to buy), with unpriced items marked TBD; picked recipes can have their servings set before being added
- Backend: new ingredient_prices table and /api/prices endpoints (created automatically on startup)

## 0.5.0 - Pantry / What can I make?
- Added a "What can I make?" page (side menu): keep a pantry list of ingredients you have on hand
- Recipes are matched against your pantry with forgiving matching on the free-text ingredient lines (partial words, plurals, small typos, quantities and prep words ignored)
- Results are ranked by how much you already have, with filters for Ready now, Missing 1-2 and Any match, and a list of what's missing
- Added "Add missing to shopping list" on each result
- Backend: new pantry_items table and /api/pantry endpoints (created automatically on startup)

## 0.4.0 - Side menu
- Added a 3-bar menu button (top left) that opens a side panel with All recipes, Add new recipe, Shopping list and a Dark mode switch
- Moved the Back button to the top right of the header; it stays visible while scrolling and no longer takes up space below the title
- Removed the cart icon and theme toggle from the header (now in the side panel)

## 0.3.0 - Shopping list and share
- Added a shopping list page (cart icon in the header): pick the recipes you're cooking, and their ingredients are listed as checkboxes grouped by dish
- Added "Add to shopping list" on a recipe (uses the servings you've selected) and a way to add one-off items like milk
- Added "Clear checked" and "Clear all" on the shopping list
- Added a Share button on a recipe that copies the title, ingredients (scaled to the chosen servings) and method to the clipboard
- Backend: new shopping_items table and /api/shopping endpoints (created automatically on startup)

## 0.2.1 - Sticky back button
- Moved the Back button into its own bar directly below the My Cookbook header; it stays pinned at the top while scrolling

## 0.2.0 - Navigation, form cleanup, dark mode
- Added a Back button (top left) on the recipe page and on the new/edit form
- Removed Prep time, Cook time and Rating from the new-recipe form (still available when editing)
- Added dark mode with a toggle in the header; follows the phone's setting on first visit and remembers your choice

## 0.1.0 - Initial scaffold
- Added FastAPI backend with PostgreSQL: recipe CRUD, per-attempt notes, photo upload (auto-resized JPEG)
- Added React + Vite frontend: recipe list, recipe page with servings scaler, add/edit form, cooking mode (screen stays awake)
- Added installable PWA setup (manifest, icons, service worker)
- Added Docker Compose dev setup (db, backend with reload, frontend with HMR)
