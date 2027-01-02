import { defineConfig } from 'astro/config';
import { satteri } from '@astrojs/markdown-satteri';
import { SITE } from './site.config.mjs';
import { tableAlign, tableWrapper } from './src/lib/table-wrapper.mjs';
import { codeTheme, classTransformer } from './src/lib/code-highlight.mjs';
import { includeUnpublished } from './src/lib/preview.mjs';

// Fails a deploy build that has the preview override, even one with no posts.
includeUnpublished();

export default defineConfig({
  site: SITE,
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory' },
  markdown: {
    // Classes instead of inline styles: see src/lib/code-highlight.mjs and src/styles/code.css.
    // Wide tables scroll inside a focusable wrapper: src/lib/table-wrapper.mjs.
    processor: satteri({ hastPlugins: [tableWrapper, tableAlign] }),
    shikiConfig: { theme: codeTheme, transformers: [classTransformer] },
  },
});
