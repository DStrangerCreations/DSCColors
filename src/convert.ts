import type { ColorInput, Hsl, Hsv, Rgb } from "./types.js";

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
/** Wraps any angle into 0–360. */
export const normalizeHue = (h: number) => ((h % 360) + 360) % 360;
const byte = (n: number) => Math.round(clamp(n, 0, 255));

function invalid(input: unknown): never {
  throw new TypeError(`dsc-colors: invalid colour ${JSON.stringify(input)}`);
}

/* ------------------------------------------------------------------ hex */

/** `#f80` / `#ff8800` (with or without `#`, any case) → `{ r, g, b }`. */
export function hexToRgb(hex: string): Rgb {
  let h = hex.trim().replace(/^#/, "");
  if (/^[0-9a-f]{3}$/i.test(h)) h = h.replace(/./g, (c) => c + c);
  if (!/^[0-9a-f]{6}$/i.test(h)) invalid(hex);
  const n = parseInt(h, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

/** `{ r, g, b }` → lowercase `#rrggbb`. Channels are rounded and clamped to 0–255. */
export function rgbToHex({ r, g, b }: Rgb): string {
  return "#" + [r, g, b].map((c) => byte(c).toString(16).padStart(2, "0")).join("");
}

/* ------------------------------------------------------------------ hsl */

export function rgbToHsl({ r, g, b }: Rgb): Hsl {
  const [rr, gg, bb] = [r / 255, g / 255, b / 255];
  const max = Math.max(rr, gg, bb), min = Math.min(rr, gg, bb);
  const l = (max + min) / 2;
  const d = max - min;
  if (d === 0) return { h: 0, s: 0, l: l * 100 };
  const s = d / (1 - Math.abs(2 * l - 1));
  return { h: hueOf(rr, gg, bb, max, d), s: s * 100, l: l * 100 };
}

export function hslToRgb({ h, s, l }: Hsl): Rgb {
  const ss = clamp(s, 0, 100) / 100, ll = clamp(l, 0, 100) / 100;
  const c = (1 - Math.abs(2 * ll - 1)) * ss;
  return fromChroma(normalizeHue(h), c, ll - c / 2);
}

/* ------------------------------------------------------------------ hsv */

export function rgbToHsv({ r, g, b }: Rgb): Hsv {
  const [rr, gg, bb] = [r / 255, g / 255, b / 255];
  const max = Math.max(rr, gg, bb), min = Math.min(rr, gg, bb);
  const d = max - min;
  return { h: d === 0 ? 0 : hueOf(rr, gg, bb, max, d), s: max === 0 ? 0 : (d / max) * 100, v: max * 100 };
}

export function hsvToRgb({ h, s, v }: Hsv): Rgb {
  const ss = clamp(s, 0, 100) / 100, vv = clamp(v, 0, 100) / 100;
  const c = vv * ss;
  return fromChroma(normalizeHue(h), c, vv - c);
}

/** Shared hue calculation for HSL and HSV (channels 0–1). */
function hueOf(r: number, g: number, b: number, max: number, d: number): number {
  let h: number;
  if (max === r) h = ((g - b) / d) % 6;
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return normalizeHue(h * 60);
}

/** Shared back-conversion: hue, chroma and the amount to add to every channel. */
function fromChroma(h: number, c: number, m: number): Rgb {
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const [r, g, b] =
    h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] :
    h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return { r: byte((r + m) * 255), g: byte((g + m) * 255), b: byte((b + m) * 255) };
}

/* ------------------------------------------------------------- parsing */

// rgb(255, 136, 0) | rgb(255 136 0)
const RGB_RE = /^rgba?\(\s*(-?[\d.]+)\s*[,\s]\s*(-?[\d.]+)\s*[,\s]\s*(-?[\d.]+)\s*\)$/i;
// hsl(30, 100%, 50%) | hsl(30deg 100% 50%)
const HSL_RE = /^hsla?\(\s*(-?[\d.]+)(?:deg)?\s*[,\s]\s*([\d.]+)%?\s*[,\s]\s*([\d.]+)%?\s*\)$/i;

const isNum = (n: unknown): n is number => typeof n === "number" && Number.isFinite(n);

/** Turns any supported colour input into `{ r, g, b }`. Throws a `TypeError` on invalid input. */
export function toRgb(input: ColorInput): Rgb {
  if (typeof input === "string") {
    const s = input.trim();
    let m: RegExpMatchArray | null;
    if ((m = s.match(RGB_RE))) return { r: byte(+m[1]!), g: byte(+m[2]!), b: byte(+m[3]!) };
    if ((m = s.match(HSL_RE))) return hslToRgb({ h: +m[1]!, s: +m[2]!, l: +m[3]! });
    return hexToRgb(s);
  }
  if (input && typeof input === "object") {
    const o = input as unknown as Record<string, unknown>;
    if (isNum(o.r) && isNum(o.g) && isNum(o.b)) return { r: byte(o.r), g: byte(o.g), b: byte(o.b) };
    if (isNum(o.h) && isNum(o.s) && isNum(o.l)) return hslToRgb({ h: o.h, s: o.s, l: o.l });
    if (isNum(o.h) && isNum(o.s) && isNum(o.v)) return hsvToRgb({ h: o.h, s: o.s, v: o.v });
  }
  return invalid(input);
}

/** `true` when {@link toRgb} would accept the input. */
export function isValidColor(input: unknown): input is ColorInput {
  try { toRgb(input as ColorInput); return true; } catch { return false; }
}

export const toHex = (input: ColorInput): string => rgbToHex(toRgb(input));
export const toHsl = (input: ColorInput): Hsl => rgbToHsl(toRgb(input));
export const toHsv = (input: ColorInput): Hsv => rgbToHsv(toRgb(input));

/* ---------------------------------------------------------- formatting */

const r1 = (n: number) => Math.round(n * 10) / 10;

/** CSS string, e.g. `rgb(255, 136, 0)`. */
export function formatRgb(input: ColorInput): string {
  const { r, g, b } = toRgb(input);
  return `rgb(${r}, ${g}, ${b})`;
}

/** CSS string, e.g. `hsl(32, 100%, 50%)` (rounded to one decimal). */
export function formatHsl(input: ColorInput): string {
  const { h, s, l } = toHsl(input);
  return `hsl(${r1(h)}, ${r1(s)}%, ${r1(l)}%)`;
}
