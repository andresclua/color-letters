import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Window } from 'happy-dom';

const window = new Window();
Object.assign(globalThis, { window, document: window.document, Element: window.Element });
// happy-dom lacks Text.wholeText, which Splitting reads; browsers have it
const TextProto = Object.getPrototypeOf(window.document.createTextNode(''));
if (TextProto.wholeText === undefined) {
  Object.defineProperty(TextProto, 'wholeText', { get() { return this.data; } });
}
const { default: ColorLetters } = await import('../src/ColorLetters.js');

test('splits letters, adds class and color, destroy restores', () => {
  document.body.innerHTML = '<h1 data-color-letters>Hi <b>yo</b></h1><p data-color-letters>ok</p>';
  const cl = new ColorLetters({ color: 'red', charClass: 'b--char-a' });

  assert.equal(cl.elements.length, 2);
  assert.equal(cl.chars.length, 6);
  assert.ok(cl.chars.every((c) => c.classList.contains('b--char-a')));
  assert.equal(cl.elements[0].style.getPropertyValue('--color-letters'), 'red');

  cl.setColor('blue');
  assert.equal(cl.elements[1].style.getPropertyValue('--color-letters'), 'blue');

  cl.destroy();
  assert.equal(document.body.querySelectorAll('.b--char-a').length, 0);
  assert.equal(document.body.querySelector('h1').innerHTML, 'Hi <b>yo</b>');
});

test('accepts a single element', () => {
  document.body.innerHTML = '<span>abc</span>';
  const cl = new ColorLetters({ element: document.querySelector('span') });
  assert.equal(cl.chars.length, 3);
  assert.ok(cl.chars[0].classList.contains('c--char'));
});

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

test('a new instance after destroy splits again', () => {
  document.body.innerHTML = '<p>abc</p>';
  new ColorLetters({ element: 'p' }).destroy();
  const cl = new ColorLetters({ element: 'p' });
  assert.equal(document.querySelectorAll('p .c--char').length, 3);
  assert.ok(cl.chars.every((c) => c.isConnected));
});

test('a second instance on the same element replaces the first cleanly', () => {
  document.body.innerHTML = '<h1>Hi yo</h1>';
  new ColorLetters({ element: 'h1' });
  const b = new ColorLetters({ element: 'h1' });
  assert.equal(document.querySelectorAll('.cl-sr').length, 1);
  assert.equal(document.querySelector('.cl-sr').textContent, 'Hi yo');
  assert.equal(document.querySelectorAll('h1 .char').length, 4);
  assert.ok(b.chars.every((c) => c.isConnected));
  b.destroy();
  assert.equal(document.querySelector('h1').innerHTML, 'Hi yo');
});
