import { DIMENSIONS, type BrainRotScore, type DimensionId } from "./dimensions";

const toScore = (value: unknown, field: string) => {
  const n = typeof value === "string" && value.trim() !== "" ? Number(value) : value;
  if (typeof n !== "number" || !Number.isFinite(n)) {
    throw new Error(`Model reply has no numeric "${field}"`);
  }
  return Math.min(100, Math.max(0, Math.round(n)));
};

const toText = (value: unknown) => (typeof value === "string" ? value : "");

/**
 * Turns a raw model reply into a score the UI can render. Replies may wrap the JSON
 * in prose or code fences; missing numbers are rejected and out-of-range ones clamped.
 */
export function parseScore(reply: string): BrainRotScore {
  const json = reply.match(/\{[\s\S]*\}/);
  if (!json) throw new Error("No JSON found in response");

  const data = JSON.parse(json[0]);
  const dimensions = Object.fromEntries(
    DIMENSIONS.map(({ id }) => [id, toScore(data.dimensions?.[id], id)])
  ) as Record<DimensionId, number>;

  return {
    overall: toScore(data.overall, "overall"),
    dimensions,
    ropiType: toText(data.ropiType) || "Unclassified",
    summary: toText(data.summary),
    hotTake: toText(data.hotTake),
    philosopher: toText(data.philosopher),
    historicalParallel: toText(data.historicalParallel),
    tarotCard: toText(data.tarotCard),
    tarotReading: toText(data.tarotReading),
  };
}
