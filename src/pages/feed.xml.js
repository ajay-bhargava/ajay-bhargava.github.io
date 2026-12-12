import rss from '@astrojs/rss';
import { posts } from '../posts.js';
export function GET({site}) {
  return rss({site, title:'Ajay Bhargava', description:'Science, software and AI',
    items:posts.map(({ title, link, description, date }) => ({title, link, description, pubDate:new Date(date)}))});
}
