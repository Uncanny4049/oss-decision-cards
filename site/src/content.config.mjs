import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { docsSchema } from '@astrojs/starlight/schema';
import { cardsLoader } from './loaders/cards.mjs';

// 每张卡片的结构化字段，来自卡片的 front matter。
const card = z
	.object({
		stem: z.string(),
		folder: z.string(),
		url: z.string(),
		type: z.string(),
		project: z.string(),
		id: z.string(),
		status: z.string(),
		rating: z.string(),
		proposed: z.string(),
		decided: z.string(),
		released: z.string(),
		version: z.string(),
		recorded: z.string(),
		reviewAfter: z.string(),
		topics: z.array(z.string()),
		sources: z.array(z.string()),
		notes: z.record(z.string(), z.string()),
	})
	.optional();

export const collections = {
	docs: defineCollection({
		loader: cardsLoader(),
		schema: docsSchema({ extend: z.object({ card }) }),
	}),
};
