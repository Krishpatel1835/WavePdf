"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { FileText, FileImage, X, GripVertical } from "lucide-react";
import { cn, formatBytes, extensionOf } from "@/lib/utils";

const IMAGE_EXTS = new Set([
  "jpg", "jpeg", "png", "webp", "gif", "bmp", "tiff", "svg", "avif",
]);

export function FileCard({
  file,
  index,
  onRemove,
  previewUrl,
  dragHandle = false,
  accentClass,
  title,
  subtitle,
}: {
  file: File;
  index?: number;
  onRemove: () => void;
  previewUrl?: string | null;
  dragHandle?: boolean;
  accentClass?: string;
  title?: string;
  subtitle?: string;
}) {
  const isImage = IMAGE_EXTS.has(extensionOf(file.name));

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.2 }}
      className="group flex items-center gap-3 rounded-xl border bg-card p-3 shadow-sm transition-shadow hover:shadow-md"
    >
      {dragHandle && (
        <GripVertical className="size-4 shrink-0 cursor-grab text-muted-foreground/50 active:cursor-grabbing" />
      )}

      {previewUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={previewUrl}
          alt={file.name}
          className="size-11 shrink-0 rounded-lg object-cover ring-1 ring-border"
        />
      ) : (
        <span
          className={cn(
            "flex size-11 shrink-0 items-center justify-center rounded-lg text-white shadow-sm",
            accentClass ?? "bg-gradient-to-br from-wave-500 to-violet-600"
          )}
        >
          {isImage ? <FileImage className="size-5" /> : <FileText className="size-5" />}
        </span>
      )}

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium" title={file.name}>
          {title ?? file.name}
        </p>
        <p className="text-xs text-muted-foreground">
          {subtitle ?? formatBytes(file.size)}
          {typeof index === "number" && subtitle === undefined ? (
            <span className="ml-2 rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium uppercase text-muted-foreground">
              {extensionOf(file.name) || "file"}
            </span>
          ) : null}
        </p>
      </div>

      <button
        type="button"
        aria-label={`Remove ${file.name}`}
        onClick={onRemove}
        className="flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground/60 opacity-60 transition-all hover:bg-destructive/10 hover:text-destructive group-hover:opacity-100"
      >
        <X className="size-4" />
      </button>
    </motion.div>
  );
}
