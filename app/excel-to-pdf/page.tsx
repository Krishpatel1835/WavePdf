"use client";

import { ToolShell } from "@/components/tools/tool-shell";
import { ServerTool } from "@/components/tools/server-tool";
import { getTool } from "@/lib/tools";

const tool = getTool("excel-to-pdf")!;

export default function ExcelToPdfPage() {
  return (
    <ToolShell id={tool.id}>
      <ServerTool
        tool={tool}
        endpoint="/api/office-to-pdf"
        outputExtension=".pdf"
        steps={["Uploading spreadsheet", "Fitting sheets to pages", "Finalizing PDF"]}
        resultNote="Converted with full-fidelity rendering via LibreOffice."
      />
    </ToolShell>
  );
}
