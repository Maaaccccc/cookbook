import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "./api";
import { ThemeSwitch } from "./ui";
import { RELEASES, VERSION } from "./changelog";

export default function Menu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [log, setLog] = useState(false);
  const [pairMsg, setPairMsg] = useState("");
  const [pairCode, setPairCode] = useState("");
  useEffect(() => { if (!open) { setLog(false); setPairMsg(""); setPairCode(""); } }, [open]);
  const newCode = async () => {
    setPairMsg("");
    try {
      setPairCode((await api.pairingCode()).code);
      setPairMsg("Enter this on the new device within 10 minutes. It works once.");
    } catch {
      setPairCode("");
      setPairMsg("Couldn’t create a code. Try again.");
    }
  };
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  return (
    <div className={open ? "menu open" : "menu"}>
      <div className="scrim" onClick={onClose} />
      <nav className="drawer" aria-label="Menu" aria-hidden={!open}>
        <div className="drawer-head">
          <span className="brand">My Cookbook</span>
          <button className="iconbtn" onClick={onClose} aria-label="Close menu">✕</button>
        </div>
        <Link to="/" className="row-item" onClick={onClose}><span className="ico">🍲</span>All recipes</Link>
        <Link to="/new" className="row-item" onClick={onClose}><span className="ico">➕</span>Add new recipe</Link>
        <Link to="/pantry" className="row-item" onClick={onClose}><span className="ico">🥘</span>What can I make?</Link>
        <Link to="/shopping" className="row-item" onClick={onClose}><span className="ico">🛒</span>Shopping list</Link>
        <Link to="/prices" className="row-item" onClick={onClose}><span className="ico">🏷️</span>Ingredient prices</Link>
        <button className="row-item" onClick={newCode}><span className="ico">🔑</span>Pair a new device</button>
        {(pairCode || pairMsg) && (
          <div className="paircode">
            {pairCode && <strong>{pairCode}</strong>}
            <small>{pairMsg}</small>
          </div>
        )}
        <div className="drawer-sep" />
        <ThemeSwitch />
        <div className="drawer-sep" />
        <div className="verrow">
          <span>Version {VERSION}</span>
          <button className="link" onClick={() => setLog(true)}>Version history</button>
        </div>
      </nav>
      {open && log && (
        <div className="logmodal" role="dialog" aria-label="Version history">
          <div className="logbox">
            <div className="drawer-head">
              <strong className="brand">Version history</strong>
              <button className="iconbtn" onClick={() => setLog(false)} aria-label="Close version history">✕</button>
            </div>
            {RELEASES.map((r) => (
              <section key={r.version}>
                <h3 className="group">{r.version} {r.title}</h3>
                <ul>{r.items.map((x, i) => <li key={i}>{x}</li>)}</ul>
              </section>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
