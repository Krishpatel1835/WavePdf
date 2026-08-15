"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  FileText,
  Images,
  Layers,
  Scissors,
  Sheet,
  Sparkles,
} from "lucide-react";
import { Dropzone } from "@/components/tools/dropzone";
import { Container } from "@/components/ui/container";
import { storeFiles } from "@/components/files-context";
import { getTool } from "@/lib/tools";
import { Button } from "@/components/ui/button";

const heroTool = getTool("merge-pdf")!;

interface QuickAction {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  route: string;
}

const pdfActions: QuickAction[] = [
  { id: "merge", label: "Merge PDF", icon: Layers, route: "/merge-pdf" },
  { id: "split", label: "Split PDF", icon: Scissors, route: "/split-pdf" },
  { id: "word", label: "PDF → Word", icon: FileText, route: "/pdf-to-word" },
  { id: "excel", label: "PDF → Excel", icon: Sheet, route: "/pdf-to-excel" },
];

const imageActions: QuickAction[] = [
  { id: "images", label: "Images → PDF", icon: Images, route: "/images-to-pdf" },
];

export function Hero() {
  const router = useRouter();
  const [actions, setActions] = React.useState<QuickAction[] | null>(null);
  const [picked, setPicked] = React.useState<File[]>([]);

  const handleFiles = React.useCallback((files: File[]) => {
    setPicked(files);
    const isImage = files.every((f) => f.type.startsWith("image/"));
    setActions(isImage ? imageActions : pdfActions);
  }, []);

  const go = (action: QuickAction) => {
    storeFiles(action.route, picked);
    router.push(action.route);
  };

  const reset = () => {
    setActions(null);
    setPicked([]);
  };

  return (
    <section className="aurora relative overflow-hidden">
      <div className="grid-pattern pointer-events-none absolute inset-0 [mask-image:radial-gradient(70%_60%_at_50%_0%,black,transparent)]" />
      <Container className="relative flex flex-col items-center py-16 text-center sm:py-24">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 rounded-full border bg-card/70 px-4 py-1.5 text-xs font-medium shadow-sm backdrop-blur"
        >
          <Sparkles className="size-3.5 text-wave-500" />
          Free · No account · No watermarks
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.05 }}
          className="mt-6 max-w-3xl text-balance text-4xl font-bold leading-[1.08] tracking-tight sm:text-6xl"
        >
          PDF tools that feel{" "}
          <span className="bg-gradient-to-r from-wave-500 via-wave-600 to-violet-600 bg-clip-text text-transparent">
            effortless
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.12 }}
          className="mt-5 max-w-xl text-balance text-base text-muted-foreground sm:text-lg"
        >
          Convert images, merge, split, and transform documents between PDF,
          Word, and Excel — with quality that rivals the paid tools.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-10 w-full max-w-2xl"
        >
          {!actions && (
            <Dropzone tool={heroTool} onFiles={handleFiles} compact />
          )}

          <AnimatePresence mode="wait">
            {actions && (
              <motion.div
                key="actions"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="rounded-3xl border bg-card p-6 shadow-lg"
              >
                <p className="text-sm font-semibold">
                  {picked.length} file{picked.length > 1 ? "s" : ""} ready —
                  what would you like to do?
                </p>
                <p className="mt-0.5 truncate text-xs text-muted-foreground">
                  {picked.map((f) => f.name).join(", ")}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {actions.map((a) => (
                    <Button
                      key={a.id}
                      variant="secondary"
                      size="sm"
                      onClick={() => go(a)}
                    >
                      <a.icon className="size-4" />
                      {a.label}
                    </Button>
                  ))}
                  <Button variant="ghost" size="sm" onClick={reset}>
                    Choose different
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <p className="mt-4 flex items-center justify-center gap-2 text-xs text-muted-foreground">
            Drop a file above — we&apos;ll route it to the right tool.
            <Link
              href="/#tools"
              className="inline-flex items-center gap-1 font-medium text-wave-600 hover:underline dark:text-wave-400"
            >
              Or browse all tools <ArrowRight className="size-3" />
            </Link>
          </p>
        </motion.div>
      </Container>
    </section>
  );
}
