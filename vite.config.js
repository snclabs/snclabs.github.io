import { defineConfig } from 'vite';
import { renderServices } from './src/components/ServiceCards.js';
import { renderJourney } from './src/components/JourneyMarkup.js';
import { SITE, ORG, projects } from './src/data/projects.js';
// Crawlable links to the project pages (the live GitHub list below is loaded by script).
const projectLinks = `<nav class="project-links" aria-label="공개 프로젝트"><p>공개 프로젝트</p><ul>${projects.map((p) => `<li><a class="inline-link" href="/${p.slug}/">${p.name} <span aria-hidden="true">↗</span></a></li>`).join('')}</ul></nav>`;
const orgLd = `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'Organization', name: 'SNC Labs', alternateName: ['에스앤씨', 'SNC'], url: `${SITE}/`, logo: `${SITE}/favicon.svg`, sameAs: [ORG], subjectOf: projects.map((p) => ({ '@type': 'SoftwareSourceCode', name: p.name, url: `${SITE}/${p.slug}/`, codeRepository: `${ORG}/${p.slug}` })) })}</script>`;
const brand = `<svg class="brand-mark" viewBox="0 0 106 42" aria-hidden="true"><path d="M3 10h27v7H10v6h20v17H3v-7h20v-4H3zm34 30V10h7l19 20V10h7v30h-7L44 20v20zm40-30h26v7H84v16h19v7H77z" fill="currentColor"/><path class="brand-check" d="m83 3 8 7 13-10" fill="none" stroke="currentColor" stroke-width="4"/></svg><span>Labs.</span>`;
export default defineConfig({ base: '/', plugins: [{ name: 'snc-static-content', transformIndexHtml: (html) => html.replaceAll('<!-- SNC_BRAND -->', brand).replace('<!-- SNC_SERVICES -->', renderServices()).replace('<!-- SNC_JOURNEY -->', renderJourney()).replace('<!-- SNC_PROJECTS -->', projectLinks).replace('<!-- SNC_LD -->', orgLd) }], build: { target: 'es2022' } });
