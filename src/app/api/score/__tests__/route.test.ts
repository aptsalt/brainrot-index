import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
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
    generateContent.mockResolvedValue({ text: '{"overall": 50}' });

    const response = await POST(request());

    expect(await response.json()).toEqual({ overall: 50, _provider: "gemini" });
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
