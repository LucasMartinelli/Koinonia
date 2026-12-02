import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";
import { validateTokens } from "./validate-tokens.mjs";

const packageRoot = new URL("../", import.meta.url);
const guidePath = new URL("../DESIGN.md", packageRoot);
const header = "Gerado por npm run tokens:generate a partir de design-system/themes.";
const begin = "# Início dos valores gerados por tokens:generate";
const end = "# Fim dos valores gerados por tokens:generate";

async function readJson(relativePath) {
  const source = await readFile(new URL(relativePath, packageRoot), "utf8");
  return JSON.parse(source);
}

function renderCss(shared, light) {
  const declarations = (values) => Object.entries(values)
    .map(([key, value]) => `  ${key}: ${value};`).join("\n");
  return `/* ${header} */\n:root {\n  color-scheme: light;\n${declarations(shared)}\n\n${declarations(light)}\n}\n`;
}

function renderTypeScript(shared, lightValues) {
  const literal = JSON.stringify({ shared, light: lightValues }, null, 2);
  return [
    `// ${header}`,
    `export const tokens = ${literal} as const;`,
    "",
    "export type TokenName = keyof typeof tokens.shared | keyof typeof tokens.light;",
    "",
    "export function cssVar(name: TokenName) {",
    '  return `var(${name})` as const;',
    "}",
    "",
  ].join("\n");
}

function renderGuideTokens(shared, lightValues) {
  // DESIGN.md groups have different names than the CSS contract.
  const value = (name) => {
    if (!Object.hasOwn(shared, name)) throw new Error(`Token ausente para o guia: ${name}`);
    return shared[name];
  };
  const simpleGroup = (prefix) => Object.entries(shared)
    .filter(([name]) => name.startsWith(prefix))
    .map(([name, raw]) => `  ${JSON.stringify(name.slice(prefix.length))}: ${raw}`);
  const lines = [begin, "colors:"];
  for (const [name, color] of Object.entries(lightValues)) {
    const role = name === "--color-brand-primary" ? "primary" : name.slice("--color-".length);
    lines.push(`  ${role}: "${color}"`);
  }
  lines.push("typography:");
  for (const [role, size] of Object.entries({
    display: "display-lg", title: "title-md", body: "body-md", label: "label-md",
  })) {
    const family = role === "body" ? "body" : "display";
    lines.push(
      `  ${role}:`,
      `    fontFamily: ${JSON.stringify(value(`--font-family-${family}`))}`,
      `    fontSize: ${value(`--font-size-${size}`)}`,
      `    fontWeight: ${value(`--font-weight-${role}`)}`,
    );
    if (role !== "label") lines.push(`    lineHeight: ${value(`--line-height-${role}`)}`);
  }
  lines.push("rounded:", ...simpleGroup("--radius-"), "spacing:", ...simpleGroup("--space-"));
  lines.push(end);
  return lines.join("\n");
}

function updateGuide(source, generated) {
  const lines = source.split("\n");
  const first = lines.indexOf(begin);
  const last = lines.indexOf(end);
  const frontmatterEnd = lines.indexOf("---", 1);
  if (lines[0] !== "---" || first < 1 || last <= first || last >= frontmatterEnd
      || lines.lastIndexOf(begin) !== first || lines.lastIndexOf(end) !== last) {
    throw new Error("Verifique os delimitadores do bloco de tokens no YAML de DESIGN.md.");
  }
  lines.splice(first, last - first + 1, generated);
  return lines.join("\n");
}

async function readIfPresent(path) {
  try {
    return await readFile(path, "utf8");
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw error;
  }
}

async function replaceFile(path, contents) {
  const temp = fileURLToPath(path) + "." + randomUUID() + ".tmp";
  try {
    await writeFile(temp, contents, { flag: "wx" });
    await rename(temp, path);
  } finally {
    await rm(temp, { force: true });
  }
}

async function run(mode) {
  if (!["validate", "generate", "check"].includes(mode)) {
    throw new Error("Use tokens.mjs validate, generate ou check.");
  }
  const [contract, shared, light] = await Promise.all([
    readJson("tokens.contract.json"), readJson("themes/tokens.shared.json"), readJson("themes/tokens.light.json"),
  ]);
  validateTokens(contract, shared, light);
  console.log(`Contrato válido. ${Object.keys(shared).length} tokens compartilhados e ${Object.keys(light).length} papéis no tema claro.`);
  if (mode === "validate") return;

  // References are validated as exact var(--primitive) aliases by validateTokens.
  const lightValues = Object.fromEntries(Object.entries(light).map(([name, alias]) => [
    name, shared[alias.slice(4, -1)],
  ]));
  const guide = await readFile(guidePath, "utf8");
  const outputs = [
    [new URL("exports/tokens.core.css", packageRoot), renderCss(shared, light)],
    [new URL("exports/tokens.ts", packageRoot), renderTypeScript(shared, lightValues)],
    [guidePath, updateGuide(guide, renderGuideTokens(shared, lightValues))],
  ];
  const stale = [];
  for (const [path, contents] of outputs) {
    const actual = path.href === guidePath.href ? guide : await readIfPresent(path);
    if (actual !== contents) stale.push([path, contents]);
  }
  if (mode === "check" && stale.length) {
    const names = stale.map(([path]) => fileURLToPath(path)).join("\n");
    throw new Error(`Artefatos ausentes ou desatualizados. Execute npm run tokens:generate.\n${names}`);
  }
  if (mode === "generate" && stale.length) {
    await mkdir(new URL("exports/", packageRoot), { recursive: true });
    for (const [path, contents] of stale) await replaceFile(path, contents);
  }
  console.log("CSS, TypeScript e valores do DESIGN.md sincronizados.");
}

run(process.argv[2]).catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
