// apps/web/src/lib/uploads.ts - Why a file can't be added, said before any bytes are sent.
import { MAX_FILE_BYTES, PROSPECT_LIMITS, prospectFileAllowed } from "@1neon/domain";

/** Why a file can't be added here, before it's sent: undefined when it can */
export function uploadRefusal(f: Pick<File, "name" | "type" | "size">, prospect?: boolean): string | undefined {
  const mb = (n: number) => `${Math.round(n / 1024 / 1024)} MB`;
  if (prospect && !prospectFileAllowed(f.name, f.type || "application/octet-stream")) return "a free account takes PDFs, pictures, text, CSV, and Word, Excel, or PowerPoint files. Paste a list or export a PDF instead";
  if (prospect && f.size > PROSPECT_LIMITS.fileBytes) return `it's ${mb(f.size)}; a free account takes files up to ${mb(PROSPECT_LIMITS.fileBytes)}`;
  if (f.size > MAX_FILE_BYTES) return `it's ${mb(f.size)}; one file can be up to ${mb(MAX_FILE_BYTES)}. Split it or share a link instead`;
  return undefined;
}
