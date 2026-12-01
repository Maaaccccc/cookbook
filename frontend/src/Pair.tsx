import { FormEvent, useState } from "react";
import { api } from "./api";
import { setToken } from "./auth";

export default function Pair({ onDone }: { onDone: () => void }) {
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    setBusy(true);
    setErr("");
    try {
      setToken(await api.pair(code.trim(), name.trim()));
      onDone();
    } catch (x) {
      setErr(x instanceof Error ? x.message : "Couldn't pair this device");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="pair">
      <p style={{ fontSize: "3rem", margin: 0 }}>🍲</p>
      <h1>My Cookbook</h1>
      <p className="hint">This cookbook is private. Enter a pairing code to use it on this device. You only need to do this once.</p>
      <form className="f" onSubmit={submit}>
        <label htmlFor="code">Pairing code</label>
        <input id="code" className="code" value={code} onChange={(e) => setCode(e.target.value)} placeholder="XXXX-XXXX" autoComplete="off" autoCapitalize="characters" autoFocus />
        <label htmlFor="dev">Name this device (optional)</label>
        <input id="dev" value={name} onChange={(e) => setName(e.target.value)} placeholder="My phone" maxLength={60} />
        {err && <p className="perr">{err}</p>}
        <button className="btn primary" disabled={busy || !code.trim()} style={{ marginTop: "1.2rem", width: "100%" }}>{busy ? "Pairing…" : "Pair this device"}</button>
      </form>
    </main>
  );
}
