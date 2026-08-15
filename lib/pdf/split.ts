import { PDFDocument } from "pdf-lib";
import { loadPdfDocument, bytesToBlob } from "./common";

/**
 * Parses a page range spec like "1-3, 5, 8-10" into arrays of 1-based page numbers.
 * Returns null if any part is invalid or out of bounds.
 */
export function parseRanges(
  spec: string,
  pageCount: number
): number[][] | null {
  const parts = spec.split(",").map((s) => s.trim()).filter(Boolean);
  if (parts.length === 0) return null;

  const result: number[][] = [];
  for (const part of parts) {
    const m = part.match(/^(\d+)(?:-(\d+))?$/);
    if (!m) return null;
    let start = parseInt(m[1], 10);
    let end = m[2] !== undefined ? parseInt(m[2], 10) : start;
    if (start < 1 || end < 1) return null;
    if (end < start) [start, end] = [end, start];
    if (end > pageCount) return null;
    const pages: number[] = [];
    for (let i = start; i <= end; i++) pages.push(i);
    result.push(pages);
  }
  return result;
}

export async function extractPages(
  file: File,
  pages: number[]
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  const src = await loadPdfDocument(await file.arrayBuffer());
  const indices = pages
    .map((p) => p - 1)
    .filter((i) => i >= 0 && i < src.getPageCount());
  if (indices.length === 0) throw new Error("No valid pages selected.");

  const out = await PDFDocument.create();
  const copied = await out.copyPages(src, indices);
  copied.forEach((p) => out.addPage(p));
  return { bytes: await out.save(), pageCount: copied.length };
}

export async function splitByRanges(
  file: File,
  ranges: number[][]
): Promise<Blob[]> {
  const src = await loadPdfDocument(await file.arrayBuffer());
  const outBlobs: Blob[] = [];
  for (const range of ranges) {
    const out = await PDFDocument.create();
    const indices = range.map((p) => p - 1);
    const copied = await out.copyPages(src, indices);
    copied.forEach((p) => out.addPage(p));
    outBlobs.push(bytesToBlob(await out.save(), "application/pdf"));
  }
  return outBlobs;
}

export async function splitEveryN(
  file: File,
  pagesPerFile: number
): Promise<Blob[]> {
  const src = await loadPdfDocument(await file.arrayBuffer());
  const count = src.getPageCount();
  const outBlobs: Blob[] = [];
  for (let start = 0; start < count; start += pagesPerFile) {
    const end = Math.min(start + pagesPerFile, count);
    const indices = Array.from({ length: end - start }, (_, i) => start + i);
    const out = await PDFDocument.create();
    const copied = await out.copyPages(src, indices);
    copied.forEach((p) => out.addPage(p));
    outBlobs.push(bytesToBlob(await out.save(), "application/pdf"));
  }
  return outBlobs;
}
