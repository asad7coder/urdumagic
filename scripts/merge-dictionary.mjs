#!/usr/bin/env node
/**
 * UrduMagic Dictionary Validation & Bulk-Merge CLI
 *
 * Usage:
 *   node scripts/merge-dictionary.mjs <input1.json> [input2.json ...] [--dry-run] [--overwrite]
 *
 * Validates that every entry has:
 *   - a non-empty English key (normalized to lowercase + trimmed)
 *   - a non-empty Urdu value containing Arabic/Urdu Unicode characters (\u0600-\u06FF)
 *   - no Latin letters or "[?]" placeholders in the Urdu value
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DICT_PATH = path.resolve(__dirname, '../src/data/english-urdu-dictionary-flat.json');

const URDU_CHAR_RE = /[\u0600-\u06FF]/;
const LATIN_CHAR_RE = /[a-zA-Z]/;

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const overwrite = args.includes('--overwrite');
const inputFiles = args.filter((a) => !a.startsWith('--'));

if (inputFiles.length === 0) {
  console.error('Usage: node scripts/merge-dictionary.mjs <input.json> [...] [--dry-run] [--overwrite]');
  process.exit(1);
}

const existing = JSON.parse(fs.readFileSync(DICT_PATH, 'utf8'));
let added = 0;
let updated = 0;
let skipped = 0;
const rejected = [];

for (const file of inputFiles) {
  const resolved = path.resolve(process.cwd(), file);
  const raw = JSON.parse(fs.readFileSync(resolved, 'utf8'));

  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
    console.error(`Skipping ${file}: expected a flat JSON object { "english": "urdu" }.`);
    continue;
  }

  for (const [rawKey, rawVal] of Object.entries(raw)) {
    const key = String(rawKey).toLowerCase().trim();
    const val = typeof rawVal === 'string' ? rawVal.trim() : '';

    if (!key || !val) {
      rejected.push({ key: rawKey, reason: 'empty key or value' });
      continue;
    }
    if (!URDU_CHAR_RE.test(val)) {
      rejected.push({ key, reason: 'missing Urdu script characters' });
      continue;
    }
    if (LATIN_CHAR_RE.test(val) || val.includes('[?]')) {
      rejected.push({ key, reason: 'contains Latin letters or [?]' });
      continue;
    }

    if (Object.prototype.hasOwnProperty.call(existing, key)) {
      if (overwrite && existing[key] !== val) {
        existing[key] = val;
        updated++;
      } else {
        skipped++;
      }
    } else {
      existing[key] = val;
      added++;
    }
  }
}

console.log(`Dictionary summary:`);
console.log(`  Existing total : ${Object.keys(existing).length - added}`);
console.log(`  Added          : ${added}`);
console.log(`  Updated        : ${updated}`);
console.log(`  Skipped        : ${skipped}`);
console.log(`  Rejected       : ${rejected.length}`);

if (rejected.length > 0) {
  console.log('Sample rejected entries:', rejected.slice(0, 10));
}

if (!dryRun && (added > 0 || updated > 0)) {
  fs.writeFileSync(DICT_PATH, JSON.stringify(existing, null, 2) + '\n', 'utf8');
  console.log(`Wrote ${Object.keys(existing).length} entries to ${DICT_PATH}`);
} else if (dryRun) {
  console.log('Dry run — no files modified.');
}
