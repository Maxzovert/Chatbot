"use client";

import { motion } from "framer-motion";
import { EASE_OUT } from "@/lib/motion";

const wave = [0.45, 0, 0.55, 1] as [number, number, number, number];

export function TypingIndicator() {
  return (
    <motion.div
      className="flex items-center gap-2 px-1 py-1"
      aria-label="GameSense is typing"
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: EASE_OUT }}
    >
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="h-2 w-2 rounded-full bg-gradient-to-br from-neon-green to-emerald-400 shadow-[0_0_10px_rgba(57,255,20,0.35)]"
          animate={{ y: [0, -6, 0], opacity: [0.45, 1, 0.45] }}
          transition={{
            duration: 1.05,
            repeat: Infinity,
            delay: i * 0.12,
            ease: wave,
          }}
        />
      ))}
    </motion.div>
  );
}
