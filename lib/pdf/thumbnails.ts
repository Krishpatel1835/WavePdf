/**
 * PDF page thumbnails via pdfjs-dist. pdfjs is imported lazily so the module
 * never evaluates inside Node (it requires DOM APIs like DOMMatrix), which
 * would otherwise break SSR/prerender of tool pages.
 */

let pdfjsPromise: Promise<typeof import("pdfjs-dist")> | null = null;

async function loadPdfjs() {
  if (!pdfjsPromise) {
    pdfjsPromise = (async () => {
      const pdfjs = await import("pdfjs-dist");
      pdfjs.GlobalWorkerOptions.workerSrc = new URL(
        "pdfjs-dist/build/pdf.worker.min.mjs",
        import.meta.url
      ).toString();
      return pdfjs;
    })();
  }
  return pdfjsPromise;
}

export interface ThumbnailResult {
  url: string;
  width: number;
  height: number;
}

interface DocEntry {
  task: import("pdfjs-dist").PDFDocumentLoadingTask;
  doc: import("pdfjs-dist").PDFDocumentProxy;
}

const cache = new Map<string, DocEntry>();

/**
 * Renders page `pageIndex` (0-based) of the given PDF bytes to a data URL.
 * Parsed documents are cached by `key` for fast re-renders; call
 * `releaseDoc(key)` when you're done with a file.
 */
export async function renderThumbnail(
  bytes: ArrayBuffer,
  pageIndex: number,
  scale = 0.35,
  key = "default"
): Promise<ThumbnailResult> {
  const pdfjs = await loadPdfjs();

  let entry = cache.get(key);
  if (!entry) {
    const task = pdfjs.getDocument({ data: new Uint8Array(bytes) });
    const doc = await task.promise;
    entry = { task, doc };
    cache.set(key, entry);
  }

  const page = await entry.doc.getPage(pageIndex + 1);
  const viewport = page.getViewport({ scale });
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(viewport.width);
  canvas.height = Math.ceil(viewport.height);
  await page.render({ canvas, viewport }).promise;

  const url = canvas.toDataURL("image/jpeg", 0.8);
  return { url, width: canvas.width, height: canvas.height };
}

export async function releaseDoc(key: string) {
  const entry = cache.get(key);
  if (entry) {
    await entry.task.destroy();
    cache.delete(key);
  }
}
