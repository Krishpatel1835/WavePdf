"use client";

import { motion } from "framer-motion";

const BARS = [0, 1, 2, 3, 4, 5];

export function WaveLoader({
  label,
  sublabel,
}: {
  label?: string;
  sublabel?: string;
}) {
  return (
    <div
      className="flex flex-col items-center gap-5 text-center"
      role="status"
      aria-label={label ?? "Loading"}
    >
      <div className="flex h-10 items-end gap-1.5" aria-hidden>
        {BARS.map((i) => (
          <motion.span
            key={i}
            animate={{ scaleY: [0.35, 1, 0.35] }}
            transition={{
              duration: 1.1,
              repeat: Infinity,
              ease: "easeInOut",
              delay: i * 0.13,
            }}
            className="h-full w-2 rounded-full bg-gradient-to-t from-wave-500 to-violet-500"
            style={{ transformOrigin: "bottom" }}
          />
        ))}
      </div>
      {label && <p className="text-sm font-medium text-foreground">{label}</p>}
      {sublabel && (
        <p className="-mt-3 text-xs text-muted-foreground">{sublabel}</p>
      )}
    </div>
  );
}
