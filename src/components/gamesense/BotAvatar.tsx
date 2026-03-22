"use client";

import { motion } from "framer-motion";
import { motionPresets } from "@/lib/motion";
import { cn } from "@/lib/utils";

type BotAvatarProps = {
  className?: string;
  size?: "sm" | "md";
};

export function BotAvatar({ className, size = "md" }: BotAvatarProps) {
  const dim = size === "sm" ? "h-9 w-9" : "h-11 w-11";
  return (
    <motion.div
      className={cn(
        "relative flex shrink-0 items-center justify-center rounded-xl border border-neon-green/30 bg-gradient-to-br from-zinc-900 to-zinc-950 shadow-glow",
        dim,
        className,
      )}
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={motionPresets.popSpring}
      aria-hidden
    >
      <svg
        viewBox="0 0 48 48"
        className={cn(size === "sm" ? "h-6 w-6" : "h-7 w-7", "text-neon-green")}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M14 22c0-5.5 4.5-10 10-10h4c5.5 0 10 4.5 10 10v6c0 2.2-1.8 4-4 4H18c-2.2 0-4-1.8-4-4v-6Z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M18 20h4M26 20h4M20 28h8"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M12 18 8 14M36 18l4-4"
          stroke="url(#gs-headset)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M10 26c-2 0-3 1.5-3 3.5S8 33 10 33"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M38 26c2 0 3 1.5 3 3.5S40 33 38 33"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <defs>
          <linearGradient id="gs-headset" x1="8" y1="14" x2="40" y2="18" gradientUnits="userSpaceOnUse">
            <stop stopColor="#39ff14" />
            <stop offset="1" stopColor="#bf5fff" />
          </linearGradient>
        </defs>
      </svg>
      <span className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-inset ring-white/10" />
    </motion.div>
  );
}
