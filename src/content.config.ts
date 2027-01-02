import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { titleFits, withWrittenDates } from './lib/post-rules.mjs';

const blog = defineCollection({
  loader: withWrittenDates(
    glob({ pattern: '**/*.md', base: './src/content/blog' }),
  ),
  // Strict, so a misspelled key (`Draft: true`) fails the build instead of publishing the post.
  schema: z.strictObject({
    title: z
      .string()
      .refine(
        titleFits,
        'title is too long: 54 characters at most, fewer with & < > " or \'',
      ),
    description: z.string(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    draft: z.boolean().default(false),
    tags: z.array(z.string()).default([]),
    teaser: z.string().optional(),
  }),
});

export const collections = { blog };
