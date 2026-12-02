# API

## Constructor

`new ColorLetters(options?)` splits right away. Nothing matched means nothing happens (`items` is `[]`).

| Option | Type | Default | What it does |
| --- | --- | --- | --- |
| `element` | string · Element · NodeList · Element[] | `'[data-color-letters]'` | What to split. A selector matches every element on the page. |
| `color` | string | none | Any CSS color, set as `--color-letters` on each element. Not set if omitted. |
| `charClass` | string | `'c--char'` | Class added to every unit. One class only, no spaces. |
| `by` | `'chars'` · `'words'` | `'chars'` | Which spans get `charClass` and palette colors. Any other value behaves like `'chars'`. |
| `colors` | string[] | none | Palette. Each unit gets `--char-color`, cycling in order. An empty array is ignored. |
| `random` | boolean | `false` | With `colors`, each unit gets a random palette color. Ignored without `colors`. |
| `ariaLabel` | boolean | `true` | Adds a visually hidden `<span class="cl-sr">` with the text and `aria-hidden="true"` on the split words, so screen readers read the text once. Skipped when the element contains `a, button, input, select, textarea, [tabindex]`. |

## Properties

| Property | Content |
| --- | --- |
| `elements` | Elements that were split (array). |
| `items` | Spans that got `charClass`: letters, or words with `by: 'words'`. |
| `chars` | Every letter span, across all elements. Always filled, also with `by: 'words'`. |
| `words` | Every word span, across all elements. |

## Methods

| Method | What it does |
| --- | --- |
| `setColor(color)` | Sets `--color-letters` on every element. |
| `destroy()` | Puts back the original `innerHTML`, removes `splitting`/`words`/`chars` classes and the CSS variables it set. A new instance on the same element splits again. Event listeners on nested elements are lost (the HTML is rebuilt). |

A second instance on an element that is already split replaces the first one: the element is restored and split again, the older instance's spans become detached.

## CSS variables

| Variable | Set on | Set by |
| --- | --- | --- |
| `--color-letters` | element | `color`, `setColor()` |
| `--char-color` | each unit | `colors` |
| `--char-index` | each letter | Splitting (0-based) |
| `--char-total` | element | Splitting |
| `--word-index` | each word | Splitting (0-based) |
| `--word-total` | element | Splitting |

## Markup

`<h1 class="title">Hi yo</h1>` with `colors: ['red', 'blue']` becomes:

```html
<h1 class="title words chars splitting" style="--word-total: 2; --char-total: 4;">
  <span class="cl-sr" style="/* visually hidden */">Hi yo</span>
  <span class="word" data-word="Hi" aria-hidden="true" style="--word-index: 0;">
    <span class="char c--char" data-char="H" style="--char-index: 0; --char-color: red;">H</span>
    <span class="char c--char" data-char="i" style="--char-index: 1; --char-color: blue;">i</span>
  </span>
  <span class="whitespace"> </span>
  <span class="word" data-word="yo" aria-hidden="true" style="--word-index: 1;">…</span>
</h1>
```

Splitting's own classes `.word` and `.char` are always there and can be styled too. Nested markup (`<b>`, `<em>`, `<a>`) is kept; only the text inside is split.

## Builds

- ES module: `import ColorLetters from '@andresclua/color-letters'`.
- UMD (`dist/color-letters.umd.cjs`): exposes `window.ColorLetters` and expects `window.Splitting`, so load Splitting first.
- Splitting is a dependency, installed with the package. Its own CSS is not needed.
