# Recipes

Each recipe is the JS call plus the CSS that makes the effect. All of them run on https://colorletters.js.org/examples.html. Adapt selectors, colors and timings to the project; keep the structure.

`PALETTE` below is any array of colors, for example `['#ff4d6d', '#ffd166', '#06d6a0', '#4cc9f0', '#9b5de5']`.

## 1. Hover trail

Letters light up under the pointer and fade out behind it.

```js
new ColorLetters({ element: '.title', color: '#ffd166' });
```
```css
.c--char { transition: color 1.2s; }        /* fade length */
.c--char:hover { color: var(--color-letters); transition: none; }
```

## 2. Wave

```css
.c--char {
  display: inline-block;
  animation: wave 2s ease-in-out infinite;
  animation-delay: calc(var(--char-index) * 80ms); /* stagger */
}
@keyframes wave { 50% { color: var(--color-letters); translate: 0 -0.2em; } }
```

## 3. Palette in order

```js
new ColorLetters({ element: '.title', colors: PALETTE });
```
```css
.c--char { color: var(--char-color); }
```

## 4. Random palette, with reshuffle

```js
let cl = new ColorLetters({ element: '.title', colors: PALETTE, random: true });
button.addEventListener('click', () => {
  cl.destroy();
  cl = new ColorLetters({ element: '.title', colors: PALETTE, random: true });
});
```
CSS as recipe 3.

## 5. Gradient by position (no palette)

```css
.c--char { color: oklch(78% 0.17 calc(var(--char-index) / var(--char-total) * 300)); }
```

## 6. One color per word

```js
new ColorLetters({ element: '.title', by: 'words', colors: PALETTE });
```
```css
.c--char { display: inline-block; transition: color .3s, translate .3s; }
.c--char:hover { color: var(--char-color); translate: 0 -0.1em; }
```

## 7. Reveal on scroll

```js
const cl = new ColorLetters({ element: '.title', color: '#06d6a0' });
const io = new IntersectionObserver(([e]) => e.target.classList.toggle('is-in', e.isIntersecting), { threshold: 0.6 });
io.observe(cl.elements[0]); // io.disconnect() on cleanup
```
```css
.title { color: rgb(255 255 255 / .2); }
.c--char { transition: color .4s calc(var(--char-index) * 50ms); }
.is-in .c--char { color: var(--color-letters); }
```

## 8. Typewriter

```css
.c--char { opacity: 0; animation: type 0s forwards; animation-delay: calc(var(--char-index) * 90ms); }
@keyframes type { to { opacity: 1; color: var(--color-letters); } }
@media (prefers-reduced-motion: reduce) {
  .c--char { animation: none; opacity: 1; } /* never leave the text invisible */
}
```
Replay: remove the class that holds the animation, force a reflow (`el.offsetWidth`), add it back.

## 9. GSAP stagger

```js
import { gsap } from 'gsap';
const cl = new ColorLetters({ element: '.title', colors: PALETTE });
gsap.from(cl.chars, { yPercent: 110, rotate: 12, opacity: 0, stagger: 0.04, ease: 'back.out(2)' });
```
```css
.c--char { display: inline-block; color: var(--char-color); }
.title { overflow: hidden; } /* optional: letters rise from a mask */
```

## 10. Color from data or a picker

```js
const cl = new ColorLetters({ element: '.title', color: project.color });
input.addEventListener('input', () => cl.setColor(input.value));
```
```css
.c--char { color: var(--color-letters); }
```

## 11. Pointer proximity (letters near the cursor light up)

```js
const { chars } = new ColorLetters({ element: '.title', colors: PALETTE });
const onMove = (e) => chars.forEach((c) => {
  const r = c.getBoundingClientRect();
  c.classList.toggle('is-hot', Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2)) < 90);
});
window.addEventListener('pointermove', onMove); // removeEventListener on cleanup
```
```css
.c--char { display: inline-block; transition: color 1.4s, transform 1.4s; }
.c--char.is-hot { color: var(--char-color); transform: translateY(-0.06em) rotate(-3deg); transition-duration: .08s; }
```

## 12. Page transitions with Pagefold + GSAP

Letters of the leaving title pop into palette colors and fall off screen; the new title's letters rise into place. Every page marks its title with `data-title` and has `<main id="pagefold">`.

```js
import Pagefold from 'pagefold';
import PagefoldJs from 'pagefold/js';
import PagefoldA11y from 'pagefold/a11y';
import { gsap } from 'gsap';

const init = () => new ColorLetters({ element: '[data-title]', colors: PALETTE }); // load + every swap
init();

const chars = () => [...document.querySelectorAll('#pagefold [data-title] .char')];
const color = (i, el) => getComputedStyle(el).getPropertyValue('--char-color');

new Pagefold({
  animationSelector: false,
  plugins: [new PagefoldA11y(), new PagefoldJs({ animations: [{
    out: () => gsap.timeline()
      .to(chars(), { color, yPercent: -18, scale: 1.08, duration: 0.18, stagger: { amount: 0.12, from: 'random' } })
      .to(chars(), {
        // fall past the bottom edge from wherever each letter is, so none is cut off by the swap
        y: (i, el) => innerHeight - el.getBoundingClientRect().top + el.offsetHeight + gsap.utils.random(40, 220),
        rotation: () => gsap.utils.random(-140, 140),
        duration: 0.55, ease: 'power2.in', stagger: { amount: 0.2, from: 'random' },
      }, 0.2),
    in: () => gsap.from(chars(), {
      color, yPercent: 200, opacity: 0, duration: 0.6, ease: 'back.out(1.6)',
      stagger: { amount: 0.25, from: 'random' }, clearProps: 'all',
    }),
  }] })],
  hooks: { 'content:replace': init },
});
```
```css
.c--char { display: inline-block; }
body { overflow-x: clip; } /* falling letters never add a scrollbar */
html.is-changing [data-title] .char { transition: none !important; } /* CSS transitions would fight GSAP */
```
Anything set up per page (listeners, observers, intervals) must be released before the swap and created again after it.
