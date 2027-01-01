import { defineConfig } from 'astro/config';
import { SITE } from './site.config.mjs';
import { codeTheme, classTransformer } from './src/lib/code-highlight.mjs';

export default defineConfig({
  site: SITE,
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory' },
  markdown: {
    // Classes instead of inline styles: see src/lib/code-highlight.mjs and src/styles/code.css.
    shikiConfig: { theme: codeTheme, transformers: [classTransformer] },
  },
});
