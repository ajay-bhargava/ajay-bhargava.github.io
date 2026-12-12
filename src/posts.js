const files = import.meta.glob('../content/posts/*.md', { eager: true });
export const posts = Object.entries(files).map(([file, {frontmatter, Content}]) => {
  const slug = file.split('/').pop().replace(/\.md$/, '');
  const path = `${frontmatter.date.slice(0,4)}/${slug}`;
  return { ...frontmatter, Content, path, link: `/blog/${path}/`, label: new Date(frontmatter.date).toLocaleDateString('en-US',{timeZone:'UTC', dateStyle:'long'}) };
}).sort((a,b) => b.date.localeCompare(a.date));
