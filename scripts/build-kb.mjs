/* Writes functions/knowledge.txt from src/data/kb.ts and the starter blog guides, so the chat function
   answers from the same facts the website shows. Runs before every functions deploy (firebase.json
   predeploy) and with `npm run kb`. */
import { build } from 'esbuild';
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const dir = mkdtempSync(join(tmpdir(), 'shield-kb-'));
const out = join(dir, 'kb.mjs');
try {
  await build({ entryPoints: [join(root, 'src/data/kb.ts')], bundle: true, format: 'esm', platform: 'node', outfile: out, logLevel: 'error' });
  const { brief } = await import(pathToFileURL(out).href);
  if (!brief || brief.length < 1000) throw new Error('The knowledge brief looks empty.');
  const posts = JSON.parse(readFileSync(join(root, 'src/data/starter-posts.json'), 'utf8')).filter((p) => p.status === 'published');
  const guides = posts.map((p) => `GUIDE: ${p.title} (/blog/${p.slug}/)\n${p.body.replace(/\*\*/g, '')}`).join('\n\n');
  const text = `${brief}\nBLOG GUIDES:\n${guides}\n`;
  writeFileSync(join(root, 'functions/knowledge.txt'), text);
  console.log(`functions/knowledge.txt: ${text.length} characters`);
} finally {
  rmSync(dir, { recursive: true, force: true });
}
