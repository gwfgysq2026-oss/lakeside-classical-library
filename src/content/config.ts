import { defineCollection, z } from 'astro:content';
import { FIXED_CATEGORIES } from '../utils/constants';

const booksCollection = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string().min(1),
    description: z.string().min(1),
    pubDate: z.coerce.date(),
    category: z.enum(FIXED_CATEGORIES),
    tags: z.array(z.string()).default([]),
    cover: z.string().optional(),
    wordCount: z.number().int().nonnegative().optional(),
    author: z.string().optional(),
  }),
});

export const collections = {
  books: booksCollection,
};