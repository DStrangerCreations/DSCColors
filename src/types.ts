/** Red, green and blue channels, each 0–255. */
export interface Rgb {
  r: number;
  g: number;
  b: number;
}

/** Hue 0–360°, saturation and lightness 0–100 (%). */
export interface Hsl {
  h: number;
  s: number;
  l: number;
}

/** Hue 0–360°, saturation and value (brightness) 0–100 (%). */
export interface Hsv {
  h: number;
  s: number;
  v: number;
}

/**
 * Anything the functions in this package accept as a colour:
 * a hex string (`#f80`, `#ff8800`), a CSS `rgb()` / `hsl()` string,
 * or an {@link Rgb}, {@link Hsl} or {@link Hsv} object.
 */
export type ColorInput = string | Rgb | Hsl | Hsv;
