import { useEffect, useState } from "react";
import { api } from "./api";

// Live refresh: ask the server "has anything changed?" every few seconds while the app is on screen.
// When the answer changes, every subscribed page reloads its data quietly.
const EVERY_MS = 10_000;

let tick = 0;
let last: string | null = null;
let timer: number | undefined;
const subscribers = new Set<(n: number) => void>();

async function check() {
  if (document.hidden) return;
  try {
    const { v } = await api.version();
    if (last !== null && v !== last) {
      tick += 1;
      subscribers.forEach((f) => f(tick));
    }
    last = v;
  } catch {
    /* offline or server restarting: try again next time */
  }
}

const wake = () => { if (!document.hidden) void check(); };

function start() {
  void check();
  timer = window.setInterval(check, EVERY_MS);
  document.addEventListener("visibilitychange", wake);
  window.addEventListener("focus", wake);
  window.addEventListener("online", wake);
}

function stop() {
  window.clearInterval(timer);
  document.removeEventListener("visibilitychange", wake);
  window.removeEventListener("focus", wake);
  window.removeEventListener("online", wake);
}

/** Returns a number that goes up whenever data changed somewhere else. Put it in a data-loading effect's deps. */
export function useLiveTick(): number {
  const [n, setN] = useState(tick);
  useEffect(() => {
    subscribers.add(setN);
    if (subscribers.size === 1) start();
    return () => {
      subscribers.delete(setN);
      if (subscribers.size === 0) stop();
    };
  }, []);
  return n;
}
