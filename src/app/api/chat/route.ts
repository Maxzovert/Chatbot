import { GoogleGenerativeAI, type EnhancedGenerateContentResponse } from "@google/generative-ai";
import { SYSTEM_PROMPT } from "@/lib/constants";

export const runtime = "nodejs";
export const maxDuration = 60;

type IncomingMessage = {
  role?: string;
  content?: string;
};

function sanitizeMessages(raw: unknown): { role: "user" | "assistant"; content: string }[] {
  if (!Array.isArray(raw)) return [];
  const out: { role: "user" | "assistant"; content: string }[] = [];
  for (const item of raw) {
    const m = item as IncomingMessage;
    if (m.role !== "user" && m.role !== "assistant") continue;
    if (typeof m.content !== "string") continue;
    const trimmed = m.content.trim();
    if (!trimmed) continue;
    if (trimmed.length > 12000) continue;
    out.push({ role: m.role, content: m.content.slice(0, 12000) });
  }
  return out.slice(-40);
}

function splitHistoryForGemini(messages: { role: "user" | "assistant"; content: string }[]): {
  history: { role: "user" | "model"; parts: { text: string }[] }[];
  lastUserMessage: string;
} | null {
  if (messages.length === 0) return null;
  const last = messages[messages.length - 1];
  if (last.role !== "user") return null;
  const prior = messages.slice(0, -1);
  const history = prior.map((m) => ({
    role: m.role === "user" ? ("user" as const) : ("model" as const),
    parts: [{ text: m.content }],
  }));
  return { history, lastUserMessage: last.content };
}

function getGeminiApiKey(): string | undefined {
  return (
    process.env.GEMINI_API_KEY?.trim() ||
    process.env.GOOGLE_GENERATIVE_AI_API_KEY?.trim() ||
    undefined
  );
}

/** Stable Flash model on the current Gemini API (1.5 IDs are often 404). See https://ai.google.dev/gemini-api/docs/models */
const DEFAULT_GEMINI_MODEL = "gemini-2.5-flash";

function httpStatusFromGeminiError(err: unknown): number {
  const m = err instanceof Error ? err.message : String(err);
  if (
    /\b429\b/i.test(m) ||
    /too many requests/i.test(m) ||
    /quota exceeded/i.test(m) ||
    /resource_exhausted/i.test(m)
  ) {
    return 429;
  }
  return 502;
}

function geminiErrorHint(err: unknown, status: number): string {
  const m = err instanceof Error ? err.message : String(err);
  const modelMissing =
    /\b404\b/i.test(m) && (/not found/i.test(m) || /is not supported/i.test(m));
  if (modelMissing) {
    return " Tip: IDs like gemini-1.5-flash are often retired. Use GEMINI_MODEL=gemini-2.5-flash (default), gemini-2.5-flash-lite, or gemini-flash-latest — see https://ai.google.dev/gemini-api/docs/models";
  }
  if (status === 429) {
    return " Tip: try GEMINI_MODEL=gemini-2.5-flash-lite, wait for the retry window, or review quota at https://ai.google.dev/gemini-api/docs/rate-limits";
  }
  return "";
}

export async function POST(req: Request) {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    return Response.json(
      {
        error:
          "Server misconfiguration: set GEMINI_API_KEY (or GOOGLE_GENERATIVE_AI_API_KEY) in the environment.",
      },
      { status: 500 },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const messages = sanitizeMessages((body as { messages?: unknown })?.messages);

  const split = splitHistoryForGemini(messages);
  if (!split) {
    return Response.json(
      { error: "At least one user message is required, and the last message must be from the user." },
      { status: 400 },
    );
  }

  const modelId =
    process.env.GEMINI_MODEL?.trim() ||
    process.env.GOOGLE_GENERATIVE_AI_MODEL?.trim() ||
    DEFAULT_GEMINI_MODEL;

  const genAI = new GoogleGenerativeAI(apiKey);

  let stream: AsyncGenerator<EnhancedGenerateContentResponse>;
  try {
    const model = genAI.getGenerativeModel({
      model: modelId,
      systemInstruction: SYSTEM_PROMPT,
    });
    const chat = model.startChat({ history: split.history });
    const result = await chat.sendMessageStream(split.lastUserMessage);
    stream = result.stream;
  } catch (err) {
    const message = err instanceof Error ? err.message : "Gemini request failed.";
    const status = httpStatusFromGeminiError(err);
    return Response.json({ error: message + geminiErrorHint(err, status) }, { status });
  }

  const encoder = new TextEncoder();
  const readable = new ReadableStream({
    async start(controller) {
      try {
        for await (const chunk of stream) {
          try {
            const text = chunk.text();
            if (text) controller.enqueue(encoder.encode(text));
          } catch {
            /* chunk may have no text (e.g. blocked) */
          }
        }
      } catch (e) {
        controller.error(e);
        return;
      }
      controller.close();
    },
  });

  return new Response(readable, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
