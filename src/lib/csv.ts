export type CsvCell = string | number | boolean | null | undefined;

function escape(v: CsvCell): string {
  const s = v === null || v === undefined ? "" : String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

// RFC-4180-ish CSV (CRLF line endings, quotes doubled).
export function toCsv(headers: string[], rows: CsvCell[][]): string {
  return [headers.map(escape).join(","), ...rows.map((r) => r.map(escape).join(","))].join("\r\n");
}
