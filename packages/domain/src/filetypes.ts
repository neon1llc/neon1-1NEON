// packages/domain/src/filetypes.ts - The kinds of file a client may add. A free account's shorter list is in prospect.ts.


/** By extension: a browser's declared type for anything unusual varies by computer, and is often blank. Nothing here
 * runs when opened: no programs, installers, scripts, web pages, or office files with macros */
const FILE_KINDS = {
  documents: "pdf doc docx odt rtf txt md pages xls xlsx ods csv tsv numbers ppt pptx odp key epub eml msg ics vcf vsdx",
  pictures: "png jpg jpeg gif webp heic heif avif tif tiff bmp svg ico psd ai eps indd fig sketch xd raw dng cr2 nef",
  "audio and video": "mp3 m4a wav aac ogg flac mp4 mov m4v webm avi mkv",
  archives: "zip 7z rar tar gz tgz bz2 xz",
  "data and drawings": "json xml yaml yml toml sql log geojson kml kmz gpx parquet sqlite db bak dwg dxf step stp stl ifc rvt skp drawio bpmn",
  "fonts and certificates": "ttf otf woff woff2 crt cer pem csr",
} as const;

const ALLOWED: ReadonlySet<string> = new Set(Object.values(FILE_KINDS).flatMap((list) => list.split(" ")));

export const FILE_KIND_REFUSED = "1NEON doesn't take that kind of file. It takes documents, pictures, audio, video, data files, and archives. Put anything else in a zip file.";


/** May a client add a file with this name? Only the last extension counts, as it does to the computer opening it */
export function clientFileAllowed(name: string): boolean {
  const ext = /\.([A-Za-z0-9]+)$/.exec(name.trim())?.[1]?.toLowerCase();
  return Boolean(ext && ALLOWED.has(ext));
}
