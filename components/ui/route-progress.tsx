"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { usePathname } from "next/navigation";

export function RouteProgress() {
  const pathname = usePathname();

  return (
    <div
      key={pathname}
      className="pointer-events-none fixed inset-x-0 top-0 z-[100] h-0.5"
      aria-hidden
    >
      <motion.div
        initial={{ scaleX: 0, opacity: 1 }}
        animate={{ scaleX: 1, opacity: 0 }}
        transition={{
          scaleX: { duration: 0.45, ease: "easeOut" },
          opacity: { duration: 0.35, delay: 0.3 },
        }}
        className="h-full origin-left bg-gradient-to-r from-wave-500 via-violet-500 to-wave-400"
      />
    </div>
  );
}
