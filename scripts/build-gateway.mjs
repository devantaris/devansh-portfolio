/**
 * Builds the visitor gateway (public/gateway.html, served at "/") and the
 * "in drafting" pages for personas that don't have a design yet, from
 * data/personas.json.
 *
 *   - gateway.html: fills the <!-- gen:* --> regions (meta, title-block status,
 *     the five doors, the skip link)
 *   - public/<id>/index.html for every persona with status "soon", rendered from
 *     scripts/templates/soon.html
 *
 * The persona with design "blueprint" is served by the Blueprint itself;
 * build-blueprint.mjs mirrors blueprint.html to public/<id>/index.html.
 *
 * All links are relative so the pages work at "/" (Vercel) and under a
 * sub-path (GitHub Pages).
 *
 * Usage: node scripts/build-gateway.mjs [--check]
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const read = (f) => JSON.parse(readFileSync(join(root, 'data', f), 'utf8'));
const profile = read('profile.json');
const personas = read('personas.json');

const esc = (v) =>
  String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const pad = (i) => String(i).padStart(2, '0');
const site = profile.siteUrl.replace(/\/$/, '');
const arrow =
  '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 12.5l9-9M5.5 3.5h7v7" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>';

const live = personas.find((p) => p.design === 'blueprint') ?? personas.find((p) => p.status === 'live');
if (!live) throw new Error('build-gateway: no persona has status "live"');
const href = (p) => `${p.id}/`;

// ── gateway.html ─────────────────────────────────────────────────────────────
const description = `Devansh Kumar — backend engineer and applied-ML builder. Pick why you're visiting and open the version of the portfolio made for you.`;
const meta = [
  `<title>Devansh Kumar — Portfolio</title>`,
  `<meta name="description" content="${esc(description)}">`,
  `<link rel="canonical" href="${esc(site)}/">`,
  `<meta property="og:type" content="website">`,
  `<meta property="og:title" content="Devansh Kumar — Portfolio">`,
  `<meta property="og:description" content="${esc(description)}">`,
  `<meta property="og:url" content="${esc(site)}/">`,
  `<meta property="og:image" content="${esc(site)}/images/og-image.jpg">`,
  `<meta name="twitter:card" content="summary_large_image">`,
  '',
].join('\n');

const doors = personas
  .map((p) => {
    const isLive = p.status === 'live';
    const state = isLive ? `Open the set ${arrow}` : 'In drafting';
    return [
      `    <li><a class="door ${isLive ? 'is-live' : 'is-soon'}" href="${esc(href(p))}" data-id="${esc(p.id)}">`,
      `      <span class="purpose">${esc(p.purpose)}</span>`,
      `      <span class="who"><strong>${esc(p.label)}</strong><em>${esc(p.who)}<span class="lastv">Your last visit</span></em></span>`,
      `      <span class="what">${esc(p.what)}</span>`,
      `      <span class="state">${state}</span>`,
      `      <span class="stampfx" aria-hidden="true">Issued</span>`,
      `    </a></li>`,
    ].join('\n');
  })
  .join('\n') + '\n';

const liveCount = personas.filter((p) => p.status === 'live').length;
const drafting = personas.length - liveCount;
const status = `    <div><dt>Issued</dt><dd>${drafting ? `${liveCount} of ${personas.length} sets · ${drafting} in drafting` : `All ${personas.length} sets issued`}</dd></div>\n`;
const skip = `    <a href="${esc(href(live))}">Skip straight to the full portfolio</a>\n`;

const replaceRegion = (html, name, body) => {
  const re = new RegExp(`(<!-- gen:${name} -->\\n)[\\s\\S]*?([ \\t]*<!-- /gen:${name} -->)`);
  if (!re.test(html)) throw new Error(`build-gateway: missing <!-- gen:${name} --> region`);
  return html.replace(re, (_, a, b) => a + body + b);
};

const outputs = new Map();
const gatewayPath = join(root, 'public', 'gateway.html');
let gateway = readFileSync(gatewayPath, 'utf8');
for (const [name, body] of Object.entries({ meta, status, doors, skip })) gateway = replaceRegion(gateway, name, body);
outputs.set(gatewayPath, gateway);

// ── "in drafting" pages ──────────────────────────────────────────────────────
const template = readFileSync(join(root, 'scripts', 'templates', 'soon.html'), 'utf8');
personas.forEach((p, i) => {
  if (p.status !== 'soon') return;
  const short = p.who.split('·')[0].trim().toLowerCase();
  const planned = (p.planned ?? [])
    .map((item) => `        <tr><td>${esc(item)}</td></tr>`)
    .join('\n');
  const values = {
    TITLE: `${p.label} — Devansh Kumar`,
    DESCRIPTION: p.soonIntro,
    CANONICAL: `${site}/${p.id}/`,
    ID: p.id,
    PURPOSE: p.purpose.toLowerCase(),
    WHO: p.who,
    WHO_SHORT: p.who.split('·')[0].trim(),
    HEADING: p.soonHeading,
    INTRO: p.soonIntro,
    LIVE_HREF: `../${href(live)}`,
    EMAIL: profile.email,
    MAIL_SUBJECT: encodeURIComponent(`Portfolio — ${p.who}`),
    SHEET: pad(i + 1),
    SHORT: short,
    PLANNED: planned,
  };
  const html = template.replace(/\{\{([A-Z_]+)\}\}/g, (m, k) => {
    if (!(k in values)) throw new Error(`build-gateway: unknown placeholder ${m}`);
    // PLANNED, LIVE_HREF, CANONICAL and MAIL_SUBJECT are already safe markup/URLs
    return ['PLANNED', 'MAIL_SUBJECT'].includes(k) ? values[k] : esc(values[k]);
  });
  outputs.set(join(root, 'public', p.id, 'index.html'), html);
});

// ── write / check ────────────────────────────────────────────────────────────
const stale = [...outputs].filter(([f, html]) => !existsSync(f) || readFileSync(f, 'utf8') !== html);
if (process.argv.includes('--check')) {
  if (stale.length) {
    console.error(`build-gateway: out of date — ${stale.map(([f]) => f.replace(root, '')).join(', ')}. Run npm run gateway`);
    process.exit(1);
  }
  console.log('build-gateway: up to date');
  process.exit(0);
}
for (const [f, html] of outputs) {
  mkdirSync(join(f, '..'), { recursive: true });
  writeFileSync(f, html);
}
console.log(
  `build-gateway: ${personas.length} doors (${liveCount} live, full portfolio at /${live.id}/), ${outputs.size - 1} drafting pages`,
);
