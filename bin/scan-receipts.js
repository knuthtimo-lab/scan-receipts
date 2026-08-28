#!/usr/bin/env node

import { readFile, writeFile } from "node:fs/promises";
import { basename } from "node:path";
import process from "node:process";
import {
  parseReceipt,
  receiptToCsv,
  redactText,
  validateReceipt,
} from "../src/index.js";

const HELP = `scan-receipts — local receipt OCR utilities

Usage:
  scan-receipts parse <file> [--out receipt.json]
  scan-receipts validate <file>
  scan-receipts to-csv <file> [--out receipt.csv]
  scan-receipts redact <file> [--out redacted.txt]

Input for parse/redact is plain OCR text. validate/to-csv accept JSON created
by parse. Use "-" as the file name to read from stdin.

Options:
  -o, --out <file>  Write output to a file
  --pretty           Pretty-print JSON output
  -h, --help         Show this help
  -v, --version      Show the version`;

function optionValue(args, longName, shortName) {
  const index = args.findIndex((arg) => arg === longName || arg === shortName);
  return index >= 0 ? args[index + 1] : undefined;
}

async function readInput(file) {
  if (!file || file === "-") {
    const chunks = [];
    for await (const chunk of process.stdin) chunks.push(chunk);
    return Buffer.concat(chunks).toString("utf8");
  }
  return readFile(file, "utf8");
}

async function emit(value, outputFile) {
  const text = value.endsWith("\n") ? value : `${value}\n`;
  if (outputFile) {
    await writeFile(outputFile, text, "utf8");
    process.stderr.write(`Wrote ${outputFile}\n`);
    return;
  }
  process.stdout.write(text);
}

async function main() {
  const args = process.argv.slice(2);
  if (args.includes("--help") || args.includes("-h") || args.length === 0) {
    process.stdout.write(`${HELP}\n`);
    return;
  }
  if (args.includes("--version") || args.includes("-v")) {
    process.stdout.write("1.0.0\n");
    return;
  }

  const [command, file] = args;
  const outputFile = optionValue(args, "--out", "-o");
  const input = await readInput(file);

  if (command === "parse") {
    const parsed = parseReceipt(input, file && file !== "-" ? basename(file) : undefined);
    await emit(JSON.stringify(parsed, null, args.includes("--pretty") ? 2 : 0), outputFile);
    return;
  }

  if (command === "redact") {
    await emit(redactText(input), outputFile);
    return;
  }

  let receipt;
  try {
    receipt = JSON.parse(input);
  } catch {
    throw new Error(`${command} expects a JSON file created by the parse command`);
  }

  if (command === "validate") {
    const result = validateReceipt(receipt);
    await emit(JSON.stringify(result, null, 2), outputFile);
    if (!result.valid) process.exitCode = 1;
    return;
  }

  if (command === "to-csv") {
    await emit(receiptToCsv(receipt), outputFile);
    return;
  }

  throw new Error(`Unknown command: ${command}`);
}

main().catch((error) => {
  process.stderr.write(`Error: ${error.message}\n`);
  process.exitCode = 1;
});
