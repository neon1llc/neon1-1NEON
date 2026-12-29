// apps/web/src/lib/save-file.ts - Hand bytes made in the page to the browser's downloads.


/** Save a finished file under its name */
export function saveFile(blob: Blob, name: string) {
  const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: name });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60_000);
}
