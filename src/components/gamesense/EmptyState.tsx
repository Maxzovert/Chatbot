"use client";

import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { EASE_OUT, motionPresets } from "@/lib/motion";

export function EmptyState() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={motionPresets.fadeUp}
      className="mx-auto flex max-w-lg flex-col items-center gap-5 px-4 py-16 text-center"
    >
      <motion.div
        initial={{ scale: 0.88, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ ...motionPresets.popSpring, delay: 0.06 }}
        className="flex h-14 w-14 items-center justify-center rounded-2xl border border-neon-green/25 bg-zinc-950/60 shadow-glow"
      >
        <Sparkles className="h-7 w-7 text-neon-green" />
      </motion.div>
      <motion.div
        className="space-y-2"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.12, ease: EASE_OUT }}
      >
        <h2 className="font-display text-xl font-semibold tracking-wide text-zinc-100">
          Ready to level up your game?
        </h2>
        <p className="text-sm leading-relaxed text-zinc-400">
          Ask about Valorant rank-ups, BGMI drops, story beats, or paste your tilt — GameSense
          keeps it real and actionable.
        </p>
      </motion.div>
    </motion.div>
  );
}
