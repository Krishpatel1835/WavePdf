"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FileCard } from "@/components/tools/file-card";

export interface FileRowData {
  id: string;
  file: File;
}

export function FileList({
  files,
  onRemove,
  onReorder,
  renderExtra,
  className,
}: {
  files: FileRowData[];
  onRemove: (id: string) => void;
  onReorder: (from: number, to: number) => void;
  renderExtra?: (row: FileRowData, index: number) => React.ReactNode;
  className?: string;
}) {
  const [dragIndex, setDragIndex] = React.useState<number | null>(null);
  const [overIndex, setOverIndex] = React.useState<number | null>(null);

  return (
    <ul className={className}>
      <AnimatePresence initial={false}>
        {files.map((row, index) => (
          <motion.li
            key={row.id}
            layout
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            draggable
            onDragStart={() => setDragIndex(index)}
            onDragOver={(e) => {
              e.preventDefault();
              setOverIndex(index);
            }}
            onDrop={() => {
              if (dragIndex !== null && dragIndex !== index) {
                onReorder(dragIndex, index);
              }
              setDragIndex(null);
              setOverIndex(null);
            }}
            onDragEnd={() => {
              setDragIndex(null);
              setOverIndex(null);
            }}
            className={`transition-all ${
              dragIndex === index ? "opacity-40" : ""
            } ${overIndex === index && dragIndex !== null ? "scale-[1.02]" : ""}`}
          >
            <div className="flex items-center gap-2">
              <div className="flex-1">
                <FileCard
                  file={row.file}
                  index={index}
                  dragHandle
                  onRemove={() => onRemove(row.id)}
                />
              </div>
              {renderExtra?.(row, index)}
            </div>
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}
