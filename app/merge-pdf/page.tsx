"use client";

import * as React from "react";
import { Layers } from "lucide-react";
import { ToolShell } from "@/components/tools/tool-shell";
import { ClientTool } from "@/components/tools/client-tool";
import { OptionGroup, RadioCards } from "@/components/tools/options";
import { getTool } from "@/lib/tools";
import { mergeFilesToPdf } from "@/lib/pdf/merge";
import { bytesToBlob } from "@/lib/pdf/common";

const tool = getTool("merge-pdf")!;

export default function MergePdfPage() {
  const [unifySize, setUnifySize] = React.useState<"auto" | "A4" | "Letter">("auto");
  const [orientation, setOrientation] = React.useState<"portrait" | "landscape">(
    "portrait"
  );

  return (
    <ToolShell id={tool.id}>
      <ClientTool
        tool={tool}
        steps={["Reading documents", "Merging pages", "Optimizing output"]}
        processLabel="Merge files"
        resultNote={
          unifySize === "auto"
            ? "Each page keeps its original size."
            : "All pages were normalized to your chosen paper size."
        }
        onProcess={async (files) => {
          const { bytes, pageCount } = await mergeFilesToPdf(files, {
            unifySize,
            orientation,
          });
          return {
            blob: bytesToBlob(bytes, "application/pdf"),
            name: `merged-${pageCount}-pages.pdf`,
          };        }}
      >
        <div className="rounded-2xl border bg-card p-5 sm:p-6">
          <div className="grid gap-6 sm:grid-cols-2">
            <OptionGroup
              label="Page size"
              hint="Normalize mixed documents"
            >
              <RadioCards
                value={unifySize}
                onChange={setUnifySize}
                options={[
                  { value: "auto", label: "Keep original", icon: Layers },
                  { value: "A4", label: "A4", icon: Layers },
                  { value: "Letter", label: "Letter", icon: Layers },
                ]}
              />
            </OptionGroup>

            <OptionGroup label="Orientation" hint={unifySize === "auto" ? "Only applies to images" : undefined}>
              <RadioCards
                value={orientation}
                onChange={setOrientation}
                options={[
                  { value: "portrait", label: "Portrait", icon: Layers },
                  { value: "landscape", label: "Landscape", icon: Layers },
                ]}
              />
            </OptionGroup>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            Tip: drag rows to reorder files. The merge follows the order shown
            here. Images and PDFs can be combined in the same job.
          </p>
        </div>
      </ClientTool>
    </ToolShell>
  );
}
