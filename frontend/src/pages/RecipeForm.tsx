import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api, RecipeInput } from "../api";
import { Stars } from "../ui";

type F = {
  title: string; description: string; servings: string; prep_minutes: string; cook_minutes: string;
  rating: number; tags: string; ingredients: string; steps: string;
};
const lines = (s: string) => s.split("\n").map((x) => x.trim()).filter(Boolean);

export default function RecipeForm() {
  const { id } = useParams();
  const nav = useNavigate();
  const [f, setF] = useState<F>({ title: "", description: "", servings: "2", prep_minutes: "0", cook_minutes: "0", rating: 0, tags: "", ingredients: "", steps: "" });
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (!id) return;
    api.get(id).then((r) => setF({
      title: r.title, description: r.description, servings: String(r.servings),
      prep_minutes: String(r.prep_minutes), cook_minutes: String(r.cook_minutes), rating: r.rating,
      tags: r.tags.join(", "), ingredients: r.ingredients.join("\n"), steps: r.steps.join("\n"),
    }));
  }, [id]);

  const set = (k: Exclude<keyof F, "rating">) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setF({ ...f, [k]: e.target.value });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr("");
    try {
      const data: RecipeInput = {
        title: f.title.trim(), description: f.description.trim(),
        servings: Math.max(1, Number(f.servings) || 1),
        prep_minutes: Number(f.prep_minutes) || 0, cook_minutes: Number(f.cook_minutes) || 0,
        rating: f.rating, tags: f.tags.split(",").map((t) => t.trim()).filter(Boolean),
        ingredients: lines(f.ingredients), steps: lines(f.steps),
      };
      let r = id ? await api.update(id, data) : await api.create(data);
      if (file) r = await api.photo(r.id, file);
      nav(`/recipe/${r.id}`);
    } catch (ex) {
      setErr((ex as Error).message);
      setBusy(false);
    }
  };

  return (
    <form className="f" onSubmit={submit}>
      <h1>{id ? "Edit recipe" : "New recipe"}</h1>
      <label htmlFor="title">Title</label>
      <input id="title" required value={f.title} onChange={set("title")} />
      <label htmlFor="photo">Photo</label>
      <input id="photo" type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
      <label htmlFor="desc">Short description</label>
      <input id="desc" value={f.description} onChange={set("description")} />
      <div className={id ? "row" : undefined}>
        <div><label htmlFor="sv">Servings</label><input id="sv" type="number" min="1" inputMode="numeric" value={f.servings} onChange={set("servings")} /></div>
        {id && <div><label htmlFor="pp">Prep (min)</label><input id="pp" type="number" min="0" inputMode="numeric" value={f.prep_minutes} onChange={set("prep_minutes")} /></div>}
        {id && <div><label htmlFor="ck">Cook (min)</label><input id="ck" type="number" min="0" inputMode="numeric" value={f.cook_minutes} onChange={set("cook_minutes")} /></div>}
      </div>
      {id && (
        <>
          <label>Rating</label>
          <Stars value={f.rating} onChange={(n) => setF({ ...f, rating: n })} />
        </>
      )}
      <label htmlFor="tags">Tags (comma separated)</label>
      <input id="tags" value={f.tags} onChange={set("tags")} placeholder="dinner, filipino, quick" />
      <label htmlFor="ing">Ingredients (one per line)</label>
      <textarea id="ing" value={f.ingredients} onChange={set("ingredients")} placeholder={"2 cups rice\n1/2 tsp salt"} />
      <label htmlFor="steps">Method (one step per line)</label>
      <textarea id="steps" value={f.steps} onChange={set("steps")} />
      {err && <p className="msg">Couldn’t save: {err}</p>}
      <div className="actions">
        <button className="btn primary" disabled={busy}>{busy ? "Saving…" : "Save recipe"}</button>
        <button type="button" className="btn" onClick={() => nav(-1)}>Cancel</button>
      </div>
    </form>
  );
}
