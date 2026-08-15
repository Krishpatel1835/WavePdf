import { sanitizeFilename } from "@/lib/utils";

const envMax = Number(process.env.MAX_UPLOAD_MB);
export const SERVER_MAX_SIZE_MB =
  Number.isFinite(envMax) && envMax > 0 ? Math.min(Math.round(envMax), 500) : 50;
export const SERVER_MAX_SIZE_BYTES = SERVER_MAX_SIZE_MB * 1024 * 1024;

export class UploadError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

export const OFFICE_MIME_TYPES = new Set([
  "application/msword", // .doc
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document", // .docx
  "application/vnd.openxmlformats-officedocument.wordprocessingml.template", // .dotx
  "application/vnd.oasis.opendocument.text", // .odt
  "application/vnd.ms-excel", // .xls
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", // .xlsx
  "application/vnd.openxmlformats-officedocument.spreadsheetml.template", // .xltx
  "application/vnd.oasis.opendocument.spreadsheet", // .ods
  "text/csv", // .csv
]);

export async function getSingleFile(
  request: Request,
  opts: { allowedTypes: Set<string> }
): Promise<File> {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    throw new UploadError("Could not read the uploaded file.");
  }

  const file = form.get("file");
  if (!(file instanceof File)) {
    throw new UploadError("No file provided.");
  }

  if (file.size === 0) {
    throw new UploadError("The uploaded file is empty.");
  }
  if (file.size > SERVER_MAX_SIZE_BYTES) {
    throw new UploadError(
      `Files must be under ${SERVER_MAX_SIZE_MB} MB.`,
      413
    );
  }
  if (opts.allowedTypes.size > 0 && !opts.allowedTypes.has(file.type)) {
    throw new UploadError("This file type isn't supported by this tool.");
  }

  // Reject anything that tries to sneak in a path
  const safeName = sanitizeFilename(file.name);
  if (!safeName) {
    throw new UploadError("The file name is invalid.");
  }

  return new File([file], safeName, { type: file.type });
}
