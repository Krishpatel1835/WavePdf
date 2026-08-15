import { spawnSync } from "node:child_process";
import { access } from "node:fs/promises";
import path from "node:path";

async function isExecutable(file: string): Promise<boolean> {
  try {
    await access(file);
    return true;
  } catch {
    return false;
  }
}

async function resolveInPath(name: string): Promise<string | null> {
  const pathVar = process.env.PATH || "";
  const dirs =
    process.platform === "win32" ? pathVar.split(";") : pathVar.split(":");
  const exts =
    process.platform === "win32"
      ? (process.env.PATHEXT || ".EXE;.CMD;.BAT;.COM").split(";")
      : [""];
  for (const dir of dirs) {
    if (!dir) continue;
    for (const ext of exts) {
      const full = path.join(dir, name + ext);
      if (await isExecutable(full)) return full;
    }
  }
  return null;
}

/**
 * Returns the first candidate that exists and, if `probeArgs` is given,
 * runs successfully. Bare names are resolved through PATH so that
 * `findExecutable(["python"])` works on Windows.
 */
export async function findExecutable(
  candidates: string[],
  probeArgs: string[] = []
): Promise<string | null> {
  const expanded: string[] = [];
  for (const candidate of candidates) {
    expanded.push(candidate);
    if (!path.isAbsolute(candidate)) {
      const resolved = await resolveInPath(candidate);
      if (resolved) expanded.push(resolved);
    }
  }
  for (const candidate of expanded) {
    try {
      if (probeArgs.length === 0) {
        if (await isExecutable(candidate)) return candidate;
        continue;
      }
      const probe = spawnSync(candidate, probeArgs, {
        encoding: "utf8",
        windowsHide: true,
        timeout: 5000,
      });
      if (probe.status === 0) return candidate;
    } catch {
      // try next
    }
  }
  return null;
}
