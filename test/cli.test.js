import assert from "node:assert/strict";
import test from "node:test";
import { parseReceipt, receiptToCsv, redactText, validateReceipt } from "../src/index.js";

const OCR = `Corner Market
28.08.2026 14:32
Coffee 3,50
Sandwich 6,40
MwSt 19% 1,58
Gesamt EUR 9,90`;

test("parses common German receipt text", () => {
  const receipt = parseReceipt(OCR, "receipt.txt");
  assert.equal(receipt.merchant, "Corner Market");
  assert.equal(receipt.date, "2026-08-28");
  assert.equal(receipt.currency, "EUR");
  assert.equal(receipt.total, 9.9);
  assert.equal(receipt.tax, 1.58);
  assert.equal(receipt.items.length, 2);
});

test("validates totals and exports CSV", () => {
  const receipt = parseReceipt(OCR);
  const result = validateReceipt(receipt);
  assert.equal(result.valid, true);
  assert.equal(result.warnings.length, 0);
  assert.match(receiptToCsv(receipt), /Coffee,3.5,9.9,1.58/);
});

test("redacts common personal identifiers", () => {
  const text = "Email me@site.de card 4242 4242 4242 4242";
  assert.equal(redactText(text), "Email [REDACTED_EMAIL] card [REDACTED_CARD]");
});
