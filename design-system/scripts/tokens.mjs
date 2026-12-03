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

function renderCss(shared, light, dark) {
  const declarations = (values) => Object.entries(values)
    .map(([key, value]) => `  ${key}: ${value};`).join("\n");
  let out = `/* ${header} */\n:root {\n  color-scheme: light;\n${declarations(shared)}\n\n${declarations(light)}\n}\n`;
  if (dark) {
    // Tema escuro opt-in: nenhum app muda até declarar data-theme="dark" na raiz.
    out += `\n:root[data-theme="dark"] {\n  color-scheme: dark;\n${declarations(dark)}\n}\n`;
  }
  return out;
}

function renderTypeScript(shared, lightValues, darkValues) {
  const literal = JSON.stringify(darkValues ? { shared, light: lightValues, dark: darkValues } : { shared, light: lightValues }, null, 2);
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

// --- Exportação Dart ---

function dartCamel(name) {
  return name.split("-").map((part, index) =>
    index === 0 ? part : part[0].toUpperCase() + part.slice(1),
  ).join("");
}

function dartHexColor(hex) {
  return `0xFF${hex.slice(1).toUpperCase()}`;
}

function dartDimension(value) {
  const match = value.match(/^(\d+(?:\.\d+)?|\.\d+)(px|rem)$/);
  if (!match) throw new Error(`Dimensão não suportada na exportação Dart: ${value}`);
  const amount = parseFloat(match[1]) * (match[2] === "rem" ? 16 : 1);
  return `${Number.isInteger(amount) ? amount.toFixed(1) : amount}`;
}

function dartShadowLayer(layer) {
  const match = layer.trim().match(/^(.*?)\s+(rgb\(.*\))$/);
  if (!match) throw new Error(`Sombra não suportada na exportação Dart: ${layer}`);
  const lengths = match[1].trim().split(/\s+/).map((part) => parseFloat(part));
  const [dx, dy, blur, spread = 0] = lengths;
  const colorMatch = match[2].match(/^rgb\(\s*(\d+)\s+(\d+)\s+(\d+)\s*\/\s*(\d*\.?\d+)\s*\)$/);
  if (!colorMatch) throw new Error(`Cor de sombra não suportada na exportação Dart: ${layer}`);
  const [r, g, b] = colorMatch.slice(1, 4).map((channel) => parseInt(channel, 10));
  const alpha = Math.round(parseFloat(colorMatch[4]) * 255);
  const argb = ((alpha << 24) | (r << 16) | (g << 8) | b) >>> 0;
  const fields = [
    `dx: ${dx.toFixed(1)}`, `dy: ${dy.toFixed(1)}`, `blur: ${blur.toFixed(1)}`,
    `spread: ${spread.toFixed(1)}`, `color: 0x${argb.toString(16).toUpperCase().padStart(8, "0")}`,
  ];
  return `KdsShadowLayer(${fields.join(", ")})`;
}

function dartBezier(value) {
  const match = value.match(/^cubic-bezier\(\s*([\d.]+)\s*,\s*(-?[\d.]+)\s*,\s*([\d.]+)\s*,\s*(-?[\d.]+)\s*\)$/);
  if (!match) throw new Error(`Curva não suportada na exportação Dart: ${value}`);
  const points = match.slice(1, 5).map((point) => {
    const amount = parseFloat(point);
    return Number.isInteger(amount) ? amount.toFixed(1) : `${amount}`;
  });
  return `[${points.join(", ")}]`;
}

function dartDurationMs(value) {
  const match = value.match(/^(\d+(?:\.\d+)?)(ms|s)$/);
  if (!match) throw new Error(`Duração não suportada na exportação Dart: ${value}`);
  return `${Math.round(parseFloat(match[1]) * (match[2] === "s" ? 1000 : 1))}`;
}

function firstFontFamily(value) {
  const first = value.split(",")[0].trim();
  return first.replace(/^["']|["']$/g, "");
}

function dartConst(name, value, comment) {
  return `  static const ${name} = ${value};${comment ? ` // ${comment}` : ""}`;
}

// Gera valores Dart puros (sem import de Flutter) a partir dos tokens compartilhados
// e dos aliases semânticos já resolvidos. Primitivos --adb-* não são exportados:
// componentes do núcleo consomem apenas os aliases do tema.
function dartPascal(name) {
  const camelName = dartCamel(name);
  return camelName[0].toUpperCase() + camelName.slice(1);
}

function renderDart(shared, lightValues, darkValues) {
  const lines = [
    `// ${header} Não editar.`,
    "//",
    "// Conversões: rem × 16 = px CSS; px CSS → logical pixels do Flutter;",
    "// cores em ARGB hexadecimal; durações em milissegundos inteiros.",
    "// Primitivos --adb-* não são exportados: componentes do núcleo",
    "// consomem apenas os aliases semânticos resolvidos do tema.",
    "",
  ];
  const section = (doc, className, entries) => {
    lines.push(`/// ${doc}`, `abstract final class ${className} {`);
    for (const [name, value, comment] of entries) {
      lines.push(dartConst(name, value, comment));
    }
    lines.push("}", "");
  };
  const byPrefix = (prefix) => Object.keys(shared).filter((key) => key.startsWith(prefix));

  section(
    "Aliases semânticos de cor do tema claro, resolvidos em ARGB.",
    "KdsColorValues",
    Object.entries(lightValues).map(([name, hex]) => [
      dartCamel(name.slice("--color-".length)), dartHexColor(hex), name,
    ]),
  );
  if (darkValues) {
    section(
      "Aliases semânticos de cor do tema escuro, resolvidos em ARGB.",
      "KdsDarkColorValues",
      Object.entries(darkValues).map(([name, hex]) => [
        dartCamel(name.slice("--color-".length)), dartHexColor(hex), name,
      ]),
    );
  }
  section(
    "Tipografia. Tamanhos em logical pixels (rem × 16), pesos na escala CSS.",
    "KdsTypographyValues",
    [
      ...byPrefix("--font-family-").map((name) => [
        `fontFamily${dartPascal(name.slice("--font-family-".length))}`, JSON.stringify(firstFontFamily(shared[name])), name,
      ]),
      ...byPrefix("--font-size-").map((name) => [
        `fontSize${dartPascal(name.slice("--font-size-".length))}`, dartDimension(shared[name]), name,
      ]),
      ...byPrefix("--font-weight-").map((name) => [
        `fontWeight${dartPascal(name.slice("--font-weight-".length))}`, shared[name], name,
      ]),
      ...byPrefix("--line-height-").map((name) => [
        `lineHeight${dartPascal(name.slice("--line-height-".length))}`,
        Number.isInteger(parseFloat(shared[name])) ? parseFloat(shared[name]).toFixed(1) : `${parseFloat(shared[name])}`,
        name,
      ]),
    ],
  );
  section(
    "Espaçamento em logical pixels.",
    "KdsSpacingValues",
    byPrefix("--space-").map((name) => {
      const suffix = name.slice("--space-".length);
      return [/^\d/.test(suffix) ? `s${suffix}` : dartCamel(suffix), dartDimension(shared[name]), name];
    }),
  );
  section(
    "Raios de borda em logical pixels.",
    "KdsRadiusValues",
    byPrefix("--radius-").map((name) => [
      dartCamel(name.slice("--radius-".length)), dartDimension(shared[name]), name,
    ]),
  );
  section(
    "Limites de layout em logical pixels.",
    "KdsLayoutValues",
    byPrefix("--layout-").map((name) => [
      dartCamel(name.slice("--layout-".length)), dartDimension(shared[name]), name,
    ]),
  );
  section(
    "Movimento: durações em ms inteiros e curvas cubic-bezier como [x1, y1, x2, y2].",
    "KdsMotionValues",
    [
      ...byPrefix("--motion-duration-").map((name) => [
        dartCamel(name.slice("--motion-".length)), dartDurationMs(shared[name]), name,
      ]),
      ...byPrefix("--motion-ease-").map((name) => [
        dartCamel(name.slice("--motion-".length)), dartBezier(shared[name]), name,
      ]),
    ],
  );
  lines.push(
    "/// Uma camada de sombra convertida de box-shadow CSS.",
    "/// dx/dy/blur/spread em logical pixels; color em ARGB hexadecimal.",
    "final class KdsShadowLayer {",
    "  const KdsShadowLayer({",
    "    required this.dx,",
    "    required this.dy,",
    "    required this.blur,",
    "    required this.spread,",
    "    required this.color,",
    "  });",
    "",
    "  final double dx;",
    "  final double dy;",
    "  final double blur;",
    "  final double spread;",
    "  final int color;",
    "}",
    "",
    "/// Sombras estruturais. Cartões e botões ficam planos em repouso;",
    "/// ver DESIGN.md, seção Elevation & Depth.",
    "abstract final class KdsShadowValues {",
  );
  for (const name of byPrefix("--shadow-")) {
    const dartName = dartCamel(name.slice("--shadow-".length));
    if (shared[name] === "none") {
      lines.push(`  static const ${dartName} = <KdsShadowLayer>[]; // ${name}`);
      continue;
    }
    lines.push(`  static const ${dartName} = [ // ${name}`);
    for (const layer of shared[name].split(",")) {
      lines.push(`    ${dartShadowLayer(layer)},`);
    }
    lines.push("  ];");
  }
  lines.push("}", "");
  return lines.join("\n");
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
  const darkSource = await readIfPresent(new URL("themes/tokens.dark.json", packageRoot));
  const dark = darkSource === null ? null : JSON.parse(darkSource);
  validateTokens(contract, shared, light, dark);
  console.log(`Contrato válido. ${Object.keys(shared).length} tokens compartilhados e ${Object.keys(light).length} papéis no tema claro${dark ? `, ${Object.keys(dark).length} no escuro` : ""}.`);
  if (mode === "validate") return;

  // References are validated as exact var(--primitive) aliases by validateTokens.
  const resolveAliases = (theme) => Object.fromEntries(Object.entries(theme).map(([name, alias]) => [
    name, shared[alias.slice(4, -1)],
  ]));
  const lightValues = resolveAliases(light);
  const darkValues = dark === null ? null : resolveAliases(dark);
  const guide = await readFile(guidePath, "utf8");
  const dart = renderDart(shared, lightValues, darkValues);
  const outputs = [
    [new URL("exports/tokens.core.css", packageRoot), renderCss(shared, light, dark)],
    [new URL("exports/tokens.ts", packageRoot), renderTypeScript(shared, lightValues, darkValues)],
    [new URL("exports/tokens.dart", packageRoot), dart],
    // Cópia de consumo do pacote kds: Dart não importa fora do boundary de pacote,
    // então o app Flutter recebe a mesma geração dentro do próprio pacote.
    [new URL("../projects/mobile/packages/kds/lib/src/gen/kds_tokens.g.dart", packageRoot), dart],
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
