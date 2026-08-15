import { writeFile } from "node:fs/promises";
import path from "node:path";
import { jobPath, createJobDir, cleanupJob } from "@/lib/server/temp";
import { runPythonScript } from "@/lib/server/python";
import { getSingleFile, UploadError } from "@/lib/server/upload";
import { fileResponse, jsonError } from "@/lib/server/respond";
import { rateLimit, clientIp } from "@/lib/server/rate-limit";
import { stripExtension } from "@/lib/utils";

export const runtime = "nodejs";
export const maxDuration = 240;

const PDF_MIME = new Set(["application/pdf"]);

export async function POST(request: Request) {
  const rl = rateLimit(clientIp(request));
  if (!rl.allowed) {
    return jsonError("Too many requests. Please wait a moment.", 429, {
      retryAfterMs: rl.retryAfterMs,
    });
  }

  let file: File;
  try {
    file = await getSingleFile(request, { allowedTypes: PDF_MIME });
  } catch (err) {
    if (err instanceof UploadError) return jsonError(err.message, err.status);
    return jsonError("Invalid upload.");
  }

  const job = await createJobDir();
  try {
    const inputPath = jobPath(job, file.name);
    await writeFile(inputPath, Buffer.from(await file.arrayBuffer()));

    const outName = `${stripExtension(file.name)}.docx`;
    const outputPath = path.join(job.dir, outName);

    const result = await runPythonScript("pdf_to_docx.py", [inputPath, outputPath]);

    const note = result.summary.scanned
      ? "This PDF appears to be scanned (image-only). The Word file may contain images rather than editable text."
      : undefined;

    return fileResponse(outputPath, {
      mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      fileName: outName,
      note,
    });
  } catch (err) {
    return jsonError(err instanceof Error ? err.message : "Conversion failed.", 500);
  } finally {
    cleanupJob(job);
  }
}
