import { spawn } from "node:child_process";
import path from "node:path";
import { findExecutable } from "./find-bin";

export const PYTHON_TIMEOUT_MS = 4 * 60 * 1000;

const CANDIDATES = (process.env.PYTHON_PATH ? [process.env.PYTHON_PATH] : []).concat([
  "python3",
  "python",
  "py",
]);

export const SCRIPTS_DIR = path.join(process.cwd(), "server", "python");

async function findPython(): Promise<string> {
  const bin = await findExecutable(CANDIDATES, ["--version"]);
  if (!bin) {
    throw new Error(
      "Python is not available on this server. Set PYTHON_PATH or run inside the provided Docker image."
    );
  }
  return bin;
}

export interface PythonRunResult {
  stdout: string;
  stderr: string;
  summary: Record<string, unknown>;
}

export function parseSummary(stdout: string): Record<string, unknown> {
  const line = stdout
    .split(/\r?\n/)
    .find((l) => l.startsWith("RESULT "));
  if (!line) return {};
  try {
    const raw = line.slice("RESULT ".length);
    const v = JSON.parse(raw);
    return typeof v === "object" && v !== null ? (v as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

export async function runPythonScript(
  script: string,
  args: string[],
  timeoutMs = PYTHON_TIMEOUT_MS
): Promise<PythonRunResult> {
  const bin = await findPython();
  const scriptPath = path.join(SCRIPTS_DIR, script);

  return new Promise((resolve, reject) => {
    const child = spawn(bin, [scriptPath, ...args], {
      stdio: ["ignore", "pipe", "pipe"],
      windowsHide: true,
    });
    let stdout = "";
    let stderr = "";
    const timer = setTimeout(() => {
      child.kill("SIGKILL");
      reject(new Error(`Conversion timed out after ${timeoutMs / 1000}s.`));
    }, timeoutMs);

    child.stdout.on("data", (d) => (stdout += d.toString()));
    child.stderr.on("data", (d) => (stderr += d.toString()));
    child.on("error", (err) => {
      clearTimeout(timer);
      reject(new Error(`Failed to start Python: ${err.message}`));
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      if (code === 0) {
        resolve({ stdout, stderr, summary: parseSummary(stdout) });
      } else {
        const msg = extractPythonError(stderr) || `Conversion failed (exit ${code}).`;
        reject(new Error(msg));
      }
    });
  });
}

function extractPythonError(stderr: string): string | null {
  const lines = stderr.trim().split(/\r?\n/);
  const last = lines.filter((l) => l.trim()).pop();
  if (!last) return null;
  return last.length > 300 ? `${last.slice(0, 300)}…` : last;
}

export async function ensurePython(): Promise<boolean> {
  try {
    await findPython();
    return true;
  } catch {
    return false;
  }
}
