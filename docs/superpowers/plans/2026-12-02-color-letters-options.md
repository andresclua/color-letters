# color-letters options + examples Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add `by`, `colors`, `random`, `ariaLabel` and `items` to ColorLetters, and grow the site to 11 examples with live controls.

**Architecture:** One class in `src/ColorLetters.js` wrapping Splitting. The site (`site/`) is static Vite multi-page: `index.html`, `examples.html`, `api.html`, one `style.css`, one `main.js`.

**Tech Stack:** Vanilla JS, Splitting 1.1, Vite 5, node:test + happy-dom, gsap (site-only devDependency).

**Spec:** `docs/superpowers/specs/2026-12-02-color-letters-options-design.md`

## Global Constraints
- Defaults keep current behaviour, except `ariaLabel` which defaults to `true`.
- `colors` sets the CSS variable `--char-color` on each unit; `color` keeps setting `--color-letters` on the element.
- `ariaLabel` is skipped when the element contains `a, button, input, select, textarea, [tabindex]`.
- gsap is a devDependency used by the site only; the library depends on `splitting` only.
- Not a git repo: no commit steps. Run `npm test` and `npm run build && npm run build:site` at the end of every task.

## Review Focus
- `colors: []` (empty array) → behaves as if `colors` were not given; no `--char-color`, no crash.
- `random: true` without `colors` → ignored.
- Element whose text is empty or only whitespace → no crash, `items` is `[]`.
- `by: 'words'` then `destroy()` → original HTML back, no `aria-hidden`, no hidden copy.
- Element containing a link with `ariaLabel: true` → no hidden copy, no `aria-hidden`.

---

### Task 1: Library options

**Files:**
- Modify: `src/ColorLetters.js`
- Modify: `tests/color-letters.test.mjs`
- Modify: `README.md` (options table)

**Interfaces:**
- Produces: `new ColorLetters({ element, color, charClass = 'c--char', by = 'chars', colors, random = false, ariaLabel = true })`
- Properties: `elements: Element[]`, `items: HTMLElement[]` (spans that got `charClass`), `chars: HTMLElement[]`, `words: HTMLElement[]`
- Methods unchanged: `setColor(color)`, `destroy()`
- Hidden copy: `<span class="cl-sr">original text</span>` prepended to the element, with inline visually-hidden styles (no stylesheet needed); every Splitting `.word` and whitespace span gets `aria-hidden="true"`.

- [ ] **Step 1: Write the failing tests** (existing test file keeps the happy-dom setup and `wholeText` patch)

```js
test('colors cycle in order on --char-color', () => {
  document.body.innerHTML = '<p>abcd</p>';
  const cl = new ColorLetters({ element: 'p', colors: ['red', 'blue', 'green'] });
  assert.deepEqual(cl.items.map((c) => c.style.getPropertyValue('--char-color')), ['red', 'blue', 'green', 'red']);
});

test('random picks from the palette', () => {
  document.body.innerHTML = '<p>abcdef</p>';
  const cl = new ColorLetters({ element: 'p', colors: ['red', 'blue'], random: true });
  assert.ok(cl.items.every((c) => ['red', 'blue'].includes(c.style.getPropertyValue('--char-color'))));
});

test('empty colors and random without colors set nothing', () => {
  document.body.innerHTML = '<p>ab</p>';
  const cl = new ColorLetters({ element: 'p', colors: [], random: true });
  assert.ok(cl.items.every((c) => c.style.getPropertyValue('--char-color') === ''));
});

test("by: 'words' classes words, not chars", () => {
  document.body.innerHTML = '<p>hello big world</p>';
  const cl = new ColorLetters({ element: 'p', by: 'words', charClass: 'x' });
  assert.equal(cl.items.length, 3);
  assert.ok(cl.items.every((w) => w.classList.contains('word') && w.classList.contains('x')));
  assert.equal(document.querySelectorAll('.char.x').length, 0);
});

test('ariaLabel adds a hidden copy and destroy removes it', () => {
  document.body.innerHTML = '<h1>Hi yo</h1>';
  const cl = new ColorLetters({ element: 'h1' });
  assert.equal(document.querySelector('.cl-sr').textContent, 'Hi yo');
  assert.ok([...document.querySelectorAll('h1 .word')].every((w) => w.getAttribute('aria-hidden') === 'true'));
  cl.destroy();
  assert.equal(document.querySelector('h1').innerHTML, 'Hi yo');
});

test('ariaLabel is skipped when the element has a link', () => {
  document.body.innerHTML = '<p>go <a href="#">home</a></p>';
  new ColorLetters({ element: 'p' });
  assert.equal(document.querySelector('.cl-sr'), null);
  assert.equal(document.querySelectorAll('[aria-hidden]').length, 0);
});

test('whitespace-only element does not crash', () => {
  document.body.innerHTML = '<p>   </p>';
  const cl = new ColorLetters({ element: 'p' });
  assert.deepEqual(cl.items, []);
});
```

