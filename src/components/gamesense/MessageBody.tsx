"use client";

import { motion } from "framer-motion";
import { motionPresets } from "@/lib/motion";
import { cn } from "@/lib/utils";

type MessageBodyProps = {
  text: string;
  streaming?: boolean;
  className?: string;
};

export function MessageBody({ text, streaming, className }: MessageBodyProps) {
  return (
    <motion.div
      layout="position"
      transition={{ layout: motionPresets.layoutSmooth }}
      className={cn(
        "whitespace-pre-wrap break-words leading-relaxed text-zinc-100 subpixel-antialiased",
        className,
      )}
    >
      <span className="inline">{text}</span>
      {streaming ? (
        <motion.span
          className="ml-px inline-block h-[1.05em] w-[2px] translate-y-px rounded-full bg-neon-green align-middle shadow-[0_0_8px_rgba(57,255,20,0.6)]"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0.35, 1, 0.35] }}
          transition={{
            duration: 1.1,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          aria-hidden
        />
      ) : null}
    </motion.div>
  );
}
