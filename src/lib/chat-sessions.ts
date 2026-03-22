import type { ChatSession } from "@/lib/types";

const STORAGE_KEY = "gamesense-chat-sessions-v1";

export const NEW_CHAT_TITLE = "New chat";

export function createSession(): ChatSession {
  const now = new Date().toISOString();
  return {
    id: crypto.randomUUID(),
    title: NEW_CHAT_TITLE,
    messages: [],
    createdAt: now,
    updatedAt: now,
  };
}

export function loadPersistedSessions(): {
  sessions: ChatSession[];
  activeId: string | null;
} | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as {
      sessions?: ChatSession[];
      activeId?: string | null;
    };
    if (!Array.isArray(data.sessions) || data.sessions.length === 0) return null;
    return {
      sessions: data.sessions,
      activeId: typeof data.activeId === "string" ? data.activeId : null,
    };
  } catch {
    return null;
  }
}

export function persistSessions(sessions: ChatSession[], activeId: string | null): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ sessions, activeId }));
  } catch {
    /* quota / private mode */
  }
}

export function titleFromFirstMessage(text: string): string {
  const t = text.trim().replace(/\s+/g, " ");
  if (!t) return NEW_CHAT_TITLE;
  return t.length <= 48 ? t : `${t.slice(0, 48)}…`;
}
