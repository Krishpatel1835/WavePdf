import { PDFDocument, degrees } from "pdf-lib";
import { loadPdfDocument, bytesToBlob } from "./common";

/**
 * Interactive page manager: load a PDF once, then reorder / rotate /
 * delete pages and export the result. Thumbnails reflect the original
 * pages (rotation is shown via a badge).
 */
export class PageManager {
  private doc: PDFDocument;
  private order: number[]; // indices into doc pages
  private rotations: number[]; // net extra rotation per source page (deg)

  private constructor(doc: PDFDocument, count: number) {
    this.doc = doc;
    this.order = Array.from({ length: count }, (_, i) => i);
    this.rotations = new Array(count).fill(0);
  }

  static async fromFile(file: File): Promise<PageManager> {
    const doc = await loadPdfDocument(await file.arrayBuffer());
    return new PageManager(doc, doc.getPageCount());
  }

  get pageCount() {
    return this.order.length;
  }

  getPages(): { key: number; source: number; rotation: number }[] {
    return this.order.map((src, key) => ({
      key,
      source: src,
      rotation: this.rotations[src],
    }));
  }

  rotate(key: number, deg: 90 | 180 | 270) {
    const src = this.order[key];
    this.rotations[src] = (this.rotations[src] + deg) % 360;
  }

  delete(key: number) {
    this.order.splice(key, 1);
  }

  move(fromKey: number, toKey: number) {
    const [item] = this.order.splice(fromKey, 1);
    this.order.splice(toKey, 0, item);
  }

  async save(): Promise<{ blob: Blob; pageCount: number }> {
    const out = await PDFDocument.create();
    for (const src of this.order) {
      const [page] = await out.copyPages(this.doc, [src]);
      const extra = this.rotations[src];
      if (extra !== 0) {
        const current = page.getRotation().angle;
        page.setRotation(degrees((current + extra) % 360));
      }
      out.addPage(page);
    }
    const bytes = await out.save();
    return { blob: bytesToBlob(bytes, "application/pdf"), pageCount: this.order.length };
  }

  async bytes(): Promise<Uint8Array> {
    const out = await PDFDocument.create();
    for (const src of this.order) {
      const [page] = await out.copyPages(this.doc, [src]);
      const extra = this.rotations[src];
      if (extra !== 0) {
        const current = page.getRotation().angle;
        page.setRotation(degrees((current + extra) % 360));
      }
      out.addPage(page);
    }
    return out.save();
  }

  destroy() {
    this.doc = undefined as unknown as PDFDocument;
    this.order = [];
    this.rotations = [];
  }
}
