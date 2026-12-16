// apps/web/src/lib/pagerule.ts - The one @page rule the portal prints with. A document page sets it while it is on screen: its paper size,
// its margins, and the words its pages carry in their margins. Any other page prints with the browser's own margins. Two rules in two
// files used to fight, and whichever page was opened first won; this is the only place a page rule is written.

import { useEffect } from "react";


/** A string as a CSS string, safe inside content: "..." */
export const cssText = (s: string) => JSON.stringify(s).replace(/\\u([0-9a-f]{4})/gi, (_m, h: string) => `\\${h} `);

/** Puts one @page rule on the document while the page that asked for it is mounted. Margin boxes are ignored by browsers that have none */
export function usePageRule(rule: string) {
  useEffect(() => {
    if (typeof CSSStyleSheet === "undefined" || !("adoptedStyleSheets" in document)) return;
    const sheet = new CSSStyleSheet();
    try {
      sheet.replaceSync(`@page { ${rule} }`);
    } catch {
      return;
    }
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
    return () => { document.adoptedStyleSheets = document.adoptedStyleSheets.filter((x) => x !== sheet); };
  }, [rule]);
}
