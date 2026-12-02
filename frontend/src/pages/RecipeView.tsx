import { FormEvent, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api, PriceInput, Recipe } from "../api";
import { useLiveTick } from "../live";
import { Hero } from "../Photo";
import { scaleLine } from "../scale";
import { copyText } from "../clipboard";
import { Stars, totalTime } from "../ui";
import { peso, prefill, recipeCost } from "../cost";
import PriceForm from "../PriceForm";
import { usePrices } from "../usePrices";

export default function RecipeView() {
  const { id } = useParams();
  const nav = useNavigate();
  const [r, setR] = useState<Recipe | null>(null);
  const [servings, setServings] = useState(1);
  const [note, setNote] = useState("");
  const [copied, setCopied] = useState(false);
  const [added, setAdded] = useState(false);
  const [prices, setPrices] = usePrices();
  const [linking, setLinking] = useState<number | null>(null);

  const live = useLiveTick();
  const shownId = useRef<string | null>(null);
  useEffect(() => {
    api.get(id!)
      .then((x) => {
        setR(x);
        if (shownId.current !== id) { setServings(x.servings); shownId.current = id!; } // don't reset the servings you picked on a background refresh
      })
      .catch(() => { if (shownId.current !== id) nav("/"); });
  }, [id, live]);

  if (!r) return <p className="msg">Loading…</p>;
  const factor = servings / r.servings;
  const rc = recipeCost(r.ingredients, prices);
  const savePrice = async (d: PriceInput) => { setPrices([...prices, await api.priceAdd(d)]); setLinking(null); };

  const addNote = async (e: FormEvent) => {
    e.preventDefault();
    if (!note.trim()) return;
    setR(await api.addNote(r.id, note.trim()));
    setNote("");
  };
  const share = async () => {
    const text = [
      r.title, "",
      `Ingredients (${servings} ${servings === 1 ? "serving" : "servings"})`,
      ...r.ingredients.map((l) => `- ${scaleLine(l, factor)}`), "",
      "Method",
      ...r.steps.map((s, i) => `${i + 1}. ${s}`),
    ].join("\n");
    setCopied(await copyText(text));
    setTimeout(() => setCopied(false), 2000);
  };
  const addToList = async () => {
    await api.shopAdd(r.id, r.title, r.ingredients.map((l) => scaleLine(l, factor)));
    setAdded(true);
    setTimeout(() => setAdded(false), 2500);
  };
  const remove = async () => {
    if (confirm(`Delete “${r.title}”? This can’t be undone.`)) { await api.remove(r.id); nav("/"); }
  };

  return (
    <article className="recipe">
      <Hero photo={r.photo} />
      <h1>{r.title}</h1>
      <div className="meta"><Stars value={r.rating} />{totalTime(r) && <span>{totalTime(r)} total</span>}</div>
      {r.description && <p className="lede">{r.description}</p>}
      {r.tags.length > 0 && <div className="chips">{r.tags.map((t) => <span key={t}>{t}</span>)}</div>}
      <div className="actions">
        <Link className="btn primary" to={`/recipe/${r.id}/cook?s=${servings}`}>Start cooking</Link>
        <Link className="btn" to={`/recipe/${r.id}/edit`}>Edit</Link>
        <button className="btn" onClick={share}>{copied ? "Copied ✓" : "Share"}</button>
        <button className="btn danger" onClick={remove}>Delete</button>
      </div>

      <section className="sheet">
        <h2>Ingredients</h2>
        <div className="stepper">
          <button aria-label="Fewer servings" onClick={() => setServings(Math.max(1, servings - 1))}>−</button>
          <span>{servings} {servings === 1 ? "serving" : "servings"}</span>
          <button aria-label="More servings" onClick={() => setServings(servings + 1)}>+</button>
        </div>
        {prices.length > 0 ? (
          <p className="costsum">
            Estimated cost <strong>{peso(rc.total * factor)}</strong>
            <br />{peso(rc.total / r.servings)} per serving{rc.unpriced > 0 && ` (${rc.unpriced} unpriced)`}
          </p>
        ) : (
          <p className="lede"><Link to="/prices">Set ingredient prices</Link> to see what this recipe costs.</p>
        )}
        <ul className="ingr">
          {r.ingredients.map((l, i) => {
            const c = rc.items[i];
            return (
              <li key={i}>
                <div className="irow">
                  <span>{scaleLine(l, factor)}{c.price?.note && <small className="faint"> ({c.price.note})</small>}</span>
                  {c.status === "ok" ? (
                    <span className="cost">{peso(c.cost * factor)}</span>
                  ) : c.status !== "noqty" && prices.length > 0 ? (
                    <button className="link" onClick={() => setLinking(linking === i ? null : i)}>{c.status === "unit" ? "Needs unit" : "Add price"}</button>
                  ) : null}
                </div>
                {linking === i && <PriceForm initial={prefill(l, c)} onSave={savePrice} onCancel={() => setLinking(null)} />}
              </li>
            );
          })}
        </ul>
        <div className="actions"><button className="btn" onClick={addToList}>{added ? "Added to shopping list ✓" : "Add to shopping list"}</button></div>
      </section>

      <section className="sheet">
        <h2>Method</h2>
        <ol className="steps">{r.steps.map((s, i) => <li key={i}>{s}</li>)}</ol>
      </section>

      <section className="sheet">
        <h2>Notes</h2>
        <form onSubmit={addNote} className="f">
          <textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="How did it turn out? What will you change next time?" />
          <div className="actions"><button className="btn primary">Save note</button></div>
        </form>
        {r.notes.map((n) => (
          <div className="note" key={n.id}>
            <small>{new Date(n.created_at).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}</small>
            {n.body}
            <button className="link" onClick={async () => setR(await api.delNote(n.id))}>Delete</button>
          </div>
        ))}
      </section>
    </article>
  );
}
