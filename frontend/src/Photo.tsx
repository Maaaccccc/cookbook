import { useEffect, useState } from "react";
import { fetchPhoto } from "./api";

const cache = new Map<string, Promise<string>>(); // file names are never reused, so this is safe

function usePhoto(name: string | null, thumb: boolean): string | null {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!name) { setUrl(null); return; }
    let live = true;
    const key = (thumb ? "t:" : "f:") + name;
    let p = cache.get(key);
    if (!p) {
      p = fetchPhoto(name, thumb);
      cache.set(key, p);
      p.catch(() => cache.delete(key));
    }
    p.then((u) => live && setUrl(u)).catch(() => live && setUrl(null));
    return () => { live = false; };
  }, [name, thumb]);
  return url;
}

export function Thumb({ photo }: { photo: string | null }) {
  const url = usePhoto(photo, true);
  return <div className="thumb" style={url ? { backgroundImage: `url(${url})` } : undefined}>{!url && "🍲"}</div>;
}

export function Hero({ photo }: { photo: string | null }) {
  const url = usePhoto(photo, false);
  return url ? <div className="hero" style={{ backgroundImage: `url(${url})` }} /> : null;
}
