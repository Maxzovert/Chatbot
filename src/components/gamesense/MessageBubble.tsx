"use client";

import { motion } from "framer-motion";
import { Check, Copy } from "lucide-react";
import { useCallback, useState } from "react";
import { BotAvatar } from "@/components/gamesense/BotAvatar";
import { MessageBody } from "@/components/gamesense/MessageBody";
import { PreparingLoader } from "@/components/gamesense/PreparingLoader";
import { TypingIndicator } from "@/components/gamesense/TypingIndicator";
import { UserAvatar } from "@/components/gamesense/UserAvatar";
import { EASE_OUT, motionPresets } from "@/lib/motion";
import { cn, formatMessageTime } from "@/lib/utils";
import type { ChatMessage } from "@/lib/types";

type MessageBubbleProps = {
  message: ChatMessage;
  streaming?: boolean;
  /** True while waiting for the API / first streamed bytes (before text appears). */
  preparing?: boolean;
};

export function MessageBubble({ message, streaming, preparing }: MessageBubbleProps) {
  const isUser = message.role === "user";
  const [copied, setCopied] = useState(false);

  const onCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }, [message.content]);

  const time = formatMessageTime(new Date(message.createdAt));

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 18, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        ...motionPresets.enterSpring,
        layout: motionPresets.layoutSmooth,
      }}
      className={cn("flex gap-3", isUser ? "flex-row-reverse" : "flex-row")}
    >
      {isUser ? <UserAvatar /> : <BotAvatar />}

      <div
        className={cn(
          "flex max-w-[min(100%,52rem)] min-w-0 flex-1 flex-col gap-1.5",
          isUser ? "items-end" : "items-start",
        )}
      >
        <motion.div
          layout
          transition={{ layout: motionPresets.layoutSmooth }}
          className={cn(
            "relative w-full rounded-2xl border px-4 py-3 shadow-lg backdrop-blur-xl",
            isUser
              ? "border-neon-purple/25 bg-gradient-to-br from-zinc-800/55 to-zinc-950/70"
              : "border-white/10 bg-zinc-950/55",
          )}
        >
          {!isUser && (
            <div
              className="pointer-events-none absolute inset-0 rounded-2xl opacity-40 transition-opacity duration-500"
              style={{
                background:
                  "radial-gradient(600px circle at 0% 0%, rgba(57,255,20,0.08), transparent 40%), radial-gradient(500px circle at 100% 100%, rgba(191,95,255,0.08), transparent 45%)",
              }}
            />
          )}

          <div className="relative">
            {isUser ? (
              <motion.p
                layout="position"
                transition={{ layout: motionPresets.layoutSmooth }}
                className="whitespace-pre-wrap break-words leading-relaxed text-zinc-100"
              >
                {message.content}
              </motion.p>
            ) : message.content.length === 0 && streaming && preparing ? (
              <PreparingLoader />
            ) : message.content.length === 0 && streaming ? (
              <TypingIndicator />
            ) : (
              <MessageBody
                text={message.content}
                streaming={Boolean(streaming && message.content.length > 0)}
              />
            )}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1, duration: 0.4, ease: EASE_OUT }}
          className={cn(
            "flex items-center gap-2 px-1 text-xs text-zinc-500",
            isUser ? "flex-row-reverse" : "flex-row",
          )}
        >
          <time dateTime={message.createdAt}>{time}</time>
          {!isUser && message.content.length > 0 && (
            <motion.button
              type="button"
              onClick={onCopy}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              transition={{ type: "spring", stiffness: 400, damping: 25 }}
              className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-zinc-400 transition-colors duration-200 hover:bg-white/5 hover:text-neon-green focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-green/40"
              aria-label="Copy response"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy
                </>
              )}
            </motion.button>
          )}
        </motion.div>
      </div>
    </motion.article>
  );
}
