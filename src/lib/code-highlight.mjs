// Syntax highlighting without inline styles (html-validate rule no-inline-style).
// One small Shiki theme gives every token type a placeholder colour; the transformer turns that colour into a
// class (tok-keyword, ...) and drops the style attribute. The real colours live in src/styles/code.css, per
// colour scheme, so light and dark need no second pass and the contrast is set in one place.

/** Token slots: class name, placeholder colour, TextMate scopes. */
export const SLOTS = [
  ['comment', '#000001', ['comment', 'punctuation.definition.comment']],
  [
    'keyword',
    '#000002',
    ['keyword', 'storage', 'storage.type', 'keyword.operator.new'],
  ],
  [
    'string',
    '#000003',
    ['string', 'punctuation.definition.string', 'string.regexp'],
  ],
  [
    'number',
    '#000004',
    ['constant', 'constant.numeric', 'constant.language', 'support.constant'],
  ],
  [
    'function',
    '#000005',
    ['entity.name.function', 'support.function', 'meta.function-call'],
  ],
  [
    'type',
    '#000006',
    ['entity.name.type', 'entity.name.class', 'support.type', 'support.class'],
  ],
  [
    'tag',
    '#000007',
    ['entity.name.tag', 'entity.other.attribute-name', 'markup.heading'],
  ],
  [
    'variable',
    '#000008',
    ['variable.parameter', 'variable.other.property', 'meta.property-name'],
  ],
  ['inserted', '#000009', ['markup.inserted', 'meta.diff.header.to-file']],
  ['deleted', '#00000a', ['markup.deleted', 'meta.diff.header.from-file']],
];

const BASE = '#000000';

export const codeTheme = {
  name: 'site-classes',
  type: 'dark',
  fg: BASE,
  bg: '#000000',
  settings: [
    { settings: { foreground: BASE, background: '#000000' } },
    ...SLOTS.map(([, colour, scope]) => ({
      scope,
      settings: { foreground: colour },
    })),
  ],
};

const CLASS_BY_COLOUR = new Map(
  SLOTS.map(([name, colour]) => [colour, `tok-${name}`]),
);

/** Shiki transformer: colour in style -> class, no style attribute left on pre, code or spans. */
export const classTransformer = {
  name: 'site-classes',
  pre(node) {
    delete node.properties.style;
    this.addClassToHast(node, 'code-block');
  },
  // Shiki's diff support wraps the leading + or - in a span with user-select: none; make it a class.
  code(node) {
    const walk = (n) => {
      for (const child of n.children ?? []) {
        if (child.type !== 'element') continue;
        if (/user-select:\s*none/.test(String(child.properties?.style ?? ''))) {
          delete child.properties.style;
          this.addClassToHast(child, 'tok-marker');
        }
        walk(child);
      }
    };
    walk(node);
  },
  span(node) {
    const style = String(node.properties.style ?? '');
    delete node.properties.style;
    const colour = /(?:^|;)\s*color:\s*(#[0-9a-f]{6})/i.exec(style)?.[1];
    const cls = colour && CLASS_BY_COLOUR.get(colour.toLowerCase());
    if (cls) this.addClassToHast(node, cls);
  },
};
