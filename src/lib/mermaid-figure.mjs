// Sätteri hast plugin for ```mermaid blocks. The build does not run Mermaid: it writes the text
// alternative and keeps the source, and src/lib/diagrams.ts draws the diagram in the browser.
// The alternative is on the fence line, not in Mermaid's accTitle/accDescr: several diagram types
// (sankey, block, mindmap, timeline, kanban) reject or drop those. See docs/diagrams.md.

const ALT = /^\s*alt="([^"]*)"\s*$/;

/** The text alternative from what follows `mermaid` on the fence line; throws without one. */
export function diagramAlt(meta) {
  const alt = ALT.exec(meta ?? '')?.[1].trim();
  if (!alt) {
    throw new Error(
      'A mermaid block needs a text alternative on its fence line: ```mermaid alt="What the diagram shows"',
    );
  }
  return alt;
}

const element = (tagName, properties, children) => ({
  type: 'element',
  tagName,
  properties,
  children,
});
const text = (value) => ({ type: 'text', value });

/** @type {import('satteri').HastPluginDefinition} */
export const mermaidFigure = {
  name: 'mermaid-figure',
  element: {
    filter: ['pre'],
    visit(node, ctx) {
      const code = node.children?.find((child) => child.tagName === 'code');
      if (!code?.properties?.className?.includes('language-mermaid')) return;
      ctx.replaceNode(
        node,
        element('figure', { className: ['diagram'] }, [
          element('p', { className: ['diagram-alt'] }, [
            text(diagramAlt(code.data?.meta)),
          ]),
          element('pre', { className: ['diagram-source'], hidden: true }, [
            text(ctx.textContent(code)),
          ]),
        ]),
      );
    },
  },
};
