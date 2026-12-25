/** Turns a failed provider call into a status code and a message that is safe to show in the UI. */
export function describeProviderError(error: unknown, provider: "Gemini" | "Ollama") {
  const status = (error as { status?: unknown } | null)?.status;

  // fetch() throws this TypeError when nothing is listening at OLLAMA_URL.
  if (provider === "Ollama" && error instanceof TypeError && error.message === "fetch failed") {
    return { status: 503, message: "Can't reach Ollama. Start it, or set GEMINI_API_KEY on the server." };
  }
  if (status === 429) {
    return { status: 429, message: `${provider} is rate limited right now. Wait a minute and try again.` };
  }
  if (status === 400 || status === 401 || status === 403) {
    return { status: 503, message: `${provider} rejected the request. This is a server setup problem, not your text.` };
  }
  if (status === 404) {
    return { status: 503, message: `The ${provider} model is not available. This is a server setup problem, not your text.` };
  }
  if (typeof status === "number" && status >= 500) {
    return { status: 502, message: `${provider} is having trouble right now. Try again shortly.` };
  }
  return { status: 502, message: `${provider} couldn't handle that level of brainrot. Try again.` };
}
