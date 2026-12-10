/**
 * Generates the content regions of public/recruiter/index.html (the Gallery
 * exhibition: the recruiter view) from data/*.json, so the JSON files stay the
 * single source of truth for what the page says.
 *
 * Each region sits between marker comments in the page, e.g.
 *   <!-- gen:works --> ... <!-- /gen:works -->
 * Everything outside the markers (layout, chrome, scripts) is left untouched.
 *
 * Usage: node scripts/build-gallery.mjs [--check]
 *   --check  exit 1 if the page is out of date with the JSON (no write)
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const read = (f) => JSON.parse(readFileSync(join(root, f), 'utf8'));
const optional = (f) => (existsSync(join(root, f)) ? read(f) : null);

const profile = read('data/profile.json');
const projects = read('data/projects.json');
const experience = read('data/experience.json');
const publications = read('data/publications.json');
const certifications = optional('data/certifications.json') ?? [];
const skills = read('data/skills.json');
const coding = optional('data/coding-stats.json');
const codechef = optional('public/data/codechef.json');
const exhibition = optional('data/exhibition.json') ?? {};

const PAGE = join(root, 'public', 'recruiter', 'index.html');
const SITE = profile.siteUrl.replace(/\/$/, '');
const PAGE_URL = `${SITE}/recruiter/`;
// Not in profile.json: the city the owner works from.
const LOCATION = 'Greater Noida, India';

// ── helpers ──────────────────────────────────────────────────────────────────
const esc = (v) =>
  String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ext = (href) => `href="${esc(href)}" target="_blank" rel="noopener"`;
const unquote = (s) => String(s).replace(/^["“]|["”]$/g, '');
const months = (s) => String(s).replace(/\b([A-Z])([A-Z]{2})\b/g, (_, a, b) => a + b.toLowerCase());
const titleCase = (s) =>
  String(s)
    .toLowerCase()
    .replace(/(^|[\s,(/-])([a-z])/g, (_, a, b) => a + b.toUpperCase())
    .replace(/\bIeee\b/g, 'IEEE');
const num = (n) => Number(n).toLocaleString('en-US');
const indent = (s, n) => s.split('\n').map((l) => (l ? ' '.repeat(n) + l : l)).join('\n');
const ARROW = '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M1 7h11M8 3l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>';
const DOWN = '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M7 1v11M3 8l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>';

const s = profile.socials;
const mail = `mailto:${profile.email}`;
const heroVal = (label) => profile.hero.find((h) => h.label === label)?.value ?? '';

// "Open to SWE Roles & Internships · 2027" → "Available 2027 · SWE roles & internships"
const availability = (() => {
  const m = profile.heroStatus.match(/^Open to (.+?)\s*·\s*(\d{4})$/);
  if (!m) return profile.heroStatus;
  const what = m[1].replace(/\b(Roles|Internships)\b/g, (w) => w.toLowerCase());
  return `Available ${m[2]} · ${what}`;
})();
const firstSentence = (t) => (String(t).match(/^.+?[.!?](\s|$)/) ?? [t])[0].trim();

// ── photographs (data/exhibition.json) and installation views ───────────────
const IMG = '../images/gallery';
const srcset = (name, sizes) => sizes.map((w) => `${IMG}/${name}-${w}.webp ${w}w`).join(', ');
const largest = (name, sizes) => `${IMG}/${name}-${Math.max(...sizes)}.webp`;
// A matted print that develops from silver to colour (or, for .bare, crossfades to another frame).
const printHtml = (ph, cls, sizesAttr) => `<figure class="print ${cls}" tabindex="0">
  <img src="${largest(ph.image, ph.sizes)}" srcset="${srcset(ph.image, ph.sizes)}" sizes="${sizesAttr}" width="${ph.width}" height="${ph.height}" loading="lazy" decoding="async" alt="${esc(ph.alt)}">
  <img class="develop" src="${largest(ph.develop, ph.sizes)}" srcset="${srcset(ph.develop, ph.sizes)}" sizes="${sizesAttr}" width="${ph.width}" height="${ph.height}" loading="lazy" decoding="async" alt="${esc(ph.altDevelop ?? '')}">
</figure>`;
const printLabel = (ph, cls = '') =>
  `<p class="wl print-label${cls ? ` ${cls}` : ''}"><b class="wl-title">${esc(ph.title)}</b>${(ph.lines ?? [])
    .map((l) => `<span class="wl-year">${esc(l)}</span>`)
    .join('')}${ph.hint ? `<span class="wl-hint">${esc(ph.hint)}</span>` : ''}</p>`;
const SHOT_CAPTION = exhibition.installationCaption ?? 'Installation view: live demo';
const shotHtml = (p, sizesAttr) => {
  const name = p.gallery?.shot;
  const href = p.demo;
  if (!name || !href) return '';
  return `<a class="shot" ${ext(href)}><img src="${IMG}/shots/${name}-720.webp" srcset="${IMG}/shots/${name}-720.webp 720w, ${IMG}/shots/${name}-1440.webp 1440w" sizes="${sizesAttr}" width="1440" height="900" loading="lazy" decoding="async" alt="Screenshot of the ${esc(shortName(p.name))} live demo."><span>${esc(SHOT_CAPTION)}<span class="sr"> of ${esc(shortName(p.name))} (opens the demo)</span></span></a>`;
};

// ── <head>: SEO, Open Graph, structured data ─────────────────────────────────
const pageTitle = `${profile.name} — Backend Engineer · Applied ML`;
const personLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: profile.name,
  url: PAGE_URL,
  email: `mailto:${profile.email}`,
  jobTitle: 'Backend Engineer',
  description: profile.description,
  alumniOf: { '@type': 'CollegeOrUniversity', name: 'Bennett University' },
  sameAs: [s.github, s.linkedin, s.orcid, s.scholar, s.leetcode, s.codechef].filter(Boolean),
};
const meta = [
  `<title>${esc(pageTitle)}</title>`,
  `<meta name="description" content="${esc(profile.description)}">`,
  `<link rel="canonical" href="${esc(PAGE_URL)}">`,
  `<meta property="og:type" content="profile">`,
  `<meta property="og:title" content="${esc(pageTitle)}">`,
  `<meta property="og:description" content="${esc(profile.description)}">`,
  `<meta property="og:url" content="${esc(PAGE_URL)}">`,
  `<meta property="og:image" content="${esc(SITE)}/images/og-image.jpg">`,
  `<meta name="twitter:card" content="summary_large_image">`,
  `<meta name="twitter:title" content="${esc(pageTitle)}">`,
  `<meta name="twitter:description" content="${esc(profile.description)}">`,
  `<meta name="twitter:image" content="${esc(SITE)}/images/og-image.jpg">`,
  `<script type="application/ld+json">${JSON.stringify(personLd).replace(/</g, '\\u003c')}</script>`,
].join('\n');

// ── top bar contact ──────────────────────────────────────────────────────────
const topbar = `<a href="${esc(mail)}">Contact</a>`;

// ── opening wall: statement + facts ──────────────────────────────────────────
const edu = experience.find((e) => e.id === 'education');
const cgpa = (heroVal('Education').match(/CGPA\s*([\d.]+)/) ?? [])[1] ?? '';
const gradYear = (edu?.date.match(/(\d{4})\s*$/) ?? [])[1] ?? '';
const opening = `<div class="ow-head">
  <h1 class="ow-name">${esc(profile.name.split(' ')[0])}<br>${esc(profile.name.split(' ').slice(1).join(' '))}</h1>
  <p class="ow-statement">${esc(firstSentence(profile.about.longBio))}</p>
</div>
<div class="ow-facts">
  <dl class="wl wl-meta ow-dl">
    <div><dt>Role</dt><dd>${esc(heroVal('Role'))}</dd></div>
    <div><dt>Education</dt><dd>B.Tech CSE, Bennett University<br>CGPA ${esc(cgpa)} · ${esc(gradYear)}</dd></div>
    <div><dt>Status</dt><dd><span class="dot" aria-hidden="true"></span> ${esc(availability)}</dd></div>
    <div><dt>Based in</dt><dd>${esc(LOCATION)}</dd></div>
  </dl>
  <p class="ow-actions">
    <a class="btn solid" href="#room-1">Walk the works ${DOWN}</a>
    <a class="btn" href="../resume.pdf">Catalogue (PDF)</a>
  </p>
</div>`;

// ── Room I: the six works ────────────────────────────────────────────────────
// Featured works are the projects whose gallery object carries a painted figure;
// a gallery object with only { shot } just adds an installation view.
const shortName = (n) => String(n).split(' — ')[0];
const subName = (n) => String(n).split(' — ')[1] ?? '';
const works = projects
  .filter((p) => p.gallery?.figure)
  .sort((a, b) => (a.gallery.order ?? 99) - (b.gallery.order ?? 99));
const workHtml = works
  .map((p) => {
    const g = p.gallery;
    const id = `work-${p.id}`;
    const links = [
      p.code && `<a ${ext(p.code)}>Repository<span class="sr"> for ${esc(p.name)}</span></a>`,
      p.demo && `<a ${ext(p.demo)}>Live demo<span class="sr"> of ${esc(p.name)}</span></a>`,
    ].filter(Boolean);
    return `<li class="work" id="${id}">
  <div class="canvas" data-piece="${esc(p.id)}" style="--c: var(--c-${esc(g.canvas)});" aria-hidden="true">
    <span class="canvas-fig">${esc(g.figure)}<span class="canvas-unit">${esc(g.unit)}</span></span>
  </div>
  <div class="wl">
    <h3 class="wl-title">${esc(p.name)}</h3>
    <p class="wl-year">${esc(g.year)}${g.credit ? ` · ${esc(g.credit)}` : ''}</p>
    <dl class="wl-meta">
      <div><dt>Medium</dt><dd>${esc(g.medium)}</dd></div>
      <div><dt>Dimensions</dt><dd>${esc(g.figure)} ${esc(g.unit)}</dd></div>
    </dl>
    <p class="wl-text">${esc(g.text)}</p>
    <p class="wl-links">${links.join(' ')}</p>${g.shot ? `\n    ${shotHtml(p, '200px')}` : ''}
  </div>
</li>`;
  })
  .join('\n');
const worksBlock = `<ol class="track" aria-label="${works.length} works">\n${indent(workHtml, 2)}\n</ol>`;

// ── Room I: also in the collection ───────────────────────────────────────────
const also = projects.filter((p) => !p.gallery?.figure);
const alsoBlock = `<ul class="also-list">
${also
  .map((p) => {
    const href = p.demo ?? p.code;
    return `  <li><a ${ext(href)}><b>${esc(shortName(p.name))}</b><span>${esc(subName(p.name))}</span></a><p>${esc(p.tagline)}</p>${shotHtml(p, '(min-width: 1024px) 15vw, 60vw')}</li>`;
  })
  .join('\n')}
</ul>`;

// ── Room II: chronology ──────────────────────────────────────────────────────
const MON = { JAN: 1, FEB: 2, MAR: 3, APR: 4, MAY: 5, JUN: 6, JUL: 7, AUG: 8, SEP: 9, OCT: 10, NOV: 11, DEC: 12 };
const startOf = (d) => {
  const m = String(d).match(/^(?:([A-Z]{3})\s+)?(\d{4})/);
  return m ? { year: Number(m[2]), month: MON[m[1]] ?? 0 } : { year: 0, month: 0 };
};
const entries = experience
  .map((e) => ({ ...e, start: startOf(e.date) }))
  .sort((a, b) => b.start.year - a.start.year || b.start.month - a.start.month);
const years = [...new Set(entries.map((e) => e.start.year))];
const chron = exhibition.chronology ?? {};
const besideHtml = chron.beside
  ? `\n      <div class="entry-print">\n${indent(printHtml(chron.beside, 'award', '(min-width: 1024px) 22vw, 70vw'), 8)}\n        ${printLabel(chron.beside)}\n      </div>`
  : '';
const wallHtml = (chron.wall ?? []).length
  ? `\n      <div class="entry-wall">\n${chron.wall
      .map(
        (ph, i) =>
          `        <div class="hang hang-${i ? 'narrow' : 'wide'}">\n${indent(printHtml(ph, '', i ? '(min-width: 1024px) 22vw, 70vw' : '(min-width: 1024px) 38vw, 92vw'), 10)}\n          ${printLabel(ph)}\n        </div>`,
      )
      .join('\n')}\n      </div>`
  : '';
const entryHtml = (e) => {
  const [lead, ...rest] = e.points;
  const company = titleCase(e.company).replace(/\bBuildit\b/, 'BuildIt').replace(/\bRaahi\b/, 'Raahi');
  const hung = e.id === chron.entry;
  return `<li class="entry${hung ? ' has-award' : ''}">
      <div class="entry-text">
        <h3>${esc(e.role)}</h3>
        <p class="entry-where">${esc(company)}<span> · ${esc(months(e.date))}</span></p>
        <p class="entry-line">${esc(lead)}</p>${
          rest.length
            ? `\n        <ul class="entry-more">${rest.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>`
            : ''
        }
      </div>${hung ? besideHtml + wallHtml : ''}
    </li>`;
};
const chronology = years
  .map(
    (y) => `<section class="year" aria-labelledby="y-${y}">
  <h3 class="year-num" id="y-${y}">${y}</h3>
  <ol class="entries">
    ${entries.filter((e) => e.start.year === y).map(entryHtml).join('\n    ')}
  </ol>
</section>`,
  )
  .join('\n');

// ── Intermission and the closing print ──────────────────────────────────────
const inter = exhibition.intermission;
const intermissionBlock = inter
  ? `<div class="int-work">\n${indent(printHtml(inter, 'bare', '(min-width: 1024px) 62vw, 92vw'), 2)}\n</div>\n${printLabel(inter, 'int-label')}`
  : '';
const closing = exhibition.exit;
const closingHtml = closing
  ? `\n<div class="closing">\n${indent(printHtml(closing, 'closing-print', '(min-width: 1024px) 46vw, 92vw'), 2)}\n  ${printLabel(closing, 'closing-label')}\n</div>`
  : '';

// ── Room III: writings & certificates ────────────────────────────────────────
const pubs = publications.slice().sort((a, b) => (a.blueprint?.order ?? 99) - (b.blueprint?.order ?? 99));
const pubLink = (p) => {
  if (!p.link) return '';
  const doi = p.link.match(/doi\.org\/(.+)$/);
  return doi
    ? `<a ${ext(p.link)}>View DOI<span class="sr"> ${esc(doi[1])}</span></a>`
    : `<a ${ext(p.link)}>Framework demo<span class="sr"> for ${esc(unquote(p.title))}</span></a>`;
};
const writings = pubs
  .map((p) => {
    const state = p.blueprint?.state ?? '';
    const venue = p.blueprint?.line ?? p.status;
    return `<li>
  <p class="v-title">${esc(unquote(p.title))}</p>
  <p class="v-venue">${esc(venue)}</p>
  <p class="v-state"><span${/review/i.test(state) ? ' class="is-review"' : ''}>${esc(state)}</span>${pubLink(p) ? ` ${pubLink(p)}` : ''}</p>
</li>`;
  })
  .join('\n');
const certs = certifications
  .slice()
  .sort((a, b) => (a.blueprint?.order ?? 99) - (b.blueprint?.order ?? 99))
  .map(
    (c) => `<li>
  <p class="v-title">${esc(c.title)}</p>
  <p class="v-venue">${esc(c.issuer)}</p>
  <p class="v-state"><span>${esc(c.date)}</span>${c.link ? ` <a ${ext(c.link)}>Credential<span class="sr"> ${esc(c.credentialId ?? '')}</span></a>` : ''}</p>
</li>`,
  )
  .join('\n');
const writingsBlock = `<div class="vitrine">
  <h3 class="v-head" id="writings">Writings</h3>
  <ol class="v-list" aria-labelledby="writings">
${indent(writings, 4)}
  </ol>
</div>
<div class="vitrine">
  <h3 class="v-head" id="certificates">Certificates</h3>
  <ol class="v-list" aria-labelledby="certificates">
${indent(certs, 4)}
  </ol>
</div>`;

// ── Room IV: materials (+ practice figures) ──────────────────────────────────
const practice = [];
if (coding?.leetcode?.solved) practice.push(`LeetCode, ${num(coding.leetcode.solved)} problems solved`);
if (codechef?.rating)
  practice.push(
    `CodeChef rating ${num(codechef.rating)}${codechef.highestRating ? ` (highest ${num(codechef.highestRating)})` : ''}`,
  );
const repos = profile.githubStats?.totals?.find((t) => /REPOSITOR/.test(t.label))?.value;
const contrib = profile.githubStats?.totals?.find((t) => /CONTRIBUTION/.test(t.label))?.value;
if (repos) practice.push(`GitHub, ${repos} public repositories${contrib ? ` and ${contrib} contributions this year` : ''}`);
const asOf = coding?.leetcode?.updatedAt
  ? new Date(`${coding.leetcode.updatedAt}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
  : '';
const materials = `<dl class="materials">
${skills.map((g) => `  <div><dt>${esc(g.title)}</dt><dd>${g.skills.map((k) => esc(k.name)).join(', ')}</dd></div>`).join('\n')}${
  practice.length
    ? `\n  <div class="practice"><dt>Practice</dt><dd>${practice.map(esc).join('; ')}.${asOf ? ` <span>As of ${esc(asOf)}.</span>` : ''}</dd></div>`
    : ''
}
</dl>`;

// ── Exit ─────────────────────────────────────────────────────────────────────
const exitLinks = [
  ['GitHub', s.github],
  ['LinkedIn', s.linkedin],
  ['ORCID', s.orcid],
  ['Google Scholar', s.scholar],
  ['LeetCode', s.leetcode],
  ['CodeChef', s.codechef],
].filter(([, u]) => u);
const exitBlock = `<div class="exit-main">
  <p class="exit-status"><span class="dot" aria-hidden="true"></span> ${esc(availability)}</p>
  <p class="exit-mail"><a href="${esc(mail)}">${esc(profile.email)}</a></p>
  <p class="exit-actions"><a class="btn solid" href="../resume.pdf" download>Download the catalogue (PDF) ${DOWN}</a></p>
</div>
<ul class="exit-links" aria-label="Elsewhere">
${exitLinks.map(([l, u]) => `  <li><a ${ext(u)}>${esc(l)} ${ARROW}</a></li>`).join('\n')}
</ul>${closingHtml}`;

// ── apply ────────────────────────────────────────────────────────────────────
const regions = {
  meta,
  topbar,
  opening,
  works: worksBlock,
  also: alsoBlock,
  chronology,
  intermission: intermissionBlock,
  writings: writingsBlock,
  materials,
  exit: exitBlock,
};

const before = readFileSync(PAGE, 'utf8');
let out = before;
for (const [name, body] of Object.entries(regions)) {
  const re = new RegExp(`(<!-- gen:${name} -->)[\\s\\S]*?(<!-- /gen:${name} -->)`);
  if (!re.test(out)) throw new Error(`build-gallery: missing <!-- gen:${name} --> region`);
  out = out.replace(re, (_, a, b) => `${a}\n${body}\n${b}`);
}

if (process.argv.includes('--check')) {
  if (out !== before) {
    console.error('build-gallery: public/recruiter/index.html is out of date — run `node scripts/build-gallery.mjs`');
    process.exit(1);
  }
  console.log('build-gallery: up to date');
  process.exit(0);
}

writeFileSync(PAGE, out);
console.log(
  `build-gallery: ${works.length} works, ${also.length} also, ${entries.length} chronology entries, ${pubs.length} writings, ${certifications.length} certificates, ${skills.length} material groups`,
);
