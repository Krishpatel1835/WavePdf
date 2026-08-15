"use client";

import { ToolShell } from "@/components/tools/tool-shell";
import { ServerTool } from "@/components/tools/server-tool";
import { getTool } from "@/lib/tools";

const tool = getTool("pdf-to-excel")!;

export default function PdfToExcelPage() {
  return (
    <ToolShell id={tool.id}>
      <ServerTool
        tool={tool}
        endpoint="/api/pdf-to-excel"
        outputExtension=".xlsx"
        steps={["Detecting tables", "Extracting cells", "Building Excel workbook"]}
        resultNote="Each table becomes its own sheet in the workbook."
      />
    </ToolShell>
  );
}
