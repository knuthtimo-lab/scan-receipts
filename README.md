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
