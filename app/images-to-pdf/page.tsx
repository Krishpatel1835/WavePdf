"use client";

import * as React from "react";
import { Rows3, AlignVerticalJustifyStart, Frame, Image as ImageIcon } from "lucide-react";
import { ToolShell } from "@/components/tools/tool-shell";
import { ClientTool } from "@/components/tools/client-tool";
import { OptionGroup, RadioCards, SliderOption } from "@/components/tools/options";
import { getTool } from "@/lib/tools";
import { imagesToPdfBlob, defaultImageOptions } from "@/lib/pdf/images";
import { stripExtension } from "@/lib/utils";

const tool = getTool("images-to-pdf")!;

export default function ImagesToPdfPage() {
  const [pageSize, setPageSize] = React.useState<"auto" | "A4" | "Letter">(
    defaultImageOptions.pageSize as "auto" | "A4" | "Letter"
  );
  const [orientation, setOrientation] = React.useState<"portrait" | "landscape">(
    "portrait"
  );
  const [marginMm, setMarginMm] = React.useState(8);
  const [fit, setFit] = React.useState<"contain" | "cover">("contain");
  const [quality, setQuality] = React.useState(0.92);

  return (
    <ToolShell id={tool.id}>
      <ClientTool
        tool={tool}
        steps={["Normalizing images", "Building pages", "Finalizing PDF"]}
        processLabel="Convert to PDF"
        resultNote="Pages are sized to your selected paper. Images are re-encoded at the chosen quality."
        onProcess={async (files) => {
          const bytes = await imagesToPdfBlob(files, {
            pageSize,
            orientation,
            marginMm,
            fit,
            quality,
          });
          return {
            blob: bytes,
            name: `${stripExtension(files[0].name) || "images"}.pdf`,
          };
        }}
      >
        <div className="rounded-2xl border bg-card p-5 sm:p-6">
          <div className="grid gap-6 sm:grid-cols-2">
            <OptionGroup label="Page size" hint="How each image fills a page">
              <RadioCards
                value={pageSize}
                onChange={setPageSize}
                options={[
                  { value: "auto", label: "Fit to image", icon: ImageIcon },
                  { value: "A4", label: "A4", icon: AlignVerticalJustifyStart },
                  { value: "Letter", label: "Letter", icon: AlignVerticalJustifyStart },
                ]}
              />
            </OptionGroup>

            <OptionGroup label="Orientation">
              <RadioCards
                value={orientation}
                onChange={setOrientation}
                options={[
                  { value: "portrait", label: "Portrait", icon: Rows3 },
                  { value: "landscape", label: "Landscape", icon: Rows3 },
                ]}
              />
            </OptionGroup>

            <OptionGroup label="Fit mode">
              <RadioCards
                value={fit}
                onChange={setFit}
                options={[
                  { value: "contain", label: "Fit whole image", icon: Frame },
                  { value: "cover", label: "Fill page", icon: Frame },
                ]}
              />
            </OptionGroup>

            <div className="space-y-5">
              <OptionGroup label="Margin" hint="mm">
                <SliderOption
                  value={marginMm}
                  onChange={setMarginMm}
                  min={0}
                  max={25}
                  step={1}
                  format={(v) => `${v} mm`}
                />
              </OptionGroup>
              <OptionGroup label="Quality" hint="JPEG re-encode">
                <SliderOption
                  value={quality}
                  onChange={setQuality}
                  min={0.5}
                  max={1}
                  step={0.02}
                  format={(v) => `${Math.round(v * 100)}%`}
                />
              </OptionGroup>
            </div>
          </div>
        </div>
      </ClientTool>
    </ToolShell>
  );
}
