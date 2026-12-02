# Frameworks

These are patterns, not tested integrations: say so when you propose them. The common thread: **split on the client after the element is in the DOM, and `destroy()` on unmount.**

## Vanilla / any bundler

```js
import ColorLetters from '@andresclua/color-letters';
const cl = new ColorLetters({ element: '.title', color: '#ff4d6d' });
```
Run it after the DOM exists (module scripts are deferred, so a module at the end of the page is fine).

## No bundler (UMD)

```html
<script src="node_modules/splitting/dist/splitting.min.js"></script>
<script src="node_modules/@andresclua/color-letters/dist/color-letters.umd.cjs"></script>
<script>new ColorLetters({ element: '.title', color: '#ff4d6d' });</script>
```
Splitting must load first (`window.Splitting`). Copy the files to the public folder if `node_modules` is not served.

## Vue 3 / Nuxt 3

```vue
<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue';
const title = ref(null);
let cl;
onMounted(async () => {
  const { default: ColorLetters } = await import('@andresclua/color-letters'); // client only
  cl = new ColorLetters({ element: title.value, colors: ['#ff4d6d', '#ffd166'] });
});
onBeforeUnmount(() => cl?.destroy());
</script>

<template><h1 ref="title" class="title">Hello</h1></template>
```
In Nuxt the dynamic import inside `onMounted` keeps it out of the server bundle. If the text is reactive, `destroy()` and split again after it changes (`watch` + `nextTick`), because Vue will patch the original text node that Splitting replaced.

## React / Next.js

```jsx
'use client';
import { useEffect, useRef } from 'react';

export function Title({ children }) {
  const ref = useRef(null);
  useEffect(() => {
    let cl;
    let cancelled = false;
    import('@andresclua/color-letters').then(({ default: ColorLetters }) => {
      if (!cancelled) cl = new ColorLetters({ element: ref.current, color: '#ff4d6d' });
    });
    return () => { cancelled = true; cl?.destroy(); };
  }, [children]);
  return <h1 ref={ref} className="title">{children}</h1>;
}
```
React must not render children inside the split element again while it is split; re-split when they change (the dependency array above). StrictMode runs the effect twice in development: the cleanup plus "newer instance replaces the older one" keeps it correct.

## Astro

```astro
<h1 class="title">Hello</h1>
<script>
  import ColorLetters from '@andresclua/color-letters';
  new ColorLetters({ element: '.title', color: '#ff4d6d' });
</script>
```
Astro `<script>` tags run in the browser only. With View Transitions, run it again on `astro:page-load` and destroy on `astro:before-swap`.

## WordPress

Enqueue a built script (from the theme's bundler) in the footer, or the two UMD files with `wp_enqueue_script` (Splitting as a dependency of color-letters). Add the class or `data-color-letters` to the block (Advanced → Additional CSS class). Do not split blocks that the editor re-renders inside the admin.
