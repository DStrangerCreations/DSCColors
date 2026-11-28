import { describe, expect, it } from "vitest";
import { HARMONY_TYPES, complement, harmony, rotateHue } from "../src/index.js";

describe("harmony", () => {
  it("builds wheel-based palettes with the base colour included", () => {
    expect(harmony("#ff0000", "complementary")).toEqual(["#ff0000", "#00ffff"]);
    expect(harmony("#ff0000", "triadic")).toEqual(["#ff0000", "#00ff00", "#0000ff"]);
    expect(harmony("#ff0000", "square")).toEqual(["#ff0000", "#80ff00", "#00ffff", "#8000ff"]);
    expect(harmony("#ff0000", "analogous")).toEqual(["#ff0080", "#ff0000", "#ff8000"]);
    expect(harmony("#ff0000", "split-complementary")).toEqual(["#ff0000", "#00ff80", "#0080ff"]);
    expect(harmony("#ff0000", "tetradic")).toEqual(["#ff0000", "#ffff00", "#00ffff", "#0000ff"]);
  });
  it("keeps saturation and brightness when rotating", () => {
    expect(harmony("#804020", "complementary")).toEqual(["#804020", "#206080"]);
  });
  it("monochromatic goes dark → light and ends with the base", () => {
    expect(harmony("#ff0000", "monochromatic")).toEqual(["#590000", "#8c0000", "#bf0000", "#ff0000"]);
  });
  it("lists every type and rejects unknown ones", () => {
    expect(HARMONY_TYPES).toHaveLength(7);
    for (const t of HARMONY_TYPES) expect(harmony("#3b82f6", t).length).toBeGreaterThan(1);
    // @ts-expect-error – invalid on purpose
    expect(() => harmony("#3b82f6", "pastel")).toThrow(TypeError);
  });
});

describe("rotateHue / complement", () => {
  it("rotates in both directions", () => {
    expect(rotateHue("#ff0000", 120)).toBe("#00ff00");
    expect(rotateHue("#ff0000", -120)).toBe("#0000ff");
    expect(complement("#00ff00")).toBe("#ff00ff");
  });
});
