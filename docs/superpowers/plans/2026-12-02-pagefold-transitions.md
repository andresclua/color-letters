# Pagefold transitions Implementation Plan

**Spec:** docs/superpowers/specs/2026-12-02-pagefold-transitions-design.md — executed natively (approved by Andrés).

### Task 1: per-page init + cleanup
- `site/main.js`: `initPage(): () => void`; hero pointermove listener, touch interval and IntersectionObservers are released by the returned cleanup.
- Check: navigate Home → Examples → Home with Pagefold, `getEventListeners`-free check: hero still reacts once, no console errors.

### Task 2: Pagefold + transition
- `npm i -D pagefold`; `<main id="pagefold">` on 3 pages; page titles marked `data-title` and split with the palette.
- Pagefold with `animationSelector: false`, plugins `PagefoldJs` (out/in described in spec), `PagefoldHead`, `PagefoldA11y`.
- Nav `aria-current`. Body `overflow-x: clip` so falling letters never add a scrollbar.
- Check: clicking each nav link swaps content, tab title changes, back button works, reduced motion swaps instantly, `grep -c pagefold dist/color-letters.es.js` → 0.

### Task 3: Home "Bonus" section
- Snippet with the Pagefold + ColorLetters transition code.
- Final: npm test, build, build:site, screenshots 1440/390 with 0 console errors.
