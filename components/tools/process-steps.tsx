"use client";

import { motion } from "framer-motion";
import { Check, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export interface Step {
  label: string;
}

export function ProcessSteps({
  steps,
  activeIndex,
}: {
  steps: string[];
  activeIndex: number;
}) {
  return (
    <ol className="space-y-3">
      {steps.map((label, i) => {
        const done = i < activeIndex;
        const active = i === activeIndex;
        return (
          <motion.li
            key={label}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.08 }}
            className="flex items-center gap-3"
          >
            <span
              className={cn(
                "flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-colors",
                done &&
                  "bg-emerald-500 text-white",
                active &&
                  "bg-wave-600 text-white shadow-md shadow-wave-600/30",
                !done &&
                  !active &&
                  "border border-border text-muted-foreground"
              )}
            >
              {done ? (
                <Check className="size-4" strokeWidth={3} />
              ) : active ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                i + 1
              )}
            </span>
            <span
              className={cn(
                "text-sm transition-colors",
                done && "text-muted-foreground line-through decoration-emerald-500/50",
                active && "font-medium",
                !done && !active && "text-muted-foreground"
              )}
            >
              {label}
            </span>
          </motion.li>
        );
      })}
    </ol>
  );
}
