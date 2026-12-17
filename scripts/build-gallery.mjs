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
const ghData = optional('public/data/github-contributions.json');
const exhibition = optional('data/exhibition.json') ?? {};

const PAGE = join(root, 'public', 'recruiter', 'index.html');
const SITE = profile.siteUrl.replace(/\/$/, '');
const PAGE_URL = `${SITE}/recruiter/`;
// Not in profile.json: the city the owner works from.
const LOCATION = 'India';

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
const pageTitle = `${profile.name} · SDE · Applied ML`;
const personLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: profile.name,
  url: PAGE_URL,
  email: `mailto:${profile.email}`,
  jobTitle: 'SDE · Applied ML',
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
  <p class="ow-statement">${esc(profile.about.longBio)}</p>
</div>
<div class="ow-facts">
  <dl class="wl wl-meta ow-dl">
    <div><dt>Role</dt><dd>${esc(heroVal('Role'))}</dd></div>
    <div><dt>Education</dt><dd>B.Tech CSE, Bennett University<br>CGPA ${esc(cgpa)} · ${esc(gradYear)}</dd></div>
    <div><dt>Status</dt><dd><span class="dot" aria-hidden="true"></span> ${esc(availability)}</dd></div>
    <div><dt>Based in</dt><dd>${esc(LOCATION)}</dd></div>
  </dl>
  <p class="ow-actions">
    <a class="btn solid" href="#work">Selected Work ${DOWN}</a>
    <a class="btn" href="../resume.pdf">Resume (PDF)</a>
  </p>
  <p class="ow-quick">
    <a ${ext(s.github)}>GitHub ${ARROW}</a>
    <a ${ext(s.linkedin)}>LinkedIn ${ARROW}</a>
    <a href="${esc(mail)}">Email ${ARROW}</a>
  </p>
</div>`;

// ── Selected Work ────────────────────────────────────────────────────────────
// Featured works are the projects whose gallery object carries a painted figure;
// a gallery object with only { shot } just adds an installation view.
const shortName = (n) => String(n).split(/\s*[—:]\s*/)[0];
const subName = (n) => String(n).split(/\s*[—:]\s*/)[1] ?? '';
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
    <h3 class="wl-title">${esc(shortName(p.name))}${subName(p.name) ? ` <span class="wl-sub">${esc(subName(p.name))}</span>` : ''}</h3>
    <p class="wl-year">${esc(g.year)}${g.credit ? ` · ${esc(g.credit)}` : ''}</p>
    <dl class="wl-meta">
      <div><dt>Stack</dt><dd>${esc(g.medium)}</dd></div>
      <div><dt>Metric</dt><dd>${esc(g.figure)} ${esc(g.unit)}</dd></div>
    </dl>
    <p class="wl-text">${esc(g.text)}</p>
    <p class="wl-links">${links.join(' ')}</p>${g.shot ? `\n    ${shotHtml(p, '200px')}` : ''}
  </div>
</li>`;
  })
  .join('\n');
const worksBlock = `<ol class="track" aria-label="${works.length} works">\n${indent(workHtml, 2)}\n</ol>`;

