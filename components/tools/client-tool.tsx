"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, FileWarning, Wand2 } from "lucide-react";
import { Dropzone } from "@/components/tools/dropzone";
import { FileList, type FileRowData } from "@/components/tools/file-list";
import { ProcessSteps } from "@/components/tools/process-steps";
import { ResultPanel } from "@/components/tools/result-panel";
import { WaveLoader } from "@/components/ui/wave-loader";
import { Button } from "@/components/ui/button";
import { uid } from "@/lib/utils";
import { consumeFiles } from "@/components/files-context";
import type { Tool } from "@/lib/tools";

type Phase = "idle" | "processing" | "done" | "error";

interface ClientToolProps {
  tool: Tool;
  steps: string[];
  children?: React.ReactNode; // options panel
  onProcess: (files: File[]) => Promise<{ blob: Blob; name: string }>;
  processLabel?: string;
  resultNote?: string;
  errorMessage?: string | null;
}

const STEP_DURATION_MS = 1600;

export function ClientTool({
  tool,
  steps,
  children,
  onProcess,
  processLabel = "Convert",
  resultNote,
  errorMessage,
}: ClientToolProps) {
  const [rows, setRows] = React.useState<FileRowData[]>(() =>
    consumeFiles(`/${tool.id}`).map((f) => ({ id: uid(), file: f }))
  );
  const [phase, setPhase] = React.useState<Phase>("idle");
  const [activeStep, setActiveStep] = React.useState(0);
  const [result, setResult] = React.useState<{ blob: Blob; name: string } | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const timerRef = React.useRef<ReturnType<typeof setInterval> | null>(null);

  React.useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const addFiles = React.useCallback((files: File[]) => {
    setRows((prev) => {
      const next = [
        ...prev,
        ...files.map((f) => ({ id: uid(), file: f })),
      ];
      return next.slice(0, tool.maxFiles);
    });
  }, [tool.maxFiles]);

  const remove = (id: string) =>
    setRows((prev) => prev.filter((r) => r.id !== id));

  const reorder = (from: number, to: number) =>
    setRows((prev) => {
      const next = [...prev];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });

  const startSteps = () => {
    setActiveStep(0);
    timerRef.current = setInterval(() => {
      setActiveStep((s) => {
        if (s < steps.length) return s + 1;
        return s;
      });
    }, STEP_DURATION_MS);
  };

  const process = async () => {
    setPhase("processing");
    setError(null);
    startSteps();
    try {
      const res = await onProcess(rows.map((r) => r.file));
      setResult(res);
      setActiveStep(steps.length);
      setPhase("done");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
      setPhase("error");
    } finally {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
  };

  const reset = () => {
    setRows([]);
    setResult(null);
    setPhase("idle");
    setActiveStep(0);
    setError(null);
  };

  const valid = rows.length > 0;
  const firstFile = rows[0]?.file;

  return (
    <div className="space-y-6">
      <AnimatePresence mode="wait">
        {phase === "idle" && (
          <motion.div
            key="idle"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-6"
          >
            <Dropzone tool={tool} onFiles={addFiles} />

            {rows.length > 0 && (
              <div className="space-y-6">
                <FileList
                  files={rows}
                  onRemove={remove}
                  onReorder={reorder}
                  className="space-y-2"
                />
                {children}
                <div className="flex flex-wrap items-center gap-4">
                  <Button
                    variant="gradient"
                    size="lg"
                    onClick={process}
                    disabled={!valid}
                  >
                    <Wand2 className="size-5" />
                    {processLabel} {rows.length > 0 && `(${rows.length})`}
                  </Button>
                  <Button variant="ghost" onClick={reset}>
                    Clear all
                  </Button>
                </div>
              </div>
            )}

            {errorMessage && (
              <p className="flex items-center gap-2 text-sm text-destructive">
                <AlertTriangle className="size-4" />
                {errorMessage}
              </p>
            )}
          </motion.div>
        )}

        {phase === "processing" && (
          <motion.div
            key="processing"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="rounded-3xl border bg-card p-8 sm:p-10"
          >
            <WaveLoader
              label={steps[Math.min(activeStep, steps.length - 1)]}
              sublabel={`Processing ${firstFile?.name ?? "your file"}`}
            />
            <div className="mx-auto mt-6 h-1 w-full max-w-md overflow-hidden rounded-full bg-muted">
              <motion.div
                className="h-full origin-left rounded-full bg-gradient-to-r from-wave-500 to-violet-500"
                initial={false}
                animate={{ scaleX: Math.min(activeStep / steps.length, 1) }}
                transition={{ duration: 0.4, ease: "easeOut" }}
              />
            </div>
            <div className="mx-auto mt-8 max-w-md">
              <ProcessSteps steps={steps} activeIndex={activeStep} />
            </div>
          </motion.div>
        )}

        {phase === "done" && result && (
          <motion.div key="done">
            <ResultPanel
              blob={result.blob}
              fileName={result.name}
              downloadName={result.name}
              note={resultNote}
              onReset={reset}
            />
          </motion.div>
        )}

        {phase === "error" && (
          <motion.div
            key="error"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-3xl border border-destructive/40 bg-destructive/5 p-8 text-center"
          >
            <FileWarning className="mx-auto size-10 text-destructive" />
            <h2 className="mt-4 text-lg font-semibold">That didn&apos;t work</h2>
            <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
              {error ?? "An unexpected error occurred. Please try again."}
            </p>
            <Button className="mt-6" onClick={() => setPhase("idle")}>
              Try again
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
