import { hslToRgb, rgbToHex, toHsl, toRgb } from "./convert.js";
import type { ColorInput } from "./types.js";

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const clamp100 = (n: number) => Math.min(100, Math.max(0, n));

/**
 * Mixes two colours in sRGB. `weight` is the share of `b`:
 * 0 → only `a`, 0.5 → half/half, 1 → only `b`.
 */
export function mix(a: ColorInput, b: ColorInput, weight = 0.5): string {
  const x = toRgb(a), y = toRgb(b), w = clamp01(weight);
  return rgbToHex({ r: x.r + (y.r - x.r) * w, g: x.g + (y.g - x.g) * w, b: x.b + (y.b - x.b) * w });
}

/** Adjusts one HSL channel by `amount` percentage points. */
function adjust(color: ColorInput, channel: "s" | "l", amount: number): string {
  const hsl = toHsl(color);
  hsl[channel] = clamp100(hsl[channel] + amount);
  return rgbToHex(hslToRgb(hsl));
}

/** Makes a colour lighter by `amount` (0–100) percentage points of HSL lightness. */
export const lighten = (color: ColorInput, amount: number): string => adjust(color, "l", amount);
/** Makes a colour darker by `amount` (0–100) percentage points of HSL lightness. */
export const darken = (color: ColorInput, amount: number): string => adjust(color, "l", -amount);
/** Makes a colour more saturated by `amount` (0–100) percentage points. */
export const saturate = (color: ColorInput, amount: number): string => adjust(color, "s", amount);
/** Makes a colour less saturated by `amount` (0–100) percentage points. */
export const desaturate = (color: ColorInput, amount: number): string => adjust(color, "s", -amount);

/** Grey with the same perceived brightness (Rec. 709 luma weights). */
export function grayscale(color: ColorInput): string {
  const { r, g, b } = toRgb(color);
  const y = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return rgbToHex({ r: y, g: y, b: y });
}

/** The RGB negative, e.g. `#ff8800` → `#0077ff`. */
export function invert(color: ColorInput): string {
  const { r, g, b } = toRgb(color);
  return rgbToHex({ r: 255 - r, g: 255 - g, b: 255 - b });
}

/**
 * A light → dark scale around `color`, handy for design tokens (like 100…900):
 * `steps` colours from almost white, through the colour itself in the middle,
 * to almost black. `steps` must be odd so the colour sits exactly in the middle.
 *
 * @example scale("#3b82f6", 5) // ["#e2ecfe", "#8eb7fa", "#3b82f6", "#224b8d", "#091425"]
 */
export function scale(color: ColorInput, steps = 9): string[] {
  if (!Number.isInteger(steps) || steps < 3 || steps % 2 === 0) {
    throw new RangeError("dsc-colors: scale steps must be an odd integer ≥ 3");
  }
  const half = (steps - 1) / 2;
  const base = toRgb(color);
  // Stop at 85% towards white/black so the ends keep a hint of the colour.
  const tints = Array.from({ length: half }, (_, i) => mix(base, "#ffffff", 0.85 * (1 - i / half)));
  const shades = Array.from({ length: half }, (_, i) => mix(base, "#000000", 0.85 * ((i + 1) / half)));
  return [...tints, rgbToHex(base), ...shades];
}
