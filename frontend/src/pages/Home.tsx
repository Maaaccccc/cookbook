import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { api, Recipe } from "../api";
import { useLiveTick } from "../live";
import { Thumb } from "../Photo";
import { Stars, totalTime } from "../ui";
import { peso, recipeCost } from "../cost";
import { usePrices } from "../usePrices";

export default function Home() {
  const [items, setItems] = useState<Recipe[] | null>(null);
  const [err, setErr] = useState("");
  const [prices] = usePrices();
  const live = useLiveTick();
  const loaded = useRef(false);
  useEffect(() => {
    api.list()
      .then((x) => { loaded.current = true; setItems(x); setErr(""); })
      .catch((e) => { if (!loaded.current) setErr(e.message); }); // a failed background refresh keeps the list on screen
  }, [live]);

  if (err) return <p className="msg">Couldn’t load your recipes. Check that the backend is running.</p>;
  if (!items) return <p className="msg">Loading…</p>;
  return (
    <>
      {items.length === 0 && (
        <div className="empty">
          <p style={{ fontSize: "3rem", margin: 0 }}>🍲</p>
          <h2>Your cookbook is empty</h2>
          <p>Tap + to add the first dish you’ve cooked.</p>
        </div>
      )}
      <div className="grid">
        {items.map((r) => {
          const rc = recipeCost(r.ingredients, prices);
          return (
            <Link key={r.id} to={`/recipe/${r.id}`} className="card">
              <Thumb photo={r.photo} />
              <div className="body">
                <h3>{r.title}</h3>
                <div className="meta"><Stars value={r.rating} />{totalTime(r) && <span>{totalTime(r)}</span>}{rc.total > 0 && <span>~{peso(rc.total / r.servings)}/serving{rc.unpriced > 0 ? "+" : ""}</span>}</div>
                {r.tags.length > 0 && <div className="chips">{r.tags.slice(0, 3).map((t) => <span key={t}>{t}</span>)}</div>}
              </div>
            </Link>
          );
        })}
      </div>
      <Link to="/new" className="fab" aria-label="Add recipe">+</Link>
    </>
  );
}
