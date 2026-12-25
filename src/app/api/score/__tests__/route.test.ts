import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { DIMENSIONS } from "../../../../lib/dimensions";
import { POST } from "../route";

const generateContent = vi.fn();

vi.mock("@google/genai", () => ({
  GoogleGenAI: class {
    models = { generateContent };
  },
  ThinkingLevel: { LOW: "LOW" },
}));

const request = () =>
  new NextRequest("http://localhost/api/score", {
    method: "POST",
    body: JSON.stringify({ text: "a thought that is long enough", inputType: "tweet" }),
  });

describe("POST /api/score with Gemini", () => {
  beforeEach(() => {
    vi.stubEnv("GEMINI_API_KEY", "test-key");
    vi.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    generateContent.mockReset();
  });

  it("calls the current Flash model without sampling parameters", async () => {
    const dimensions = Object.fromEntries(DIMENSIONS.map(({ id }) => [id, 40]));
    generateContent.mockResolvedValue({ text: JSON.stringify({ overall: 50, dimensions }) });

    const response = await POST(request());

    expect(await response.json()).toMatchObject({ overall: 50, dimensions, _provider: "gemini" });
    const call = generateContent.mock.calls[0][0];
    expect(call.model).toBe("gemini-3.8-flash");
    expect(call.config).not.toHaveProperty("temperature");
    expect(call.config).not.toHaveProperty("topP");
  });

  it.each([
    [429, 429, /rate limited/],
    [403, 503, /server setup problem/],
    [404, 503, /model is not available/],
    [500, 502, /having trouble/],
  ])("maps a provider %i to %i with a readable message", async (provider, expected, message) => {
    generateContent.mockRejectedValue(Object.assign(new Error("secret detail"), { status: provider }));

    const response = await POST(request());
    const body = await response.json();

    expect(response.status).toBe(expected);
    expect(body.error).toMatch(message);
    expect(body.error).not.toContain("secret detail");
  });

  it("returns 502 when the model reply has no JSON", async () => {
    generateContent.mockResolvedValue({ text: undefined });

    expect((await POST(request())).status).toBe(502);
  });
});

describe("POST /api/score without a usable model or body", () => {
  beforeEach(() => {
    vi.stubEnv("GEMINI_API_KEY", "");
    vi.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("says so when Ollama is not running", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("fetch failed")));

    const response = await POST(request());

    expect(response.status).toBe(503);
    expect((await response.json()).error).toMatch(/reach Ollama/);
  });

  it("returns 400 for a body that is not JSON", async () => {
    const bad = new NextRequest("http://localhost/api/score", { method: "POST", body: "nope" });

    expect((await POST(bad)).status).toBe(400);
  });
});
