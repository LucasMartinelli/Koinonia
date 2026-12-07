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
  if (/transition\s*:\s*all\b/.test(text)) errors.push(`${rel}: transition: all proibido; liste propriedades e use tokens de motion`);
  for (const match of text.matchAll(/@keyframes\s+([a-zA-Z][\w-]*)/g)) {
    if (!match[1].startsWith('ko-')) errors.push(`${rel}: keyframes fora da biblioteca compartilhada (${match[1]}); use prefixo ko- em styles.scss`);
  }
}

// Tokens mortos: var(--x) referenciado mas nunca definido degradava silenciosamente
// para valor herdado — painéis sem borda/fundo, tipografia fora de escala (27 casos em dez/2026).
const definedTokens = new Set();
for (const source of [join(ROOT, '..', '..', 'design-system', 'exports', 'tokens.core.css'), join(SRC, 'styles.scss')]) {
  try {
    for (const match of readFileSync(source, 'utf8').matchAll(/(--[a-z0-9-]+)\s*:/gi)) definedTokens.add(match[1]);
  } catch { /* fonte ausente: cobertura parcial */ }
}
for (const file of walk(SRC)) {
  const rel = relative(ROOT, file);
  for (const match of readFileSync(file, 'utf8').matchAll(/var\((--[a-z0-9-]+)/g)) {
    if (!definedTokens.has(match[1])) errors.push(`${rel}: token inexistente var(${match[1]}) — use um alias definido em tokens.core.css/styles.scss`);
  }
}

if (errors.length) {
  console.error(`Convenções de UI: ${errors.length} problema(s)`);
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}
console.log('Convenções de UI ok');
