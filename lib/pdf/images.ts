import { PDFDocument } from "pdf-lib";
import {
  pageSizePoints,
  mmToPoints,
  bytesToBlob,
  type PageSizeId,
  type Orientation,
} from "./common";

export interface ImageToPdfOptions {
  pageSize: PageSizeId;
  orientation: Orientation;
  marginMm: number;
  fit: "contain" | "cover";
  quality: number; // 0..1 for jpeg output
}

export const defaultImageOptions: ImageToPdfOptions = {
  pageSize: "auto",
  orientation: "portrait",
  marginMm: 8,
  fit: "contain",
  quality: 0.92,
};

const ALPHA_EXT = new Set(["png", "webp", "gif", "avif", "svg"]);

async function decodeImage(file: File): Promise<{
  bitmap: ImageBitmap;
  width: number;
  height: number;
}> {
  const bitmap = await createImageBitmap(file, {
    imageOrientation: "from-image",
  });
  return {
    bitmap,
    width: bitmap.width,
    height: bitmap.height,
  };
}

export function toUint8(buf: ArrayBuffer): Uint8Array {
  return new Uint8Array(buf);
}

/**
 * Normalizes any supported image to a PNG or JPEG blob via canvas,
 * so exotic formats (WebP, SVG, GIF, TIFF, AVIF) become embeddable.
 * PNG is used for alpha-bearing formats to preserve transparency.
 */
export async function normalizeImage(
  file: File,
  quality = 0.92
): Promise<{ blob: Blob; width: number; height: number }> {
  const { bitmap, width, height } = await decodeImage(file);

  const maxDim = 12000;
  let w = width;
  let h = height;
  if (Math.max(w, h) > maxDim) {
    const scale = maxDim / Math.max(w, h);
    w = Math.round(w * scale);
    h = Math.round(h * scale);
  }

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(bitmap, 0, 0, w, h);
  bitmap.close();

  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  const usePng = ALPHA_EXT.has(ext);
  const mime = usePng ? "image/png" : "image/jpeg";
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Failed to encode image"))),
      mime,
      usePng ? undefined : quality
    );
  });

  return { blob, width: w, height: h };
}

export interface PreparedImage {
  file: File;
  blob: Blob;
  width: number;
  height: number;
}

export async function prepareImages(
  files: File[],
  quality = 0.92
): Promise<PreparedImage[]> {
  return Promise.all(
    files.map(async (file) => {
      const { blob, width, height } = await normalizeImage(file, quality);
      return { file, blob, width, height };
    })
  );
}

export async function imagesToPdfBytes(
  files: File[],
  options: Partial<ImageToPdfOptions> = {}
): Promise<Uint8Array> {
  const opts = { ...defaultImageOptions, ...options };
  const prepared = await prepareImages(files, opts.quality);
  const doc = await PDFDocument.create();

  for (const img of prepared) {
    const { width: pageW, height: pageH } =
      opts.pageSize === "auto"
        ? fitAutoPage(img.width, img.height, opts.orientation)
        : pageSizePoints(opts.pageSize, opts.orientation);

    const page = doc.addPage([pageW, pageH]);
    const margin = mmToPoints(opts.marginMm);

    const image =
      img.blob.type === "image/png"
        ? await doc.embedPng(toUint8(await img.blob.arrayBuffer()))
        : await doc.embedJpg(toUint8(await img.blob.arrayBuffer()));

    const scale = opts.fit === "cover"
      ? Math.max(
          (pageW - margin * 2) / image.width,
          (pageH - margin * 2) / image.height
        )
      : Math.min(
          (pageW - margin * 2) / image.width,
          (pageH - margin * 2) / image.height
        );

    const dw = image.width * scale;
    const dh = image.height * scale;

    page.drawImage(image, {
      x: (pageW - dw) / 2,
      y: (pageH - dh) / 2,
      width: dw,
      height: dh,
    });
  }

  return doc.save();
}

function fitAutoPage(
  imgW: number,
  imgH: number,
  orientation: Orientation
): { width: number; height: number } {
  const base = PAGE_AUTO;
  const fit = Math.min(base.width / imgW, base.height / imgH);
  let w = Math.round(imgW * fit);
  let h = Math.round(imgH * fit);
  if (orientation === "landscape" && h > w) {
    [w, h] = [h, w];
  }
  return { width: w, height: h };
}

const PAGE_AUTO = { width: 595.28, height: 841.89 };

export async function imagesToPdfBlob(
  files: File[],
  options: Partial<ImageToPdfOptions> = {}
): Promise<Blob> {
  const bytes = await imagesToPdfBytes(files, options);
  return bytesToBlob(bytes, "application/pdf");
}
