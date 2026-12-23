const FORMULA_TRIGGER = /^[=+\-@\t\r]/;

/**
 * Neutralise l'injection de formule (CSV injection) : une cellule commençant par
 * `=`, `+`, `-`, `@`, une tabulation ou un retour chariot est préfixée d'une apostrophe,
 * pour qu'Excel, LibreOffice ou Google Sheets l'affichent comme du texte.
 */
export function neutralizeCell(value: string): string {
  return FORMULA_TRIGGER.test(value) ? `'${value}` : value;
}

export function escapeCell(value: unknown): string {
  const text = value === null || value === undefined ? "" : value instanceof Date ? value.toISOString() : String(value);
  const safe = neutralizeCell(text);
  return /[",;\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

/** CSV RFC 4180 (séparateur `,`, fins de ligne CRLF) précédé d'un BOM UTF-8 pour Excel. */
export function toCsv(header: string[], rows: unknown[][]): string {
  const lines = [header, ...rows].map((row) => row.map(escapeCell).join(","));
  return `\uFEFF${lines.join("\r\n")}\r\n`;
}
