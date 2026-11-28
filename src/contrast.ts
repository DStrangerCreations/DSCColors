import { toHex, toRgb } from "./convert.js";
import type { ColorInput } from "./types.js";

/**
 * Relative luminance as defined by WCAG 2.x (0 = black, 1 = white).
 * Uses the sRGB transfer function with the 0.04045 threshold.
 */
export function relativeLuminance(color: ColorInput): number {
  const { r, g, b } = toRgb(color);
  const lin = (c: number) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

/** WCAG contrast ratio between two colours, from 1 (no contrast) to 21 (black on white). Order doesn't matter. */
export function contrastRatio(a: ColorInput, b: ColorInput): number {
  const la = relativeLuminance(a), lb = relativeLuminance(b);
  const [hi, lo] = la > lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

export interface WcagResult {
  /** Contrast ratio rounded to two decimals, e.g. `4.54`. */
  ratio: number;
  /** Normal text, level AA (≥ 4.5). */
  aa: boolean;
  /** Large text (≥ 24px, or ≥ 18.66px bold), level AA (≥ 3). */
  aaLarge: boolean;
  /** Normal text, level AAA (≥ 7). */
  aaa: boolean;
  /** Large text, level AAA (≥ 4.5). */
  aaaLarge: boolean;
  /** Icons, borders and other non-text UI (≥ 3, WCAG 1.4.11). */
  ui: boolean;
  /** The best level normal text reaches. */
  level: "AAA" | "AA" | "AA large" | "fail";
}

/**
 * Checks a foreground/background pair against the WCAG 2.x contrast thresholds.
 *
 * @example wcag("#767676", "#ffffff") // { ratio: 4.54, aa: true, aaa: false, level: "AA", … }
 */
export function wcag(foreground: ColorInput, background: ColorInput): WcagResult {
  const exact = contrastRatio(foreground, background);
  // Compare the unrounded ratio, so 4.499 never passes as 4.5.
  const aa = exact >= 4.5, aaa = exact >= 7, large = exact >= 3;
  return {
    ratio: Math.round(exact * 100) / 100,
    aa,
    aaLarge: large,
    aaa,
    aaaLarge: aa,
    ui: large,
    level: aaa ? "AAA" : aa ? "AA" : large ? "AA large" : "fail",
  };
}

/**
 * Picks the most readable text colour for a background: by default black or white,
 * or the best of your own `candidates` (e.g. your brand's dark and light text colours).
 *
 * @example readableTextColor("#ffd21a") // "#000000"
 */
export function readableTextColor(background: ColorInput, candidates: readonly ColorInput[] = ["#000000", "#ffffff"]): string {
  if (candidates.length === 0) throw new TypeError("dsc-colors: readableTextColor needs at least one candidate");
  let best = candidates[0]!, bestRatio = -1;
  for (const c of candidates) {
    const ratio = contrastRatio(c, background);
    if (ratio > bestRatio) { best = c; bestRatio = ratio; }
  }
  return toHex(best);
}
