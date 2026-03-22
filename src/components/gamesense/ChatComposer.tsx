"use client";

import { motion } from "framer-motion";
import { SendHorizontal } from "lucide-react";
import { useCallback, useState } from "react";
import { motionPresets } from "@/lib/motion";
import { cn } from "@/lib/utils";

type ChatComposerProps = {
  onSend: (text: string) => void;
  disabled?: boolean;
  placeholder?: string;
};

export function ChatComposer({
  onSend,
  disabled,
  placeholder = "Drop a question, lineup, or rant — GameSense answers…",
}: ChatComposerProps) {
  const [value, setValue] = useState("");

  const submit = useCallback(() => {
    const t = value.trim();
    if (!t || disabled) return;
    onSend(t);
    setValue("");
  }, [disabled, onSend, value]);

  return (
    <motion.div
      initial={{ y: 8, opacity: 0.96 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.42, ease: motionPresets.fadeUp.ease }}
      className="shrink-0 border-t border-white/10 bg-zinc-950/70 p-3 backdrop-blur-xl sm:p-4"
    >
      <div className="mx-auto flex max-w-4xl gap-2">
        <label className="sr-only" htmlFor="chat-input">
          Message
        </label>
        <textarea
          id="chat-input"
          rows={1}
          value={value}
          disabled={disabled}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              submit();
            }
          }}
          placeholder={placeholder}
          className={cn(
            "max-h-40 min-h-[48px] flex-1 resize-none rounded-2xl border border-white/10 bg-zinc-900/50 px-4 py-3 text-sm text-zinc-100 shadow-inner outline-none transition-[border-color,box-shadow,background-color] duration-300 ease-out placeholder:text-zinc-600 focus:border-neon-green/40 focus:ring-2 focus:ring-neon-green/20 disabled:cursor-not-allowed disabled:opacity-50",
          )}
        />
        <motion.button
          type="button"
          whileHover={{ scale: disabled ? 1 : 1.03 }}
          whileTap={{ scale: disabled ? 1 : 0.97 }}
          transition={{ type: "spring", stiffness: 420, damping: 22 }}
          onClick={submit}
          disabled={disabled || !value.trim()}
          className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-neon-green/35 bg-gradient-to-br from-neon-green/20 to-transparent text-neon-green shadow-glow transition hover:border-neon-green/55 hover:shadow-[0_0_28px_rgba(57,255,20,0.35)] focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-green/40 disabled:cursor-not-allowed disabled:border-white/10 disabled:text-zinc-600 disabled:shadow-none"
          aria-label="Send message"
        >
          <SendHorizontal className="h-5 w-5" />
        </motion.button>
      </div>
      <p className="mx-auto mt-2 max-w-4xl px-1 text-center text-[11px] text-zinc-600">
        GameSense can make mistakes. Double-check critical strats and patch notes.
      </p>
    </motion.div>
  );
}
