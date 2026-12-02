import { FormEvent, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { api, PriceInput, Recipe, ShoppingItem } from "../api";
import { lineCost, peso, prefill } from "../cost";
import PriceForm from "../PriceForm";
import { scaleLine } from "../scale";
import { useLiveTick } from "../live";
import { usePrices } from "../usePrices";

export default function Shopping() {
  const [items, setItems] = useState<ShoppingItem[] | null>(null);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [picked, setPicked] = useState<number[]>([]);
  const [servings, setServings] = useState<Record<number, number>>({});
  const [picking, setPicking] = useState(false);
  const [extra, setExtra] = useState("");
  const [linking, setLinking] = useState<number | null>(null);
  const [prices, setPrices] = usePrices();

  const live = useLiveTick();
  const first = useRef(true);
  useEffect(() => {
    api.shopping().then((x) => {
      setItems(x);
      if (first.current) { setPicking(x.length === 0); first.current = false; }
    });
    api.list().then(setRecipes);
  }, [live]);

  if (!items) return <p className="msg">Loading…</p>;

  const servingsOf = (r: Recipe) => servings[r.id] ?? r.servings;
  const bump = (r: Recipe, d: number) => setServings({ ...servings, [r.id]: Math.max(1, servingsOf(r) + d) });
  const toggle = (id: number) => setPicked(picked.includes(id) ? picked.filter((x) => x !== id) : [...picked, id]);
  const addPicked = async () => {
    let latest = items;
    for (const id of picked) {
      const r = recipes.find((x) => x.id === id);
      if (r) latest = await api.shopAdd(r.id, r.title, r.ingredients.map((l) => scaleLine(l, servingsOf(r) / r.servings)));
    }
    setItems(latest);
    setPicked([]);
    setPicking(false);
  };
  const check = async (it: ShoppingItem) => {
    setItems(items.map((x) => (x.id === it.id ? { ...x, checked: !x.checked } : x)));
    await api.shopCheck(it.id, !it.checked);
  };
  const addExtra = async (e: FormEvent) => {
    e.preventDefault();
    if (!extra.trim()) return;
    setItems(await api.shopAdd(null, "", [extra.trim()]));
    setExtra("");
  };
  const clear = async (checkedOnly: boolean) => {
    if (!checkedOnly && !confirm("Clear the whole shopping list?")) return;
    await api.shopClear(checkedOnly);
    setItems(checkedOnly ? items.filter((x) => !x.checked) : []);
  };
  const savePrice = async (d: PriceInput) => { setPrices([...prices, await api.priceAdd(d)]); setLinking(null); };

  const costs = new Map(items.map((it) => [it.id, lineCost(it.text, prices)]));
  const sum = (list: ShoppingItem[]) => list.reduce((s, it) => s + (costs.get(it.id)!.status === "ok" ? costs.get(it.id)!.cost : 0), 0);
  const total = sum(items);
  const left = sum(items.filter((x) => !x.checked));
  const unpriced = items.filter((it) => ["unpriced", "unit"].includes(costs.get(it.id)!.status)).length;

  const groups: Record<string, ShoppingItem[]> = {};
  for (const it of items) {
    const k = it.recipe_title || "Other";
    (groups[k] = groups[k] || []).push(it);
  }
  const done = items.filter((x) => x.checked).length;

  return (
    <>
      <h1 className="pagetitle">Shopping list</h1>

      <section className="sheet">
        <div className="sheethead">
          <h2>What are you cooking?</h2>
          <button className="btn" onClick={() => setPicking(!picking)}>{picking ? "Close" : "Pick recipes"}</button>
        </div>
        {picking && (
          <>
            {recipes.length === 0 && <p className="lede">No recipes yet. Add one first.</p>}
            <ul className="pick">
              {recipes.map((r) => (
                <li key={r.id}>
                  <label><input type="checkbox" checked={picked.includes(r.id)} onChange={() => toggle(r.id)} />{r.title}</label>
                  {picked.includes(r.id) && (
                    <div className="stepper">
                      <button aria-label="Fewer servings" onClick={() => bump(r, -1)}>−</button>
                      <span>{servingsOf(r)}</span>
                      <button aria-label="More servings" onClick={() => bump(r, 1)}>+</button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
            <div className="actions">
              <button className="btn primary" disabled={!picked.length} onClick={addPicked}>
                Add to list{picked.length ? ` (${picked.length})` : ""}
              </button>
            </div>
          </>
        )}
      </section>

      <section className="sheet">
        <h2>To buy {items.length > 0 && <small>{done}/{items.length}</small>}</h2>
        {items.length > 0 && prices.length > 0 && (
          <p className="costsum">
            Estimated total <strong>{peso(total)}</strong>
            {done > 0 && <><br />Left to buy {peso(left)}</>}
            {unpriced > 0 && <><br />{unpriced} unpriced, not included</>}
          </p>
        )}
        {items.length > 0 && prices.length === 0 && <p className="lede"><Link to="/prices">Set ingredient prices</Link> to see a budget.</p>}
        {items.length === 0 && <p className="lede">Nothing here yet. Pick the dishes you’re cooking and their ingredients will show up here.</p>}
        {Object.entries(groups).map(([title, list]) => (
          <div key={title}>
            <h3 className="group">{title}</h3>
            <ul className="shop">
              {list.map((it) => {
                const c = costs.get(it.id)!;
                const open = c.status === "unpriced" || c.status === "unit";
                return (
                  <li key={it.id}>
                    <label className={it.checked ? "done" : ""}>
                      <input type="checkbox" checked={it.checked} onChange={() => check(it)} />
                      <span className="grow">{it.text}{c.price?.note && <small className="faint"> ({c.price.note})</small>}</span>
                      {c.status === "ok" ? <span className="cost">{peso(c.cost)}</span> : open && prices.length > 0 && <span className="cost tbd">TBD</span>}
                    </label>
                    {open && prices.length > 0 && (
                      <button className="link" onClick={() => setLinking(linking === it.id ? null : it.id)}>{c.status === "unit" ? "Needs unit" : "Add price"}</button>
                    )}
                    {linking === it.id && <PriceForm initial={prefill(it.text, c)} onSave={savePrice} onCancel={() => setLinking(null)} />}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
        <form className="addrow" onSubmit={addExtra}>
          <input value={extra} onChange={(e) => setExtra(e.target.value)} placeholder="Add something else, like milk" />
          <button className="btn">Add</button>
        </form>
        {items.length > 0 && (
          <div className="actions">
            {done > 0 && <button className="btn" onClick={() => clear(true)}>Clear checked</button>}
            <button className="btn danger" onClick={() => clear(false)}>Clear all</button>
          </div>
        )}
      </section>
    </>
  );
}
