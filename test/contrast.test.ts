import { describe, expect, it } from "vitest";
import { contrastRatio, readableTextColor, relativeLuminance, wcag } from "../src/index.js";

describe("luminance and contrast", () => {
  it("matches the WCAG extremes", () => {
    expect(relativeLuminance("#000")).toBe(0);
    expect(relativeLuminance("#fff")).toBe(1);
    expect(contrastRatio("#000", "#fff")).toBe(21);
    expect(contrastRatio("#fff", "#000")).toBe(21); // order doesn't matter
    expect(contrastRatio("#3b82f6", "#3b82f6")).toBe(1);
  });
  it("matches known reference pairs", () => {
    // #767676 is the classic "lightest grey that passes AA on white"
    expect(contrastRatio("#767676", "#ffffff")).toBeCloseTo(4.54, 2);
    expect(contrastRatio("#777777", "#ffffff")).toBeCloseTo(4.48, 2);
  });
});

describe("wcag", () => {
  it("passes AA but not AAA for #767676 on white", () => {
    expect(wcag("#767676", "#fff")).toEqual({
      ratio: 4.54, aa: true, aaLarge: true, aaa: false, aaaLarge: true, ui: true, level: "AA",
    });
  });
  it("only large text for #777 on white (4.48 rounds to 4.48, never to 4.5)", () => {
    expect(wcag("#777", "#fff")).toMatchObject({ aa: false, aaLarge: true, level: "AA large" });
  });
  it("fails for low contrast and gives AAA for black on white", () => {
    expect(wcag("#cccccc", "#ffffff").level).toBe("fail");
    expect(wcag("#000", "#fff").level).toBe("AAA");
  });
});

describe("readableTextColor", () => {
  it("picks black on light and white on dark backgrounds", () => {
    expect(readableTextColor("#ffd21a")).toBe("#000000");
    expect(readableTextColor("#0b1120")).toBe("#ffffff");
  });
  it("chooses the best of custom candidates", () => {
    expect(readableTextColor("#0090f8", ["#ffd21a", "#10121c", "#ffffff"])).toBe("#10121c");
  });
  it("needs a candidate", () => {
    expect(() => readableTextColor("#fff", [])).toThrow(TypeError);
  });
});
