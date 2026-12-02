# Site page transitions with Pagefold

## Intent
Andrés wants a "visual" Pagefold example in color-letters. Picked: **A, the whole site navigates with Pagefold** (over B, a framed mini-site inside examples.html), because it shows both libraries together on a real multi-page site.

## Design (approved)
- Out: the current page title's letters fall and spin away one by one, each in its palette color (`--char-color`), the rest of the page fades.
- In: the new title's letters rise from below in color, settle, then return to the ink color; content fades in.
- Nav and footer stay. Nav marks the current page (`aria-current="page"`).
- Pagefold is a site-only devDependency; plugins `js` (GSAP), `head` (tab title), `a11y` (reduced motion skips the animation, focus, announcement).
- `<main id="pagefold">` on the 3 pages.
- `site/main.js` becomes `initPage()` returning a cleanup: run on first load and after each `content:replace`; cleanup before it (window listeners, observers, intervals).
- Home gets a "Bonus: page transitions" section with the transition code.
- Not doing: per-route animations.
