"use client";

import { motion } from "framer-motion";
import { motionPresets } from "@/lib/motion";
import { cn } from "@/lib/utils";

type GlassPanelProps = {
  children: React.ReactNode;
  className?: string;
};

export function GlassPanel({ children, className }: GlassPanelProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={motionPresets.fadeUp}
      className={cn(
        "glass rounded-2xl border border-white/10 bg-zinc-950/40 shadow-[0_8px_40px_rgba(0,0,0,0.45)]",
        className,
      )}
    >
      {children}
    </motion.div>
  );
}
