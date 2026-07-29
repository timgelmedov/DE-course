# Design tokens: Figma → код

## Пайплайн

```
Figma Variables
      ↓  (читання через Figma MCP — робить агент)
figma-variables.json      сирий дамп усіх колекцій і режимів
      ↓  npm run tokens:export
tokens.json               W3C DTCG ($value / $type / $extensions)
      ↓  npm run tokens:build
src/styles/tokens.css     :root + [data-theme="dark"] + @media desktop
tailwind.config.js        theme, що посилається на ті самі CSS-змінні
```

Одна команда для всього: `npm run tokens`

## Джерело правди

Джерело правди — **Figma**. `figma-variables.json` — це знімок Figma, `tokens.json`
та все нижче генерується автоматично. Руками редагується тільки `figma-variables.json`
(і то лише коли треба відтворити зміну з Figma без повторного читання через MCP).

Файли `tokens.json`, `src/styles/tokens.css`, `tailwind.config.js` **не редагувати** —
їх перезапише наступний білд.

## Режими Figma

| Колекція | Режими | Куди потрапляє |
|---|---|---|
| Primitives | Mode 1 | `:root` |
| Tokens | Light / Dark | `:root` / `[data-theme="dark"]` |
| Typography | mobile / desktop | `:root` / `@media (min-width: 768px)` |

Основний режим кожної колекції стає `$value`. Решта режимів зберігаються
у `$extensions["com.figma.modes"]`, звідки Style Dictionary будує перекриття.

## Bridge Figma ↔ Tailwind

Кожен колір у `tailwind.config.js` — це посилання на CSS-змінну, а не копія hex:

```js
colors: { "surface-brand": "var(--surface-brand)" }
```

Тому `bg-surface-brand` автоматично реагує на `[data-theme="dark"]` без перебілду
Tailwind, і значення фізично не може розійтися з Figma.

Іменування класів повторює шлях Figma-змінної:

| Figma variable | CSS variable | Tailwind клас |
|---|---|---|
| `surface/brand` | `--surface-brand` | `bg-surface-brand` |
| `text/primary` | `--text-primary` | `text-text-primary` |
| `color/pink/400` | `--color-pink-400` | `bg-pink-400` |
| `spacing/5` | `--spacing-5` | `p-5`, `gap-5` |
| `border/radius-normal` | `--border-radius-normal` | `rounded-normal` |

### Група `brand/*`

`brand/primary` та сусідні токени **не існують у Figma** — це тонкий шар аліасів,
доданий у `scripts/figma-to-dtcg.mjs`, щоб у коді працювали короткі класи:

| Bridge-токен | Посилається на Figma-змінну |
|---|---|
| `brand.primary` | `surface/brand-contrast` |
| `brand.secondary` | `surface/brand-secondary` |
| `brand.subtle` | `surface/brand` |
| `brand.strong` | `surface/brand-heavy-contrast` |

Значення не дублюються — це DTCG-аліаси, тому розійтися з Figma не можуть.
Розходитися може лише **саме зіставлення**. Щоб імена збігалися з Figma 1:1,
у Figma треба створити колекцію змінних `brand/*` — тоді цей шар прибирається,
а `bg-brand-primary` існуватиме по обидва боки під однаковим іменем.

## Коли щось змінилося у Figma

1. Попроси агента перечитати Variables через Figma MCP і оновити `figma-variables.json`.
2. `npm run tokens`
3. Перевір діф: змінилися лише згенеровані файли — значить синхронізація чиста.

Перейменування змінної у Figma міняє **імена** CSS-змінних і Tailwind-класів,
тому після перейменування треба оновити місця використання в коді.
