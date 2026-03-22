"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Gamepad2, History, MessageSquarePlus, Sparkles, Trash2, X } from "lucide-react";
import { QUICK_PROMPTS, APP_NAME } from "@/lib/constants";
import type { ChatSession } from "@/lib/types";
import { NEW_CHAT_TITLE } from "@/lib/chat-sessions";
import { cn } from "@/lib/utils";

type SidebarProps = {
  open: boolean;
  onClose: () => void;
  sessions: ChatSession[];
  activeSessionId: string | null;
  onSelectSession: (id: string) => void;
  onDeleteSession: (id: string) => void;
  onPrompt: (text: string) => void;
  onNewChat: () => void;
  disabled?: boolean;
};

export function Sidebar({
  open,
  onClose,
  sessions,
  activeSessionId,
  onSelectSession,
  onDeleteSession,
  onPrompt,
  onNewChat,
  disabled,
}: SidebarProps) {
  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.button
            type="button"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
            aria-label="Close menu"
            onClick={onClose}
          />
        )}
      </AnimatePresence>

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex h-dvh max-h-dvh w-[min(100%,18rem)] flex-col border-r border-white/10 bg-zinc-950/95 backdrop-blur-xl transition-transform duration-300 ease-out lg:z-40 lg:w-72 lg:shrink-0",
          open ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
        )}
      >
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-white/10 px-4 py-4 lg:px-3 lg:pt-5">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-neon-green/25 bg-zinc-900/60 shadow-glow">
              <Gamepad2 className="h-5 w-5 text-neon-green" />
            </div>
            <div className="leading-tight">
              <p className="font-display text-sm font-semibold tracking-wide text-zinc-100">{APP_NAME}</p>
              <p className="text-xs text-zinc-500">Gaming coach</p>
            </div>
          </div>
          <button
            type="button"
            className="rounded-lg p-2 text-zinc-400 transition hover:bg-white/5 hover:text-zinc-100 lg:hidden"
            onClick={onClose}
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="shrink-0 px-3 py-3">
          <button
            type="button"
            onClick={() => {
              onNewChat();
              onClose();
            }}
            disabled={disabled}
            className="group flex w-full items-center justify-center gap-2 rounded-xl border border-neon-purple/30 bg-gradient-to-r from-neon-purple/15 to-transparent px-4 py-3 text-sm font-medium text-zinc-100 shadow-glow-purple transition hover:border-neon-purple/50 hover:from-neon-purple/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-purple/40 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <MessageSquarePlus className="h-4 w-4 text-neon-purple" />
            New chat
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-y-contain px-3 pb-4">
          <div className="mb-2 flex items-center gap-2 px-1 text-xs font-semibold uppercase tracking-wider text-zinc-500">
            <History className="h-3.5 w-3.5 text-zinc-500" />
            Chats
          </div>
          <ul className="mb-6 space-y-1">
            {sessions.map((s) => {
              const active = s.id === activeSessionId;
              return (
                <li key={s.id} className="group relative">
                  <button
                    type="button"
                    disabled={disabled && active}
                    onClick={() => {
                      onSelectSession(s.id);
                      onClose();
                    }}
                    className={cn(
                      "flex w-full items-center gap-2 rounded-xl border px-3 py-2.5 pr-9 text-left text-sm transition focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-green/30",
                      active
                        ? "border-neon-green/35 bg-zinc-900/80 text-zinc-50 shadow-glow"
                        : "border-transparent bg-zinc-900/30 text-zinc-300 hover:border-white/10 hover:bg-zinc-900/55",
                    )}
                  >
                    <span className="min-w-0 flex-1 truncate font-medium">
                      {s.title === NEW_CHAT_TITLE && s.messages.length === 0
                        ? "New chat"
                        : s.title}
                    </span>
                  </button>
                  <button
                    type="button"
                    disabled={disabled && active}
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteSession(s.id);
                    }}
                    className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-zinc-500 opacity-0 transition hover:bg-red-500/15 hover:text-red-300 focus:opacity-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400/40 group-hover:opacity-100"
                    aria-label={`Delete chat: ${s.title}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="mb-2 flex items-center gap-2 px-1 text-xs font-semibold uppercase tracking-wider text-zinc-500">
            <Sparkles className="h-3.5 w-3.5 text-neon-green" />
            Quick prompts
          </div>
          <ul className="space-y-2">
            {QUICK_PROMPTS.map((prompt) => (
              <li key={prompt}>
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => {
                    onPrompt(prompt);
                    onClose();
                  }}
                  className="w-full rounded-xl border border-white/10 bg-zinc-900/40 px-3 py-3 text-left text-sm text-zinc-200 transition hover:border-neon-green/35 hover:bg-zinc-900/70 hover:shadow-glow focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-green/30 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {prompt}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="hidden shrink-0 border-t border-white/10 p-3 lg:block">
          <p className="px-1 text-xs leading-relaxed text-zinc-600">
            Tip: if you&apos;re tilted, say it out loud — I&apos;ll help you reset and focus on the next win.
          </p>
        </div>
      </aside>
    </>
  );
}
