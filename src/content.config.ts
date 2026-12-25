import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
// The same in all ten versions, so articles can move between them. Add optional fields if you need them; don't rename these.
const part = z.number().min(0).max(5);
const articles = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/articles' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    number: z.number(), // its number in the top 50
    goal: z.string(), // the tiny goal, one sentence
    published: z.coerce.date(),
    parts: z.string(), budget: z.string(), readyBy: z.string(), people: z.string(), // the four numbers, or "unknown"
    overkill: z.object({ parts: part, precision: part, dependencies: part, ceremony: part, cost: part }),
    payoff: z.number().min(0).max(10),
    verdict: z.enum(['Marvel', 'Monument', 'Masterstroke', 'Shrug']),
    alternative: z.string(), // the red box: the simple thing that would have worked
    // Optional. The four header cells, each with the page it came from. Use it to show a known fact where one of the four numbers is unknown.
    facts: z.array(z.object({ label: z.string(), value: z.string(), url: z.url() })).length(4).optional(),
    sources: z.array(z.object({ name: z.string(), url: z.url() })),
  }),
});
export const collections = { articles };
