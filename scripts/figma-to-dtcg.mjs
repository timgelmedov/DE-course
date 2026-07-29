/**
 * figma-variables.json  →  tokens.json (W3C DTCG)
 *
 * Вхід:  figma-variables.json — сирий дамп Figma Variables (усі колекції та режими).
 * Вихід: tokens.json — DTCG-формат із $value / $type.
 *
 * Режими: перший режим колекції (Light / mobile / Mode 1) стає основним $value.
 * Решта режимів зберігаються у $extensions["com.figma.modes"] — звідти
 * Style Dictionary будує dark-тему та desktop-типографіку.
 *
 * Запуск: npm run tokens:export
 */

import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const IN = join(root, "figma-variables.json");
const OUT = join(root, "tokens.json");

/** "line height" → "lineHeight"; решта сегментів лишаються як у Figma */
const normalizeSegment = (s) =>
  s.replace(/\s+(.)/g, (_, ch) => ch.toUpperCase());

/** "color/pink/400" → ["color", "pink", "400"] */
const toPath = (figmaName) => figmaName.split("/").map(normalizeSegment);

/** "color/pink/400" → "{color.pink.400}" — DTCG-посилання */
const toReference = (figmaName) => `{${toPath(figmaName).join(".")}}`;

/** Визначає DTCG $type за іменем та типом Figma-змінної */
function dtcgType(figmaName, figmaType) {
  if (figmaType === "COLOR") return "color";
  if (figmaType === "STRING") {
    if (figmaName.startsWith("font/family")) return "fontFamily";
    if (figmaName.startsWith("font/weight")) return "fontWeight";
    return "string";
  }
  // FLOAT: spacing, radius, font size, line height — усе це розміри
  return "dimension";
}

/** Приводить сире значення Figma до DTCG-значення */
function dtcgValue(raw, type) {
  if (raw && typeof raw === "object" && "alias" in raw) return toReference(raw.alias);
  if (type === "dimension") return `${raw}px`;
  return raw;
}

/** Кладе токен у вкладену структуру за шляхом */
function setDeep(tree, path, token) {
  let node = tree;
  for (const segment of path.slice(0, -1)) {
    node[segment] ??= {};
    node = node[segment];
  }
  node[path.at(-1)] = token;
}

const collections = JSON.parse(readFileSync(IN, "utf8"));
const tokens = {};

for (const collection of collections) {
  const [defaultMode, ...otherModes] = collection.modes;

  for (const variable of collection.variables) {
    const path = toPath(variable.name);
    const type = dtcgType(variable.name, variable.type);

    const token = {
      $type: type,
      $value: dtcgValue(variable.values[defaultMode], type),
    };

    // режими, що відрізняються від основного, — у $extensions
    const modes = {};
    for (const mode of otherModes) {
      const value = dtcgValue(variable.values[mode], type);
      if (value !== token.$value) modes[mode] = value;
    }
    if (Object.keys(modes).length > 0) {
      token.$extensions = { "com.figma.modes": modes };
    }

    token.$description = `Figma: ${collection.collection} → ${variable.name}`;
    setDeep(tokens, path, token);
  }
}

/**
 * Bridge-шар для Tailwind.
 *
 * Ці токени НЕ існують у Figma під такими іменами — це посилання на
 * реальні Figma-токени, щоб у коді працювали короткі класи (bg-brand-primary).
 * Значення не можуть розійтися з Figma, бо це DTCG-аліаси, а не копії hex.
 *
 * Щоб імена збігалися 1:1 з Figma, у Figma треба створити змінні brand/*.
 */
tokens.brand = {
  $type: "color",
  primary: {
    $value: "{surface.brand-contrast}",
    $description: "Bridge → Figma: Tokens → surface/brand-contrast",
  },
  secondary: {
    $value: "{surface.brand-secondary}",
    $description: "Bridge → Figma: Tokens → surface/brand-secondary",
  },
  subtle: {
    $value: "{surface.brand}",
    $description: "Bridge → Figma: Tokens → surface/brand",
  },
  strong: {
    $value: "{surface.brand-heavy-contrast}",
    $description: "Bridge → Figma: Tokens → surface/brand-heavy-contrast",
  },
};

writeFileSync(OUT, JSON.stringify(tokens, null, 2) + "\n", "utf8");

const count = collections.reduce((n, c) => n + c.variables.length, 0);
console.log(`✔︎ tokens.json — ${count} Figma-змінних + 4 bridge-токени`);
