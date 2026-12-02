# @andresclua/color-letters

**Website, examples and API: [colorletters.js.org](https://colorletters.js.org)**

Splits text into letters (or words) with [Splitting.js](https://splitting.js.org/guide.html#chars), adds a class to each one and sets CSS variables for color. It paints nothing by itself: your CSS, or an animation library, makes the effect. About 1.3 kB gzipped plus Splitting.

## Install

```bash
npm i @andresclua/color-letters
```

## Use

```html
<h1 data-color-letters>Hover every letter</h1>
```

```js
import ColorLetters from '@andresclua/color-letters';

const letters = new ColorLetters({
  element: '[data-color-letters]', // selector, Element, NodeList or array
  color: '#ff4d6d',                // sets --color-letters on each element
  colors: ['#ff4d6d', '#ffd166'],  // optional palette, --char-color on each letter
});

letters.setColor('tomato');
letters.destroy(); // restores the original HTML
```

```css
.c--char { transition: color 1s; }
.c--char:hover { color: var(--color-letters); transition: none; }
```

## Options

| Option | Default | Description |
| --- | --- | --- |
| `element` | `'[data-color-letters]'` | Selector (every match), Element, NodeList or array. Nothing matched: nothing happens. |
| `color` | none | Any CSS color, set as `--color-letters` on each element. |
| `charClass` | `'c--char'` | Class added to every unit (one class, no spaces). |
| `by` | `'chars'` | `'chars'` or `'words'`: which spans get the class and palette colors. |
| `colors` | none | Palette; each unit gets `--char-color`, cycling in order. An empty array is ignored. |
| `random` | `false` | With `colors`, a random palette color per unit. |
| `ariaLabel` | `true` | Adds a visually hidden copy of the text and hides the split spans from screen readers, so the text is read once. Skipped when the element contains links, buttons or inputs. |

## Properties and methods

| Member | Description |
| --- | --- |
| `elements` | The split elements. |
| `items` | The spans that got `charClass` (letters, or words with `by: 'words'`). |
| `chars` / `words` | Every letter / word span. |
| `setColor(color)` | Updates `--color-letters` on every element. |
| `destroy()` | Restores the original HTML and removes the classes and variables it added. A new instance on the same element splits again. |

A second instance on an element that is already split replaces the first one.

## CSS variables

| Variable | Set on | Set by |
| --- | --- | --- |
| `--color-letters` | element | `color`, `setColor()` |
| `--char-color` | each unit | `colors` |
| `--char-index`, `--word-index` | each letter / word | Splitting |
| `--char-total`, `--word-total` | element | Splitting |

## Recipes

The [examples page](https://colorletters.js.org/examples.html) has eleven of them with live controls. Three to start:

```css
/* wave */
.c--char { display: inline-block; animation: wave 2s infinite; animation-delay: calc(var(--char-index) * 80ms); }
@keyframes wave { 50% { color: var(--color-letters); translate: 0 -0.2em; } }

/* palette (colors option) */
.c--char { color: var(--char-color); }

/* gradient by position, no palette */
.c--char { color: oklch(78% 0.17 calc(var(--char-index) / var(--char-total) * 300)); }
```

With GSAP, the letters are ready right after `new`:

```js
const cl = new ColorLetters({ element: '.title', colors });
gsap.from(cl.chars, { yPercent: 110, opacity: 0, stagger: 0.04, ease: 'back.out(2)' });
```

The website itself navigates with [Pagefold](https://www.npmjs.com/package/pagefold): the title's letters fall away in their palette colors and the next title builds itself. The code is on the home page and in `skill/references/recipes.md`.

## Frameworks

It runs in the browser only: Splitting reads `document` when it is imported. Split after the element is in the DOM and call `destroy()` on unmount.

- **Vue / Nuxt**: `const { default: ColorLetters } = await import('@andresclua/color-letters')` in `onMounted`, `destroy()` in `onBeforeUnmount`.
- **React / Next.js**: dynamic import in `useEffect` (client component), `destroy()` in the cleanup.
- **Astro**: inside a `<script>` tag.
- **No bundler**: load `splitting/dist/splitting.min.js`, then `dist/color-letters.umd.cjs`; it exposes `window.ColorLetters`.

Full patterns: `skill/references/frameworks.md`.

## Accessibility

- With `ariaLabel` (default) screen readers read the original text once instead of letter by letter.
- Effects that start hidden (typewriter, reveal) need a `prefers-reduced-motion` fallback with the text visible.
- Use `.word { white-space: nowrap; }` on large titles so words never break between letters.

## Claude Code skill

The package ships a skill, `color-letters`: a guide that helps Claude use the library in your project (effects, options, framework setup, troubleshooting). Copy it into your project:

```bash
mkdir -p .claude/skills/color-letters && cp -R node_modules/@andresclua/color-letters/skill/. .claude/skills/color-letters/
```

## Develop

```bash
npm run dev         # website at site/
npm test
npm run build       # library into dist/
npm run build:site  # website into dist-site/
```

## License

MIT
