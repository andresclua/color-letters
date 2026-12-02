import Splitting from 'splitting';

const toArray = (el) =>
  typeof el === 'string' ? [...document.querySelectorAll(el)]
  : el instanceof Element ? [el]
  : [...(el || [])];

// original HTML of every element currently split, so a newer instance on the same element starts clean
const originals = new WeakMap();

const FOCUSABLE = 'a, button, input, select, textarea, [tabindex]';
const SR_ONLY = 'position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0';

export default class ColorLetters {
  /**
   * @param {object} [options]
   * @param {string|Element|NodeList|Element[]} [options.element='[data-color-letters]']
   * @param {string} [options.color] value for the --color-letters CSS variable on each element
   * @param {string} [options.charClass='c--char'] class added to every unit
   * @param {'chars'|'words'} [options.by='chars'] unit that gets the class and colors
   * @param {string[]} [options.colors] palette, set as --char-color on each unit
   * @param {boolean} [options.random=false] pick palette colors at random instead of cycling
   * @param {boolean} [options.ariaLabel=true] screen readers read the text, not letter by letter
   */
  constructor({
    element = '[data-color-letters]',
    color,
    charClass = 'c--char',
    by = 'chars',
    colors,
    random = false,
    ariaLabel = true,
  } = {}) {
    this.elements = toArray(element);
    Object.assign(this, { color, charClass, by, colors, random, ariaLabel });
    this.items = [];
    this.chars = [];
    this.words = [];
    this.originals = this.elements.map((el) => {
      if (originals.has(el)) {
        // ponytail: newest instance wins; the older one keeps detached spans
        el.innerHTML = originals.get(el);
        delete el['🍌'];
      }
      return el.innerHTML;
    });
    this.elements.forEach((el, i) => originals.set(el, this.originals[i]));
    this.init();
  }

  init() {
    const palette = this.colors?.length ? this.colors : null;
    this.elements.forEach((target) => {
      if (this.color) target.style.setProperty('--color-letters', this.color);
      const a11y = this.ariaLabel && !target.querySelector(FOCUSABLE);
      const text = target.textContent.trim();
      // ponytail: chars split always also gives words, so one call covers both modes
      const [{ chars, words }] = Splitting({ target, by: 'chars' });
      const items = this.by === 'words' ? words : chars;
      items.forEach((item, i) => {
        item.classList.add(this.charClass);
        if (palette) {
          const c = this.random ? palette[Math.floor(Math.random() * palette.length)] : palette[i % palette.length];
          item.style.setProperty('--char-color', c);
        }
      });
      if (a11y && text) {
        words.forEach((w) => w.setAttribute('aria-hidden', 'true'));
        const sr = document.createElement('span');
        sr.className = 'cl-sr';
        sr.style.cssText = SR_ONLY;
        sr.textContent = text;
        target.prepend(sr);
      }
      this.items.push(...items);
      this.chars.push(...chars);
      this.words.push(...words);
    });
  }

  setColor(color) {
    this.color = color;
    this.elements.forEach((el) => el.style.setProperty('--color-letters', color));
  }

  destroy() {
    this.elements.forEach((el, i) => {
      el.innerHTML = this.originals[i];
      // Splitting caches its result on the element and would hand back the detached spans
      delete el['🍌'];
      originals.delete(el);
      el.classList.remove('splitting', 'words', 'chars');
      el.style.removeProperty('--color-letters');
      el.style.removeProperty('--word-total');
      el.style.removeProperty('--char-total');
    });
    this.items = [];
    this.chars = [];
    this.words = [];
  }
}
