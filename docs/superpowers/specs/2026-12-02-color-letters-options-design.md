# color-letters: more options, more examples

## Intent
The site should feel at the level of PerlinDOM / custom-cursor: more examples, and a library with enough options to make them worth showing. Andrés asked for "más ejemplos y mejores configuraciones".

## Approaches
- **A. New library options** + examples built on them.
- **B. Same examples, live controls** (color, stagger, text) with the code updating.
- **Picked: A with a bit of B.** New options give more to show; controls only where they teach something (color, stagger, duration).

## Library (src/ColorLetters.js)
New options, all optional, current behaviour unchanged by default except `ariaLabel`:

| Option | Default | Does |
| --- | --- | --- |
| `by` | `'chars'` | `'chars'` or `'words'`: which spans get `charClass` and colors |
| `colors` | none | array of colors; each unit gets `--char-color`, cycling in order |
| `random` | `false` | with `colors`, picks a random color per unit instead of cycling |
| `ariaLabel` | `true` | adds a visually hidden copy of the text and `aria-hidden` on the split spans, so screen readers read words, not letters |

- New property `items`: the spans that received the class (chars or words). `chars` and `words` stay available.
- `destroy()` keeps restoring the original HTML (that also removes the a11y copy).
- Skipped: `onSplit` callback. `cl.chars` is already there right after `new`, which is all GSAP needs.
- My call: `ariaLabel` is skipped when the element contains links/buttons, because hiding focusable elements from screen readers is worse than letter-by-letter reading.

## Site
Fixes: words no longer break mid-word (`.word { white-space: nowrap }`), HTML snippet highlighting, `preview` script.

Examples (examples.html), controls marked with ⚙:
1. Hover trail ⚙ color, fade duration
2. Wave ⚙ stagger
3. Palette, cycling (`colors`)
4. Palette, random (`random: true`) + shuffle button
5. Gradient by index
6. Words mode (`by: 'words'`)
7. Reveal on scroll ⚙ stagger
8. Typewriter (letters appear one by one)
9. GSAP stagger (gsap as a site-only devDependency, like PerlinDOM)
10. `setColor()` ⚙ color picker
11. `destroy()`

Snippets with controls are generated from the current values, so what you copy matches what you see.

API page and README document the new options; the playground gets `by` and `colors`.

## Tests
Add checks for `colors` (cycle), `random` (value from the palette), `by: 'words'`, and the a11y copy and its removal on `destroy()`.

## Left to the builder
Exact look of the controls, demo texts, colors per example.
