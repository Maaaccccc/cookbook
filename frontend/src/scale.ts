// Scales the leading quantity of a free-text ingredient line ("1 1/2 cups flour", "½ tsp salt").
const FR: Record<string, number> = { "½": 0.5, "¼": 0.25, "¾": 0.75, "⅓": 1 / 3, "⅔": 2 / 3, "⅛": 0.125 };
const FRACS: [number, string][] = [[0, ""], [0.125, "⅛"], [0.25, "¼"], [1 / 3, "⅓"], [0.5, "½"], [2 / 3, "⅔"], [0.75, "¾"], [1, ""]];

export function parse(t: string): number {
  const s = t.trim();
  let m = s.match(/^(\d+)\s+(\d+)\/(\d+)$/);
  if (m) return +m[1] + +m[2] / +m[3];
  m = s.match(/^(\d+)\/(\d+)$/);
  if (m) return +m[1] / +m[2];
  m = s.match(/^(\d+(?:\.\d+)?)([½¼¾⅓⅔⅛])$/);
  if (m) return +m[1] + FR[m[2]];
  return FR[s] ?? parseFloat(s);
}

function fmt(n: number): string {
  let w = Math.floor(n);
  const f = n - w;
  const [v, s] = FRACS.reduce((a, b) => (Math.abs(b[0] - f) < Math.abs(a[0] - f) ? b : a));
  if (v === 1) w += 1;
  return (w ? String(w) : "") + s || "0";
}

export function scaleLine(line: string, factor: number): string {
  if (factor === 1) return line;
  const m = line.match(/^(\s*)(\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:\.\d+)?[½¼¾⅓⅔⅛]?|[½¼¾⅓⅔⅛])/);
  if (!m) return line;
  const n = parse(m[2]);
  return Number.isNaN(n) ? line : m[1] + fmt(n * factor) + line.slice(m[0].length);
}
