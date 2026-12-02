---
name: color-letters
description: Guide for using @andresclua/color-letters in a project that already has it installed. It splits text into letters or words with Splitting.js, adds a class to each one and sets CSS variables for color. Use it when the user wants to color or animate the letters of a title or text (hover trail, wave, palette, random colors, gradient, reveal on scroll, typewriter, GSAP stagger, page transitions with Pagefold), asks what an option or method does, wires it into Vue, Nuxt, React, Next.js, Astro, WordPress or vanilla JS, or reports a problem (text not split, "document is not defined", no colors, letters breaking mid-word, a second split not working).
---

# color-letters

`@andresclua/color-letters` splits text with Splitting.js, puts a class on every letter (or word) and sets CSS variables. **It paints nothing by itself: the effect is the CSS (or the animation library) the project writes.** Your job is to help write that CSS and JS correctly for this project.

```js
import ColorLetters from '@andresclua/color-letters';

const cl = new ColorLetters({
  element: '.title',        // selector (all matches), Element, NodeList or array
  color: '#ff4d6d',         // --color-letters on each element
  colors: ['#ff4d6d', '#ffd166', '#06d6a0'], // --char-color on each letter, cycling
});
// cl.chars, cl.words, cl.items, cl.setColor('tomato'), cl.destroy()
```

```css
.c--char { transition: color 1s; }
.c--char:hover { color: var(--color-letters); transition: none; }
```

## References

Read only what the request needs.

| File | Read when |
| --- | --- |
| [references/api.md](references/api.md) | Explaining or choosing options, properties, methods, CSS variables, the generated markup. |
| [references/recipes.md](references/recipes.md) | The user wants an effect. Start from the closest recipe and adapt it. |
| [references/frameworks.md](references/frameworks.md) | Writing the setup for Vue/Nuxt, React/Next.js, Astro, WordPress, or a page without a bundler. |
| [references/pitfalls.md](references/pitfalls.md) | Something does not work, or before showing code, to check it against common mistakes. |

## Rules

- **Check the installed version first.** Read `node_modules/@andresclua/color-letters/package.json` (version) and `README.md`. If an option in these references is missing there, the installed version does not have it: say so and offer the upgrade, do not use it.
- **Never invent options, methods or variables.** The sources are these references and the installed package. If something does not exist (for example a `duration` or `trigger` option), say so and do it in CSS or JS instead.
- **Browser only.** Splitting reads `document` when it is imported. In SSR frameworks import the library inside client-only code (see frameworks.md).
- **Clean up.** Call `destroy()` when a component unmounts or before content is replaced, unless the element itself is removed from the DOM.
- **Transforms need `display: inline-block`** on `.c--char` (or `.word` with `by: 'words'`): spans are inline and ignore `transform`/`translate` otherwise.
- **Keep words together**: suggest `.word { white-space: nowrap; }` for large titles, or letters can wrap mid-word.
- **Respect reduced motion**: wrap animations in `@media (prefers-reduced-motion: no-preference)` or give a static fallback, especially for effects that start hidden (typewriter, reveal).
- **Match the project**: use its class naming (the default class is `c--char`; pass `charClass` to fit BEM or other conventions), its CSS approach (CSS, SCSS, CSS modules) and its language. Talk to the user in their language.
- **Show before writing** when the change touches more than one file: list the files and the code, then apply.
