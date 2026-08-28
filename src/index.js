const DATE_PATTERNS = [
  /\b(20\d{2})[-/.](0?[1-9]|1[0-2])[-/.](0?[1-9]|[12]\d|3[01])\b/,
  /\b(0?[1-9]|[12]\d|3[01])[./-](0?[1-9]|1[0-2])[./-](20\d{2})\b/,
];

const MONEY = /(-?\d{1,3}(?:[. ]\d{3})*(?:[,.]\d{2})|-?\d+[,.]\d{2})/g;
const TOTAL_LABEL = /\b(total|summe|gesamt|amount due|zu zahlen|endbetrag)\b/i;
const TAX_LABEL = /\b(vat|mwst|ust|tax)\b/i;

function amount(value) {
  if (!value) return null;
  const normalized = value.replace(/\s/g, "");
  const comma = normalized.lastIndexOf(",");
  const dot = normalized.lastIndexOf(".");
  const decimal = comma > dot ? "," : ".";
  const number = Number(normalized.replace(decimal === "," ? /\./g : /,/g, "").replace(decimal, "."));
  return Number.isFinite(number) ? Math.round(number * 100) / 100 : null;
}

function lastAmount(line) {
  const matches = [...line.matchAll(MONEY)];
  return amount(matches.at(-1)?.[1]);
}

function isoDate(text) {
  const ymd = text.match(DATE_PATTERNS[0]);
  if (ymd) return `${ymd[1]}-${ymd[2].padStart(2, "0")}-${ymd[3].padStart(2, "0")}`;
  const dmy = text.match(DATE_PATTERNS[1]);
  if (dmy) return `${dmy[3]}-${dmy[2].padStart(2, "0")}-${dmy[1].padStart(2, "0")}`;
  return null;
}

function detectCurrency(text) {
  if (/\$|\bUSD\b/i.test(text)) return "USD";
  if (/£|\bGBP\b/i.test(text)) return "GBP";
  if (/\bCHF\b/i.test(text)) return "CHF";
  return "EUR";
}

export function parseReceipt(text, source) {
  const lines = text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  if (lines.length === 0) throw new Error("The OCR text is empty");

  const totalLine = [...lines].reverse().find((line) => TOTAL_LABEL.test(line) && lastAmount(line) !== null);
  const taxLines = lines.filter((line) => TAX_LABEL.test(line) && lastAmount(line) !== null);
  const ignored = /\b(total|summe|gesamt|subtotal|zwischensumme|vat|mwst|ust|tax|change|cash|card)\b/i;
  const items = lines.flatMap((line) => {
    const value = lastAmount(line);
    if (value === null || ignored.test(line) || isoDate(line)) return [];
    const description = line.replace(MONEY, "").replace(/[€$£]/g, "").replace(/\s{2,}/g, " ").trim();
    return description ? [{ description, amount: value }] : [];
  });

  return {
    schemaVersion: 1,
    source: source ?? null,
    merchant: lines[0],
    date: isoDate(text),
    currency: detectCurrency(text),
    total: totalLine ? lastAmount(totalLine) : null,
    tax: taxLines.reduce((sum, line) => sum + (lastAmount(line) ?? 0), 0) || null,
    items,
  };
}

export function validateReceipt(receipt) {
  const errors = [];
  const warnings = [];
  if (!receipt || typeof receipt !== "object") errors.push("Receipt must be an object");
  if (!receipt?.merchant) warnings.push("Merchant is missing");
  if (!receipt?.date) warnings.push("Date is missing or could not be recognized");
  if (typeof receipt?.total !== "number") errors.push("Total must be a number");
  if (!/^[A-Z]{3}$/.test(receipt?.currency ?? "")) errors.push("Currency must be a three-letter code");
  if (!Array.isArray(receipt?.items)) errors.push("Items must be an array");
  const itemSum = Array.isArray(receipt?.items)
    ? Math.round(receipt.items.reduce((sum, item) => sum + (Number(item.amount) || 0), 0) * 100) / 100
    : null;
  if (typeof receipt?.total === "number" && itemSum !== null && receipt.items.length > 0 && Math.abs(itemSum - receipt.total) > 0.02) {
    warnings.push(`Item sum (${itemSum.toFixed(2)}) differs from total (${receipt.total.toFixed(2)})`);
  }
  return { valid: errors.length === 0, errors, warnings };
}

function csvCell(value) {
  const text = value == null ? "" : String(value);
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

export function receiptToCsv(receipt) {
  const validation = validateReceipt(receipt);
  if (!validation.valid) throw new Error(validation.errors.join("; "));
  const header = ["merchant", "date", "currency", "description", "amount", "receipt_total", "tax"];
  const items = receipt.items.length ? receipt.items : [{ description: "", amount: "" }];
  const rows = items.map((item) => [receipt.merchant, receipt.date, receipt.currency, item.description, item.amount, receipt.total, receipt.tax]);
  return [header, ...rows].map((row) => row.map(csvCell).join(",")).join("\n");
}

export function redactText(text) {
  return text
    .replace(/\b[A-Z]{2}\d{2}(?:[ ]?[A-Z0-9]){11,30}\b/gi, "[REDACTED_IBAN]")
    .replace(/\b(?:\d[ -]*?){13,19}\b/g, "[REDACTED_CARD]")
    .replace(/\b[\w.+-]+@[\w.-]+\.[A-Z]{2,}\b/gi, "[REDACTED_EMAIL]")
    .replace(/(?:\+\d{1,3}[\s./-]?)?(?:\(?\d{2,5}\)?[\s./-]?){2,}\d{2,}/g, "[REDACTED_PHONE]");
}
