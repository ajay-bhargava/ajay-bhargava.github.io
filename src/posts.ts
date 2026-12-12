import type { MarkdownInstance } from 'astro';
import { z } from 'astro/zod';

const metadata = z.object({
  title: z.string().trim().min(1),
  description: z.string().trim().min(1),
  date: z.iso.date(),
});

const files = import.meta.glob<MarkdownInstance<Record<string, unknown>>>('../content/posts/*.md', {
  eager: true,
});
export const posts = Object.entries(files)
  .map(([file, { frontmatter, Content }]) => {
    const result = metadata.safeParse(frontmatter);
    if (!result.success) throw new Error(`${file}: ${result.error.message}`);
    const slug = file.slice(file.lastIndexOf('/') + 1, -3);
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error(`Invalid article slug: ${file}`);
    const path = `${result.data.date.slice(0, 4)}/${slug}`;
    return {
      ...result.data,
      Content,
      path,
      link: `/blog/${path}/`,
      label: new Date(result.data.date).toLocaleDateString('en-US', {
        timeZone: 'UTC',
        dateStyle: 'long',
      }),
    };
  })
  .sort((a, b) => b.date.localeCompare(a.date));

export type Post = (typeof posts)[number];
