import { normalizeHue, rgbToHex, hsvToRgb, toHsv } from "./convert.js";
import type { ColorInput } from "./types.js";

/** Colour-harmony schemes, all based on positions on the colour wheel. */
export type HarmonyType =
  | "complementary"
  | "split-complementary"
  | "analogous"
  | "triadic"
  | "tetradic"
  | "square"
  | "monochromatic";

/** Hue offsets (degrees) from the base colour for each wheel-based scheme. */
const OFFSETS: Record<Exclude<HarmonyType, "monochromatic">, readonly number[]> = {
  complementary: [0, 180],
  "split-complementary": [0, 150, 210],
  analogous: [-30, 0, 30],
  triadic: [0, 120, 240],
  tetradic: [0, 60, 180, 240],
  square: [0, 90, 180, 270],
};

/** Brightness steps for the monochromatic scheme, as a fraction of the base brightness. */
const MONO_STEPS = [0.35, 0.55, 0.75, 1] as const;

/** Every supported scheme, e.g. to fill a `<select>`. */
export const HARMONY_TYPES: readonly HarmonyType[] = [...Object.keys(OFFSETS), "monochromatic"] as HarmonyType[];

/**
 * A palette that matches `base`, as lowercase hex strings.
 *
 * The wheel-based schemes rotate the hue and keep saturation and brightness,
 * so every colour in the palette feels equally "strong". The base colour is
 * part of the result (first, or in the middle for `analogous`).
 * `monochromatic` keeps the hue and returns darker → lighter versions of the base,
 * ending with the base itself.
 *
 * @example harmony("#ff0000", "triadic") // ["#ff0000", "#00ff00", "#0000ff"]
 */
export function harmony(base: ColorInput, type: HarmonyType): string[] {
  const { h, s, v } = toHsv(base);
  if (type === "monochromatic") {
    return MONO_STEPS.map((f) => rgbToHex(hsvToRgb({ h, s, v: Math.max(10, v * f) })));
  }
  const offsets = OFFSETS[type];
  if (!offsets) throw new TypeError(`dsc-colors: unknown harmony type ${JSON.stringify(type)}`);
  return offsets.map((o) => rgbToHex(hsvToRgb({ h: normalizeHue(h + o), s, v })));
}

/** Rotates the hue by `degrees` (keeps saturation and brightness). */
export function rotateHue(color: ColorInput, degrees: number): string {
  const { h, s, v } = toHsv(color);
  return rgbToHex(hsvToRgb({ h: normalizeHue(h + degrees), s, v }));
}

/** Shortcut for the colour exactly opposite on the wheel. */
export const complement = (color: ColorInput): string => rotateHue(color, 180);
