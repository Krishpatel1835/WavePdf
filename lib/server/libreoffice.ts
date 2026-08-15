import { spawn } from "node:child_process";
import { access, mkdir } from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import { libreOfficeQueue } from "./queue";
import { findExecutable } from "./find-bin";
import { jobPath, sanitizePart, type TempJob } from "./temp";

export const LIBREOFFICE_TIMEOUT_MS = 3 * 60 * 1000;

const CANDIDATES =
  (process.env.SOFFICE_BIN ? [process.env.SOFFICE_BIN] : []).concat([
    "soffice",
    "libreoffice",
    "/usr/bin/soffice",
    "/usr/lib/libreoffice/program/soffice",
    "C:\\Program Files\\LibreOffice\\program\\soffice.exe",
    "C:\\Program Files (x86)\\LibreOffice\\program\\soffice.exe",
  ]);

const profileDir = path.join(os.tmpdir(), "wavepdf-lo-profile");

async function findSoffice(): Promise<string> {
  const bin = await findExecutable(CANDIDATES, ["--version"]);
  if (!bin) {
    throw new Error(
      "LibreOffice is not installed on this server. Install it (e.g. `apt install libreoffice`) or run inside the provided Docker image."
    );
  }
  return bin;
}

function runSoffice(
  bin: string,
  args: string[],
  timeoutMs: number
): Promise<{ stdout: string; stderr: string }> {
  return new Promise((resolve, reject) => {
    const child = spawn(bin, args, {
      stdio: ["ignore", "pipe", "pipe"],
      windowsHide: true,
    });
    let stdout = "";
    let stderr = "";
    const timer = setTimeout(() => {
      child.kill("SIGKILL");
      reject(new Error(`LibreOffice timed out after ${timeoutMs / 1000}s.`));
    }, timeoutMs);

    child.stdout.on("data", (d) => (stdout += d.toString()));
    child.stderr.on("data", (d) => (stderr += d.toString()));
    child.on("error", (err) => {
      clearTimeout(timer);
      reject(new Error(`Failed to start LibreOffice: ${err.message}`));
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      if (code === 0) resolve({ stdout, stderr });
      else
        reject(
          new Error(
            `LibreOffice exited with code ${code}. ${stderr.trim().slice(0, 400) || stdout.trim().slice(0, 400)}`
          )
        );
    });
  });
}

export interface OfficeToPdfResult {
  outputPath: string;
  fileName: string;
}

export async function officeToPdf(
  job: TempJob,
  inputFilename: string
): Promise<OfficeToPdfResult> {
  const inputPath = jobPath(job, inputFilename);
  const bin = await findSoffice();

  await mkdir(profileDir, { recursive: true });
  const profileArg = `-env:UserInstallation=file:///${profileDir.replace(/\\/g, "/")}`;

  const release = await libreOfficeQueue.acquire();
  try {
    await runSoffice(
      bin,
      [
        "--headless",
        "--norestore",
        "--nolockcheck",
        "--nodefault",
        "--nologo",
        profileArg,
        "--convert-to",
        "pdf",
        "--outdir",
        job.dir,
        inputPath,
      ],
      LIBREOFFICE_TIMEOUT_MS
    );
  } finally {
    release();
  }

  const base = sanitizePart(inputFilename).replace(/\.[^.]+$/, "");
  const outputPath = path.join(job.dir, `${base}.pdf`);
  try {
    await access(outputPath);
  } catch {
    throw new Error("LibreOffice did not produce an output file.");
  }
  return { outputPath, fileName: `${base}.pdf` };
}

export async function ensureLibreOffice(): Promise<boolean> {
  try {
    await findSoffice();
    return true;
  } catch {
    return false;
  }
}
