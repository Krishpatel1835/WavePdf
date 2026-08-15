"use client";

import { ToolShell } from "@/components/tools/tool-shell";
import { ServerTool } from "@/components/tools/server-tool";
import { getTool } from "@/lib/tools";

const tool = getTool("pdf-to-word")!;

export default function PdfToWordPage() {
  return (
    <ToolShell id={tool.id}>
      <ServerTool
        tool={tool}
        endpoint="/api/pdf-to-word"
        outputExtension=".docx"
        steps={["Extracting content", "Reconstructing paragraphs", "Building Word file"]}
        resultNote="Text, tables, and images are reconstructed with layout preservation."
      />
    </ToolShell>
  );
}
