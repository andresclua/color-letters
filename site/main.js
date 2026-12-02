import ColorLetters from '../src/ColorLetters.js';
import Pagefold from 'pagefold';
import PagefoldJs from 'pagefold/js';
import PagefoldHead from 'pagefold/head';
import PagefoldA11y from 'pagefold/a11y';
import { gsap } from 'gsap';

const $ = (s) => document.querySelector(s);

// ponytail: tiny regex highlighter, one pass per language so no rule matches inside another's span
const wrap = (cls, t) => `<span class="tk-${cls}">${t}</span>`;
const rules = {
  html: (h) => h.replace(/&lt;(\/?)([\w-]+)(.*?)&gt;/g, (_, sl, name, attrs) =>
    `&lt;${sl}${wrap('t', name)}${attrs.replace(/([\w-]+)(?:=("[^"]*"))?/g, (m, a, v) => wrap('p', a) + (v ? '=' + wrap('s', v) : ''))}&gt;`),
  css: (h) => h.replace(/(\/\*.*?\*\/)|\b(@?keyframes|var|calc|oklch)\b|(^|[{;]\s*|\n\s*)([\w-]+)(?=:\s)/g, (m, c, k, pre, prop) =>
    c ? wrap('c', c) : k ? wrap('k', k) : pre + wrap('p', prop)),
  js: (h) => h.replace(/('[^']*'|`[^`]*`)|(\/\/.*)|\b(import|from|new|const|let|return|await)\b/g, (m, str, c, k) =>
    str ? wrap('s', str) : c ? wrap('c', c) : wrap('k', k)),
};
const highlight = (code) => {
  const rule = rules[code.className.match(/lang-(\w+)/)?.[1]];
  if (rule) code.innerHTML = rule(code.innerHTML);
};
const PALETTE = ['#ff4d6d', '#ffd166', '#06d6a0', '#4cc9f0', '#9b5de5'];

/**
 * Sets up everything on the current page. Pagefold swaps <main id="pagefold">, so this runs on the
 * first load and again after every swap; the returned function releases what outlives the DOM.
 * @returns {() => void}
 */
function initPage() {
  const cleanups = [];
  const onWindow = (type, fn) => {
    window.addEventListener(type, fn);
    cleanups.push(() => window.removeEventListener(type, fn));
  };
  const observe = (el, cb, opts) => {
    const io = new IntersectionObserver(cb, opts);
    io.observe(el);
    cleanups.push(() => io.disconnect());
  };

  document.querySelectorAll('pre code[class^="lang-"]').forEach(highlight);
  document.querySelectorAll('.nav__links a').forEach((a) => {
    const here = new URL(a.href, location.href).pathname === location.pathname
      || (a.getAttribute('href') === './index.html' && location.pathname.endsWith('/'));
    if (here) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });

  // page title: split with the palette, it is what the page transition animates
  const titleEl = $('[data-title]');
  const title = titleEl && new ColorLetters({ element: titleEl, colors: PALETTE });

  // copy install command
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      await navigator.clipboard.writeText(btn.dataset.copy).catch(() => {});
      const em = btn.querySelector('em');
      em.textContent = 'copied';
      setTimeout(() => (em.textContent = 'copy'), 1500);
    });
  });

  // home: hero letters react to pointer proximity, not only to direct hover
  if (title && $('[data-hero]')) {
    const { chars } = title;
    const radius = 90;
    const fine = matchMedia('(pointer: fine)').matches;
    if (fine) {
      onWindow('pointermove', (e) => {
        chars.forEach((c) => {
          const r = c.getBoundingClientRect();
          const hot = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2)) < radius;
          c.classList.toggle('is-hot', hot);
        });
      });
    } else {
      // touch: light letters one after another so the effect is still visible
      let i = 0;
      const id = setInterval(() => {
        chars.forEach((c, n) => c.classList.toggle('is-hot', n === i % chars.length));
        i++;
      }, 140);
      cleanups.push(() => clearInterval(id));
    }
  }
  if ($('[data-quick]')) new ColorLetters({ element: '[data-quick]', color: '#ff4d6d' });
  if ($('[data-cta]')) new ColorLetters({ element: '[data-cta]', colors: PALETTE, random: true });

  // examples
  const demo = (name, opts) => $(`[data-demo="${name}"]`) && new ColorLetters({ element: `[data-demo="${name}"]`, ...opts });

  // snippets that follow the live controls: what you copy is what you see
  const snippets = {
    'trail-js': (v) => `new ColorLetters({ element: '.title', color: '${v.color}' });`,
    'trail-css': (v) => `.c--char { transition: color ${v.fade}; }\n.c--char:hover { color: var(--color-letters); transition: none; }`,
    'wave-css': (v) => `.c--char {\n  display: inline-block;\n  animation: wave 2s ease-in-out infinite;\n  animation-delay: calc(var(--char-index) * ${v.stagger});\n}\n@keyframes wave {\n  50% { color: var(--color-letters); translate: 0 -0.2em; }\n}`,
    'reveal-css': (v) => `.c--char { transition: color .4s calc(var(--char-index) * ${v.stagger}); }\n.is-in .c--char { color: var(--color-letters); }`,
  };
  const instances = {
    trail: demo('trail', { color: '#ffd166' }),
    wave: demo('wave', { color: '#ff4d6d' }),
    reveal: demo('reveal', { color: '#06d6a0' }),
  };
  document.querySelectorAll('.example').forEach((ex) => {
    const ctls = [...ex.querySelectorAll('[data-ctl]')];
    const stage = ex.querySelector('[data-demo]');
    const render = () => {
      const v = {};
      ctls.forEach((c) => {
        v[c.dataset.ctl] = c.value + (c.dataset.unit || '');
        if (c.nextElementSibling?.tagName === 'OUTPUT') c.nextElementSibling.textContent = v[c.dataset.ctl];
        if (c.dataset.ctl === 'color') instances[stage.dataset.demo]?.setColor(c.value);
        else stage.style.setProperty(`--${c.dataset.ctl}`, v[c.dataset.ctl]);
      });
      ex.querySelectorAll('[data-snip]').forEach((code) => {
        code.textContent = snippets[code.dataset.snip](v);
        highlight(code);
      });
    };
    if (ex.querySelector('[data-snip]')) {
      ctls.forEach((c) => c.addEventListener('input', render));
      render();
    }
  });

  demo('palette', { colors: PALETTE });
  let random = demo('random', { colors: PALETTE, random: true });
  $('[data-shuffle]')?.addEventListener('click', () => {
    random.destroy();
    random = demo('random', { colors: PALETTE, random: true });
  });
  demo('gradient');
  demo('words', { by: 'words', colors: PALETTE });
  demo('type', { color: '#ffd166' });

  if (instances.reveal) {
    const el = instances.reveal.elements[0];
    observe(el, ([e]) => el.classList.toggle('is-in', e.isIntersecting), { threshold: 0.6 });
  }

  const gsapDemo = demo('gsap', { colors: PALETTE });
  const playGsap = async () => {
    const { gsap } = await import('gsap');
    gsap.fromTo(gsapDemo.chars, { yPercent: 110, rotate: 12, opacity: 0 }, { yPercent: 0, rotate: 0, opacity: 1, stagger: 0.04, ease: 'back.out(2)', duration: 0.8 });
  };
  if (gsapDemo) {
    observe(gsapDemo.elements[0], ([e], io) => e.isIntersecting && (playGsap(), io.disconnect()), { threshold: 0.6 });
  }

  const replays = {
    reveal: () => {
      const el = instances.reveal.elements[0];
      el.classList.remove('is-in');
      setTimeout(() => el.classList.add('is-in'), 500);
    },
    type: () => {
      const el = $('[data-demo="type"]');
      el.classList.remove('is-playing');
      void el.offsetWidth; // restart the CSS animation
      el.classList.add('is-playing');
    },
    gsap: playGsap,
  };
  document.querySelectorAll('[data-replay]').forEach((b) => b.addEventListener('click', replays[b.dataset.replay]));

  const picker = demo('picker', { color: '#4cc9f0' });
  $('[data-picker]')?.addEventListener('input', (e) => picker.setColor(e.target.value));
  let toggle = demo('toggle', { color: '#9b5de5' });
  $('[data-toggle]')?.addEventListener('click', (e) => {
    if (toggle) {
      toggle.destroy();
      toggle = null;
      e.target.textContent = 'new ColorLetters()';
    } else {
      toggle = demo('toggle', { color: '#9b5de5' });
      e.target.textContent = 'destroy()';
    }
  });

  // api playground: re-split on every change and print the markup
  const pg = $('[data-pg-preview]');
  if (pg) {
    const [text, color, cls, by, colors, out] = ['[data-pg-text]', '[data-pg-color]', '[data-pg-class]', '[data-pg-by]', '[data-pg-colors]', '[data-pg-out]'].map($);
    let cl;
    const render = () => {
      cl?.destroy();
      pg.innerHTML = '';
      const h = document.createElement('span');
      h.textContent = text.value;
      pg.append(h);
      const palette = colors.value.split(',').map((c) => c.trim()).filter(Boolean);
      cl = new ColorLetters({ element: h, color: color.value, charClass: cls.value.trim() || 'c--char', by: by.value, colors: palette });
      // ponytail: indent by span depth; the hidden copy's long inline style is shortened for reading
      let depth = 0;
      out.textContent = h.outerHTML
        .replace(/style="position: ?absolute[^"]*"/, 'style="/* visually hidden */"')
        .split(/(?=<span)|(?<=<\/span>)/)
        .map((t) => {
          if (t.startsWith('</')) depth--;
          const line = '  '.repeat(Math.max(depth, 0)) + t;
          if (t.startsWith('<span') && !t.endsWith('</span>')) depth++;
          return line;
        })
        .join('\n');
      highlight(out);
    };
    [text, color, cls, by, colors].forEach((i) => i.addEventListener('input', render));
    render();
  }

  return () => cleanups.forEach((fn) => fn());
}

