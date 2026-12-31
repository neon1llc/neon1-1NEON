// apps/web/src/lib/save-file.ts - Hand bytes made in the page to the browser's downloads.


/** Save a finished file under its name. The link is never put on the page, so pressing it can't take the keyboard's place */
export function saveFile(blob: Blob, name: string) {
  const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: name });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60_000);
}
