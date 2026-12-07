import { useId } from "react";

export type BottleKind = "wine" | "champagne" | "whisky" | "clear" | "rum";

/** Picks a bottle shape from the product's name and category, so a vodka never looks like a Bordeaux. */
export function bottleKind(name: string, category?: string | null): BottleKind {
  const t = `${name} ${category ?? ""}`.toLowerCase();
  if (/champagne|sparkling|prosecco|cava|brut|cremant|crémant/.test(t)) return "champagne";
  if (/\b(gin|vodka|soju|sake)\b/.test(t)) return "clear";
  if (/\b(rum|tequila|mezcal|cachaca|cachaça)\b/.test(t)) return "rum";
  if (/wine|red|white|rosé|rose|merlot|malbec|shiraz|cabernet|chardonnay|riesling|pinot/.test(t)) return "wine";
  return "whisky";
}

interface Shape {
  body: string;
  glass: [string, string, string];
  liquid: [string, string];
  liquidTop: number;
  cap: { path: string; fill: string };
  label: { y: number; h: number; w: number };
  clear?: boolean;
}

const SHAPES: Record<BottleKind, Shape> = {
  wine: {
    body: "M52 30h16v68c0 14 22 20 22 48v128q0 12-12 12H42q-12 0-12-12V146c0-28 22-34 22-48z",
    glass: ["#0b1a12", "#27432f", "#08120d"],
    liquid: ["#5a1424", "#2a0912"],
    liquidTop: 110,
    cap: { path: "M50 20h20v46H50z", fill: "cap-wine" },
    label: { y: 160, h: 86, w: 58 },
  },
  champagne: {
    body: "M51 28h18v62c0 22 34 34 34 72v114q0 12-12 12H29q-12 0-12-12V162c0-38 34-50 34-72z",
    glass: ["#0a1a10", "#2d4a32", "#07110b"],
    liquid: ["#2c4528", "#121d0e"],
    liquidTop: 96,
    cap: { path: "M48 14h24l5 82H43z", fill: "cap-gold" },
    label: { y: 170, h: 84, w: 70 },
  },
  whisky: {
    body: "M46 44h28v30c0 10 31 14 31 36v152q0 12-12 12H27q-12 0-12-12V110c0-22 31-26 31-36z",
    glass: ["#3a1e08", "#b8742a", "#2a1405"],
    liquid: ["#c98a35", "#6d3b0f"],
    liquidTop: 98,
    cap: { path: "M44 28h32v22H44z", fill: "cap-dark" },
    label: { y: 138, h: 108, w: 70 },
  },
  clear: {
    body: "M50 36h20v54c0 12 28 18 28 42v158q0 10-10 10H32q-10 0-10-10V132c0-24 28-30 28-42z",
    glass: ["#9fb6c4", "#e8f3f8", "#8aa2b1"],
    liquid: ["#e6f1f6", "#bcd2dd"],
    liquidTop: 100,
    cap: { path: "M47 22h26v18H47z", fill: "cap-silver" },
    label: { y: 150, h: 100, w: 64 },
    clear: true,
  },
  rum: {
    body: "M48 40h24v34c0 10 30 14 30 36v152q0 12-12 12H30q-12 0-12-12V110c0-22 30-26 30-36z",
    glass: ["#2a1306", "#7a3d12", "#1c0d04"],
    liquid: ["#9a4d18", "#4a2208"],
    liquidTop: 100,
    cap: { path: "M46 22h28v22H46z", fill: "cap-cork" },
    label: { y: 142, h: 104, w: 66 },
  },
};

function wrap(text: string, max: number, lines: number): string[] {
  const out: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/).filter(Boolean)) {
    if ((line + " " + word).trim().length > max && line) {
      out.push(line);
      line = word;
    } else {
      line = (line + " " + word).trim();
    }
  }
  if (line) out.push(line);
  return out.slice(0, lines);
}

/**
 * A rendered bottle (glass, liquid, closure, label), pure SVG, used until a product photo is uploaded.
 * Decorative: the wrapper that places it supplies the accessible name.
 */