// page transitions: the title's letters fall away in color, the new title's letters rise into place
const rand = (min, max) => min + Math.random() * (max - min);
const charColor = (_, el) => getComputedStyle(el).getPropertyValue('--char-color') || 'currentColor';
const pageParts = () => {
  const title = $('#pagefold [data-title]');
  // everything in <main> that does not contain the title fades; the title's letters animate on their own
  const parts = [...document.querySelectorAll('#pagefold > *, #pagefold > * > *')].filter((el) => !el.contains(title) && !title?.contains(el));
  return { chars: title ? [...title.querySelectorAll('.char')] : [], parts };
};

const transition = {
  out: () => {
    const { chars, parts } = pageParts();
    return gsap.timeline()
      .to(parts, { opacity: 0, y: -20, duration: 0.3, ease: 'power2.in' }, 0)
      // first a pop of palette color, then the fall
      .to(chars, {
        color: charColor, yPercent: -18, scale: 1.08,
        duration: 0.18, ease: 'power2.out', stagger: { amount: 0.12, from: 'random' },
      }, 0)
      .to(chars, {
        // each letter falls past the bottom edge, whatever its position: none may be cut off by the swap
        y: (_, el) => {
          const r = el.getBoundingClientRect();
          return window.innerHeight - r.top + r.height + rand(40, 220);
        },
        x: () => rand(-120, 120),
        rotation: () => rand(-140, 140),
        duration: () => rand(0.45, 0.6),
        ease: 'power2.in',
        stagger: { amount: 0.2, from: 'random' },
      }, 0.2);
  },
  in: () => {
    const { chars, parts } = pageParts();
    return gsap.timeline()
      .from(chars, {
        color: charColor,
        yPercent: () => rand(120, 260),
        rotation: () => rand(-60, 60),
        opacity: 0,
        duration: 0.6,
        ease: 'back.out(1.6)',
        stagger: { amount: 0.25, from: 'random' },
      }, 0)
      .to(chars, { color: () => getComputedStyle(document.body).color, duration: 0.35, clearProps: 'color,transform,opacity' }, '>+0.15')
      .from(parts, { opacity: 0, y: 24, duration: 0.45, ease: 'power2.out', stagger: 0.03, clearProps: 'opacity,transform' }, 0.2);
  },
};

let cleanupPage = initPage();
new Pagefold({
  animationSelector: false,
  plugins: [new PagefoldJs({ animations: [transition] }), new PagefoldHead({ awaitAssets: true }), new PagefoldA11y()],
  hooks: {
    'content:replace': () => {
      cleanupPage();
      cleanupPage = initPage();
    },
  },
});
