# BrainRot Index

Paste a tweet, shower thought, late-night note or pitch and an LLM scores it across six comedic "cognitive dimensions", with a roast, a personality type, a philosopher, a historical parallel and a tarot card.

## The six dimensions

Each is scored 0-100 by the model, along with an overall score.

- **Yap Density** - substance versus filler
- **Unhinged Creativity** - how novel and chaotic the connections are
- **Overthink Spiral** - how far into their own head the writer is
- **Delulu Confidence** - certainty the take has not earned
- **Main Character Energy** - how much the writer narrates their own epic
- **Doomscroll Resilience** - commitment to the bit

These are entertainment scores from a prompt, not a validated psychological measure.

## Architecture

```
Browser
  input form -> POST /api/score
                  GEMINI_API_KEY set  -> Gemini (gemini-2.0-flash)
                  otherwise           -> Ollama (gemma3:12b by default)
                  JSON is extracted from the reply and returned
  score card, share image (GET /api/og)
  history and leaderboard -> localStorage (this browser only, last 100 entries)
```

There is no database or account system.

## Stack

- Next.js 16 (App Router), React 19, TypeScript 6
- Google Gen AI SDK (`@google/genai`) or Ollama over HTTP
- Tailwind CSS 4, Motion, Phosphor icons, canvas-confetti

## Quickstart

Requires Node 22 or newer (`.nvmrc` pins 26).

```bash
git clone https://github.com/aptsalt/brainrot-index.git
cd brainrot-index
npm install
cp .env.example .env.local   # add GEMINI_API_KEY, or run Ollama with gemma3:12b
npm run dev
```

Note: Google lists `gemini-2.0-flash` as deprecated, with an earliest shutdown date of June 1, 2026 ([deprecations](https://ai.google.dev/gemini-api/docs/deprecations)). If Gemini requests fail, leave the key empty and use Ollama.

## Checks

```bash
npm run lint
npm run typecheck
npm run build
```