// ── Room I: also in the collection (compact grid) ────────────────────────────
const also = projects.filter((p) => !p.gallery?.figure);
const alsoBlock = `<ul class="also-list">
${also
  .map((p) => {
    const href = p.demo ?? p.code;
    return `  <li><a ${ext(href)}><b>${esc(shortName(p.name))}</b> <span class="also-sub">${esc(subName(p.name))}</span> ${ARROW}</a><p>${esc(p.tagline)}</p></li>`;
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
const stripPhotos = [chron.beside, ...(chron.wall ?? [])].filter(Boolean);
const stripHtml = stripPhotos.length
  ? `\n      <div class="entry-strip">\n${stripPhotos
      .map(
        (ph) =>
          `        <div class="hang">\n${indent(printHtml(ph, 'award', '(min-width: 1024px) 24vw, 88vw'), 10)}\n          ${printLabel(ph)}\n        </div>`,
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
      </div>${hung ? stripHtml : ''}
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

// ── Papers & Certifications (separate sections) ──────────────────────────────
const pubs = publications.slice().sort((a, b) => (a.blueprint?.order ?? 99) - (b.blueprint?.order ?? 99));
const pubLink = (p) => {
  if (!p.link) return '';
  const doi = p.link.match(/doi\.org\/(.+)$/);
  return doi
    ? `<a ${ext(p.link)}>View DOI<span class="sr"> ${esc(doi[1])}</span></a>`
    : `<a ${ext(p.link)}>Live demo<span class="sr"> for ${esc(unquote(p.title))}</span></a>`;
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
const papersBlock = `<div class="vitrine">
  <ol class="v-list v-full" aria-label="Papers and publications">
${indent(writings, 4)}
  </ol>
</div>`;
const certificatesBlock = `<div class="vitrine">
  <ol class="v-list v-full" aria-label="Certifications">
${indent(certs, 4)}
  </ol>
</div>`;

// ── Room II: GitHub contribution activity ────────────────────────────────────
const ghTotal = ghData?.total?.lastYear ?? ghData?.total?.['2026'] ?? 1011;
const ghRepos = profile.githubStats?.totals?.find((t) => /REPOSITOR/.test(t.label))?.value ?? '28';
const ghCells = Array.isArray(ghData?.cells) ? ghData.cells : [];
const ghMonths = Array.isArray(ghData?.months) ? ghData.months : [];
const GH_CW = 10, GH_CH = 10, GH_GAP = 3, GH_PL = 34, GH_PT = 20;
const ghMaxWeek = ghCells.reduce((acc, c) => Math.max(acc, c.week || 0), 52);
const ghW = GH_PL + (ghMaxWeek + 1) * (GH_CW + GH_GAP) + 6;
const ghH = GH_PT + 7 * (GH_CH + GH_GAP) + 6;
const ghSvgBody = [
  ...ghMonths
    .filter((m) => (m.week ?? 0) >= 1)
    .map((m) => `<text x="${GH_PL + m.week * (GH_CW + GH_GAP)}" y="${GH_PT - 6}" class="hm-label">${esc(m.label)}</text>`),
  ...[['Mon', 1], ['Wed', 3], ['Fri', 5]].map(
    ([lbl, row]) => `<text x="${GH_PL - 6}" y="${GH_PT + row * (GH_CH + GH_GAP) + GH_CH - 1}" text-anchor="end" class="hm-label">${lbl}</text>`,
  ),
  ...ghCells.map(
    (c) =>
      `<rect x="${GH_PL + c.week * (GH_CW + GH_GAP)}" y="${GH_PT + c.weekday * (GH_CH + GH_GAP)}" width="${GH_CW}" height="${GH_CH}" rx="2" class="hm-cell hm-${c.level || 0}" data-count="${c.count || 0}" data-date="${esc(c.date || '')}"/>`,
  ),
].join('\n        ');
const githubBlock = `<div class="gh-block">
  <div class="gh-head">
    <div class="gh-metric">
      <strong class="gh-num" id="rec-gh-count" data-c="${esc(ghTotal)}">${esc(num(ghTotal))}</strong>
      <span class="gh-cap">commits &amp; contributions <em>last year</em></span>
    </div>
    <div class="gh-meta">
      <span class="live-pill" id="rec-gh-status"><span class="dot" aria-hidden="true"></span> Live Synced</span>
      <a class="btn sm-btn" ${ext(s.github)}>github.com/${esc(profile.socials.githubUser ?? 'devantaris')} ${ARROW}</a>
    </div>
  </div>
  <div class="hm-frame" id="rec-gh-wrap">
    <div class="hm-scroll">
      <svg id="rec-gh-svg" class="hm-svg" viewBox="0 0 ${ghW} ${ghH}" role="img" aria-label="GitHub contribution heatmap across the rolling 365 days">
        ${ghSvgBody}
      </svg>
    </div>
    <p class="hm-foot"><span>Continuous engineering activity · rolling 365 days</span><span>${esc(ghRepos)} public repositories</span></p>
  </div>
</div>`;

// ── Room III: LeetCode & CodeChef ────────────────────────────────────────────
const lc = coding?.leetcode ?? { solved: 57, easy: 33, medium: 22, hard: 2, activeDays: 37, maxStreak: 13 };
const cc = codechef ?? { rating: 1415, highestRating: 1453, starsStr: '★★', division: 'Div 3', lastContest: { rank: 1506, name: 'Starters 265 (Rated)' } };
const codingBlock = `<div class="coding-grid">
  <article class="coding-card">
    <div class="cc-top"><span>Fig. 01</span><span>LeetCode · Problem Solving</span></div>
    <h3 class="cc-title">Algorithms &amp; DS</h3>
    <p class="cc-desc">Systematic data structures and algorithmic challenge solving across dynamic programming, graphs, and performance optimization.</p>
    <dl class="cc-stats">
      <div><dt>Solved</dt><dd id="rec-lc-total">${esc(lc.solved)}</dd></div>
      <div><dt>Easy</dt><dd id="rec-lc-easy">${esc(lc.easy)}</dd></div>
      <div><dt>Medium</dt><dd id="rec-lc-med">${esc(lc.medium)}</dd></div>
      <div><dt>Hard</dt><dd id="rec-lc-hard">${esc(lc.hard)}</dd></div>
    </dl>
    <p class="cc-sub">
      <span><b id="rec-lc-days">${esc(lc.activeDays)}</b> Active Days</span>
      <span><b id="rec-lc-streak">${esc(lc.maxStreak)}-Day</b> Max Streak</span>
      <span class="live-pill" id="rec-lc-status"><span class="dot" aria-hidden="true"></span> Live Sync</span>
    </p>
    <p class="cc-tags">Algorithms · Data Structures · C++ · Dynamic Programming · Two Pointers</p>
    <p class="cc-act"><a class="btn sm-btn" ${ext(s.leetcode)}>LeetCode Profile ${ARROW}</a></p>
  </article>
  <article class="coding-card">
    <div class="cc-top"><span>Fig. 02</span><span>CodeChef · Competitive</span></div>
    <h3 class="cc-title">Contest Standing</h3>
    <p class="cc-desc">Rated competitive programmer competing in timed algorithmic rounds. 2-Star contender in Division 3 with consistent contest performance.</p>
    <dl class="cc-stats">
      <div><dt>Rating</dt><dd id="rec-cc-rating">${esc(cc.rating)}</dd></div>
      <div><dt id="rec-cc-stars-label">${esc(cc.stars ? `${cc.stars}-Star` : 'Stars')}</dt><dd class="cc-star" id="rec-cc-stars">${esc(cc.starsStr || '★')}</dd></div>
      <div><dt>Peak</dt><dd id="rec-cc-max">${esc(cc.highestRating)}</dd></div>
      <div><dt>Division</dt><dd id="rec-cc-div">${esc(cc.division || 'Div 3')}</dd></div>
    </dl>
    <p class="cc-sub">
      <span><b id="rec-cc-rank">Rank ${esc(cc.lastContest?.rank ?? 1506)}</b> <span id="rec-cc-contest">${esc(cc.lastContest?.name ?? 'Starters 265 (Rated)')}</span></span>
      <span class="live-pill" id="rec-cc-status"><span class="dot" aria-hidden="true"></span> Live Synced</span>
    </p>
    <p class="cc-tags">Competitive · Division 3 · Starters · Math · Greedy</p>
    <p class="cc-act"><a class="btn sm-btn" ${ext(s.codechef)}>CodeChef Profile ${ARROW}</a></p>
  </article>
</div>`;

// ── Room IV: materials (clean 4x2 typographic matrix) ────────────────────────
const materials = `<dl class="materials">
${skills.map((g) => `  <div class="mat-group"><dt>${esc(g.title)}</dt><dd>${g.skills.map((k) => esc(k.name)).join(', ')}</dd></div>`).join('\n')}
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
  <p class="exit-actions"><a class="btn solid" href="../resume.pdf" download>Download Resume (PDF) ${DOWN}</a></p>
</div>
<ul class="exit-links" aria-label="Profiles">
${exitLinks.map(([l, u]) => `  <li><a ${ext(u)}>${esc(l)} ${ARROW}</a></li>`).join('\n')}
</ul>`;

// ── apply ────────────────────────────────────────────────────────────────────
const regions = {
  meta,
  topbar,
  opening,
  works: worksBlock,
  also: alsoBlock,
  github: githubBlock,
  coding: codingBlock,
  chronology,
  papers: papersBlock,
  certificates: certificatesBlock,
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
