import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  // Strict, so a misspelled key (`Draft: true`) fails the build instead of publishing the post.
  schema: ({ image }) =>
    z
      .strictObject({
        title: z.string(),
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
        image: image().optional(),
        imageAlt: z.string().trim().min(1).optional(),
      })
      .refine((post) => !post.image || post.imageAlt, {
        path: ['imageAlt'],
        message: 'imageAlt is required when image is set',
      }),
});

export const collections = { blog };
