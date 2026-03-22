"use client";

import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import { EASE_OUT } from "@/lib/motion";

export function PreparingLoader() {
  return (
    <motion.div
      className="flex items-center gap-3 py-0.5"
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: EASE_OUT }}
      role="status"
      aria-live="polite"
      aria-label="Preparing response"
    >
      <Loader2
        className="h-5 w-5 shrink-0 animate-spin text-neon-green"
        strokeWidth={2.5}
        aria-hidden
      />
      <div className="min-w-0">
        <p className="text-sm font-medium text-zinc-200">Preparing response…</p>
        <p className="text-xs text-zinc-500">GameSense is warming up</p>
      </div>
    </motion.div>
  );
}
