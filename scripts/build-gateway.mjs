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

const live = personas.find((p) => p.id === 'recruiter') ?? personas.find((p) => p.status === 'live');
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

const goArrow =
  '<svg class="tour-go" viewBox="0 0 18 18" aria-hidden="true"><path d="M3 9h11M10 4.5 14.5 9 10 13.5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';
const doors = personas
  .map((p, i) => {
    const key = String(i + 1);
    const href = `${p.id}/`;
    return [
      `        <li><a class="tour" href="${esc(href)}" data-id="${esc(p.id)}" data-key="${key}" data-name="${esc(p.label)}" data-what="${esc(`${p.world ?? ''}. ${p.what}`)}" aria-keyshortcuts="${key}">`,
      `          <span class="key" aria-hidden="true">${key}</span>`,
      `          <span><span class="tour-name">${esc(p.label)}<span class="last">Last visit</span></span><span class="tour-who">${p.id === 'recruiter' ? '<span class="dot" title="Available 2027"></span> ' : ''}${esc(p.who)}</span></span>`,
      `          ${goArrow}`,
      `        </a></li>`,
    ].join('\n');
  })
  .join('\n') + '\n';

const liveCount = personas.filter((p) => p.status === 'live').length;
const status = `    <p class="floor-l label"><span class="dot"></span>Now showing · ${liveCount} tour${liveCount === 1 ? '' : 's'}, one body of work</p>\n`;
const skip = `    <p class="floor-r">Previous exhibition: <a href="blueprint/">Blueprint (2026)</a></p>\n`;
const contact = `      <a href="mailto:${esc(profile.email)}">Contact</a>\n`;

const replaceRegion = (html, name, body) => {
  const re = new RegExp(`(<!-- gen:${name} -->\\n)[\\s\\S]*?([ \\t]*<!-- /gen:${name} -->)`);
  if (!re.test(html)) throw new Error(`build-gateway: missing <!-- gen:${name} --> region`);
  return html.replace(re, (_, a, b) => a + body + b);
};

const outputs = new Map();
const gatewayPath = join(root, 'public', 'gateway.html');
let gateway = readFileSync(gatewayPath, 'utf8');
for (const [name, body] of Object.entries({ meta, status, doors, skip, contact })) gateway = replaceRegion(gateway, name, body);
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
