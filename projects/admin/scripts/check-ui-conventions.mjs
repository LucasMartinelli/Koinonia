#!/usr/bin/env node
/** Convenções de UI do admin Koinonia: bloqueia p-button cru, hex hardcoded e overrides .p-* com !important. */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = process.cwd();
const SRC = join(ROOT, 'src');
const errors = [];

function walk(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walk(full, out);
    else if (/\.(ts|html|scss)$/.test(entry) && !entry.endsWith('.spec.ts')) out.push(full);
  }
  return out;
}

for (const file of walk(SRC)) {
  const rel = relative(ROOT, file);
  const text = readFileSync(file, 'utf8');
  const isKoButton = rel.includes('ko-button');
  if (!isKoButton && /<p-button\b|\spButton\b/.test(text)) errors.push(`${rel}: use <ko-button> em vez de p-button/pButton`);
  if (/#[0-9a-fA-F]{3,8}\b/.test(text) && file.endsWith('.scss')) errors.push(`${rel}: hex hardcoded; use tokens --color-*`);
  if (/::ng-deep/.test(text)) errors.push(`${rel}: ::ng-deep proibido; use tokens/wrappers`);
  if (/\.p-[a-z][\s\S]{0,240}!important/.test(text)) errors.push(`${rel}: !important em seletor PrimeNG proibido`);
}

if (errors.length) {
  console.error(`Convenções de UI: ${errors.length} problema(s)`);
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}
console.log('Convenções de UI ok');
