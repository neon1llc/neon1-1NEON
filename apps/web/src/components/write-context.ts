// apps/web/src/components/write-context.ts - How anything in the app opens the Pages sheet, on a page or on
// the list. Held apart from the sheet itself so Files can open a page without importing the editor's
// sheet (which imports Files for saving).


import { createContext, useContext } from "react";


/** Which page is open: a project's (or the organization's, without one) */
export interface Open {
  pid?: string;
  id: string;
}

// The sheet's opener, provided by the app shell
export const WriteCtx = createContext<{ open: (x?: Open) => void }>({ open: () => {} });
/** Open the Pages sheet, on a page or on the list */
export const useWrite = () => useContext(WriteCtx);
