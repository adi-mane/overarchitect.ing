import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import type { APIContext } from 'astro';
export async function GET(context: APIContext) {
  const all = await getCollection('articles');
  return rss({ title: 'overarchitect.ing', description: 'Simple things, made unreasonably complicated.', site: context.site!,
    items: all.map((a) => ({ title: a.data.title, description: a.data.description, pubDate: a.data.published, link: `/articles/${a.id}/` })) });
}
