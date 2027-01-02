// Front matter rules that the schema alone cannot check (src/content.config.ts).
import { readFile } from 'node:fs/promises';

const FRONT_MATTER = /^\uFEFF?\s*---\r?\n([\s\S]*?\n)---/;
const DATE_KEYS = ['pubDate', 'updatedDate'];

/**
 * A date is taken only as a real YYYY-MM-DD on its own line. The YAML parser turns 2026-06-31 into
 * 1 July before the schema sees it, and an empty value or `true` would become 1 January 1970.
 * @param {string} raw the post file
 * @param {Record<string, unknown>} data its parsed front matter
 */
export function assertWrittenDates(raw, data) {
  const frontMatter = FRONT_MATTER.exec(raw)?.[1] ?? '';
  for (const key of DATE_KEYS) {
    if (!(key in data)) continue;
    const line = new RegExp(
      `^${key}:[ \\t]+(["']?)(\\d{4}-\\d{2}-\\d{2})\\1[ \\t]*(?:#.*)?\\r?$`,
      'm',
    ).exec(frontMatter);
    // The parsed value is a different day when the written one does not exist.
    const day = new Date(data[key] ?? Number.NaN);
    if (
      !line ||
      Number.isNaN(day.getTime()) ||
      day.toISOString() !== `${line[2]}T00:00:00.000Z`
    ) {
      throw new Error(
        `${key} must be a date that exists, written as YYYY-MM-DD on its own line`,
      );
    }
  }
}

/** The glob loader, with the date check on every file it reads. */
export function withWrittenDates(loader) {
  return {
    ...loader,
    load: (context) =>
      loader.load({
        ...context,
        parseData: async (entry) => {
          assertWrittenDates(
            await readFile(entry.filePath, 'utf8'),
            entry.data,
          );
          return context.parseData(entry);
        },
      }),
  };
}

// The layout adds this to a post's title, and html-validate allows 70 characters of the result.
const TITLE_SUFFIX = ', Tomasz Trębski';
const PAGE_TITLE_LIMIT = 70;
const ESCAPED = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

/** Whether the page title of a post with this title passes validation, escapes and all. */
export const titleFits = (title) =>
  `${title}${TITLE_SUFFIX}`.replace(/[&<>"']/g, (c) => ESCAPED[c]).length <=
  PAGE_TITLE_LIMIT;
