import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * The card is the picture people see when your link is pasted somewhere.
 * Leave it out and a post with a cover.jpg/png gets `photo`, any other gets `title`.
 */
const card = z.discriminatedUnion('type', [
  z.object({ type: z.literal('title') }),
  z.object({ type: z.literal('photo') }),
  z.object({ type: z.literal('quote'), text: z.string().max(140) }),
  z.object({ type: z.literal('stat'), number: z.coerce.string().max(7), label: z.string().max(90) }),
  z.object({ type: z.literal('code'), title: z.string().max(48), text: z.string(), highlight: z.string().optional() }),
]);

export const collections = {
  blog: defineCollection({
    loader: glob({ pattern: '*/index.md', base: './src/content/blog', generateId: ({ entry }) => entry.split('/')[0] }),
    schema: z.object({
      title: z.string().max(90),
      description: z.string().max(170),
      date: z.coerce.date(),
      updated: z.coerce.date().optional(),
      tags: z.array(z.string()).default([]),
      draft: z.boolean().default(false),
      card: card.optional(),
    }),
  }),
};
