import { randomBytes } from "node:crypto";
import { mkdir, readdir, rm, stat } from "node:fs/promises";
import path from "node:path";
import os from "node:os";

const TMP_ROOT = path.join(os.tmpdir(), "wavepdf");
const TTL_MS = 30 * 60 * 1000; // 30 minutes
const CLEANUP_INTERVAL_MS = 10 * 60 * 1000; // sweep every 10 min

export interface TempJob {
  dir: string;
  id: string;
}

export async function createJobDir(): Promise<TempJob> {
  const id = randomBytes(12).toString("hex");
  const dir = path.join(TMP_ROOT, id);
  await mkdir(dir, { recursive: true });
  return { dir, id };
}

export function jobPath(job: TempJob, filename: string) {
  return path.join(job.dir, sanitizePart(filename));
}

export function sanitizePart(name: string) {
  return path
    .basename(name)
    .replace(/[\\/:*?"<>|]/g, "-")
    .replace(/\s+/g, "_")
    .slice(0, 120);
}

export async function cleanupJob(job: TempJob) {
  try {
    await rm(job.dir, { recursive: true, force: true });
  } catch {
    // best-effort
  }
}

async function sweep() {
  try {
    const entries = await readdir(TMP_ROOT).catch(() => []);
    const now = Date.now();
    for (const entry of entries) {
      const full = path.join(TMP_ROOT, entry);
      try {
        const info = await stat(full);
        if (now - info.mtimeMs > TTL_MS) {
          await rm(full, { recursive: true, force: true });
        }
      } catch {
        // ignore
      }
    }
  } catch {
    // ignore
  }
}

let started = false;
export function startTempSweeper() {
  if (started) return;
  started = true;
  void mkdir(TMP_ROOT, { recursive: true });
  void sweep();
  setInterval(() => void sweep(), CLEANUP_INTERVAL_MS).unref();
}