- [ ] **Step 2: Run `npm test`** — Expected: new tests FAIL (`items` undefined), the two existing ones PASS.
- [ ] **Step 3: Implement the options in `src/ColorLetters.js`.** Splitting with `by: 'chars'` always (it also returns `words`); pick `items` from `by`. Read the text for the hidden copy before splitting. `destroy()` also clears `items` and `words`.
- [ ] **Step 4: Run `npm test`** — Expected: all PASS.
- [ ] **Step 5: Update the README options table** with the four new options and `items`, copying the defaults from Global Constraints.

### Task 2: Site fixes

**Files:**
- Modify: `site/style.css`, `site/main.js`, `package.json`

- [ ] **Step 1:** Add `.word { white-space: nowrap; }` to `site/style.css`. Check: at 1440px the hero title "Color every letter." never breaks inside a word.
- [ ] **Step 2:** Fix the HTML branch of `highlight()` in `site/main.js`: highlight attributes and strings in one pass so later replacements never match inside spans already inserted. Check: the "01 · HTML" snippet reads `<h1 data-color-letters>Hello world</h1>`.
- [ ] **Step 3:** `package.json` script `preview` → `vite preview --mode site`. Check: `npm run build:site && npm run preview` serves `index.html` with 200 and no 404s in the console.
- [ ] **Step 4:** Hero letters use `--char-color` (a palette via `colors`) instead of the computed hue, so the hero shows off the new option.

### Task 3: Examples page (11 examples, controls)

**Files:**
- Modify: `site/examples.html`, `site/style.css`, `site/main.js`, `package.json` (devDependency `gsap`)

**Interfaces:**
- Consumes: the Task 1 options.
- Controls convention: a control is `<input data-ctl="name" data-unit="ms|s|">` inside `.example`; on input it sets `--name` on the stage and re-renders that example's snippet from a template function `snippets[demo](values) => string`, then calls `highlight()`.

- [ ] **Step 1:** Write the 11 examples from the spec, in this order and with these controls: 1 Hover trail (color, fade `0.3–3s`), 2 Wave (stagger `20–200ms`), 3 Palette cycle, 4 Palette random + "Shuffle" button (destroy + new instance), 5 Gradient by index, 6 Words mode, 7 Reveal on scroll (stagger `20–200ms`) + Replay, 8 Typewriter, 9 GSAP stagger + Replay, 10 `setColor()` picker, 11 `destroy()` toggle.
- [ ] **Step 2:** `npm i -D gsap`; example 9 imports gsap in `site/main.js` only. Check: `grep -c gsap dist/color-letters.es.js` prints `0` after `npm run build`.
- [ ] **Step 3:** Each control changes both the stage and the snippet. Check in the browser: move the stagger slider in example 2, the wave speeds up and the snippet shows the new ms value.
- [ ] **Step 4:** Check at 390px width: every example stage fits without horizontal scroll.

### Task 4: API page and playground

**Files:**
- Modify: `site/api.html`, `site/main.js`

- [ ] **Step 1:** Options table gets `by`, `colors`, `random`, `ariaLabel`; properties table gets `items`, `words`; CSS variables table gets `--char-color`. The "Screen readers" note now says `ariaLabel` handles it and when it is skipped.
- [ ] **Step 2:** Playground gets a `by` select (chars/words) and a `colors` text input (comma-separated). Check: typing `red, blue` colors the preview letters alternately and the printed markup shows `--char-color`.
- [ ] **Step 3:** Final check: `npm test`, `npm run build`, `npm run build:site` pass; screenshot the 3 pages at 1440 and 390 with no console errors.
