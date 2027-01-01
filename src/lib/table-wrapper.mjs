// Sätteri hast plugins for tables. Wrapper: wraps every <table> in a focusable, labelled scroll region, so a wide table scrolls
// inside it by keyboard and the table itself keeps its table semantics. The label is the caption when there
// is one. Styling: .table-scroll in src/styles/prose.css (no inline style).

/** @type {import('satteri').HastPluginDefinition} */
export const tableWrapper = {
  name: 'table-wrapper',
  element: {
    filter: ['table'],
    visit(node, ctx) {
      const caption = node.children?.find((c) => c.tagName === 'caption');
      const label = caption ? ctx.textContent(caption).trim() : '';
      ctx.wrapNode(node, {
        type: 'element',
        tagName: 'section',
        properties: {
          className: ['table-scroll'],
          ariaLabel: label || 'Table',
          tabIndex: 0,
        },
        children: [],
      });
    },
  },
};

const ALIGN = /^\s*text-align:\s*(left|right|center)\s*;?\s*$/;

/** GFM column alignment arrives as style="text-align: right"; turn it into a class (align-right, ...) so the
 *  page carries no inline style. Any other style value is left alone. */
/** @type {import('satteri').HastPluginDefinition} */
export const tableAlign = {
  name: 'table-align',
  element: {
    filter: ['th', 'td'],
    visit(node, ctx) {
      const { style, ...rest } = node.properties ?? {};
      const match = ALIGN.exec(String(style ?? ''));
      if (!match) return;
      const className = [].concat(rest.className ?? [], `align-${match[1]}`);
      ctx.replaceNode(node, {
        ...node,
        properties: { ...rest, className },
      });
    },
  },
};
