import { useState } from "react";
import { api, Price, PriceInput } from "../api";
import { peso, unitLabel } from "../cost";
import PriceForm from "../PriceForm";
import { usePrices } from "../usePrices";

export default function Prices() {
  const [prices, setPrices] = usePrices();
  const [editing, setEditing] = useState<number | "new" | null>(null);
  const sorted = [...prices].sort((a, b) => a.name.localeCompare(b.name));

  const save = (id: number | null) => async (d: PriceInput) => {
    if (id === null) setPrices([...prices, await api.priceAdd(d)]);
    else { const u = await api.priceUpdate(id, d); setPrices(prices.map((p) => (p.id === id ? u : p))); }
    setEditing(null);
  };
  const remove = async (p: Price) => {
    if (!confirm(`Delete the price for “${p.name}”?`)) return;
    await api.priceRemove(p.id);
    setPrices(prices.filter((x) => x.id !== p.id));
  };

  return (
    <>
      <h1 className="pagetitle">Ingredient prices</h1>
      <section className="sheet">
        <p className="lede">Enter what you pay at the store, like “Soy sauce, 1 L for ₱50”. Recipes and your shopping list use these to estimate costs.</p>
        {editing === "new"
          ? <PriceForm initial={{ name: "", amount: "1", unit: "l", price: "", source: "Supermarket", note: "" }} onSave={save(null)} onCancel={() => setEditing(null)} />
          : <div className="actions"><button className="btn primary" onClick={() => setEditing("new")}>Add price</button></div>}
      </section>
      <section className="sheet">
        {sorted.length === 0 && <p className="lede">No prices yet.</p>}
        <ul className="ingr">
          {sorted.map((p) => (
            <li key={p.id}>
              {editing === p.id ? (
                <PriceForm initial={{ name: p.name, amount: String(p.amount), unit: p.unit, price: String(p.price), source: p.source, note: p.note }} onSave={save(p.id)} onCancel={() => setEditing(null)} />
              ) : (
                <div className="irow">
                  <span className="grow"><strong>{p.name}</strong><br /><small>{p.amount} {unitLabel(p.unit)} for {peso(p.price)} at {p.source}</small>{p.note && <><br /><small className="faint">{p.note}</small></>}</span>
                  <span className="rowbtns">
                    <button className="link" onClick={() => setEditing(p.id)}>Edit</button>
                    <button className="link" onClick={() => remove(p)}>Delete</button>
                  </span>
                </div>
              )}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
