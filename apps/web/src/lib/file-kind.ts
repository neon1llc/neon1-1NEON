// apps/web/src/lib/file-kind.ts - A file's kind as a short tag, drawn from its name: PDF, ZIP, TXT, MD, SQL, XLS, CSV, IMG.


// The short label each file extension shows
const KINDS: Record<string, string> = {
  pdf: "PDF", zip: "ZIP", tar: "ZIP", gz: "ZIP", "7z": "ZIP", txt: "TXT", md: "MD", sql: "SQL",
  xls: "XLS", xlsx: "XLS", xlsm: "XLS", csv: "CSV", doc: "DOC", docx: "DOC", ppt: "PPT", pptx: "PPT", json: "JSON",
  jpg: "IMG", jpeg: "IMG", png: "IMG", gif: "IMG", webp: "IMG", heic: "IMG", svg: "IMG",
};

/** The tag for a file name: a known kind, else its extension in capitals (four letters at most), else FILE */
export function fileKind(name: string): string {
  const ext = /\.([a-z0-9]{1,8})$/i.exec(name.trim())?.[1]?.toLowerCase();
  if (!ext) return "FILE";
  return KINDS[ext] ?? ext.slice(0, 4).toUpperCase();
}
