"use client";

import { User } from "lucide-react";
import { motion } from "framer-motion";
import { motionPresets } from "@/lib/motion";
import { cn } from "@/lib/utils";

type UserAvatarProps = {
  className?: string;
  size?: "sm" | "md";
};

export function UserAvatar({ className, size = "md" }: UserAvatarProps) {
  const dim = size === "sm" ? "h-9 w-9" : "h-11 w-11";
  const icon = size === "sm" ? "h-4 w-4" : "h-5 w-5";
  return (
    <motion.div
      className={cn(
        "flex shrink-0 items-center justify-center rounded-xl border border-neon-purple/35 bg-gradient-to-br from-zinc-800/80 to-zinc-950 shadow-glow-purple",
        dim,
        className,
      )}
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={motionPresets.popSpring}
      aria-hidden
    >
      <User className={cn(icon, "text-neon-purple")} strokeWidth={2} />
    </motion.div>
  );
}
