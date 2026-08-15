import { PDFDocument } from "pdf-lib";
import { loadPdfDocument, pageSizePoints, mmToPoints, type PageSizeId, type Orientation } from "./common";
import { imagesToPdfBytes } from "./images";

export interface MergeOptions {
  unifySize: PageSizeId; // "auto" keeps original page sizes
  orientation: Orientation;
  marginMm: number;
  quality: number;
}

export const defaultMergeOptions: MergeOptions = {
  unifySize: "auto",
  orientation: "portrait",
  marginMm: 8,
  quality: 0.92,
};

async function fileToPdfBytes(file: File, quality: number): Promise<Uint8Array> {
  if (file.type === "application/pdf") {
    return new Uint8Array(await file.arrayBuffer());
  }
  return imagesToPdfBytes([file], { pageSize: "auto", marginMm: 0, quality });
}

export async function mergeFilesToPdf(
  files: File[],
  options: Partial<MergeOptions> = {}
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  const opts = { ...defaultMergeOptions, ...options };

  const sourceDocs: PDFDocument[] = [];
  for (const file of files) {
    const bytes = await fileToPdfBytes(file, opts.quality);
    sourceDocs.push(await loadPdfDocument(bytes));
  }

  const out = await PDFDocument.create();
  let pageCount = 0;

  if (opts.unifySize === "auto") {
    for (const doc of sourceDocs) {
      const pages = await out.copyPages(doc, doc.getPageIndices());
      pages.forEach((p) => out.addPage(p));
      pageCount += pages.length;
    }
    return { bytes: await out.save(), pageCount };
  }

  const { width, height } = pageSizePoints(opts.unifySize, opts.orientation);
  const margin = mmToPoints(opts.marginMm);
  const availW = width - margin * 2;
  const availH = height - margin * 2;

  for (const doc of sourceDocs) {
    for (const srcPage of doc.getPages()) {
      const page = out.addPage([width, height]);
      const form = await out.embedPage(srcPage);
      const scale = Math.min(availW / form.width, availH / form.height);
      const dw = form.width * scale;
      const dh = form.height * scale;
      page.drawPage(form, {
        x: (width - dw) / 2,
        y: (height - dh) / 2,
        width: dw,
        height: dh,
      });
      pageCount++;
    }
  }

  return { bytes: await out.save(), pageCount };
}
