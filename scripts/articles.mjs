// Local only: the public site's CI never needs access to the private writing repo.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { z } from 'astro/zod';

const writing = resolve('../writing');
/** @param {...string} args */
function git(...args) {
  return execFileSync('git', args, { encoding: 'utf8' });
}
/** @param {...string} args */
function privateGit(...args) {
  return git('-C', writing, ...args);
}

// Fetch without checking out or merging over the writer's local edits.
privateGit('fetch', '--quiet', 'origin', 'main');
const revision = privateGit('rev-parse', 'FETCH_HEAD').trim();
const entries = privateGit('ls-tree', '-r', '--name-only', revision, 'drafts')
  .split('\n')
  .flatMap((path) => {
    const match = /^drafts\/([a-z0-9-]+)\/([a-z0-9]+(?:-[a-z0-9]+)*)\/article\.md$/.exec(path);
    return match
      ? [{ path, id: `${match[1]}/${match[2]}`, target: `content/posts/${match[2]}.md` }]
      : [];
  });

const [id, date, hash, ...extra] = process.argv.slice(2);
if (!id) {
  for (const entry of entries) {
    const commit = privateGit('log', '-1', '--format=%h', revision, '--', entry.path).trim();
    console.log(commit, existsSync(entry.target) ? 'slug exists' : 'new', entry.id);
  }
} else {
  const entry = entries.find((item) => item.id === id);
  if (!entry || !date || !hash || extra.length || !z.iso.date().safeParse(date).success)
    throw Error('Expected: npm run articles -- PROJECT/SLUG YYYY-MM-DD APPROVED_SHA256');
  if (existsSync(entry.target)) throw Error('Slug already exists. Review updates manually.');
  if (!git('branch', '--show-current').trim() || git('branch', '--show-current').trim() === 'main')
    throw Error('Switch to a review branch first.');
  if (git('status', '--porcelain')) throw Error('Start with a clean portfolio checkout.');
  const raw = privateGit('show', `${revision}:${entry.path}`).replaceAll('\r\n', '\n').trim();
  if (createHash('sha256').update(raw).digest('hex') !== hash)
    throw Error('The remote revision differs from the approved preview. Review it again.');
  // Validate the private handoff instead of importing any arbitrary draft or adjacent files.
  const match = /^# ([^\n]+)\n\n\*([^\n]+)\*\n\n([\s\S]+)$/.exec(raw);
  if (!match) throw Error('Unexpected article format.');
  const [, title, description, body] = match.map((part) => part.trim());
  const expected = `---\ntitle: ${JSON.stringify(title)}\ndescription: ${JSON.stringify(description)}\ndate: "${date}"\n---\n\n${body}\n`;
  const file = resolve(
    writing,
    'drafts',
    id,
    'handoff',
    entry.target.slice('content/posts/'.length),
  );
  if (readFileSync(file, 'utf8') !== expected)
    throw Error('Handoff does not match approved revision.');
  writeFileSync(entry.target, expected, { flag: 'wx' });
  execFileSync('npm', ['run', 'check'], { stdio: 'inherit' });
  git('add', '--', entry.target);
  console.log(git('commit', '--only', '-m', `Add ${title}`, '--', entry.target));
  console.log('Local commit only. Review before pushing to a public PR.');
}