export function BottleRender({ kind, name, brand, className = "" }: { kind: BottleKind; name: string; brand?: string | null; className?: string }) {
  const base = SHAPES[kind];
  const lower = name.toLowerCase();
  // Same bottle, different wine: a white or rosé is lighter in the glass than a red.
  const s: Shape =
    kind === "wine" && /white|blanc|chardonnay|riesling|sauvignon|grigio/.test(lower)
      ? { ...base, glass: ["#1d2e1a", "#5f7c47", "#142010"], liquid: ["#eadb8e", "#b8a54a"] }
      : kind === "wine" && /ros[eé]/.test(lower)
        ? { ...base, glass: ["#2a1a1c", "#7d5a5c", "#1c1112"], liquid: ["#f0a4b0", "#c9697c"] }
        : base;
  // Every bottle on a page needs its own gradient ids: a shared id makes a red and a white wine borrow each other's colours.
  const id = `b${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const lines = wrap(name.replace(/^demo\s+/i, ""), kind === "champagne" || kind === "whisky" ? 12 : 11, 3);
  const cx = 60;
  const ly = s.label.y;
  const lx = cx - s.label.w / 2;
  return (
    <svg viewBox="0 0 120 300" className={`overflow-visible ${className}`} aria-hidden="true" fill="none">
      <defs>
        <linearGradient id={`${id}-glass`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor={s.glass[0]} />
          <stop offset="0.28" stopColor={s.glass[1]} />
          <stop offset="0.62" stopColor={s.glass[1]} stopOpacity="0.85" />
          <stop offset="1" stopColor={s.glass[2]} />
        </linearGradient>
        <linearGradient id={`${id}-liquid`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={s.liquid[0]} stopOpacity={s.clear ? 0.55 : 0.9} />
          <stop offset="1" stopColor={s.liquid[1]} stopOpacity={s.clear ? 0.7 : 0.95} />
        </linearGradient>
        <linearGradient id={`${id}-shine`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.34" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}-label`} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#fbf4e4" />
          <stop offset="1" stopColor="#e6d6b0" />
        </linearGradient>
        <radialGradient id={`${id}-floor`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#000" stopOpacity="0.65" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-cap-gold`} x1="0" x2="1"><stop offset="0" stopColor="#8a6a2f" /><stop offset="0.45" stopColor="#f0d79b" /><stop offset="1" stopColor="#8a6a2f" /></linearGradient>
        <linearGradient id={`${id}-cap-wine`} x1="0" x2="1"><stop offset="0" stopColor="#2a0710" /><stop offset="0.45" stopColor="#7a1d33" /><stop offset="1" stopColor="#2a0710" /></linearGradient>
        <linearGradient id={`${id}-cap-dark`} x1="0" x2="1"><stop offset="0" stopColor="#0c0907" /><stop offset="0.45" stopColor="#4a3a2c" /><stop offset="1" stopColor="#0c0907" /></linearGradient>
        <linearGradient id={`${id}-cap-silver`} x1="0" x2="1"><stop offset="0" stopColor="#7d8890" /><stop offset="0.45" stopColor="#f2f6f8" /><stop offset="1" stopColor="#7d8890" /></linearGradient>
        <linearGradient id={`${id}-cap-cork`} x1="0" x2="1"><stop offset="0" stopColor="#7a5a34" /><stop offset="0.45" stopColor="#d8b684" /><stop offset="1" stopColor="#7a5a34" /></linearGradient>
        <clipPath id={`${id}-clip`}><path d={s.body} /></clipPath>
      </defs>

      <ellipse cx={cx} cy="292" rx="46" ry="6" fill={`url(#${id}-floor)`} />
      <path d={s.body} fill={`url(#${id}-glass)`} />
      <g clipPath={`url(#${id}-clip)`}>
        <rect x="0" y={s.liquidTop} width="120" height={300 - s.liquidTop} fill={`url(#${id}-liquid)`} />
        <rect x="0" y={s.liquidTop} width="120" height="2.2" fill="#fff" opacity="0.28" />
        <rect x="26" y="40" width="9" height="256" fill={`url(#${id}-shine)`} />
        <rect x="88" y="120" width="3.4" height="170" fill="#fff" opacity="0.14" />
        <rect x="0" y="262" width="120" height="40" fill="#000" opacity="0.18" />
      </g>
      <path d={s.body} stroke="#fff" strokeOpacity={s.clear ? 0.65 : 0.22} strokeWidth="1" />
      <path d={s.cap.path} fill={`url(#${id}-${s.cap.fill})`} />
      <path d={s.cap.path} stroke="#000" strokeOpacity="0.25" strokeWidth="0.8" />
      {kind === "champagne" && (
        <>
          <path d="M45 60h30M44 74h32" stroke="#6b5120" strokeOpacity="0.7" strokeWidth="1" />
          <path d="M60 14v82" stroke="#fff" strokeOpacity="0.25" strokeWidth="1" />
        </>
      )}

      <rect x={lx} y={ly} width={s.label.w} height={s.label.h} rx="2.5" fill={`url(#${id}-label)`} />
      <rect x={lx + 3} y={ly + 3} width={s.label.w - 6} height={s.label.h - 6} rx="1.5" stroke="#b8924a" strokeWidth="0.7" />
      {brand && (
        <text x={cx} y={ly + 16} textAnchor="middle" fontSize="4.6" letterSpacing="1.4" fill="#7a5a1e" fontFamily="var(--font-geist-sans), sans-serif">
          {brand.toUpperCase().slice(0, 18)}
        </text>
      )}
      <path d={`M${cx - 10} ${ly + 21}h20`} stroke="#b8924a" strokeWidth="0.7" />
      {lines.map((l, i) => (
        <text key={i} x={cx} y={ly + 36 + i * 11} textAnchor="middle" fontSize="9.4" fontWeight="600" fill="#2a1a12" fontFamily="var(--font-playfair), Georgia, serif">
          {l}
        </text>
      ))}
      <circle cx={cx} cy={ly + s.label.h - 11} r="2.2" fill="#b8924a" opacity="0.9" />
    </svg>
  );
}
