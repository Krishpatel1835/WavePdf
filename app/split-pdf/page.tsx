"use client";

import * as React from "react";
import { ToolShell } from "@/components/tools/tool-shell";
import { Dropzone } from "@/components/tools/dropzone";
import { PageEditor } from "@/components/tools/page-editor";
import { consumeFiles } from "@/components/files-context";
import { getTool } from "@/lib/tools";

const tool = getTool("split-pdf")!;

export default function SplitPdfPage() {
  const [file, setFile] = React.useState<File | null>(
    () => consumeFiles("/split-pdf")[0] ?? null
  );

  return (
    <ToolShell id={tool.id}>
      {file ? (
        <PageEditor file={file} onReset={() => setFile(null)} />
      ) : (
        <Dropzone
          tool={tool}
          onFiles={(files) => setFile(files[0])}
          className="mx-auto max-w-2xl"
        />
      )}
    </ToolShell>
  );
}
