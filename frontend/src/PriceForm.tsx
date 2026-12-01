import { FormEvent, useState } from "react";
import { PriceInput } from "./api";
import { SOURCES, UNIT_OPTIONS, unitLabel } from "./cost";

export type PriceDraft = { name: string; amount: string; unit: string; price: string; source: string; note: string };

export default function PriceForm({ initial, onSave, onCancel }: {
  initial: PriceDraft; onSave: (d: PriceInput) => Promise<void>; onCancel: () => void;
}) {
  const [f, setF] = useState(initial);
  const [err, setErr] = useState("");
  const set = (k: keyof PriceDraft) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const amount = Number(f.amount), price = Number(f.price);
    if (!f.name.trim() || !(amount > 0) || f.price === "" || !(price >= 0)) {
      setErr("Enter a name, how much you buy, and the price.");
      return;
    }
    try { await onSave({ name: f.name.trim(), amount, unit: f.unit, price, source: f.source, note: f.note.trim() }); }
    catch (ex) { setErr((ex as Error).message); }
  };

  return (
    <form className="f pform" onSubmit={submit}>
      <label>Ingredient</label>
      <input value={f.name} onChange={set("name")} placeholder="Soy sauce" />
      <div className="prow">
        <div><label>Bought as</label><input type="number" step="any" min="0" inputMode="decimal" value={f.amount} onChange={set("amount")} /></div>
        <div><label>Unit</label>
          <select value={f.unit} onChange={set("unit")}>{UNIT_OPTIONS.map((u) => <option key={u} value={u}>{unitLabel(u)}</option>)}</select>
        </div>
        <div><label>Price (₱)</label><input type="number" step="any" min="0" inputMode="decimal" value={f.price} onChange={set("price")} /></div>
      </div>
      <label>Where do you buy it?</label>
      <select value={f.source} onChange={set("source")}>{SOURCES.map((s) => <option key={s} value={s}>{s}</option>)}</select>
      <label>Notes (optional)</label>
      <textarea value={f.note} onChange={set("note")} placeholder="Brand, size, when it's cheapest..." />
      {err && <p className="msg">{err}</p>}
      <div className="actions">
        <button className="btn primary">Save price</button>
        <button type="button" className="btn" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
