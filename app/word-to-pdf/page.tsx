"use client";

import { ToolShell } from "@/components/tools/tool-shell";
import { ServerTool } from "@/components/tools/server-tool";
import { getTool } from "@/lib/tools";

const tool = getTool("word-to-pdf")!;

export default function WordToPdfPage() {
  return (
    <ToolShell id={tool.id}>
      <ServerTool
        tool={tool}
        endpoint="/api/office-to-pdf"
        outputExtension=".pdf"
        steps={["Uploading document", "Rendering layout", "Finalizing PDF"]}
        resultNote="Converted with full-fidelity rendering via LibreOffice."
      />
    </ToolShell>
  );
}
