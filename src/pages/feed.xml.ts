import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { posts } from '../posts';

export function GET({ site }: APIContext) {
  if (!site) throw new Error('Set the canonical site URL before generating RSS.');
  return rss({
    site,
    title: 'Ajay Bhargava',
    description: 'Science, software and AI',
    items: posts.map(({ title, link, description, date }) => ({
      title,
      link,
      description,
      pubDate: new Date(date),
    })),
  });
}
