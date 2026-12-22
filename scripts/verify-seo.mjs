// Search-readiness checks on the built site (dist/): crawler access, sitemap, per-page
// metadata, JSON-LD and accidental secrets. Run after `npm run build`.
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import { SITE, projects } from '../src/data/projects.js';

const read = (file) => fs.readFile(path.join('dist', file), 'utf8');
const robots = await read('robots.txt');
const groups = robots.split(/\n\s*\n/).map((group) => group.trim());
const oai = groups.find((group) => /^User-agent:\s*OAI-SearchBot$/mi.test(group));
assert(oai && /^Allow:\s*\/\s*$/mi.test(oai) && !/^Disallow:\s*\/\s*$/mi.test(oai), 'robots.txt must allow OAI-SearchBot');
assert(!/^Disallow:\s*\/\s*$/mi.test(robots), 'robots.txt must not block the whole site');
assert(robots.includes(`Sitemap: ${SITE}/sitemap.xml`), 'robots.txt must name the sitemap');

const sitemap = await read('sitemap.xml');
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
assert.deepEqual(locs, [`${SITE}/`, ...projects.map((p) => `${SITE}/${p.slug}/`)], 'sitemap.xml lists the home page and every project page');

const titles = new Set();
for (const loc of locs) {
  const file = path.join(new URL(loc).pathname, 'index.html');
  const html = await read(file);
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
  assert(title && !titles.has(title), `${loc}: unique <title>`); titles.add(title);
  assert(/<meta name="description" content="[^"]{50,}"/.test(html), `${loc}: description`);
  assert(html.includes(`<link rel="canonical" href="${loc}" />`), `${loc}: canonical equals the sitemap URL`);
  assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, `${loc}: exactly one <h1>`);
  assert(!/noindex|nofollow/i.test(html), `${loc}: no noindex/nofollow`);
  const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  assert(ld.length >= 1, `${loc}: JSON-LD present`);
  for (const [, body] of ld) JSON.parse(body);
}
const home = await read('index.html');
for (const p of projects) assert(home.includes(`href="/${p.slug}/"`), `home page links to /${p.slug}/ without scripts`);
for (const p of projects) {
  const html = await read(`${p.slug}/index.html`);
  assert(html.includes(`https://github.com/snclabs/${p.slug}`) && html.includes(p.version), `${p.slug}: repository link and version`);
}
const llms = await read('llms.txt');
for (const p of projects) assert(llms.includes(`${SITE}/${p.slug}/`), `llms.txt lists ${p.slug}`);

// Nothing that looks like a credential may be published.
const secret = /(gh[pousr]_[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|-----BEGIN [A-Z ]*PRIVATE KEY-----|xox[baprs]-[A-Za-z0-9-]{10,}|sk-[A-Za-z0-9]{20,})/;
async function scan(dir) {
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) await scan(full);
    else if (/\.(html|js|css|txt|xml|json|svg)$/.test(entry.name)) assert(!secret.test(await fs.readFile(full, 'utf8')), `Possible secret in ${full}`);
  }
}
await scan('dist');
console.log(`Search readiness (robots, sitemap ${locs.length} URLs, metadata, JSON-LD, links, llms.txt, secrets): PASS`);
