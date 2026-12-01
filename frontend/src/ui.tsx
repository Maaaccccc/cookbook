import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

export function Stars({ value, onChange }: { value: number; onChange?: (n: number) => void }) {
  return (
    <span className="stars" aria-label={`${value} of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) =>
        onChange ? (
          <button type="button" key={n} className={n <= value ? "on" : ""} onClick={() => onChange(n === value ? 0 : n)}>★</button>
        ) : (
          <span key={n} className={n <= value ? "on" : ""}>★</span>
        )
      )}
    </span>
  );
}

export function totalTime(r: { prep_minutes: number; cook_minutes: number }): string {
  const t = r.prep_minutes + r.cook_minutes;
  if (!t) return "";
  const h = Math.floor(t / 60), m = t % 60;
  return h ? (m ? `${h}h ${m}m` : `${h}h`) : `${m}m`;
}

export function BackLink({ to }: { to: string }) {
  return (
    <Link to={to} className="back" aria-label="Back">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
      Back
    </Link>
  );
}

export function ThemeSwitch() {
  const [dark, setDark] = useState(document.documentElement.dataset.theme === "dark");
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    try { localStorage.setItem("theme", dark ? "dark" : "light"); } catch { /* storage unavailable */ }
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#1f1813" : "#bf3f2b");
  }, [dark]);
  return (
    <button className="row-item" role="switch" aria-checked={dark} onClick={() => setDark(!dark)}>
      <span className="ico">{dark ? "🌙" : "☀️"}</span>
      Dark mode
      <span className={dark ? "switch on" : "switch"} />
    </button>
  );
}
