import { readFile, readdir, stat } from "node:fs/promises";
import { join, extname } from "node:path";
import { detect } from "../detectors/engine.js";
import type { Finding, ScanResult } from "../types.js";

/** File extensions to skip during scanning */
const SKIP_EXTENSIONS = new Set([
  ".png", ".jpg", ".jpeg", ".gif", ".svg", ".ico", ".webp",
  ".woff", ".woff2", ".ttf", ".eot",
  ".zip", ".tar", ".gz", ".bz2", ".7z", ".rar",
  ".pdf", ".doc", ".docx", ".xls", ".xlsx",
  ".mp3", ".mp4", ".wav", ".avi", ".mov",
  ".exe", ".dll", ".so", ".dylib",
  ".lock",
]);

/** Directories to always skip */
const SKIP_DIRS = new Set([
  "node_modules", ".git", ".next", "dist", "build",
  "__pycache__", ".venv", "venv", ".tox",
  "vendor", ".gradle", "target",
  "coverage", ".nyc_output",
]);

/** Max file size to scan (1 MB) */
const MAX_FILE_SIZE = 1024 * 1024;

export interface FileScanOptions {
  path: string;
  recursive?: boolean;
  enablePii?: boolean;
  maxDepth?: number;
}

/**
 * Recursively collect files to scan from a directory.
 */
async function collectFiles(
  dirPath: string,
  depth: number,
  maxDepth: number
): Promise<string[]> {
  if (depth > maxDepth) return [];

  const entries = await readdir(dirPath, { withFileTypes: true });
  const files: string[] = [];

  for (const entry of entries) {
    const fullPath = join(dirPath, entry.name);

    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name) || entry.name.startsWith(".")) continue;
      const nested = await collectFiles(fullPath, depth + 1, maxDepth);
      files.push(...nested);
    } else if (entry.isFile()) {
      const ext = extname(entry.name).toLowerCase();
      if (SKIP_EXTENSIONS.has(ext)) continue;

      const fileStat = await stat(fullPath);
      if (fileStat.size > MAX_FILE_SIZE) continue;

      files.push(fullPath);
    }
  }

  return files;
}

/**
 * Scan a file or directory for secrets and optionally PII.
 */
export async function scanFiles(options: FileScanOptions): Promise<ScanResult> {
  const start = Date.now();
  const allFindings: Finding[] = [];

  const fileStat = await stat(options.path);
  let filesToScan: string[];

  if (fileStat.isDirectory()) {
    filesToScan = await collectFiles(
      options.path,
      0,
      options.maxDepth ?? 10
    );
  } else {
    filesToScan = [options.path];
  }

  for (const filePath of filesToScan) {
    try {
      const content = await readFile(filePath, "utf-8");
      const findings = detect(content, {
        source: "file",
        location: filePath,
        enablePii: options.enablePii,
      });
      allFindings.push(...findings);
    } catch {
      // Skip files that can't be read (binary, permission denied, etc.)
    }
  }

  return {
    source: "file",
    target: options.path,
    findings: allFindings,
    scannedAt: new Date().toISOString(),
    durationMs: Date.now() - start,
  };
}
