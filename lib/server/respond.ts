import { createReadStream } from "node:fs";
import { Readable } from "node:stream";

export interface FileMeta {
  mime: string;
  fileName: string;
  note?: string;
}

export function fileResponse(filePath: string, meta: FileMeta): Response {
  const stream = Readable.toWeb(createReadStream(filePath)) as ReadableStream;
  const headers = new Headers();
  headers.set("Content-Type", meta.mime);
  headers.set(
    "Content-Disposition",
    `attachment; filename="${sanitize(meta.fileName)}"; filename*=UTF-8''${encodeURIComponent(meta.fileName)}`
  );
  headers.set("Cache-Control", "no-store");
  headers.set("X-Content-Type-Options", "nosniff");
  if (meta.note) headers.set("X-Conversion-Note", encodeURIComponent(meta.note));
  return new Response(stream, { headers });
}

export function jsonError(message: string, status = 400, extra?: Record<string, unknown>) {
  return Response.json({ error: message, ...extra }, { status });
}

function sanitize(name: string) {
  return name.replace(/[\r\n"]/g, "").replace(/[\\/:*?"<>|]/g, "-");
}
