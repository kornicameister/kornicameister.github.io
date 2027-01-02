import { test } from 'node:test';
import assert from 'node:assert/strict';
import { drawFigure, fitScale } from './diagram-figure.ts';
import { drawingId } from './diagram-id.mjs';

/** Just enough of a DOM for drawFigure; the browser behaviour is checked by hand (docs/checks.md). */
function fakeFigure({ lang = 'en', view = {} } = {}) {
  const alt = { hidden: false, textContent: 'A calls B' };
  const source = { textContent: 'flowchart LR\n  A-->B' };
  const added = [];
  const element = (tag) => ({
    tag,
    attributes: {},
    dataset: {},
    style: {},
    scrollLeft: 0,
    focus() {
      page.activeElement = this;
    },
    setAttribute(name, value) {
      this.attributes[name] = value;
    },
    removeAttribute(name) {
      delete this.attributes[name];
    },
    querySelector() {
      return this.innerHTML ? element('svg') : null;
    },
    get ownerDocument() {
      return page;
    },
    querySelectorAll: () => [],
    remove() {
      added.splice(added.indexOf(this), 1);
    },
    replaceWith(next) {
      added.splice(added.indexOf(this), 1, next);
    },
    after(next) {
      added.splice(added.indexOf(this) + 1, 0, next);
    },
  });
  const page = {
    documentElement: { lang },
    createElement: element,
    activeElement: null,
    defaultView: view,
  };
  const figure = {
    ownerDocument: page,
    querySelector: (selector) =>
      ({
        '.diagram-alt': alt,
        '.diagram-source': source,
        '.diagram-canvas': added.find((e) => e.className === 'diagram-canvas'),
        '.diagram-hint': added.find((e) => e.className === 'diagram-hint'),
      })[selector] ?? null,
    append: (child) => added.push(child),
  };
  return { figure, alt, added, page };
}

const drawn = async () => ({ svg: '<svg></svg>' });

test('a drawing replaces the text and is named after it', async () => {
  const { figure, alt, added } = fakeFigure();
  await drawFigure(figure, { render: drawn, scheme: 'dark' });

  const [canvas] = added;
  assert.equal(canvas.attributes['aria-label'], 'A calls B');
  assert.equal(canvas.dataset.scheme, 'dark');
  assert.equal(alt.hidden, true);
});

test('every drawing has an id a heading cannot have, and never the same twice', async () => {
  const ids = [];
  const render = async (id) => {
    ids.push(id);
    return drawn();
  };
  const { figure } = fakeFigure();
  await drawFigure(figure, { render, scheme: 'light' });
  await drawFigure(figure, { render, scheme: 'dark' });

  const numbers = ids.map((id) => Number(id.match(/\d+$/)?.[0]));
  assert.deepEqual(ids, numbers.map(drawingId));
  assert.equal(new Set(ids).size, 2);
});

test('a failed draw leaves the text, also after a drawing that worked', async () => {
  const { figure, alt, added } = fakeFigure();
  const broken = async () => {
    throw new Error('parse error');
  };
  await drawFigure(figure, { render: drawn, scheme: 'light' });
  await drawFigure(figure, { render: broken, scheme: 'dark', warn() {} });

  assert.equal(alt.hidden, false);
  assert.deepEqual(added, []);
});

test('the scroll hint speaks the language of the page', async () => {
  for (const [lang, text] of [
    ['en', /sideways/],
    ['pl', /Przewiń/],
  ]) {
    const { figure, added } = fakeFigure({ lang });
    await drawFigure(figure, { render: drawn, scheme: 'light' });
    const hint = added.find((e) => e.className === 'diagram-hint');

    assert.match(hint.textContent, text);
    assert.equal(hint.hidden, true, 'nothing to scroll yet');
  }
});

test('a drawing shrinks until its smallest text would be under 11 px', () => {
  assert.equal(fitScale(22), 0.5);
  assert.equal(fitScale(14), 11 / 14);
  assert.equal(fitScale(10), 1.1);
  // Never below a half, never more than a quarter larger; unknown text keeps the natural size.
  assert.equal(fitScale(40), 0.5);
  assert.equal(fitScale(5), 1.25);
  assert.equal(fitScale(undefined), 1);
});

test('a drawing wider than its box says that it scrolls, and can be reached by keyboard', async () => {
  const observed = [];
  const view = {
    ResizeObserver: class {
      constructor(callback) {
        this.callback = callback;
      }
      observe(canvas) {
        observed.push({ canvas, resize: this.callback });
      }
    },
  };
  const { figure, added } = fakeFigure({ view });
  await drawFigure(figure, { render: drawn, scheme: 'light' });
  const [{ canvas, resize }] = observed;
  const hint = added.find((e) => e.className === 'diagram-hint');

  Object.assign(canvas, { clientWidth: 350, scrollWidth: 900 });
  resize();
  assert.equal(hint.hidden, false);
  assert.equal(canvas.tabIndex, 0);

  Object.assign(canvas, { clientWidth: 900, scrollWidth: 900 });
  canvas.attributes.tabindex = '0';
  resize();
  assert.equal(hint.hidden, true);
  assert.equal('tabindex' in canvas.attributes, false);
});

test('a redraw keeps the place in a wide diagram, and the focus', async () => {
  const { figure, added, page } = fakeFigure();
  await drawFigure(figure, { render: drawn, scheme: 'light' });
  const [first] = added;
  first.scrollLeft = 200;
  first.focus();

  await drawFigure(figure, { render: drawn, scheme: 'dark' });
  const [second] = added;

  assert.notEqual(second, first);
  assert.equal(second.scrollLeft, 200);
  assert.equal(page.activeElement, second);
});
