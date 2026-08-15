"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Download,
  SplitSquareVertical,
  Loader2,
  RotateCw,
  Trash2,
  FileWarning,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { OptionGroup, RadioCards } from "@/components/tools/options";
import { ResultPanel } from "@/components/tools/result-panel";
import { PageManager } from "@/lib/pdf/page-manager";
import { renderThumbnail, releaseDoc } from "@/lib/pdf/thumbnails";
import { parseRanges, splitByRanges, splitEveryN } from "@/lib/pdf/split";
import { stripExtension } from "@/lib/utils";
import JSZip from "jszip";

export function PageEditor({
  file,
  onReset,
}: {
  file: File;
  onReset: () => void;
}) {
  const fileKey = React.useMemo(
    () => `pdf_${file.name}_${file.size}_${file.lastModified}`,
    [file]
  );
  const [buffer, setBuffer] = React.useState<ArrayBuffer | null>(null);
  const [manager, setManager] = React.useState<PageManager | null>(null);
  const [pages, setPages] = React.useState<ReturnType<PageManager["getPages"]>>([]);
  const [thumbs, setThumbs] = React.useState<Record<number, string>>({});
  const [busy, setBusy] = React.useState(true);
  const [phase, setPhase] = React.useState<"edit" | "processing" | "done">("edit");
  const [result, setResult] = React.useState<{ blob: Blob; name: string } | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const [splitMode, setSplitMode] = React.useState<"ranges" | "every">("ranges");
  const [rangesText, setRangesText] = React.useState("");
  const [everyN, setEveryN] = React.useState(2);

  const [dragIndex, setDragIndex] = React.useState<number | null>(null);

  React.useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const buf = await file.arrayBuffer();
        if (cancelled) return;
        const mgr = await PageManager.fromFile(new File([buf], file.name));
        if (cancelled) return;
        setBuffer(buf);
        setManager(mgr);
        setPages(mgr.getPages());
        setBusy(false);
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "Failed to read this PDF.");
          setBusy(false);
        }
      }
    })();
    return () => {
      cancelled = true;
      releaseDoc(fileKey);
    };
  }, [file, fileKey]);

  // render thumbnails as source pages appear
  React.useEffect(() => {
    if (!buffer || !manager) return;
    const sourceIndices = new Set(pages.map((p) => p.source));
    sourceIndices.forEach((src) => {
      if (thumbs[src]) return;
      renderThumbnail(buffer, src, 0.42, fileKey).then((t) =>
        setThumbs((prev) => ({ ...prev, [src]: t.url }))
      );
    });
  }, [buffer, manager, pages, thumbs, fileKey]);

  const refresh = () => manager && setPages(manager.getPages());

  const rotate = (key: number) => {
    manager?.rotate(key, 90);
    refresh();
  };

  const remove = (key: number) => {
    manager?.delete(key);
    refresh();
  };

  const move = (from: number, to: number) => {
    manager?.move(from, to);
    refresh();
  };

  const downloadEdited = async () => {
    if (!manager) return;
    setPhase("processing");
    setError(null);
    try {
      const { blob, pageCount } = await manager.save();
      setResult({
        blob,
        name: `${stripExtension(file.name)}-edited-${pageCount}p.pdf`,
      });
      setPhase("done");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to build the PDF.");
      setPhase("edit");
    }
  };

  const splitDownload = async () => {
    if (!manager) return;
    setPhase("processing");
    setError(null);
    try {
      const editedBytes = await manager.bytes();
      const editedFile = new File([editedBytes as unknown as BlobPart], file.name, {
        type: "application/pdf",
      });
      let blobs: Blob[];

      if (splitMode === "ranges") {
        const ranges = parseRanges(rangesText, manager.pageCount);
        if (!ranges) {
          throw new Error(
            "Invalid ranges. Use formats like 1-3, 5, 8-10."
          );
        }
        blobs = await splitByRanges(editedFile, ranges);
      } else {
        blobs = await splitEveryN(editedFile, everyN);
      }

      const zip = new JSZip();
      blobs.forEach((blob, i) => {
        zip.file(`${stripExtension(file.name)}-part-${i + 1}.pdf`, blob);
      });
      const zipBlob = await zip.generateAsync({ type: "blob" });
      setResult({
        blob: zipBlob,
        name: `${stripExtension(file.name)}-split-parts.zip`,
      });
      setPhase("done");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to split the PDF.");
      setPhase("edit");
    }
  };

  if (busy) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-3xl border bg-card p-16 text-center">
        <Loader2 className="size-8 animate-spin text-wave-500" />
        <p className="text-sm text-muted-foreground">Reading your PDF…</p>
      </div>
    );
  }

  if (error && !manager) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-3xl border border-destructive/40 bg-destructive/5 p-16 text-center">
        <FileWarning className="size-10 text-destructive" />
        <p className="max-w-md text-sm text-muted-foreground">{error}</p>
        <Button onClick={onReset}>Choose another file</Button>
      </div>
    );
  }

  if (phase === "processing") {
    return (
      <div className="flex flex-col items-center gap-4 rounded-3xl border bg-card p-16 text-center">
        <Loader2 className="size-8 animate-spin text-wave-500" />
        <p className="text-sm text-muted-foreground">
          {result ? "Preparing your download…" : "Rebuilding the document…"}
        </p>
      </div>
    );
  }

  if (phase === "done" && result) {
    return (
      <ResultPanel
        blob={result.blob}
        fileName={result.name}
        downloadName={result.name}
        note={
          result.name.endsWith(".zip")
            ? "Your split parts are bundled in a ZIP archive."
            : "Edits — reorder, rotation and deletions — are applied."
        }
        onReset={onReset}
      />
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-card p-4">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold" title={file.name}>
            {file.name}
          </p>
          <p className="text-xs text-muted-foreground">
            {pages.length} page{pages.length !== 1 ? "s" : ""} · drag to
            reorder, click actions to edit
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="gradient" onClick={downloadEdited}>
            <Download className="size-4" />
            Download PDF
          </Button>
          <Button variant="outline" onClick={splitDownload}>
            <SplitSquareVertical className="size-4" />
            Split into parts
          </Button>
        </div>
      </div>

      <div className="rounded-2xl border bg-card p-5">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          <AnimatePresence initial={false}>
            {pages.map((p, key) => (
              <motion.div
                key={p.key}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                draggable
                onDragStart={() => setDragIndex(key)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (dragIndex !== null && dragIndex !== key) move(dragIndex, key);
                  setDragIndex(null);
                }}
                onDragEnd={() => setDragIndex(null)}
                className={`group relative rounded-xl border bg-background/60 p-2 transition-all ${
                  dragIndex === key ? "opacity-40" : ""
                } hover:border-wave-400/60 hover:shadow-md`}
              >
                <div className="relative overflow-hidden rounded-lg bg-muted/40">
                  {thumbs[p.source] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={thumbs[p.source]}
                      alt={`Page ${key + 1}`}
                      className="aspect-[3/4] w-full object-contain"
                      draggable={false}
                    />
                  ) : (
                    <div className="shimmer-line aspect-[3/4] w-full" />
                  )}
                  {p.rotation !== 0 && (
                    <span className="absolute left-1.5 top-1.5 rounded-md bg-amber-500/90 px-1.5 py-0.5 text-[10px] font-bold text-white">
                      {p.rotation}°
                    </span>
                  )}
                </div>

                <div className="mt-1.5 flex items-center justify-between">
                  <span className="text-xs font-semibold text-muted-foreground">
                    {key + 1}
                  </span>
                  <div className="flex gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
                    <button
                      type="button"
                      aria-label={`Rotate page ${key + 1}`}
                      onClick={() => rotate(key)}
                      className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
                    >
                      <RotateCw className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete page ${key + 1}`}
                      onClick={() => remove(key)}
                      className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      <div className="rounded-2xl border bg-card p-5">
        <OptionGroup label="Split into parts" hint="Applies to the edited page order">
          <RadioCards
            value={splitMode}
            onChange={setSplitMode}
            options={[
              { value: "ranges", label: "By ranges" },
              { value: "every", label: "Every N pages" },
            ]}
            className="sm:grid-cols-2"
          />
        </OptionGroup>

        {splitMode === "ranges" ? (
          <input
            value={rangesText}
            onChange={(e) => setRangesText(e.target.value)}
            placeholder={`e.g. 1-3, 5, 8-${pages.length || "10"}`}
            className="mt-3 h-11 w-full rounded-xl border bg-background px-4 text-sm outline-none transition-colors focus:border-wave-500 focus:ring-2 focus:ring-wave-500/20"
          />
        ) : (
          <div className="mt-3 flex items-center gap-3">
            <span className="text-sm text-muted-foreground">Pages per file</span>
            <input
              type="number"
              min={1}
              max={pages.length || 1}
              value={everyN}
              onChange={(e) =>
                setEveryN(Math.max(1, Math.min(Number(e.target.value) || 1, pages.length || 1)))
              }
              className="h-11 w-24 rounded-xl border bg-background px-3 text-sm outline-none focus:border-wave-500 focus:ring-2 focus:ring-wave-500/20"
            />
          </div>
        )}

        <div className="mt-4 flex flex-wrap gap-2">
          <Button variant="secondary" onClick={splitDownload}>
            <SplitSquareVertical className="size-4" />
            Split {splitMode === "ranges" ? "ranges" : "every N pages"} & download ZIP
          </Button>
        </div>

        {error && (
          <p className="mt-3 flex items-center gap-2 text-sm text-destructive">
            <FileWarning className="size-4" />
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
