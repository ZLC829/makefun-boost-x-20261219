// Entry program for make.fun's "Boost make.fun's newest posts on X" bounty.
// The scored work is the four quote posts named in POSTS.json; this program
// validates that list (1-4 X status URLs, all from one account) and copies it
// to the output directory unchanged, so both grader runs write identical bytes.
import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const source = join(botDir, 'POSTS.json');

const parsed = JSON.parse(readFileSync(source, 'utf8')) as { posts?: unknown };
if (!Array.isArray(parsed.posts) || parsed.posts.length < 1 || parsed.posts.length > 4) {
  console.error('POSTS.json must list between 1 and 4 posts');
  process.exit(1);
}
if (new Set(parsed.posts).size !== parsed.posts.length) {
  console.error('POSTS.json must not list the same post twice');
  process.exit(1);
}
const handles = new Set<string>();
for (const post of parsed.posts) {
  const match = typeof post === 'string'
    ? post.match(/^https:\/\/(?:x|twitter)\.com\/([A-Za-z0-9_]+)\/status\/\d+$/)
    : null;
  if (!match) {
    console.error(`not an X status URL: ${String(post)}`);
    process.exit(1);
  }
  handles.add(match[1].toLowerCase());
}
if (handles.size !== 1) {
  console.error('all posts must come from one X account');
  process.exit(1);
}

mkdirSync(outputDir, { recursive: true });
copyFileSync(source, join(outputDir, 'POSTS.json'));
