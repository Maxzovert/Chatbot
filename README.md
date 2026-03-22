# GameSense AI

GameSense AI is a **production-style** full-stack chat web app built with **Next.js (App Router)**, **Tailwind CSS**, **Framer Motion**, and the **Google Gemini API** (streaming). It behaves like a gaming coach and companion: Valorant and BGMI strategy, story-game explanations, recommendations, and support when players are tilted.

## Why this topic?

Gaming communities constantly juggle **skill improvement**, **meta knowledge**, and **mental game**. A focused coach-bot that speaks fluent gamer, gives step-by-step advice, and stays calm under tilt maps cleanly to a chat UX (streaming replies, quick prompts, copy/share). It is a strong demo of **real-time LLM streaming**, **session state**, and a **themed product UI**—all common requirements in modern AI web apps.

## Features

- **Streaming** assistant replies via `/api/chat` (Gemini, server-side key)
- **Message history** kept in **React local state** (per tab/session)
- **Dark gaming UI**: neon green / purple accents, glass panels, subtle glows
- **Sidebar quick prompts** (Valorant, BGMI, GTA V, Batman-style recs)
- **Typing dots** before the first token; **blinking caret** while streaming
- **Empty**, **error + retry**, **copy** on assistant messages, **timestamps**
- **Responsive** layout (drawer sidebar on small screens)

## Tech stack

- Next.js 15 (App Router), React 19, TypeScript
- Tailwind CSS
- Framer Motion
- Google Generative AI SDK (`@google/generative-ai`)

## Run locally

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Environment variables**

   Copy `.env.example` to `.env.local` and set your key (PowerShell: `Copy-Item .env.example .env.local`).

   Create a key in [Google AI Studio](https://aistudio.google.com/apikey).

   Edit `.env.local`:

   ```env
   GEMINI_API_KEY=your-key-here
   ```

   Optional (defaults to **`gemini-2.5-flash`**, the current stable Flash on the Gemini API):

   ```env
   GEMINI_MODEL=gemini-2.5-flash-lite
   ```

   If you see **404 / model not found** for older IDs (e.g. `gemini-1.5-flash`), Google has retired many of them — use the default or pick a model from [Gemini models](https://ai.google.dev/gemini-api/docs/models).

   If you see **429 / quota exceeded**, try `gemini-2.5-flash-lite`, wait for the cooldown Google mentions, or enable billing / check [rate limits](https://ai.google.dev/gemini-api/docs/rate-limits).

   Supported aliases: `GOOGLE_GENERATIVE_AI_API_KEY` / `GOOGLE_GENERATIVE_AI_MODEL` (same behavior as `GEMINI_*`).

3. **Start the dev server**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

4. **Production build (sanity check)**

   ```bash
   npm run build
   npm start
   ```

## Deploy on Vercel

1. Push this project to a Git repository (GitHub, GitLab, or Bitbucket).
2. In [Vercel](https://vercel.com), **Import** the repository.
3. Framework preset: **Next.js** (auto-detected).
4. Under **Environment Variables**, add:
   - `GEMINI_API_KEY` — your Google AI Studio API key (Production / Preview as needed).
   - Optionally `GEMINI_MODEL` (defaults to `gemini-2.5-flash`).
5. Deploy. Vercel will run `npm run build` and host the App Router API route at `/api/chat`.

**Notes**

- Never commit `.env` or `.env*.local`; use Vercel’s dashboard for secrets.
- If you hit timeouts on long streams, consider Vercel Pro or adjusting model/stream length; this repo sets `maxDuration` on the route for supported plans.
- **429 / quota:** Google enforces per-model free-tier limits. Monitor usage at [ai.dev/rate-limit](https://ai.dev/rate-limit) and see [rate limits](https://ai.google.dev/gemini-api/docs/rate-limits).

## Project structure (high level)

- `src/app/api/chat/route.ts` — Gemini streaming proxy + system prompt
- `src/app/page.tsx` — Home page
- `src/components/gamesense/*` — Chat UI (sidebar, bubbles, composer, states)
- `src/lib/constants.ts` — App name, system prompt, quick prompts

## License

Private / educational use for your assignment unless you add a license.
