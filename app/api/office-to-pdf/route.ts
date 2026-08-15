import { writeFile } from "node:fs/promises";
import { jobPath, createJobDir, cleanupJob } from "@/lib/server/temp";
import { officeToPdf } from "@/lib/server/libreoffice";
import { getSingleFile, OFFICE_MIME_TYPES, UploadError } from "@/lib/server/upload";
import { fileResponse, jsonError } from "@/lib/server/respond";
import { rateLimit, clientIp } from "@/lib/server/rate-limit";

export const runtime = "nodejs";
export const maxDuration = 240;

export async function POST(request: Request) {
  const rl = rateLimit(clientIp(request));
  if (!rl.allowed) {
    return jsonError("Too many requests. Please wait a moment.", 429, {
      retryAfterMs: rl.retryAfterMs,
    });
  }

  let file: File;
  try {
    file = await getSingleFile(request, { allowedTypes: OFFICE_MIME_TYPES });
  } catch (err) {
    if (err instanceof UploadError) return jsonError(err.message, err.status);
    return jsonError("Invalid upload.");
  }

  const job = await createJobDir();
  try {
    const inputPath = jobPath(job, file.name);
    await writeFile(inputPath, Buffer.from(await file.arrayBuffer()));

    const out = await officeToPdf(job, file.name);
    return fileResponse(out.outputPath, {
      mime: "application/pdf",
      fileName: out.fileName,
    });
  } catch (err) {
    return jsonError(err instanceof Error ? err.message : "Conversion failed.", 500);
  } finally {
    cleanupJob(job);
  }
}
