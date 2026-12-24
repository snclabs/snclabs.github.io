// Runs after `vite build`: writes a static page per public project, sitemap.xml and llms.txt
// into dist/. The pages are plain HTML so search crawlers read them without running scripts.
import fs from 'node:fs/promises';
import path from 'node:path';
import { SITE, ORG, projects, pageUrl, repoUrl } from '../src/data/projects.js';

const esc = (value) => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const json = (value) => JSON.stringify(value, null, 2).replace(/</g, '\\u003c');

const css = `:root{color-scheme:light dark;--bg:#f7f9fc;--fg:#0c1626;--muted:#4a5b73;--line:#d6deea;--accent:#0b5fd6;--card:#fff;--code:#eef2f8}
@media (prefers-color-scheme:dark){:root{--bg:#050b14;--fg:#e6f0ff;--muted:#a8b8cf;--line:#1d2b40;--accent:#83caff;--card:#0b1524;--code:#0f1c2f}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.65 system-ui,-apple-system,"Segoe UI","Apple SD Gothic Neo","Malgun Gothic",sans-serif}
a{color:var(--accent)}main,header,footer{max-width:880px;margin:0 auto;padding:0 16px}
header{display:flex;justify-content:space-between;align-items:center;gap:12px;padding-top:20px;padding-bottom:20px;border-bottom:1px solid var(--line)}
header a{text-decoration:none;font-weight:600}h1{font-size:clamp(2rem,6vw,3rem);line-height:1.1;margin:40px 0 8px}
.tagline{font-size:1.2rem;margin:0 0 24px}.meta{color:var(--muted);font-size:.9rem}h2{margin-top:40px;font-size:1.3rem}
.actions{display:flex;flex-wrap:wrap;gap:10px;margin:24px 0}.actions a{border:1px solid var(--accent);border-radius:999px;padding:8px 16px;text-decoration:none;font-weight:600}
.actions a.primary{background:var(--accent);color:var(--bg)}section.ko{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:4px 20px 12px;margin-top:32px}
pre{background:var(--code);border-radius:8px;padding:14px;overflow-x:auto;font-size:.9rem}li{margin:4px 0}
footer{border-top:1px solid var(--line);margin-top:56px;padding-top:20px;padding-bottom:40px;color:var(--muted);font-size:.9rem}`;

function page(project) {
  const url = pageUrl(project);
  const repo = repoUrl(project);
  const title = `${project.title} | SNC Labs`;
  const others = projects.filter((other) => other !== project);
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareSourceCode',
    name: project.name,
    description: project.description,
    url,
    codeRepository: repo,
    programmingLanguage: project.language,
    license: `https://spdx.org/licenses/${project.license}.html`,
    version: project.version,
    keywords: project.keywords.join(', '),
    author: { '@type': 'Organization', name: 'SNC Labs', url: `${SITE}/` },
  };
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${esc(title)}</title>
<meta name="description" content="${esc(project.description)}" />
<link rel="canonical" href="${url}" />
<link rel="alternate" hreflang="en" href="${url}" />
<meta property="og:type" content="website" />
<meta property="og:title" content="${esc(`${project.name} — ${project.tagline}`)}" />
<meta property="og:description" content="${esc(project.description)}" />
<meta property="og:url" content="${url}" />
<meta property="og:image" content="${SITE}/social-cover-v2.png" />
<meta name="twitter:card" content="summary_large_image" />
<link rel="icon" type="image/svg+xml" href="/favicon.svg" />
<script type="application/ld+json">
${json(ld)}
</script>
<style>${css}</style>
</head>
<body>
<header><a href="/">SNC Labs</a><a href="${repo}">GitHub ↗</a></header>
<main>
<h1>${esc(project.name)}</h1>
<p class="tagline">${esc(project.tagline)}</p>
<p class="meta">Version ${esc(project.version)} · ${esc(project.language)} · ${esc(project.license.replace('-', ' License '))} · Open source by SNC Labs</p>
<p>${esc(project.description)}</p>
<div class="actions"><a class="primary" href="${repo}">Source code on GitHub</a><a href="${repo}#readme">README</a><a href="${repo}/issues">Issues</a></div>
<h2>Features</h2>
<ul>${project.features.map((item) => `<li>${esc(item)}</li>`).join('')}</ul>
<h2>Where it fits</h2>
<ul>${project.uses.map((item) => `<li>${esc(item)}</li>`).join('')}</ul>
<p>${esc(project.notFor)}</p>
<h2>Quick start</h2>
<p>Build from a checkout of <a href="${repo}">${repo.replace('https://', '')}</a>:</p>
<pre><code>${esc(project.quickstart)}</code></pre>
<h2>Documentation</h2>
<ul>${project.docs.map(([label, file]) => `<li><a href="${repo}/blob/main/${file}">${esc(label)}</a></li>`).join('')}<li><a href="${repo}/blob/main/README.ko.md">한국어 README</a></li></ul>
<section class="ko" lang="ko">
<h2>${esc(project.name)} 소개</h2>
<p><strong>${esc(project.taglineKo)}</strong></p>
<p>${esc(project.descriptionKo)}</p>
<p><a href="${repo}/blob/main/README.ko.md">한국어 문서 보기</a></p>
</section>
<h2>More from SNC Labs</h2>
<ul>${others.map((other) => `<li><a href="/${other.slug}/">${esc(other.name)}</a> — ${esc(other.tagline)}</li>`).join('')}<li><a href="${ORG}">All SNC Labs projects on GitHub</a></li></ul>
</main>
<footer>© SNC Labs. 에스앤씨(주) · <a href="/">snclabs.github.io</a> · Licensed under ${esc(project.license.replace('-', ' License '))}</footer>
</body>
</html>
`;
}

const dist = path.resolve('dist');
for (const project of projects) {
  await fs.mkdir(path.join(dist, project.slug), { recursive: true });
  await fs.writeFile(path.join(dist, project.slug, 'index.html'), page(project));
}

const urls = [`${SITE}/`, ...projects.map(pageUrl)];
await fs.writeFile(path.join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((url) => `  <url><loc>${url}</loc></url>`).join('\n')}
</urlset>
`);

await fs.writeFile(path.join(dist, 'llms.txt'), `# SNC Labs

> SNC Labs (에스앤씨) develops and operates SAP and web-based business systems, and publishes open-source software: CtxVault, ScriptMesh and SpliceCache for AI applications, and PlantFlowDB for plant connection networks.

## Open-source projects

${projects.map((project) => `- [${project.name}](${pageUrl(project)}): ${project.tagline} Source: ${repoUrl(project)}`).join('\n')}

## Company

- [SNC Labs](${SITE}/): company site (Korean)
- [GitHub organization](${ORG}): public repositories
`);

console.log(`SEO files: ${projects.length} project pages, sitemap.xml (${urls.length} URLs), llms.txt`);
