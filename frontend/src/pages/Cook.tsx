import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { api, Recipe } from "../api";
import { scaleLine } from "../scale";

export default function Cook() {
  const { id } = useParams();
  const [sp] = useSearchParams();
  const [r, setR] = useState<Recipe | null>(null);
  const [i, setI] = useState(0);
  const [showIng, setShowIng] = useState(false);

  useEffect(() => { api.get(id!).then(setR); }, [id]);

  // Keep the screen awake while cooking (needs HTTPS or localhost).
  useEffect(() => {
    let lock: WakeLockSentinel | null = null;
    const acquire = async () => { try { lock = (await navigator.wakeLock?.request("screen")) ?? null; } catch { /* unsupported */ } };
    const onVis = () => { if (document.visibilityState === "visible") acquire(); };
    acquire();
    document.addEventListener("visibilitychange", onVis);
    return () => { document.removeEventListener("visibilitychange", onVis); lock?.release(); };
  }, []);

  if (!r) return <div className="cook"><p>Loading…</p></div>;
  const factor = (Number(sp.get("s")) || r.servings) / r.servings;
  const last = r.steps.length - 1;

  return (
    <div className="cook">
      <div className="cook-top">
        <Link to={`/recipe/${r.id}`} className="btn">Done</Link>
        <button className="btn" onClick={() => setShowIng(!showIng)}>{showIng ? "Hide ingredients" : "Ingredients"}</button>
      </div>
      {showIng ? (
        <ul className="ingr cook-ing">{r.ingredients.map((l, k) => <li key={k}>{scaleLine(l, factor)}</li>)}</ul>
      ) : (
        <>
          <p className="cook-count">Step {r.steps.length ? i + 1 : 0} of {r.steps.length}</p>
          <div className="step">{r.steps[i] ?? "This recipe has no steps yet."}</div>
        </>
      )}
      <div className="nav">
        <button className="btn" disabled={i === 0} onClick={() => setI(i - 1)}>Back</button>
        <button className="btn primary" disabled={i >= last} onClick={() => setI(i + 1)}>Next step</button>
      </div>
    </div>
  );
}
