/**
 * Style Dictionary config.
 *
 * Джерело — tokens.json (W3C DTCG), який генерується з figma-variables.json
 * скриптом scripts/figma-to-dtcg.mjs.
 *
 * Виходи:
 *   src/styles/tokens.css   — :root (Light) + [data-theme="dark"] + @media desktop
 *   tailwind.config.js      — theme, що посилається на ті самі CSS-змінні
 *
 * Запуск: npm run tokens
 */

/** "{color.neutral.1000}" → "var(--color-neutral-1000)" */
function referenceToCssVar(value) {
  if (typeof value !== "string") return value;
  const match = value.match(/^\{(.+)\}$/);
  if (!match) return value;
  return `var(--${match[1].split(".").join("-")})`;
}

/** Дістає режими Figma, збережені конвертером у $extensions */
function figmaModes(token) {
  const ext = token.original?.$extensions ?? token.$extensions;
  return ext?.["com.figma.modes"] ?? null;
}

/** Рядок оголошення CSS-змінної для конкретного режиму */
function modeDeclaration(token, mode) {
  const modes = figmaModes(token);
  if (!modes || !(mode in modes)) return null;
  return `  --${token.name}: ${referenceToCssVar(modes[mode])};`;
}

export default {
  source: ["tokens.json"],

  hooks: {
    formats: {
      /**
       * CSS зі всіма режимами Figma:
       *   :root                  — Light + mobile
       *   [data-theme="dark"]    — перекриття з режиму Dark
       *   @media (min-width:768) — перекриття з режиму desktop
       */
      "css/tokens-themed": ({ dictionary }) => {
        const tokens = dictionary.allTokens;

        const root = tokens.map((t) => {
          const value = referenceToCssVar(t.original.$value);
          return `  --${t.name}: ${value};`;
        });

        const dark = tokens.map((t) => modeDeclaration(t, "Dark")).filter(Boolean);
        const desktop = tokens.map((t) => modeDeclaration(t, "desktop")).filter(Boolean);

        return [
          "/**",
          " * Згенеровано Style Dictionary — не редагувати вручну.",
          " * Джерело: tokens.json ← figma-variables.json ← Figma Variables",
          " */",
          "",
          ":root {",
          ...root,
          "}",
          "",
          '[data-theme="dark"] {',
          ...dark,
          "}",
          "",
          "@media (min-width: 768px) {",
          "  :root {",
          ...desktop.map((line) => "  " + line),
          "  }",
          "}",
          "",
        ].join("\n");
      },

      /**
       * Tailwind config, у якому кожен колір/розмір посилається на CSS-змінну.
       * Завдяки цьому bg-brand-primary автоматично реагує на [data-theme="dark"] —
       * значення живе в одному місці (tokens.css), а не дублюється.
       */
      "tailwind/config": ({ dictionary }) => {
        const colors = {};
        const spacing = {};
        const borderRadius = {};
        const fontSize = {};
        const fontFamily = {};

        for (const token of dictionary.allTokens) {
          const cssVar = `var(--${token.name})`;
          const [group, ...rest] = token.path;
          const key = rest.join("-");

          if (token.$type === "color") {
            // color.pink.400 → pink-400; surface.brand → surface-brand; brand.primary → brand-primary
            colors[group === "color" ? key : token.path.join("-")] = cssVar;
          } else if (group === "spacing") {
            spacing[key] = cssVar;
          } else if (group === "border" && rest[0]?.startsWith("radius")) {
            borderRadius[rest[0].replace("radius-", "")] = cssVar;
          } else if (group === "font" && rest[0] === "size") {
            fontSize[rest[1]] = cssVar;
          } else if (group === "font" && rest[0] === "family") {
            fontFamily[rest[1]] = cssVar;
          }
        }

        const theme = { extend: { colors, spacing, borderRadius, fontSize, fontFamily } };

        return [
          "/**",
          " * Згенеровано Style Dictionary — не редагувати вручну.",
          " * Джерело: tokens.json ← Figma Variables",
          " *",
          " * Кожне значення — посилання на CSS-змінну з src/styles/tokens.css,",
          " * тому теми (data-theme=\"dark\") працюють без перебілду Tailwind.",
          " */",
          "",
          "/** @type {import('tailwindcss').Config} */",
          "export default {",
          '  content: ["./**/*.{html,js,jsx}"],',
          '  darkMode: [\'selector\', \'[data-theme="dark"]\'],',
          `  theme: ${JSON.stringify(theme, null, 2).replace(/\n/g, "\n  ")},`,
          "  plugins: [],",
          "};",
          "",
        ].join("\n");
      },
    },
  },

  platforms: {
    css: {
      // без size/rem — розміри лишаються в px, точно як у Figma
      transforms: ["attribute/cti", "name/kebab", "color/css"],
      buildPath: "src/styles/",
      files: [{ destination: "tokens.css", format: "css/tokens-themed" }],
    },

    tailwind: {
      transforms: ["attribute/cti", "name/kebab", "color/css"],
      buildPath: "./",
      files: [{ destination: "tailwind.config.js", format: "tailwind/config" }],
    },
  },
};
