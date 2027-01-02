import { defineConfig } from 'astro/config';
import { satteri } from '@astrojs/markdown-satteri';
import { SITE } from './site.config.mjs';
import { tableAlign, tableWrapper } from './src/lib/table-wrapper.mjs';
import { codeTheme, classTransformer } from './src/lib/code-highlight.mjs';
import { mermaidFigure } from './src/lib/mermaid-figure.mjs';
import { includeUnpublished } from './src/lib/preview.mjs';

// Fixed here for the whole run (see preview.mjs). Fails a deploy build that has the override.
const previewAll = includeUnpublished();

export default defineConfig({
  site: SITE,
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory' },
  vite: { define: { __PREVIEW_ALL__: JSON.stringify(previewAll) } },
  markdown: {
    // Classes instead of inline styles: see src/lib/code-highlight.mjs and src/styles/code.css.
    // Wide tables scroll inside a focusable wrapper: src/lib/table-wrapper.mjs.
    // Mermaid blocks are not highlighted; they are drawn in the browser: src/lib/mermaid-figure.mjs.
    processor: satteri({
      hastPlugins: [tableWrapper, tableAlign, mermaidFigure],
    }),
    syntaxHighlight: { type: 'shiki', excludeLangs: ['mermaid', 'math'] },
    shikiConfig: { theme: codeTheme, transformers: [classTransformer] },
  },
});
