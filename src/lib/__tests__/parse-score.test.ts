import { describe, expect, it } from "vitest";
import { DIMENSIONS } from "../dimensions";
import { parseScore } from "../parse-score";

const dimensions = Object.fromEntries(DIMENSIONS.map(({ id }) => [id, 40]));
const reply = (overrides: object = {}) =>
  JSON.stringify({ overall: 50, dimensions, ropiType: "Chaotic Philosopher", ...overrides });

describe("parseScore", () => {
  it("reads JSON wrapped in code fences and prose", () => {
    const score = parseScore(`Here you go:\n\`\`\`json\n${reply()}\n\`\`\`\nEnjoy.`);

    expect(score.overall).toBe(50);
    expect(score.dimensions.yap_density).toBe(40);
    expect(score.tarotCard).toBe("");
  });

  it("clamps, rounds and converts numeric strings", () => {
    const score = parseScore(
      reply({ overall: 140, dimensions: { ...dimensions, yap_density: -3, delulu_confidence: "72.6" } })
    );

    expect(score.overall).toBe(100);
    expect(score.dimensions.yap_density).toBe(0);
    expect(score.dimensions.delulu_confidence).toBe(73);
  });

  it.each([
    ["no JSON at all", "I cannot score that."],
    ["truncated JSON", '{"overall": 50, "dimensions": {'],
    ["no dimensions", '{"overall": 50}'],
    ["a non-numeric score", reply({ overall: "very" })],
    ["a null score", reply({ overall: null })],
  ])("rejects a reply with %s", (_, raw) => {
    expect(() => parseScore(raw)).toThrow();
  });
});
