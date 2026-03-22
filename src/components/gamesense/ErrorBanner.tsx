"use client";

import { motion } from "framer-motion";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { motionPresets } from "@/lib/motion";

type ErrorBannerProps = {
  message: string;
  onRetry: () => void;
  disabled?: boolean;
};

export function ErrorBanner({ message, onRetry, disabled }: ErrorBannerProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={motionPresets.fadeUp}
      className="mx-3 mb-3 flex shrink-0 flex-col gap-3 rounded-xl border border-red-500/25 bg-red-950/30 px-4 py-3 text-sm text-red-100 backdrop-blur-md sm:mx-4"
      role="alert"
    >
      <div className="flex items-start gap-2">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-300" />
        <p className="leading-relaxed">{message}</p>
      </div>
      <button
        type="button"
        onClick={onRetry}
        disabled={disabled}
        className="inline-flex items-center justify-center gap-2 self-start rounded-lg border border-red-400/30 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-100 transition hover:bg-red-500/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400/40 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <RotateCcw className="h-3.5 w-3.5" />
        Retry last message
      </button>
    </motion.div>
  );
}
