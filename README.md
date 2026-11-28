# dsc-colors

[![CI](https://github.com/DStrangerCreations/DSCColors/actions/workflows/ci.yml/badge.svg)](https://github.com/DStrangerCreations/DSCColors/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

Tiny, dependency-free colour toolkit for JavaScript and TypeScript:
**conversions**, **colour-harmony palettes**, **WCAG contrast checks** and **colour manipulation**.

- ~7 kB, zero dependencies, tree-shakeable ESM
- Fully typed (TypeScript declarations included)
- Every function accepts hex, CSS `rgb()` / `hsl()` strings or plain objects
- Colours come back as lowercase `#rrggbb` hex, ready for CSS

The palette logic powers [DSC Colorwheel](https://kleurenwiel.web.app).

## Install

```sh
npm install dsc-colors
```

## Quick start

```ts
import { harmony, wcag, readableTextColor, scale } from "dsc-colors";

harmony("#0090f8", "triadic");
// ["#0090f8", "#f80090", "#90f800"]

wcag("#767676", "#ffffff");
// { ratio: 4.54, aa: true, aaa: false, level: "AA", … }

readableTextColor("#ffd21a");
// "#000000" – black text reads better on yellow

scale("#3b82f6", 5);
// ["#e2ecfe", "#8eb7fa", "#3b82f6", "#224b8d", "#091425"]
```

## API

### Input

Every function takes a `ColorInput`:

```ts
"#f80" | "#ff8800" | "ff8800"          // hex, 3 or 6 digits, # optional
"rgb(255, 136, 0)" | "rgb(255 136 0)"  // CSS rgb()
"hsl(32, 100%, 50%)" | "hsl(32deg 100% 50%)"
{ r: 255, g: 136, b: 0 }               // 0–255
{ h: 32, s: 100, l: 50 }               // HSL, 0–360 / 0–100
{ h: 32, s: 100, v: 100 }              // HSV, 0–360 / 0–100
```

Invalid input throws a `TypeError`. Use `isValidColor(x)` to check first.

### Harmonies

| Function | Description |
| --- | --- |
| `harmony(base, type)` | Palette as hex array. `type`: `complementary`, `split-complementary`, `analogous`, `triadic`, `tetradic`, `square`, `monochromatic` |
| `HARMONY_TYPES` | All types, e.g. for a `<select>` |
| `rotateHue(color, degrees)` | Rotate around the colour wheel |
| `complement(color)` | The opposite colour (180°) |

Wheel-based schemes rotate the hue in HSV and keep saturation and brightness,
so all colours feel equally strong. `monochromatic` returns darker → lighter
versions of the base, ending with the base itself.

### Contrast & accessibility

| Function | Description |
| --- | --- |
| `contrastRatio(a, b)` | WCAG contrast ratio, 1–21 |
| `wcag(foreground, background)` | `{ ratio, aa, aaLarge, aaa, aaaLarge, ui, level }` |
| `readableTextColor(background, candidates?)` | Most readable text colour – black/white by default, or the best of your own candidates |
| `relativeLuminance(color)` | WCAG relative luminance, 0–1 |

Thresholds follow WCAG 2.2: AA 4.5 (large text 3), AAA 7 (large text 4.5),
non-text UI 3. The pass/fail checks use the unrounded ratio, so 4.499 never passes as 4.5.

### Manipulation

| Function | Description |
| --- | --- |
| `mix(a, b, weight = 0.5)` | Mix in sRGB; `weight` is the share of `b` |
| `lighten(color, amount)` / `darken(color, amount)` | HSL lightness ± `amount` percentage points |
| `saturate(color, amount)` / `desaturate(color, amount)` | HSL saturation ± `amount` |
| `grayscale(color)` | Grey with the same perceived brightness |
| `invert(color)` | RGB negative |
| `scale(color, steps = 9)` | Light → base → dark scale for design tokens (odd `steps`) |

### Conversions

`toHex`, `toRgb`, `toHsl`, `toHsv` (from any input),
`hexToRgb`, `rgbToHex`, `rgbToHsl`, `hslToRgb`, `rgbToHsv`, `hsvToRgb`,
`formatRgb` → `"rgb(255, 136, 0)"`, `formatHsl` → `"hsl(32, 100%, 50%)"`.

## Development

```sh
npm install
npm test          # vitest
npm run typecheck
npm run build     # → dist/
```

## License

[MIT](LICENSE) © DStrangerCreations
