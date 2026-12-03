#!/usr/bin/env node
/** Gera arquivo local de licença PrimeUI sem commitar a chave. Configure PRIMEUI_LICENSE no shell/CI. */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

const output = 'src/environments/primeui-license.generated.ts';
let license = process.env.PRIMEUI_LICENSE ?? '';
if (!license && existsSync('.env.local')) {
  const line = readFileSync('.env.local', 'utf8').split(/\r?\n/).find(item => item.startsWith('PRIMEUI_LICENSE='));
  license = line ? line.slice('PRIMEUI_LICENSE='.length).trim() : '';
}
mkdirSync(dirname(output), { recursive: true });
writeFileSync(output, `// Gerado por scripts/write-primeui-license.mjs; não commitar.\nexport const primeUiLicense = ${JSON.stringify(license)};\n`);
