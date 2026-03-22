"use client";

import { AnimatePresence } from "framer-motion";
import { Menu } from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ChatComposer } from "@/components/gamesense/ChatComposer";
import { EmptyState } from "@/components/gamesense/EmptyState";
import { ErrorBanner } from "@/components/gamesense/ErrorBanner";
import { GlassPanel } from "@/components/gamesense/GlassPanel";
import { MessageBubble } from "@/components/gamesense/MessageBubble";
import { Sidebar } from "@/components/gamesense/Sidebar";
import {
  createSession,
  loadPersistedSessions,
  NEW_CHAT_TITLE,
  persistSessions,
  titleFromFirstMessage,
} from "@/lib/chat-sessions";
import { APP_NAME } from "@/lib/constants";
import type { ChatMessage, ChatSession } from "@/lib/types";

function buildApiMessages(conversation: ChatMessage[]) {
  return conversation
    .filter(
      (m) => m.role === "user" || (m.role === "assistant" && m.content.trim().length > 0),
    )
    .map((m) => ({ role: m.role, content: m.content }));
}

export function ChatApp() {
  const boot = useMemo(() => createSession(), []);
  const [sessions, setSessions] = useState<ChatSession[]>(() => [boot]);
  const [activeSessionId, setActiveSessionId] = useState<string>(() => boot.id);
  const [hydrated, setHydrated] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [streamingId, setStreamingId] = useState<string | null>(null);
  const [isPreparingResponse, setIsPreparingResponse] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const messagesColumnRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const saved = loadPersistedSessions();
    if (saved?.sessions.length) {
      setSessions(saved.sessions);
      const id =
        saved.activeId && saved.sessions.some((s) => s.id === saved.activeId)
          ? saved.activeId
          : saved.sessions[0].id;
      setActiveSessionId(id);
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    persistSessions(sessions, activeSessionId);
  }, [sessions, activeSessionId, hydrated]);

  useEffect(() => {
    if (sessions.length === 0) return;
    if (!sessions.some((s) => s.id === activeSessionId)) {
      setActiveSessionId(sessions[0].id);
    }
  }, [sessions, activeSessionId]);

  const orderedSessions = useMemo(
    () => [...sessions].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    [sessions],
  );

  const messages = useMemo(
    () => sessions.find((s) => s.id === activeSessionId)?.messages ?? [],
    [sessions, activeSessionId],
  );

  const activeTitle = useMemo(() => {
    const s = sessions.find((x) => x.id === activeSessionId);
    if (!s) return APP_NAME;
    if (s.title === NEW_CHAT_TITLE && s.messages.length === 0) return "New chat";
    return s.title;
  }, [sessions, activeSessionId]);

  /** Pin to bottom on every message update while the assistant is streaming. */
  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    if (streamingId) {
      el.scrollTop = el.scrollHeight;
      return;
    }
    el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages, streamingId]);

  useEffect(() => {
    if (!streamingId) return;
    const scroller = scrollRef.current;
    const column = messagesColumnRef.current;
    if (!scroller || !column) return;

    const stickToBottom = () => {
      scroller.scrollTop = scroller.scrollHeight;
    };

    stickToBottom();
    const ro = new ResizeObserver(() => {
      requestAnimationFrame(stickToBottom);
    });
    ro.observe(column);
    return () => ro.disconnect();
  }, [streamingId]);

  const doStream = useCallback(
    async (sessionId: string, conversation: ChatMessage[], assistantId: string) => {
      abortRef.current?.abort();
      const ac = new AbortController();
      abortRef.current = ac;
      setIsSending(true);
      setStreamingId(assistantId);
      setIsPreparingResponse(true);
      setError(null);

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: buildApiMessages(conversation) }),
          signal: ac.signal,
        });

        const contentType = res.headers.get("content-type") ?? "";

        if (!res.ok) {
          if (contentType.includes("application/json")) {
            const data = (await res.json()) as { error?: string };
            throw new Error(data.error ?? "Request failed.");
          }
          throw new Error(`Request failed (${res.status}).`);
        }

        if (!res.body) {
          throw new Error("No response body.");
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let full = "";
        let rafId = 0;

        const applyContent = () => {
          rafId = 0;
          if (full.length > 0) {
            setIsPreparingResponse(false);
          }
          const now = new Date().toISOString();
          setSessions((prev) =>
            prev.map((s) => {
              if (s.id !== sessionId) return s;
              return {
                ...s,
                updatedAt: now,
                messages: s.messages.map((m) =>
                  m.id === assistantId ? { ...m, content: full } : m,
                ),
              };
            }),
          );
        };

        const scheduleApply = () => {
          if (rafId) return;
          rafId = requestAnimationFrame(applyContent);
        };

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          full += decoder.decode(value, { stream: true });
          scheduleApply();
        }

        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
        const now = new Date().toISOString();
        setSessions((prev) =>
          prev.map((s) => {
            if (s.id !== sessionId) return s;
            return {
              ...s,
              updatedAt: now,
              messages: s.messages.map((m) =>
                m.id === assistantId ? { ...m, content: full } : m,
              ),
            };
          }),
        );
      } catch (e) {
        if (e instanceof Error && e.name === "AbortError") {
          return;
        }
        const msg = e instanceof Error ? e.message : "Something went wrong.";
        setError(msg);
        setSessions((prev) =>
          prev.map((s) =>
            s.id === sessionId
              ? { ...s, messages: s.messages.filter((m) => m.id !== assistantId) }
              : s,
          ),
        );
      } finally {
        setIsSending(false);
        setStreamingId(null);
        setIsPreparingResponse(false);
      }
    },
    [],
  );

  const sendUserMessage = useCallback(
    (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || isSending || !activeSessionId) return;

      const userMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: "user",
        content: trimmed,
        createdAt: new Date().toISOString(),
      };
      const asstMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: "",
        createdAt: new Date().toISOString(),
      };

      setSessions((prev) =>
        prev.map((s) => {
          if (s.id !== activeSessionId) return s;
          const nextMessages = [...s.messages, userMsg, asstMsg];
          const now = new Date().toISOString();
          const title =
            s.title === NEW_CHAT_TITLE ? titleFromFirstMessage(trimmed) : s.title;
          const sid = s.id;
          const snap = nextMessages;
          const aid = asstMsg.id;
          queueMicrotask(() => doStream(sid, snap, aid));
          return {
            ...s,
            messages: nextMessages,
            title,
            updatedAt: now,
          };
        }),
      );
    },
    [activeSessionId, doStream, isSending],
  );

  const retryLast = useCallback(() => {
    if (isSending || !activeSessionId) return;
    setSessions((prev) =>
      prev.map((s) => {
        if (s.id !== activeSessionId) return s;
        const last = s.messages[s.messages.length - 1];
        if (!last || last.role !== "user") return s;
        const asstMsg: ChatMessage = {
          id: crypto.randomUUID(),
          role: "assistant",
          content: "",
          createdAt: new Date().toISOString(),
        };
        const next = [...s.messages, asstMsg];
        const sid = s.id;
        queueMicrotask(() => doStream(sid, next, asstMsg.id));
        return { ...s, messages: next, updatedAt: new Date().toISOString() };
      }),
    );
  }, [activeSessionId, doStream, isSending]);

  const newChat = useCallback(() => {
    abortRef.current?.abort();
    setError(null);
    const s = createSession();
    setSessions((prev) => [s, ...prev]);
    setActiveSessionId(s.id);
    setIsSending(false);
    setStreamingId(null);
  }, []);

  const selectSession = useCallback((id: string) => {
    abortRef.current?.abort();
    setStreamingId(null);
    setIsSending(false);
    setError(null);
    setActiveSessionId(id);
  }, []);

  const deleteSession = useCallback((id: string) => {
    abortRef.current?.abort();
    setStreamingId(null);
    setIsSending(false);
    setError(null);
    setSessions((prev) => {
      const filtered = prev.filter((s) => s.id !== id);
      return filtered.length === 0 ? [createSession()] : filtered;
    });
  }, []);

  const showEmpty = messages.length === 0 && !isSending;

  return (
    <div className="h-dvh max-h-dvh min-h-0 overflow-hidden">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        sessions={orderedSessions}
        activeSessionId={activeSessionId}
        onSelectSession={selectSession}
        onDeleteSession={deleteSession}
        onPrompt={sendUserMessage}
        onNewChat={newChat}
        disabled={isSending}
      />

      <div className="flex h-full min-h-0 min-w-0 flex-col overflow-hidden lg:pl-72">
        <header className="z-30 flex shrink-0 items-center gap-3 border-b border-white/10 bg-zinc-950/70 px-3 py-3 backdrop-blur-xl sm:px-4">
          <button
            type="button"
            className="inline-flex items-center justify-center rounded-lg border border-white/10 bg-zinc-900/50 p-2 text-zinc-200 transition hover:border-neon-green/35 hover:text-neon-green lg:hidden"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open sidebar"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="min-w-0">
            <h1 className="truncate font-display text-base font-semibold tracking-wide text-zinc-100 sm:text-lg">
              {APP_NAME}
            </h1>
            <p className="truncate text-xs text-zinc-500">{activeTitle}</p>
          </div>
        </header>

        <main className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
          <div className="pointer-events-none absolute inset-0 bg-grid-pattern bg-grid-size opacity-[0.35]" />

          <GlassPanel className="relative z-10 m-3 flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden sm:m-4">
            <div
              ref={scrollRef}
              className="chat-scroll min-h-0 flex-1 overflow-y-auto overscroll-y-contain px-3 py-4 sm:px-6 sm:py-6"
            >
              {showEmpty ? (
                <EmptyState />
              ) : (
                <div
                  ref={messagesColumnRef}
                  className="mx-auto flex max-w-4xl flex-col gap-5"
                >
                  <AnimatePresence initial={false}>
                    {messages.map((m) => (
                      <MessageBubble
                        key={m.id}
                        message={m}
                        streaming={streamingId === m.id}
                        preparing={
                          Boolean(
                            isPreparingResponse &&
                              streamingId === m.id &&
                              m.role === "assistant" &&
                              m.content.length === 0,
                          )
                        }
                      />
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </div>

            {error ? (
              <ErrorBanner message={error} onRetry={retryLast} disabled={isSending} />
            ) : null}

            <ChatComposer onSend={sendUserMessage} disabled={isSending} />
          </GlassPanel>
        </main>
      </div>
    </div>
  );
}
