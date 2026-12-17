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
      // Keep the original GUIDs so feed readers don't mark old posts as new.
      customData: `<guid isPermaLink="true">https://with-context.co${link}</guid>`,
    })),
  });
}
