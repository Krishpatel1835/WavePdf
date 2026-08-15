"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CloudUpload, FileWarning, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Tool } from "@/lib/tools";

interface DropzoneProps {
  tool: Tool;
  onFiles: (files: File[]) => void;
  compact?: boolean;
  className?: string;
  busy?: boolean;
}

export function Dropzone({
  tool,
  onFiles,
  compact = false,
  className,
  busy = false,
}: DropzoneProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = React.useState(false);
  const [rejected, setRejected] = React.useState<string | null>(null);

  const acceptAttr = tool.accepted.join(",");

  const handleFiles = React.useCallback(
    (list: FileList | null) => {
      if (!list || list.length === 0) return;
      const valid: File[] = [];
      for (const file of Array.from(list)) {
        if (file.size === 0) {
          setRejected(`${file.name} is empty.`);
          return;
        }
        if (file.size > tool.maxSizeMB * 1024 * 1024) {
          setRejected(
            `${file.name} exceeds the ${tool.maxSizeMB} MB limit.`
          );
          return;
        }
        const ok = tool.accepted.some(
          (t) => t === file.type || file.type === "" && t.includes("image")
        );
        if (!ok) {
          setRejected(`${file.name} isn't a supported file type.`);
          return;
        }
        valid.push(file);
      }
      setRejected(null);
      onFiles(valid.slice(0, tool.maxFiles));
    },
    [onFiles, tool]
  );

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (busy) return;
    handleFiles(e.dataTransfer.files);
  };

  return (
    <div className={className}>
      <input
        ref={inputRef}
        type="file"
        accept={acceptAttr}
        multiple={tool.maxFiles > 1}
        className="hidden"
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = "";
        }}
      />
      <motion.button
        type="button"
        disabled={busy}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          if (!busy) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        whileTap={{ scale: 0.995 }}
        className={cn(
          "group relative w-full overflow-hidden rounded-3xl border-2 border-dashed text-left outline-none transition-all focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          "border-border bg-card/60 hover:border-wave-400/70 hover:bg-card",
          dragging && "border-wave-500 bg-wave-500/5",
          busy && "pointer-events-none opacity-70",
          compact ? "p-8" : "p-10 sm:p-14"
        )}
      >
        <AnimatePresence>
          {dragging && (
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="pointer-events-none absolute inset-0"
            >
              <span
                className={cn(
                  "absolute inset-0 bg-gradient-to-br opacity-10",
                  tool.gradient
                )}
              />
            </motion.span>
          )}
        </AnimatePresence>

        <div className="relative flex flex-col items-center gap-4 text-center">
          <div className="relative">
            {dragging && (
              <motion.span
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1.3, opacity: 0 }}
                exit={{ opacity: 0 }}
                className={cn(
                  "absolute inset-0 rounded-2xl bg-gradient-to-br opacity-30 blur-sm",
                  tool.gradient
                )}
              />
            )}
            <motion.div
              whileHover={{ y: -2 }}
              className={cn(
                "flex size-16 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-lg transition-shadow",
                tool.gradient,
                dragging && "shadow-xl"
              )}
            >
              <CloudUpload className="size-8" strokeWidth={1.8} />
            </motion.div>
          </div>

          <div>
            <p className="text-base font-semibold sm:text-lg">
              {dragging ? (
                "Drop it right here"
              ) : (
                <>
                  Drag & drop your{" "}
                  <span className="text-wave-600 dark:text-wave-400">
                    {tool.maxFiles > 1 ? "files" : "file"}
                  </span>{" "}
                  here
                </>
              )}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              or <span className="font-medium text-wave-600 underline-offset-4 group-hover:underline dark:text-wave-400">browse</span>{" "}
              from your device
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
            <span className="inline-flex items-center gap-1 rounded-full border bg-background/60 px-2 py-0.5">
              <Sparkles className="size-3 text-wave-500" />
              Up to {tool.maxSizeMB} MB
            </span>
            {tool.maxFiles > 1 && (
              <span className="rounded-full border bg-background/60 px-2 py-0.5">
                Up to {tool.maxFiles} files
              </span>
            )}
            <span className="hidden rounded-full border bg-background/60 px-2 py-0.5 sm:inline">
              {tool.accepted
                .map((m) => m.split("/")[1].replace("vnd.openxmlformats-officedocument.", "").replace("vnd.oasis.opendocument.", "").replace("vnd.", "").replace("ms-", "").replace("+", " "))
                .slice(0, 4)
                .join(" · ")}
            </span>
          </div>
        </div>
      </motion.button>

      <AnimatePresence>
        {rejected && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-3 flex items-center gap-2 text-sm text-destructive"
          >
            <FileWarning className="size-4 shrink-0" />
            {rejected}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}


