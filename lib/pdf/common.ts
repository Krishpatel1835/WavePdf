import { PDFDocument } from "pdf-lib";

export const PAGE_SIZES = {
  A4: { width: 595.28, height: 841.89 },
  Letter: { width: 612, height: 792 },
} as const;

export type PageSizeId = "auto" | keyof typeof PAGE_SIZES;

export type Orientation = "portrait" | "landscape";

export function pageSizePoints(id: Exclude<PageSizeId, "auto">, orientation: Orientation) {
  const s = PAGE_SIZES[id];
  if (orientation === "landscape" && s.height > s.width) {
    return { width: s.height, height: s.width };
  }
  return { width: s.width, height: s.height };
}

export async function loadPdfDocument(data: ArrayBuffer | Uint8Array) {
  return PDFDocument.load(data, { ignoreEncryption: false, updateMetadata: false });
}

export function mmToPoints(mm: number) {
  return (mm / 25.4) * 72;
}

export async function fileToArrayBuffer(file: File): Promise<ArrayBuffer> {
  return file.arrayBuffer();
}

export function bytesToBlob(bytes: Uint8Array, type: string): Blob {
  const buf = bytes.buffer.slice(
    bytes.byteOffset,
    bytes.byteOffset + bytes.byteLength
  );
  return new Blob([buf as ArrayBuffer], { type });
}

export function bytesToFile(bytes: Uint8Array, name: string): File {
  const buf = bytes.buffer.slice(
    bytes.byteOffset,
    bytes.byteOffset + bytes.byteLength
  );
  return new File([buf as ArrayBuffer], name, { type: "application/pdf" });
}
