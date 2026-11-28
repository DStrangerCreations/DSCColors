import { describe, expect, it } from "vitest";
import { darken, desaturate, grayscale, invert, lighten, mix, saturate, scale, toHsl } from "../src/index.js";

describe("mix", () => {
  it("mixes by weight of the second colour", () => {
    expect(mix("#000000", "#ffffff")).toBe("#808080");
    expect(mix("#ff0000", "#0000ff", 0)).toBe("#ff0000");
    expect(mix("#ff0000", "#0000ff", 1)).toBe("#0000ff");
    expect(mix("#ff0000", "#0000ff", 5)).toBe("#0000ff"); // weight is clamped
  });
});

describe("lighten / darken / saturate / desaturate", () => {
  it("moves HSL lightness and saturation by percentage points", () => {
    expect(lighten("#000000", 50)).toBe("#808080");
    expect(darken("#ffffff", 100)).toBe("#000000");
    expect(lighten("#ffffff", 20)).toBe("#ffffff"); // clamped
    expect(toHsl(desaturate("#ff0000", 100)).s).toBe(0);
    expect(saturate("#bf4040", 50)).toBe("#ff0000");
  });
});

describe("grayscale / invert", () => {
  it("keeps perceived brightness and negates", () => {
    expect(grayscale("#ffffff")).toBe("#ffffff");
    expect(grayscale("#00ff00")).toBe("#b6b6b6");
    expect(invert("#ff8800")).toBe("#0077ff");
  });
});

describe("scale", () => {
  it("returns light → base → dark with the base in the middle", () => {
    const s = scale("#3b82f6", 9);
    expect(s).toHaveLength(9);
    expect(s[4]).toBe("#3b82f6");
    const l = s.map((c) => toHsl(c).l);
    for (let i = 1; i < l.length; i++) expect(l[i]!).toBeLessThan(l[i - 1]!);
  });
  it("rejects even or tiny step counts", () => {
    expect(() => scale("#3b82f6", 4)).toThrow(RangeError);
    expect(() => scale("#3b82f6", 1)).toThrow(RangeError);
  });
});
