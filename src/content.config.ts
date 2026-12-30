import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const explorations = defineCollection({
  loader: glob({ pattern: '*.{md,mdx}', base: './src/content/explorations' }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    href: z.string().optional(),
    cardDescription: z.string().optional(),
    tags: z.array(z.string()).default([]),
    order: z.number().default(100),
    draft: z.boolean().default(false),
    cover: z.string().optional(),
    coverAlt: z.string().optional(),
    cardCover: z.string().optional(),
    color: z.string().optional(),
    date: z.string().optional(),
  }),
});

export const collections = { explorations };
