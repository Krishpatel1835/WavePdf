"use client";

import { motion } from "framer-motion";
import { CheckCircle2, Download, RotateCcw, ShieldCheck } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn, formatBytes, stripExtension } from "@/lib/utils";

export function ResultPanel({
  blob,
  fileName,
  downloadName,
  accentClass = "from-emerald-500 to-teal-500",
  note,
  onReset,
}: {
  blob: Blob;
  fileName: string;
  downloadName: string;
  accentClass?: string;
  note?: string;
  onReset: () => void;
}) {
  const url = URL.createObjectURL(blob);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 200, damping: 20 }}
      className="flex flex-col items-center gap-5 rounded-3xl border bg-card p-8 text-center shadow-lg sm:p-10"
    >
      <div className="relative">
        <motion.span
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.1, type: "spring", stiffness: 260, damping: 18 }}
          className={`flex size-20 items-center justify-center rounded-3xl bg-gradient-to-br ${accentClass} text-white shadow-xl`}
        >
          <CheckCircle2 className="size-10" strokeWidth={2} />
        </motion.span>
        <motion.span
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1.5, opacity: 0 }}
          transition={{ delay: 0.2, duration: 0.8 }}
          className={`absolute inset-0 rounded-3xl bg-gradient-to-br ${accentClass} opacity-20 blur-lg`}
        />
      </div>

      <div>
        <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
          Your file is ready
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {stripExtension(fileName)} · {formatBytes(blob.size)}
        </p>
        {note && <p className="mt-2 text-xs text-muted-foreground">{note}</p>}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <a
          href={url}
          download={downloadName}
          className={cn(buttonVariants({ variant: "gradient", size: "lg" }))}
        >
          <Download className="size-5" />
          Download
        </a>
        <Button variant="outline" size="lg" onClick={onReset}>
          <RotateCcw className="size-4" />
          Start over
        </Button>
      </div>

      <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
        <ShieldCheck className="size-3.5" />
        Output is generated fresh for you and never stored.
      </p>
    </motion.div>
  );
}
