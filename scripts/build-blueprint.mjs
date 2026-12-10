/**
 * Generates the content regions of public/blueprint.html from data/*.json,
 * so the JSON files are the single source of truth for site content.
 *
 * Each region sits between marker comments in blueprint.html, e.g.
 *   <!-- gen:hero --> ... <!-- /gen:hero -->     (HTML regions)
 *   /* gen:data *\/ ... /* /gen:data *\/          (inline JS data arrays)
 * Everything outside the markers is left untouched. The result is also
 * mirrored to public/<persona>/index.html for the persona in data/personas.json
 * whose design is "blueprint" (e.g. /recruiter/).
 *
 * Usage: node scripts/build-blueprint.mjs [--check]
 *   --check  exit 1 if blueprint.html is out of date with the JSON (no write)
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const read = (f) => JSON.parse(readFileSync(join(root, 'data', f), 'utf8'));
const optional = (f) => (existsSync(join(root, 'data', f)) ? read(f) : null);

const profile = read('profile.json');
const projects = read('projects.json');
const experience = read('experience.json');
const publications = read('publications.json');
const certifications = optional('certifications.json');
// The persona whose view is the Blueprint (see data/personas.json); the page is
// mirrored to public/<id>/index.html and served at /<id>/.
const blueprintPersona = (optional('personas.json') ?? []).find((p) => p.design === 'blueprint');
const blueprintDir = blueprintPersona?.id ?? 'blueprint';
const blueprintUrl = `${profile.siteUrl.replace(/\/$/, '')}/${blueprintDir}/`;
const skills = read('skills.json');

const esc = (v) =>
  String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const byOrder = (a, b) => (a.blueprint.order ?? 99) - (b.blueprint.order ?? 99);
const pad = (i) => String(i + 1).padStart(2, '0');

// ── Featured work (Sheet 02) ─────────────────────────────────────────────────
const featured = projects.filter((p) => p.blueprint).sort(byOrder);
const PJ = featured.map((p, i) => ({
  n: pad(i),
  t: p.name,
  s: p.blueprint.subtitle,
  d: p.blueprint.desc,
  st: p.blueprint.stages,
  m: p.blueprint.metrics,
  g: p.blueprint.tags,
  u: p.blueprint.url ?? p.demo ?? p.code,
}));

// ── Research + certifications (Sheet 04) ─────────────────────────────────────
const research = publications.filter((p) => p.blueprint).sort(byOrder);
const certs = (certifications ?? []).filter((c) => c.blueprint).sort(byOrder);
const RS = [...research, ...certs].map((r, i) => [
  pad(i),
  r.blueprint.title,
  r.blueprint.line,
  r.blueprint.state,
  r.link ?? null,
]);

// ── Path timeline (Sheet 05) ─────────────────────────────────────────────────
const TL = experience
  .filter((e) => e.blueprint)
  .sort(byOrder)
  .map((e) => [e.blueprint.date, e.blueprint.title, e.blueprint.summary]);

// ── Contact links (Sheet 06) ─────────────────────────────────────────────────
const LK = profile.contactLinks.map((l) => [l.label, l.url]);

// One array item per line keeps the generated diff readable.
const list = (arr) => `[\n${arr.map((x) => JSON.stringify(x)).join(',\n')}\n]`;
const dataBlock = [
  `var PJ=${list(PJ)};`,
  `var RS=${list(RS)};`,
  `var TL=${list(TL)};`,
  `var LK=${list(LK)};`,
  '',
].join('\n\n');

const heroBlock = profile.hero
  .map((r, i) => `  <div${i === 0 ? ' class="stampw"' : ''}><b>${esc(r.label)}</b><span>${esc(r.value)}</span></div>`)
  .join('\n') + '\n';

const footerWork = featured
  .map((p) => {
    const url = p.blueprint.url ?? p.demo ?? p.code;
    return `        <li><a href="${esc(url)}" target="_blank" rel="noopener">${esc(p.blueprint.short ?? p.name)}</a></li>`;
  })
  .join('\n') + '\n';

const skillsBlock = skills
  .map(
    (c) =>
      `  <div class="skill-group"><b>${esc(c.title)}</b><div class="tg">${c.skills
        .map((s) => `<i>${esc(s.name)}</i>`)
        .join('')}</div></div>`,
  )
  .join('\n') + '\n';

// ── <head> meta: SEO, Open Graph, structured data ────────────────────────────
const s = profile.socials;
const pageTitle = `${profile.name} — Backend Engineer · Applied ML`;
const personLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: profile.name,
  url: profile.siteUrl,
  jobTitle: 'Backend Engineer',
  description: profile.description,
  alumniOf: { '@type': 'CollegeOrUniversity', name: 'Bennett University' },
  sameAs: [s.github, s.linkedin, s.orcid, s.scholar, s.leetcode, s.codechef].filter(Boolean),
};
const metaBlock = [
  `<title>${esc(pageTitle)}</title>`,
  `<meta name="description" content="${esc(profile.description)}">`,
  `<link rel="canonical" href="${esc(blueprintUrl)}">`,
  `<meta property="og:type" content="profile">`,
  `<meta property="og:title" content="${esc(pageTitle)}">`,
  `<meta property="og:description" content="${esc(profile.description)}">`,
  `<meta property="og:url" content="${esc(blueprintUrl)}">`,
  `<meta property="og:image" content="${esc(profile.siteUrl)}/images/og-image.jpg">`,
  `<meta name="twitter:card" content="summary_large_image">`,
  `<meta name="twitter:image" content="${esc(profile.siteUrl)}/images/og-image.jpg">`,
  `<meta name="twitter:title" content="${esc(pageTitle)}">`,
  `<meta name="twitter:description" content="${esc(profile.description)}">`,
  `<script type="application/ld+json">${JSON.stringify(personLd).replace(/</g, '\\u003c')}</script>`,
  '',
].join('\n');

// ── Apply to blueprint.html ──────────────────────────────────────────────────
const regions = {
  html: { meta: metaBlock, hero: heroBlock, 'footer-work': footerWork, skills: skillsBlock },
  js: { data: dataBlock },
};

const src = join(root, 'public', 'blueprint.html');
const before = readFileSync(src, 'utf8');
let out = before;

for (const [name, body] of Object.entries(regions.html)) {
  const re = new RegExp(`(<!-- gen:${name} -->\\n)[\\s\\S]*?(<!-- /gen:${name} -->)`);
  if (!re.test(out)) {
    if (name === 'skills') continue; // optional region
    throw new Error(`build-blueprint: missing <!-- gen:${name} --> region`);
  }
  out = out.replace(re, (_, a, b) => a + body + b);
}
for (const [name, body] of Object.entries(regions.js)) {
  const re = new RegExp(`(/\\* gen:${name} \\*/\\n)[\\s\\S]*?(/\\* /gen:${name} \\*/)`);
  if (!re.test(out)) throw new Error(`build-blueprint: missing /* gen:${name} */ region`);
  out = out.replace(re, (_, a, b) => a + body + b);
}

// ── Static fallbacks for live coding stats (shown if the live APIs fail) ─────
const coding = optional('coding-stats.json');
const ccPath = join(root, 'public', 'data', 'codechef.json');
const codechef = existsSync(ccPath) ? JSON.parse(readFileSync(ccPath, 'utf8')) : null;
const setCounter = (id, value) => {
  if (value === undefined || value === null) return;
  out = out.replace(
    new RegExp(`(<b id="${id}" data-c=")[^"]*(">)[^<]*(</b>)`),
    (_, a, b, c) => `${a}${value}${b}${value}${c}`,
  );
};
const setText = (id, tag, value) => {
  if (value === undefined || value === null) return;
  out = out.replace(
    new RegExp(`(<${tag} id="${id}"[^>]*>)[^<]*(</${tag}>)`),
    (_, a, b) => `${a}${esc(value)}${b}`,
  );
};
if (coding?.leetcode) {
  const lc = coding.leetcode;
  setCounter('lc-total', lc.solved);
  setCounter('lc-easy', lc.easy);
  setCounter('lc-med', lc.medium);
  setCounter('lc-hard', lc.hard);
  setText('lc-active-days', 'b', lc.activeDays);
  setText('lc-streak', 'b', `${lc.maxStreak}-Day`);
}
if (codechef?.rating) {
  setCounter('cc-rating', codechef.rating);
  setCounter('cc-max', codechef.highestRating);
  if (codechef.lastContest?.rank) setText('cc-rank', 'b', `Rank ${codechef.lastContest.rank}`);
  if (codechef.lastContest?.name) setText('cc-contest-name', 'span', codechef.lastContest.name);
}

if (process.argv.includes('--check')) {
  const mirror = join(root, 'public', blueprintDir, 'index.html');
  if (out !== before || !existsSync(mirror) || readFileSync(mirror, 'utf8') !== out) {
    console.error('build-blueprint: public/blueprint.html is out of date — run `npm run blueprint`');
    process.exit(1);
  }
  console.log('build-blueprint: up to date');
  process.exit(0);
}

writeFileSync(src, out);
mkdirSync(join(root, 'public', blueprintDir), { recursive: true });
writeFileSync(join(root, 'public', blueprintDir, 'index.html'), out);
console.log(
  `build-blueprint: ${PJ.length} projects, ${RS.length} research rows, ${TL.length} timeline items, ${skills.length} skill groups`,
);
