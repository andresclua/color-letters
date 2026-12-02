# Pitfalls

| Symptom | Cause | Fix |
| --- | --- | --- |
| `ReferenceError: document is not defined` | Imported on the server (Nuxt, Next.js, Astro frontmatter, SSR tests). Splitting reads `document` at import time. | Import inside client-only code: `onMounted`, `useEffect`, Astro `<script>`, dynamic `import()`. |
| Nothing happens | The selector matched nothing, or it ran before the element existed. | Check `cl.elements.length`; run after the DOM is ready / after mount. |
| Letters split but no color | CSS does not use the variables, or uses the wrong one. | `color` → `var(--color-letters)` (on the element, inherited); `colors` → `var(--char-color)` (on each unit). |
| `--char-color` missing | `colors` not passed, or empty array. `random` alone does nothing. | Pass a non-empty `colors` array. |
| `transform` / `translate` has no effect | Spans are inline. | `.c--char { display: inline-block; }` |
| Big titles break inside words | Letters are separate spans. | `.word { white-space: nowrap; }` |
| Hover/animation styles the wrong spans with `by: 'words'` | `charClass` is on words now, not letters. | Target `.c--char` for words, `.char` for letters. |
| Text read letter by letter by screen readers | `ariaLabel: false`, or the element contains links/buttons (then it is skipped on purpose). | Keep `ariaLabel` on; for elements with links, split only the text parts. |
| Text read twice | An `aria-label` was added by hand on top of the hidden copy. | Remove the manual `aria-label`. |
| Links or buttons inside stop working after `destroy()` | `destroy()` restores HTML from a string: listeners on nested elements are gone. | Attach listeners after re-splitting, or use event delegation. |
| Framework re-render shows doubled or stale text | The framework patched the original text node that Splitting replaced. | `destroy()` before the text changes and split again after (see frameworks.md). |
| Typewriter/reveal text invisible for some users | Effect starts at `opacity: 0` and reduced motion disables the animation. | Give a reduced-motion fallback with `opacity: 1`. |
| Animation with GSAP is slow or washed out | A CSS `transition` on the same property fights the tween. | Remove the transition while GSAP animates (e.g. a state class). |
