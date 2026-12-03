// Gramática dos valores de origem aceitos pelo gerador CSS do Koinonia.
const decimal = String.raw`(?:\d+(?:\.\d+)?|\.\d+)`;
const family = /^(?:"[^"\\;{}\r\n]+"|'[^'\\;{}\r\n]+'|-?[a-zA-Z][a-zA-Z0-9 -]*)$/;
const dimension = new RegExp(`^(${decimal})(px|rem)$`);
const offset = new RegExp(`^(-?${decimal})(px|rem)?$`);
const rgb = /^rgb\(\s*(\d+)\s+(\d+)\s+(\d+)\s*\/\s*(\d*\.?\d+)\s*\)$/;
const bezier = new RegExp(`^cubic-bezier\\(\\s*(${decimal})\\s*,\\s*(-?${decimal})\\s*,\\s*(${decimal})\\s*,\\s*(-?${decimal})\\s*\\)$`);
const property = /^--[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
const alias = /^var\((--adb-[a-z0-9]+(?:-[a-z0-9]+)*)\)$/;

function validShadow(value) {
  if (value === 'none') return true;
  return value.split(',').every(layer => {
    const match = layer.trim().match(/^(.*?)\s+(rgb\(.*\))$/);
    if (!match) return false;
    const lengths = match[1].trim().split(/\s+/);
    const color = rgb.exec(match[2]);
    if (!color || color.slice(1, 4).some(channel => Number(channel) > 255) || Number(color[4]) > 1) return false;
    return lengths.length >= 2 && lengths.length <= 4 && lengths.every((length, i) => {
      const parsed = offset.exec(length);
      return parsed && (parsed[2] || Number(parsed[1]) === 0) && (i !== 2 || Number(parsed[1]) >= 0);
    });
  });
}

const positiveRem = new RegExp(`^${decimal}rem$`);
const unitless = new RegExp(`^${decimal}$`);
const duration = new RegExp(`^${decimal}(ms|s)$`);
const sharedFormats = {
  color: value => /^#[\da-f]{6}$/i.test(value),
  fontFamily: value => value.split(',').every(name => family.test(name.trim())),
  fontSize: value => positiveRem.test(value) && parseFloat(value) > 0,
  fontWeight: value => unitless.test(value) && Number(value) >= 1 && Number(value) <= 1000,
  lineHeight: value => unitless.test(value) && Number(value) > 0,
  length: value => value === '0' || dimension.test(value),
  shadow: validShadow,
  duration: value => duration.test(value),
  easing: value => {
    if (['linear', 'ease', 'ease-in', 'ease-out', 'ease-in-out'].includes(value)) return true;
    const points = bezier.exec(value);
    return points && Number(points[1]) <= 1 && Number(points[3]) <= 1;
  },
  zIndex: value => /^-?\d+$/.test(value) && Number.isSafeInteger(Number(value)),
};

function object(value, label) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error(`${label} deve ser um objeto JSON.`);
  }
}

function exactKeys(actual, expected, label) {
  object(actual, label);
  const wanted = new Set(expected);
  for (const name of wanted) {
    if (!Object.hasOwn(actual, name)) throw new Error(`${label}: falta ${name}.`);
  }
  for (const name of Object.keys(actual)) {
    if (!wanted.has(name)) throw new Error(`${label}: chave fora do contrato: ${name}.`);
  }
}

function validateManifest(groups, used, label) {
  for (const [group, names] of Object.entries(groups)) {
    if (!Array.isArray(names) || names.length === 0) throw new Error(`${label}.${group} deve listar tokens.`);
    for (const name of names) {
      if (typeof name !== 'string' || !property.test(name)) throw new Error(`${label}.${group}: propriedade CSS inválida: ${name}.`);
      if (used.has(name)) throw new Error(`Contrato: token duplicado: ${name}.`);
      used.add(name);
    }
  }
}

function luminance(hex) {
  const [r, g, b] = hex.slice(1).match(/../g).map(pair => {
    const srgb = parseInt(pair, 16) / 255;
    return srgb <= 0.04045 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

// Somente pares usados para transmitir informação. Divisores decorativos ficam fora.
const contrastPairs = [
  ['text-primary', 'surface-canvas', 4.5],
  ['text-primary', 'surface-muted', 4.5],
  ['text-secondary', 'surface-canvas', 4.5],
  ['text-secondary', 'surface-muted', 4.5],
  ['text-inverse', 'brand-primary', 4.5],
  ['text-inverse', 'brand-primary-strong', 4.5],
  ['text-inverse', 'surface-inverse', 4.5],
  ['text-on-accent', 'brand-accent', 4.5],
  ['text-on-accent', 'brand-action-warm', 4.5],
  ['text-on-accent', 'status-warning', 4.5],
  ['status-info', 'surface-canvas', 4.5],
  ['status-danger', 'surface-canvas', 4.5],
  ['status-success', 'surface-canvas', 3],
  ['focus-ring', 'surface-canvas', 3],
  ['focus-ring', 'surface-muted', 3],
];

function validateThemeAliases(contract, shared, theme, label) {
  exactKeys(theme, contract.themes.colorAlias, label);
  const primitives = new Set(contract.shared.color);
  const luminances = new Map();
  for (const [name, value] of Object.entries(theme)) {
    if (!name.startsWith('--color-') || name === '--color-primary') {
      throw new Error(`${name}: use o prefixo --color- e reserve a chave portátil primary para --color-brand-primary.`);
    }
    const source = typeof value === 'string' && alias.exec(value)?.[1];
    if (!primitives.has(source)) throw new Error(`${name}: esperado var(--adb-…) ligado a um primitivo de cor. Recebido ${JSON.stringify(value)}.`);
    luminances.set(name, luminance(shared[source]));
  }
  for (const [foreground, background, minimum] of contrastPairs) {
    const names = [`--color-${foreground}`, `--color-${background}`];
    const levels = names.map(name => {
      if (!luminances.has(name)) throw new Error(`${label}: par de contraste exige ${name}.`);
      return luminances.get(name);
    });
    const ratio = (Math.max(...levels) + 0.05) / (Math.min(...levels) + 0.05);
    if (ratio < minimum) throw new Error(`${label} — contraste ${names.join(' / ')}: ${ratio.toFixed(2)}:1, mínimo ${minimum}:1.`);
  }
}

export function validateTokens(contract, shared, light, dark = null) {
  exactKeys(contract, ['shared', 'themes'], 'Contrato');
  exactKeys(contract.shared, Object.keys(sharedFormats), 'Contrato shared');
  exactKeys(contract.themes, ['colorAlias'], 'Contrato themes');
  const used = new Set();
  validateManifest(contract.shared, used, 'Contrato shared');
  exactKeys(shared, used, 'Tokens compartilhados');
  validateManifest(contract.themes, used, 'Contrato themes');

  for (const [group, names] of Object.entries(contract.shared)) {
    for (const name of names) {
      const value = shared[name];
      if (typeof value !== 'string' || value !== value.trim() || !sharedFormats[group](value)) {
        throw new Error(`${name}: valor inválido para ${group}: ${JSON.stringify(value)}.`);
      }
    }
  }

  validateThemeAliases(contract, shared, light, 'Tema claro');
  if (dark !== null) validateThemeAliases(contract, shared, dark, 'Tema escuro');
}
