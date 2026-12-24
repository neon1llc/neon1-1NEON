// apps/web/src/lib/tomorrow.ts - Tomorrow in the reader's time zone, as a date field's value (YYYY-MM-DD).


export function tomorrow() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
