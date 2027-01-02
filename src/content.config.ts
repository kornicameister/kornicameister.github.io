import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { titleFits, withWrittenDates } from './lib/post-rules.mjs';

const blog = defineCollection({
  loader: withWrittenDates(
    glob({ pattern: '**/*.md', base: './src/content/blog' }),
  ),
  // Strict, so a misspelled key (`Draft: true`) fails the build instead of publishing the post.
  schema: ({ image }) =>
    z
      .strictObject({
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
        kind: z.enum(['technical', 'story']).default('technical'),
        /** Language of the title, the description and the body. */
        lang: z.enum(['en', 'pl']).default('en'),
        /** Header image, relative to the post file. */
        // Checked before image(), which wraps even an empty string in a truthy object.
        image: z.string().trim().min(1).pipe(image()).optional(),
        imageAlt: z.string().trim().min(1).optional(),
      })
      // A slip in either field must fail, not publish the post without its picture.
      .refine((post) => !post.image || post.imageAlt, {
        path: ['imageAlt'],
        message: 'imageAlt is required when image is set',
      })
      .refine((post) => post.image !== undefined || !post.imageAlt, {
        path: ['image'],
        message: 'image is required when imageAlt is set',
      }),
});

export const collections = { blog };
