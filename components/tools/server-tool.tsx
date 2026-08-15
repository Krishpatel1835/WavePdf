"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, FileWarning, ServerCog } from "lucide-react";
import { Dropzone } from "@/components/tools/dropzone";
import { FileCard } from "@/components/tools/file-card";
import { ProcessSteps } from "@/components/tools/process-steps";
import { ResultPanel } from "@/components/tools/result-panel";
import { WaveLoader } from "@/components/ui/wave-loader";
import { Button } from "@/components/ui/button";
import { consumeFiles } from "@/components/files-context";
import { stripExtension } from "@/lib/utils";
import type { Tool } from "@/lib/tools";

type Phase = "idle" | "processing" | "done" | "error";

const STEP_DURATION_MS = 1800;

export function ServerTool({
  tool,
  endpoint,
  outputExtension,
  steps,
  resultNote,
}: {
  tool: Tool;
  endpoint: string;
  outputExtension: string;
  steps: string[];
  resultNote?: string;
}) {
  const [file, setFile] = React.useState<File | null>(() => {
    const pending = consumeFiles(`/${tool.id}`);
    return pending.length > 0 ? pending[0] : null;
  });
  const [phase, setPhase] = React.useState<Phase>("idle");
  const [activeStep, setActiveStep] = React.useState(0);
  const [result, setResult] = React.useState<{ blob: Blob; name: string } | null>(null);
  const [note, setNote] = React.useState<string | undefined>(undefined);
  const [error, setError] = React.useState<string | null>(null);
  const timerRef = React.useRef<ReturnType<typeof setInterval> | null>(null);

  React.useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const startSteps = () => {
    setActiveStep(0);
    timerRef.current = setInterval(() => {
      setActiveStep((s) => Math.min(s + 1, steps.length));
    }, STEP_DURATION_MS);
  };

  const process = async () => {
    if (!file) return;
    setPhase("processing");
    setError(null);
    startSteps();
    try {
      const form = new FormData();
      form.append("file", file);

      const res = await fetch(endpoint, { method: "POST", body: form });
      if (!res.ok) {
        let message = "The server could not complete this conversion.";
        try {
          const body = (await res.json()) as { error?: string };
          if (body.error) message = body.error;
        } catch {
          // non-json error body
        }
        throw new Error(message);
      }

      const blob = await res.blob();
      const rawNote = res.headers.get("X-Conversion-Note");
      setNote(rawNote ? decodeURIComponent(rawNote) : resultNote);

      setResult({
        blob,
        name: `${stripExtension(file.name)}${outputExtension}`,
      });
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
    setFile(null);
    setResult(null);
    setNote(undefined);
    setPhase("idle");
    setActiveStep(0);
    setError(null);
  };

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
            {file ? (
              <div className="space-y-6">
                <div className="space-y-2">
                <FileCard
                    file={file}
                    index={0}
                    onRemove={() => setFile(null)}
                    accentClass={`bg-gradient-to-br ${tool.gradient}`}
                  />
                </div>
              <div className="flex flex-wrap items-center gap-4">
                  <Button variant="gradient" size="lg" onClick={process}>
                    <ServerCog className="size-5" />
                    {tool.title} &amp; download
                  </Button>
                  <Button variant="ghost" onClick={() => setFile(null)}>
                    Choose another file
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  Max {tool.maxSizeMB} MB. Files are processed on our servers and
                  deleted automatically after download.
                </p>
              </div>
            ) : (
              <Dropzone
                tool={tool}
                onFiles={(files) => setFile(files[0])}
                className="mx-auto max-w-2xl"
              />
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
              sublabel={`${file?.name ?? "your file"} · this can take up to a minute or two`}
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
              note={note}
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
            <p className="mt-2 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
              <AlertTriangle className="size-3" />
              If this keeps failing, the file may be password-protected or a
              scanned image.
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
