import { FormEvent, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { api, PantryItem, Recipe } from "../api";
import { useLiveTick } from "../live";
import { parseLine } from "../cost";
import { Match, hasAll, matchRecipes, norm } from "../match";

const STAPLES = ["Salt", "Pepper", "Cooking oil", "Sugar", "Garlic", "Onion", "Rice", "Eggs", "Butter", "Flour", "Soy sauce"];
const LEAD = /^(?:(?:large|small|medium|fresh|chopped|diced|minced|sliced|grated|ground|dried|whole|boneless|skinless)\s+)+/i;

// "1kg pork" -> "Pork", "2 tbsp soy sauce" -> "Soy sauce"
function suggestName(line: string): string {
  if (/:\s*$/.test(line)) return "";
  const n = parseLine(line).name.replace(/\s+to taste$/i, "").replace(LEAD, "").trim();
  if (!n || n.length > 40 || !norm(n).length) return "";
  return n.charAt(0).toUpperCase() + n.slice(1).toLowerCase();
}

type Mode = "ready" | "almost" | "any";
const MODES: [Mode, string][] = [["ready", "Ready now"], ["almost", "Missing 1-2"], ["any", "Any match"]];

export default function Pantry() {
  const [pantry, setPantry] = useState<PantryItem[] | null>(null);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [text, setText] = useState("");
  const [mode, setMode] = useState<Mode>("any");
  const [added, setAdded] = useState<number | null>(null);

  const live = useLiveTick();
  useEffect(() => {
    api.pantry().then(setPantry);
    api.list().then(setRecipes);
  }, [live]);

  const results = useMemo(() => matchRecipes(recipes, (pantry ?? []).map((p) => p.name)), [recipes, pantry]);
  if (!pantry) return <p className="msg">Loading…</p>;

  const add = async (names: string[]) => setPantry(await api.pantryAdd(names));
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const names = text.split(",").map((s) => s.trim()).filter(Boolean);
    if (!names.length) return;
    await add(names);
    setText("");
  };
  const addMissing = async (m: Match) => {
    await api.shopAdd(m.recipe.id, m.recipe.title, m.missing);
    setAdded(m.recipe.id);
    setTimeout(() => setAdded(null), 2500);
  };

  const covers = pantry.map((p) => norm(p.name));
  const isCovered = (n: string) => { const t = norm(n); return covers.some((p) => hasAll(p, t) || hasAll(t, p)); };
  const counts = new Map<string, { label: string; n: number }>();
  for (const r of recipes) {
    for (const line of r.ingredients) {
      const label = suggestName(line);
      if (!label) continue;
      const k = label.toLowerCase();
      counts.set(k, { label, n: (counts.get(k)?.n ?? 0) + 1 });
    }
  }
  const fromRecipes = [...counts.values()].sort((a, b) => b.n - a.n || a.label.localeCompare(b.label)).map((x) => x.label);
  const suggestions = (fromRecipes.length ? fromRecipes : STAPLES).filter((s) => !isCovered(s)).slice(0, 24);
  const shown = results
    .filter((m) => m.have.length > 0 && (mode === "any" || (mode === "ready" ? m.missing.length === 0 : m.missing.length <= 2)))
    .sort((a, b) => b.have.length / (b.have.length + b.missing.length) - a.have.length / (a.have.length + a.missing.length));

  return (
    <>
      <h1 className="pagetitle">What can I make?</h1>

      <section className="sheet">
        <h2>In my pantry</h2>
        <p className="lede">Type what you have, separated by commas. Matching is forgiving: “chicken” finds “chicken breast”, and small typos are fine.</p>
        <form className="addrow" onSubmit={submit}>
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder="eggs, rice, tomatoes" />
          <button className="btn">Add</button>
        </form>
        {pantry.length > 0 && (
          <div className="chips">
            {pantry.map((p) => (
              <button key={p.id} className="pchip" onClick={async () => setPantry(await api.pantryRemove(p.id))} aria-label={`Remove ${p.name}`}>
                {p.name} ✕
              </button>
            ))}
          </div>
        )}
        <div className="chips">
          {suggestions.map((s) => (
            <button key={s} className="pchip sugg" onClick={() => add([s])}>+ {s}</button>
          ))}
        </div>
        {pantry.length > 0 && (
          <div className="actions">
            <button className="btn danger" onClick={async () => { if (confirm("Empty your pantry list?")) { await api.pantryClear(); setPantry([]); } }}>Clear pantry</button>
          </div>
        )}
      </section>

      <div className="seg">
        {MODES.map(([k, label]) => (
          <button key={k} className={mode === k ? "on" : ""} onClick={() => setMode(k)}>{label}</button>
        ))}
      </div>

      {pantry.length === 0 && <p className="msg">Add a few ingredients to see which recipes you can make.</p>}
      {pantry.length > 0 && shown.length === 0 && <p className="msg">No recipes match that yet. Try “Any match” or add more to your pantry.</p>}
      {shown.map((m) => {
        const total = m.have.length + m.missing.length;
        return (
          <section className="sheet" key={m.recipe.id}>
            <Link to={`/recipe/${m.recipe.id}`}><h3 className="rtitle">{m.recipe.title}</h3></Link>
            <div className="bar"><i style={{ width: `${Math.round((m.have.length / total) * 100)}%` }} /></div>
            <p className="lede">{m.missing.length === 0 ? `You have all ${total} ingredients.` : `You have ${m.have.length} of ${total} ingredients.`}</p>
            {m.missing.length > 0 && (
              <>
                <p className="lede">Missing: {m.missing.join(", ")}</p>
                <div className="actions">
                  <button className="btn" onClick={() => addMissing(m)}>{added === m.recipe.id ? "Added to shopping list ✓" : "Add missing to shopping list"}</button>
                </div>
              </>
            )}
          </section>
        );
      })}
    </>
  );
}
