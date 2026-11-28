import { describe, expect, it } from "vitest";
import {
  formatHsl, formatRgb, hexToRgb, hslToRgb, hsvToRgb, isValidColor,
  rgbToHex, rgbToHsl, rgbToHsv, toHex, toRgb,
} from "../src/index.js";

describe("hex", () => {
  it("parses 6- and 3-digit hex, with or without #, any case", () => {
    expect(hexToRgb("#ff8800")).toEqual({ r: 255, g: 136, b: 0 });
    expect(hexToRgb("FF8800")).toEqual({ r: 255, g: 136, b: 0 });
    expect(hexToRgb("#f80")).toEqual({ r: 255, g: 136, b: 0 });
  });
  it("formats lowercase, rounded and clamped", () => {
    expect(rgbToHex({ r: 255, g: 136, b: 0 })).toBe("#ff8800");
    expect(rgbToHex({ r: 300, g: -5, b: 127.6 })).toBe("#ff0080");
  });
  it("rejects invalid hex", () => {
    expect(() => hexToRgb("#ff88")).toThrow(TypeError);
    expect(() => hexToRgb("#gggggg")).toThrow(TypeError);
  });
});

describe("hsl / hsv", () => {
  it("converts primaries and greys", () => {
    expect(rgbToHsl({ r: 255, g: 0, b: 0 })).toEqual({ h: 0, s: 100, l: 50 });
    expect(rgbToHsl({ r: 128, g: 128, b: 128 })).toMatchObject({ h: 0, s: 0 });
    expect(rgbToHsv({ r: 0, g: 0, b: 255 })).toEqual({ h: 240, s: 100, v: 100 });
    expect(rgbToHsv({ r: 0, g: 0, b: 0 })).toEqual({ h: 0, s: 0, v: 0 });
  });
  it("converts back", () => {
    expect(hslToRgb({ h: 120, s: 100, l: 50 })).toEqual({ r: 0, g: 255, b: 0 });
    expect(hsvToRgb({ h: 300, s: 100, v: 100 })).toEqual({ r: 255, g: 0, b: 255 });
    expect(hslToRgb({ h: -240, s: 100, l: 50 })).toEqual({ r: 0, g: 255, b: 0 }); // hue wraps
  });
  it("round-trips every 17th colour of the RGB cube", () => {
    for (let r = 0; r <= 255; r += 17)
      for (let g = 0; g <= 255; g += 17)
        for (let b = 0; b <= 255; b += 17) {
          const c = { r, g, b };
          expect(hslToRgb(rgbToHsl(c))).toEqual(c);
          expect(hsvToRgb(rgbToHsv(c))).toEqual(c);
        }
  });
});

describe("toRgb / parsing", () => {
  it("accepts CSS strings and objects", () => {
    expect(toRgb("rgb(255, 136, 0)")).toEqual({ r: 255, g: 136, b: 0 });
    expect(toRgb("rgb(255 136 0)")).toEqual({ r: 255, g: 136, b: 0 });
    expect(toRgb("hsl(120, 100%, 50%)")).toEqual({ r: 0, g: 255, b: 0 });
    expect(toRgb("hsl(120deg 100% 50%)")).toEqual({ r: 0, g: 255, b: 0 });
    expect(toRgb({ h: 240, s: 100, v: 100 })).toEqual({ r: 0, g: 0, b: 255 });
    expect(toRgb({ h: 0, s: 100, l: 50 })).toEqual({ r: 255, g: 0, b: 0 });
  });
  it("validates", () => {
    expect(isValidColor("#123")).toBe(true);
    expect(isValidColor("red")).toBe(false);
    expect(isValidColor({ r: 1, g: 2 })).toBe(false);
    expect(isValidColor(null)).toBe(false);
    expect(() => toHex("not a colour")).toThrow(/invalid colour/);
  });
  it("formats CSS strings", () => {
    expect(formatRgb("#ff8800")).toBe("rgb(255, 136, 0)");
    expect(formatHsl("#ff8800")).toBe("hsl(32, 100%, 50%)");
  });
});
