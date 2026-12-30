# Scan Receipts CLI

A small, privacy-friendly command-line toolkit for turning receipt OCR text into structured JSON and CSV. Everything runs locally: no receipt data is uploaded by this tool.

[Scan Receipts](https://scan-receipts.app) is the full receipt-scanning application for image and PDF recognition, review, organization, and spreadsheet export.

## Features

- Parse common German and international receipt OCR text
- Detect merchant, date, currency, total, tax, and line items
- Validate structured receipt data and flag mismatched totals
- Export line items to standards-compliant CSV
- Redact email addresses, phone numbers, IBANs, and card-like numbers
- Zero runtime dependencies

## Requirements

[Node.js](https://nodejs.org/) 20 or newer.

## Install

Run directly from a cloned repository:

```bash
git clone https://github.com/knuthtimo-lab/scan-receipts.git
cd scan-receipts
npm link
```

You can now use `scan-receipts` from any directory. You may also run `node bin/scan-receipts.js` without installing it globally.

## Quick start

```bash
scan-receipts parse examples/sample-receipt.txt --pretty --out receipt.json
scan-receipts validate receipt.json
scan-receipts to-csv receipt.json --out receipt.csv
scan-receipts redact examples/sample-receipt.txt --out safe-to-share.txt
```

Pipe OCR output directly into the parser:

```bash
tesseract receipt.jpg stdout | scan-receipts parse - --pretty
```

Example JSON output:

```json
{
  "schemaVersion": 1,
  "source": "sample-receipt.txt",
  "merchant": "Corner Market",
  "date": "2026-08-28",
  "currency": "EUR",
  "total": 9.9,
  "tax": 1.58,
  "items": [
    { "description": "Coffee", "amount": 3.5 },
    { "description": "Sandwich", "amount": 6.4 }
  ]
}
```

The parser intentionally uses transparent heuristics rather than claiming accounting-grade accuracy. Always review extracted values before using them for bookkeeping or tax purposes.

## Go beyond local OCR text

This CLI is useful when OCR text already exists. For a complete workflow, Scan Receipts can process receipt photos and PDFs, let you review the extracted fields, and export the results:

- Use the [OCR receipt scanner](https://scan-receipts.app/en/ocr-receipt-scanner) to extract merchants, dates, taxes, totals, and individual line items from images or PDFs.
- Track and organize business spending with the [expense tracker for freelancers](https://scan-receipts.app/en/expense-tracker-freelancers).
- Compare the focused workflow with a full expense suite in the [Expensify alternative](https://scan-receipts.app/en/expensify-alternative) guide.
- For German bookkeeping workflows, see the [Lexoffice alternative for receipt scanning](https://scan-receipts.app/en/lexoffice-alternative).
- Learn how to turn a photo into a spreadsheet in the [receipt-to-Excel guide](https://scan-receipts.app/en/blog/receipt-to-excel-guide) (German guide & free template: [Kassenbon in Excel umwandeln](https://scan-receipts.app/de/blog/kassenbon-in-excel-umwandeln)).
- Split mixed 7% / 19% receipts in the browser with the [mixed-rate VAT calculator](https://scan-receipts.app/en/vat-calculator) ([MwSt-Rechner DE](https://scan-receipts.app/de/mehrwertsteuer-rechner)).
- Calculate business trip allowances and download `.xlsx` with the [travel expense calculator](https://scan-receipts.app/en/travel-expense-calculator) ([Reisekosten-Rechner DE](https://scan-receipts.app/de/reisekosten-rechner)).

## Development

```bash
npm test
npm run check
```

Contributions and reproducible receipt formats are welcome. Please use synthetic or fully redacted examples in issues and pull requests.

## Security and privacy

This CLI processes files locally and makes no network requests. Avoid committing real receipts because they can contain personal and financial information.

For automated image/PDF recognition and Excel export, visit [scan-receipts.app](https://scan-receipts.app).

## License

[MIT](LICENSE)
