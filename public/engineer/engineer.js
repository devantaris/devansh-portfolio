/* Engineer view: the network map.
   Copy lives in the HTML line guides; this file holds geometry, trains, the ride camera
   and the LedgerSwitch failover replay. No dependencies. */
(() => {
  'use strict';

  const NS = 'http://www.w3.org/2000/svg';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const mqReduce = matchMedia('(prefers-reduced-motion: reduce)');
  const mqNarrow = matchMedia('(max-width: 760px)');
  let reduced = mqReduce.matches;

  const svg = $('#net');
  const mapEl = $('#map');
  const scrollEl = $('#mapScroll');
  if (!svg || !mapEl) return;

  const el = (tag, attrs = {}, parent) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOut = t => 1 - Math.pow(1 - t, 3);
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

  /* ------------------------------------------------------------------ data */
  const LINES = {
    mari:   { name: 'MARI',         letter: 'M', hex: '#d4351c', ink: '#fff', repo: 'https://github.com/devantaris/mari', demo: 'https://mari-alpha.vercel.app' },
    ledger: { name: 'LedgerSwitch', letter: 'L', hex: '#f0b400', ink: '#151412', repo: 'https://github.com/devantaris/Ledger-Switch' },
    legal:  { name: 'LegalIQ',      letter: 'Q', hex: '#00854a', ink: '#fff', repo: 'https://github.com/devantaris/legaliq' },
    crypto: { name: 'CryptoFlow',   letter: 'C', hex: '#1f5fbf', ink: '#fff', repo: 'https://github.com/devantaris/cryptoflow', demo: 'https://cryptoflow-beta.vercel.app' }
  };
  const ORDER = ['mari', 'ledger', 'legal', 'crypto'];

  // Movement tracks (train paths). Points are on a 45/90 degree grid.
  const TRACKS = {
    'm-a':   { line: 'mari',   pts: [[80, 150], [760, 150]] },
    'm-b':   { line: 'mari',   pts: [[760, 150], [900, 150], [1010, 260], [1545, 260]] },
    'm-sid': { line: 'mari',   pts: [[760, 150], [784, 150], [854, 80], [1180, 80]] },
    'c':     { line: 'crypto', pts: [[1470, 450], [1360, 340], [500, 340]] },
    'l-a':   { line: 'ledger', pts: [[80, 540], [600, 540]] },
    'l-pa':  { line: 'ledger', pts: [[600, 540], [620, 540], [690, 470], [870, 470], [940, 540], [960, 540]] },
    'l-pb':  { line: 'ledger', pts: [[600, 540], [960, 540]] },
    'l-pc':  { line: 'ledger', pts: [[600, 540], [620, 540], [690, 610], [870, 610], [940, 540], [960, 540]] },
    'l-b':   { line: 'ledger', pts: [[960, 540], [1545, 540]] },
    'q-a':   { line: 'legal',  pts: [[240, 620], [300, 620], [400, 720], [560, 720]] },
    'q-d':   { line: 'legal',  pts: [[560, 720], [580, 720], [610, 690], [810, 690], [840, 720], [860, 720]] },
    'q-s':   { line: 'legal',  pts: [[560, 720], [580, 720], [610, 750], [810, 750], [840, 720], [860, 720]] },
    'q-b':   { line: 'legal',  pts: [[860, 720], [1525, 720]] }
  };
  // What gets drawn (and drawn-on in the intro), in draw order.
  const VIS = [
    { line: 'mari',   pts: [[80, 150], [900, 150], [1010, 260], [1545, 260]], at: 0 },
    { line: 'mari',   pts: TRACKS['m-sid'].pts, at: 0.55 },
    { line: 'crypto', pts: TRACKS.c.pts, at: 0 },
    { line: 'ledger', pts: [[80, 540], [1545, 540]], at: 0 },
    { line: 'ledger', pts: TRACKS['l-pa'].pts, at: 0.32, id: 'vis-pa' },
    { line: 'ledger', pts: TRACKS['l-pc'].pts, at: 0.32 },
    { line: 'legal',  pts: TRACKS['q-a'].pts, at: 0 },
    { line: 'legal',  pts: TRACKS['q-d'].pts, at: 0.3 },
    { line: 'legal',  pts: TRACKS['q-s'].pts, at: 0.3 },
    { line: 'legal',  pts: TRACKS['q-b'].pts, at: 0.42 }
  ];
  // Station geometry. lab = [dx, dy, anchor] for the name baseline; sub sits 16 below.
  const ST = {
    'm-api':  { line: 'mari', x: 100,  y: 150, lab: [0, 33, 'middle'], term: 1 },
    'm-ens':  { line: 'mari', x: 270,  y: 150, lab: [0, 33, 'middle'] },
    'm-unc':  { line: 'mari', x: 440,  y: 150, lab: [0, 33, 'middle'] },
    'm-iso':  { line: 'mari', x: 600,  y: 150, lab: [0, 33, 'middle'] },
    'm-route':{ line: 'mari', x: 740,  y: 150, lab: [0, 33, 'middle'] },
    'm-abs':  { line: 'mari', x: 920,  y: 80,  lab: [0, -32, 'middle'] },
    'm-svm':  { line: 'mari', x: 1070, y: 80,  lab: [0, -32, 'middle'] },
    'm-ds':   { line: 'mari', x: 1170, y: 260, lab: [0, -32, 'middle'], x2: 'c-uq' },
    'm-shap': { line: 'mari', x: 1365, y: 260, lab: [0, -32, 'middle'] },
    'm-dec':  { line: 'mari', x: 1520, y: 260, lab: [0, -32, 'middle'], term: 1 },
    'c-ing':  { line: 'crypto', x: 1420, y: 400, lab: [-22, 5, 'end'], term: 1 },
    'c-uq':   { line: 'crypto', x: 1170, y: 340, lab: [0, 33, 'middle'], x2: 'm-ds' },
    'c-key':  { line: 'crypto', x: 1010, y: 340, lab: [0, 33, 'middle'] },
    'c-aes':  { line: 'crypto', x: 850,  y: 340, lab: [0, 33, 'middle'] },
    'c-hmac': { line: 'crypto', x: 690,  y: 340, lab: [0, 33, 'middle'] },
    'c-pkg':  { line: 'crypto', x: 520,  y: 340, lab: [0, 33, 'middle'], term: 1 },
    'ls-merch':  { line: 'ledger', x: 100,  y: 540, lab: [0, -32, 'middle'], term: 1 },
    'ls-idem':   { line: 'ledger', x: 260,  y: 540, lab: [0, -32, 'middle'], x2: 'lq-ingest' },
    'ls-sm':     { line: 'ledger', x: 400,  y: 540, lab: [0, 33, 'middle'] },
    'ls-router': { line: 'ledger', x: 550,  y: 540, lab: [4, -32, 'end'] },
    'ls-pspa':   { line: 'ledger', x: 780,  y: 470, lab: [0, -20, 'middle'], psp: 'A', nosub: 1 },
    'ls-pspb':   { line: 'ledger', x: 780,  y: 540, lab: [0, -20, 'middle'], psp: 'B', nosub: 1 },
    'ls-pspc':   { line: 'ledger', x: 780,  y: 610, lab: [0, -20, 'middle'], psp: 'C', nosub: 1 },
    'ls-unk':    { line: 'ledger', x: 1040, y: 540, lab: [0, -32, 'middle'] },
    'ls-ledger': { line: 'ledger', x: 1210, y: 540, lab: [0, 33, 'middle'] },
    'ls-outbox': { line: 'ledger', x: 1370, y: 540, lab: [0, -32, 'middle'] },
    'ls-recon':  { line: 'ledger', x: 1525, y: 540, lab: [0, 33, 'middle'], term: 1 },
    'lq-ingest': { line: 'legal', x: 260,  y: 620, lab: [0, 33, 'middle'], x2: 'ls-idem', term: 1 },
    'lq-tenant': { line: 'legal', x: 470,  y: 720, lab: [0, 33, 'middle'] },
    'lq-dense':  { line: 'legal', x: 710,  y: 690, lab: [0, -32, 'middle'] },
    'lq-bm25':   { line: 'legal', x: 710,  y: 750, lab: [0, 33, 'middle'] },
    'lq-rrf':    { line: 'legal', x: 930,  y: 720, lab: [0, 33, 'middle'] },
    'lq-llm':    { line: 'legal', x: 1100, y: 720, lab: [0, 33, 'middle'] },
    'lq-nli':    { line: 'legal', x: 1290, y: 720, lab: [0, 33, 'middle'] },
    'lq-red':    { line: 'legal', x: 1505, y: 720, lab: [0, 33, 'middle'], term: 1 }
  };
  const BULLETS = { mari: [50, 150], ledger: [50, 540], legal: [210, 620], crypto: [1494, 474] };
  const CONTENT = { x: 20, y: 18, w: 1565, h: 795 };

  // Copy from the DOM (single source of truth: the line guides).
  const lineStops = {};
  $$('.guide').forEach(g => {
    const line = g.dataset.line;
    lineStops[line] = [];
    $$('.stop', g).forEach(li => {
      const id = li.dataset.station;
      const s = ST[id];
      if (!s) return;
      s.id = id;
      s.name = $('.stop-btn', li).textContent.trim();
      s.sub = ($('.stop-sub', li) || {}).textContent || '';
      s.job = ($('.stop-job', li) || {}).textContent || '';
      s.note = ($('.stop-note', li) || {}).textContent || '';
      s.li = li;
      lineStops[line].push(id);
    });
  });

  /* ------------------------------------------------------------- build svg */
  function roundedPath(pts, r = 26) {
    let d = `M${pts[0][0]} ${pts[0][1]}`;
    for (let i = 1; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], [x2, y2] = pts[i + 1];
      const l1 = Math.hypot(x1 - x0, y1 - y0), l2 = Math.hypot(x2 - x1, y2 - y1);
      const c = Math.min(r, l1 / 2, l2 / 2);
      const ax = x1 - (x1 - x0) / l1 * c, ay = y1 - (y1 - y0) / l1 * c;
      const bx = x1 + (x2 - x1) / l2 * c, by = y1 + (y2 - y1) / l2 * c;
      d += ` L${ax.toFixed(2)} ${ay.toFixed(2)} Q${x1} ${y1} ${bx.toFixed(2)} ${by.toFixed(2)}`;
    }
    const last = pts[pts.length - 1];
    return d + ` L${last[0]} ${last[1]}`;
  }

  svg.removeAttribute('viewBox');
  svg.setAttribute('viewBox', `${CONTENT.x} ${CONTENT.y} ${CONTENT.w} ${CONTENT.h}`);
  const defs = el('defs', {}, svg);
  const pat = el('pattern', { id: 'grid', width: 40, height: 40, patternUnits: 'userSpaceOnUse' }, defs);
  el('path', { d: 'M40 0H0V40', fill: 'none', stroke: '#e5dfd1', 'stroke-width': 1 }, pat);
  el('rect', { class: 'gridrect', x: -3000, y: -3000, width: 8000, height: 7000 }, svg);

  const gLut = el('g', { class: 'lut', 'aria-hidden': 'true' }, svg);
  const gCasing = el('g', { 'aria-hidden': 'true' }, svg);
  const gTracks = el('g', { 'aria-hidden': 'true' }, svg);
  const gFurniture = el('g', {}, svg);
  const gStations = el('g', {}, svg);
  const gTrains = el('g', { class: 'trains', 'aria-hidden': 'true' }, svg);
  const gTags = el('g', { 'aria-hidden': 'true' }, svg);

  const visPaths = [];
  VIS.forEach(v => {
    const d = roundedPath(v.pts);
    const c = el('path', { d, class: 'casing', 'data-line': v.line }, gCasing);
    const p = el('path', { d, class: `trk t-${v.line}`, 'data-line': v.line }, gTracks);
    if (v.id) p.id = v.id;
    visPaths.push({ p, c, line: v.line, at: v.at });
  });
  // degraded overlay on PSP_A
  const degrade = el('path', { d: roundedPath(TRACKS['l-pa'].pts.slice(1, 5)), class: 'degrade', 'data-line': 'ledger' }, gTracks);

  // LUTs
  const STEP = 2;
  function buildLUT(pts) {
    const p = el('path', { d: roundedPath(pts) }, gLut);
    const L = p.getTotalLength();
    const n = Math.max(2, Math.ceil(L / STEP) + 1);
    const xs = new Float32Array(n), ys = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const q = p.getPointAtLength(Math.min(L, i * STEP));
      xs[i] = q.x; ys[i] = q.y;
    }
    return { L, n, xs, ys };
  }
  function at(lut, d, out) {
    d = clamp(d, 0, lut.L);
    const f = d / STEP;
    let i = Math.floor(f);
    if (i >= lut.n - 1) i = lut.n - 2;
    const t = clamp(f - i, 0, 1);
    const x0 = lut.xs[i], y0 = lut.ys[i], x1 = lut.xs[i + 1], y1 = lut.ys[i + 1];
    out.x = x0 + (x1 - x0) * t;
    out.y = y0 + (y1 - y0) * t;
    out.a = Math.atan2(y1 - y0, x1 - x0);
    return out;
  }
  for (const k in TRACKS) {
    const t = TRACKS[k];
    t.key = k;
    t.lut = buildLUT(t.pts);
    t.stations = [];
  }
  // Project stations onto their line's tracks
  for (const id in ST) {
    const s = ST[id];
    s.id = id;
    for (const k in TRACKS) {
      const t = TRACKS[k];
      if (t.line !== s.line) continue;
      let best = Infinity, bi = 0;
      for (let i = 0; i < t.lut.n; i++) {
        const dd = (t.lut.xs[i] - s.x) ** 2 + (t.lut.ys[i] - s.y) ** 2;
        if (dd < best) { best = dd; bi = i; }
      }
      if (best < 9) t.stations.push({ id, d: Math.min(t.lut.L, bi * STEP) });
    }
  }
  {
    const t = TRACKS['l-pa'];
    let best = Infinity, bi = 0;
    for (let i = 0; i < t.lut.n; i++) { const dd = (t.lut.xs[i] - 712) ** 2 + (t.lut.ys[i] - 470) ** 2; if (dd < best) { best = dd; bi = i; } }
    t.stations.push({ id: 'sigA', d: bi * STEP });
  }
  for (const k in TRACKS) TRACKS[k].stations.sort((a, b) => a.d - b.d);

  // Interchange capsules
  const drawnX = new Set();
  for (const id in ST) {
    const s = ST[id];
    if (!s.x2 || drawnX.has(id)) continue;
    const o = ST[s.x2];
    drawnX.add(id); drawnX.add(s.x2);
    const x = Math.min(s.x, o.x) - 14, y = Math.min(s.y, o.y) - 14;
    el('rect', { class: 'xcap', x, y, width: Math.abs(s.x - o.x) + 28, height: Math.abs(s.y - o.y) + 28, rx: 14, 'data-line': `${s.line} ${o.line}` }, gFurniture);
  }
  // Buffer stop at the end of the ABSTAIN siding
  const gBuf = el('g', { 'data-line': 'mari', 'aria-hidden': 'true' }, gFurniture);
  el('line', { class: 'buffer', x1: 1186, y1: 66, x2: 1186, y2: 94 }, gBuf);
  const bt = el('text', { class: 'buffer-t', x: 1200, y: 85 }, gBuf);
  bt.textContent = 'to rule engine';

  // Route bullets at the start termini
  for (const line in BULLETS) {
    const [x, y] = BULLETS[line];
    const g = el('g', { class: 'rb', 'data-line': line, 'aria-hidden': 'true' }, gFurniture);
    el('circle', { cx: x, cy: y, r: 17, fill: LINES[line].hex }, g);
    const t = el('text', { x, y: y + 1, fill: LINES[line].ink }, g);
    t.textContent = LINES[line].letter;
  }

  // Signals (breakers) on PSP tracks
  const signals = {};
  [['A', 470], ['B', 540], ['C', 610]].forEach(([k, y]) => {
    const g = el('g', { class: 'signal g', 'data-line': 'ledger', 'aria-hidden': 'true' }, gFurniture);
    el('rect', { x: 711, y: y - 33, width: 16, height: 22, rx: 4 }, g);
    el('rect', { x: 717.5, y: y - 12, width: 3, height: 6 }, g);
    el('circle', { class: 'halo', cx: 719, cy: y - 22, r: 5 }, g);
    el('circle', { class: 'lamp-c', cx: 719, cy: y - 22, r: 5 }, g);
    signals[k] = g;
  });

  // Share readouts next to PSP labels
  const shareText = {};

  // Signal failure trigger sign
  const sign = el('g', { class: 'signbtn', role: 'button', tabindex: 0, 'data-line': 'ledger', 'aria-label': 'Trigger signal failure at PSP_A on LedgerSwitch' }, gFurniture);
  el('rect', { class: 'sring', x: 374, y: 410, width: 214, height: 46, rx: 8 }, sign);
  el('rect', { class: 'plate', x: 380, y: 416, width: 202, height: 34, rx: 4 }, sign);
  el('circle', { class: 'slamp', cx: 399, cy: 433, r: 6 }, sign);
  const stx = el('text', { x: 413, y: 438 }, sign);
  stx.textContent = 'Trigger signal failure';
  el('path', { class: 'chev', d: 'M566 427l6 6-6 6' }, sign);

  // Stations
  const stEls = {};
  for (const id in ST) {
    const s = ST[id];
    if (!s.name) continue;
    const L = LINES[s.line];
    const g = el('g', { class: 'station' + (s.term ? ' term' : ''), 'data-line': s.line, 'data-id': id, role: 'button', tabindex: 0, 'aria-label': `${s.name}, ${L.name} station` }, gStations);
    const [dx, dy, anchor] = s.lab;
    const plate = el('rect', { class: 'st-plate', rx: 3 }, g);
    el('circle', { class: 'st-hit', cx: s.x, cy: s.y, r: 22 }, g);
    el('circle', { class: 'st-ring', cx: s.x, cy: s.y, r: 19 }, g);
    el('circle', { class: 'st-disc' + (s.x2 ? ' in-x' : ''), cx: s.x, cy: s.y, r: s.term ? 11 : 9 }, g);
    const name = el('text', { class: s.psp ? 'st-name pspn' : 'st-name', x: s.x + dx, y: s.y + dy, 'text-anchor': anchor }, g);
    name.textContent = s.name;
    let sub = null;
    if (!s.nosub && s.sub) {
      sub = el('text', { class: 'st-sub', x: s.x + dx, y: s.y + dy + 16, 'text-anchor': anchor }, g);
      sub.textContent = s.sub;
    }
    if (s.psp) {
      const sh = el('text', { class: 'share', x: s.x + 34, y: s.y + dy, 'text-anchor': 'start' }, gFurniture);
      sh.setAttribute('data-line', 'ledger');
      shareText[s.psp] = sh;
    }
    stEls[id] = { g, plate, name, sub };
  }
  function layoutPlates() {
    for (const id in stEls) {
      const { plate, name, sub } = stEls[id];
      try {
        const a = name.getBBox();
        let x0 = a.x, y0 = a.y, x1 = a.x + a.width, y1 = a.y + a.height;
        if (sub) { const b = sub.getBBox(); x0 = Math.min(x0, b.x); x1 = Math.max(x1, b.x + b.width); y1 = b.y + b.height; }
        plate.setAttribute('x', x0 - 6); plate.setAttribute('y', y0 - 3);
        plate.setAttribute('width', x1 - x0 + 12); plate.setAttribute('height', y1 - y0 + 6);
      } catch (e) { /* not rendered yet */ }
    }
  }
  layoutPlates();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layoutPlates);

  /* --------------------------------------------------------------- camera */
  const cam = { x: CONTENT.x, y: CONTENT.y, w: CONTENT.w, h: CONTENT.h };
  const camT = { ...cam };
  let vw = 1, vh = 1;
  function measure() {
    const r = svg.getBoundingClientRect();
    vw = r.width || 1; vh = r.height || 1;
  }
  function fitBox() {
    const ar = vw / vh;
    let w = CONTENT.w, h = CONTENT.h;
    if (w / h < ar) w = h * ar; else h = w / ar;
    return { x: CONTENT.x + CONTENT.w / 2 - w / 2, y: CONTENT.y + CONTENT.h / 2 - h / 2, w, h };
  }
  function applyCam() {
    svg.setAttribute('viewBox', `${cam.x.toFixed(2)} ${cam.y.toFixed(2)} ${cam.w.toFixed(2)} ${cam.h.toFixed(2)}`);
  }
  function setCamTarget(box, snap) {
    Object.assign(camT, box);
    if (snap || reduced) { Object.assign(cam, box); applyCam(); }
    kick();
  }
  function rideZoomBox(px, py) {
    const narrow = mqNarrow.matches;
    const w = clamp(vw / (narrow ? 0.95 : 1.5), 380, 1000);
    const scale = vw / w;
    const h = vh / scale;
    const panelW = narrow ? 0 : Math.min(420, vw * 0.4);
    const sx = (vw - panelW) / 2;
    const sy = narrow ? vh * 0.24 : vh * 0.5;
    return { x: px - sx / scale, y: py - sy / scale, w, h };
  }
  function regionBox(x, y, w, h) {
    // fit a content region, leaving room for the panel on desktop
    const narrow = mqNarrow.matches;
    const panelW = narrow ? 0 : Math.min(420, vw * 0.4);
    const availW = vw - panelW, availH = narrow ? vh * 0.5 : vh;
    const scale = Math.min(availW / w, availH / h);
    const bw = vw / scale, bh = vh / scale;
    const cx = x + w / 2, cy = y + h / 2;
    return { x: cx - (availW / 2) / scale, y: cy - (availH / 2) / scale, w: bw, h: bh };
  }

  /* --------------------------------------------------------------- trains */
  const trains = [];
  const tags = [];
  const P = { x: 0, y: 0, a: 0 };
  const P2 = { x: 0, y: 0, a: 0 };
  const ACC = 230, VMAX = 150;

  function makeCar(line, w = 24) {
    const g = el('g', { class: 'car', 'data-line': line }, gTrains);
    el('rect', { class: 'body', x: -w / 2, y: -5.5, width: w, height: 11, rx: 5.5 }, g);
    el('rect', { class: 'win', x: -w / 2 + 5, y: -1.3, width: w - 10, height: 2.6, rx: 1.3 }, g);
    return g;
  }

  class Train {
    constructor(line, trackKey, opts = {}) {
      this.line = line;
      this.t = TRACKS[trackKey];
      this.dir = 1;
      this.d = 0;
      this.v = 0;
      this.dwell = 0.4 + Math.random() * 0.3;
      this.last = null;
      this.flags = {};
      this.ncars = opts.cars || 1;
      this.carW = opts.carW || 24;
      this.gap = opts.gap || 0;
      this.cars = [];
      for (let i = 0; i < this.ncars; i++) this.cars.push(makeCar(line, this.carW));
      this.twin = null; this.twinCar = null;
      this.vmax = VMAX * (0.9 + Math.random() * 0.2);
      this.slow = 1;
      this.dead = false;
      this.fade = 1;
      this.done = false;
    }
    setClass(cls, on) { this.cars.forEach(c => c.classList.toggle(cls, on)); if (this.twinCar) this.twinCar.classList.toggle(cls, on); }
    nextStop() {
      const st = this.t.stations;
      if (this.dir > 0) { for (const s of st) if (s.d > this.d + 0.01 && s.id !== this.last && (s.id !== 'sigA' || breakerOpen())) return s; }
      else { for (let i = st.length - 1; i >= 0; i--) if (st[i].d < this.d - 0.01 && st[i].id !== this.last) return st[i]; }
      return null;
    }
    leaderGap() {
      let gap = Infinity;
      for (const o of trains) {
        if (o === this || o.t !== this.t || o.dir !== this.dir || o.dead) continue;
        const dd = (o.d - this.d) * this.dir;
        if (dd > 0 && dd < gap) gap = dd;
      }
      return gap;
    }
    step(dt) {
      if (this.done) {
        this.fade -= dt * 2.2;
        if (this.fade <= 0) this.kill();
        return;
      }
      if (this.dwell > 0) {
        this.dwell -= dt;
        if (this.dwell <= 0 && this.afterDwell) { const f = this.afterDwell; this.afterDwell = null; f(this); }
        return;
      }
      const stop = this.nextStop();
      const toStop = stop ? Math.abs(stop.d - this.d) : Infinity;
      const endD = this.dir > 0 ? this.t.lut.L - this.d : this.d;
      const hasNext = !!BEH[this.line].peek(this);
      const toEnd = hasNext ? Infinity : endD;
      const brake = Math.min(toStop, toEnd);
      const lead = this.leaderGap() - 34;
      const vcap = Math.sqrt(2 * ACC * Math.max(0, Math.min(brake, lead))) + 3;
      const vmax = this.vmax * this.slow;
      this.v = Math.min(this.v + ACC * dt, vmax, vcap);
      if (lead <= 0) this.v = 0;
      let move = this.v * dt;
      if (stop && move >= toStop) {
        this.d = stop.d; this.v = 0; this.last = stop.id;
        this.dwell = 0.45;
        BEH[this.line].arrive(this, stop.id);
        return;
      }
      if (move >= endD) {
        const over = move - endD;
        const nx = BEH[this.line].next(this);
        if (!nx) { this.d = this.dir > 0 ? this.t.lut.L : 0; this.finish(); return; }
        this.t = TRACKS[nx.track]; this.dir = nx.dir || 1;
        this.d = this.dir > 0 ? over : this.t.lut.L - over;
        this.last = null;
        return;
      }
      this.d += this.dir * move;
    }
    finish() {
      BEH[this.line].end(this);
      this.done = true;
    }
    kill() {
      this.dead = true;
      this.cars.forEach(c => c.remove());
      if (this.twinCar) this.twinCar.remove();
    }
    render() {
      const op = this.done ? Math.max(0, this.fade) : 1;
      for (let k = 0; k < this.ncars; k++) {
        const gap = typeof this.gap === 'function' ? this.gap(this) : this.gap;
        const dk = this.d - this.dir * k * (this.carW + gap);
        at(this.t.lut, dk, P);
        const a = this.dir > 0 ? P.a : P.a + Math.PI;
        const c = this.cars[k];
        c.setAttribute('transform', `translate(${P.x.toFixed(1)} ${P.y.toFixed(1)}) rotate(${(a * 57.2958).toFixed(1)})`);
        if (op < 1) c.setAttribute('opacity', op.toFixed(2));
      }
      if (this.twin) {
        const show = this.t.key === 'q-d';
        if (show) {
          at(TRACKS[this.twin].lut, this.d, P2);
          this.twinCar.setAttribute('transform', `translate(${P2.x.toFixed(1)} ${P2.y.toFixed(1)}) rotate(${(P2.a * 57.2958).toFixed(1)})`);
        }
        this.twinCar.style.display = show ? '' : 'none';
      }
    }
  }

  function tag(x, y, text, line, good) {
    const g = el('g', { class: 'tag' + (good ? ' t-good' : ''), 'data-line': line }, gTags);
    const w = text.length * 6.95 + 14;
    el('rect', { x: -w / 2, y: -10, width: w, height: 20, rx: 3 }, g);
    const t = el('text', { x: 0, y: 4, 'text-anchor': 'middle' }, g);
    t.textContent = text;
    tags.push({ g, x, y, age: 0 });
  }
  function stepTags(dt) {
    for (let i = tags.length - 1; i >= 0; i--) {
      const t = tags[i];
      t.age += dt;
      const k = t.age / 1.8;
      if (k >= 1) { t.g.remove(); tags.splice(i, 1); continue; }
      const y = t.y - 22 - 26 * easeOut(Math.min(1, k * 1.4));
      const o = Math.min(1, t.age / 0.18) * (1 - smooth(0.62, 1, k));
      t.g.setAttribute('transform', `translate(${t.x} ${y.toFixed(1)})`);
      t.g.setAttribute('opacity', o.toFixed(2));
    }
  }
  let warming = false;
  const tagAt = (id, text, line, good) => { if (warming) return; const s = ST[id]; tag(s.x, s.y, text, line, good); };

  /* ------------------------------------------------- LedgerSwitch replay */
  // Traffic share per 5 s interval, from the README's demo output (t, A, B, C).
  const SHARE = [[30, 95.7, 4.3, 0.0], [35, 69.0, 28.9, 2.0], [40, 17.0, 78.1, 4.8], [45, 6.6, 89.8, 3.6], [80, 0.8, 92.4, 6.8]];
  const sim = { on: false, done: false, t: 30, hist: [], counts: { cap: 0, fail: 0, unk: 0 } };
  function shares(t) {
    if (t <= SHARE[0][0]) return SHARE[0].slice(1);
    for (let i = 0; i < SHARE.length - 1; i++) {
      const a = SHARE[i], b = SHARE[i + 1];
      if (t <= b[0]) {
        const k = (t - a[0]) / (b[0] - a[0]);
        return [lerp(a[1], b[1], k), lerp(a[2], b[2], k), lerp(a[3], b[3], k)];
      }
    }
    return SHARE[SHARE.length - 1].slice(1);
  }
  const degraded = () => sim.on && !sim.done ? true : sim.done;
  // Illustrative breaker phases on PSP_A (the README reports traffic share, not breaker timings).
  function brk() {
    if (!(sim.on || sim.done)) return 'closed';
    if (sim.t < 37) return 'counting';
    if (sim.t < 45) return 'open';
    return 'half-open';
  }
  const breakerOpen = () => brk() === 'open';

  /* ------------------------------------------------------- line behaviour */
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const BEH = {
    mari: {
      spawn() {
        const t = new Train('mari', 'm-a');
        t.flags.low = Math.random() < 0.3;
        t.flags.cleared = t.flags.low && Math.random() < 0.22;
        return t;
      },
      peek(t) { return t.t.key === 'm-a'; },
      next(t) { return t.t.key === 'm-a' ? { track: t.flags.low ? 'm-sid' : 'm-b' } : null; },
      arrive(t, id) {
        if (id === 'm-unc' && t.flags.low) t.setClass('low', true);
        if (id === 'm-route' && t.flags.low) t.dwell = 0.8;
        if (id === 'm-abs') t.dwell = 1.1;
        if (id === 'm-svm' && t.flags.cleared) { t.setClass('low', false); tagAt('m-svm', 'CLEARED', 'mari', true); }
        if (id === 'm-dec') t.dwell = 0.2;
      },
      end(t) {
        if (t.t.key === 'm-sid') { if (!t.flags.cleared && !warming) tag(1172, 80, 'DEFERRED', 'mari'); }
        else tagAt('m-dec', pick(['APPROVE', 'APPROVE', 'APPROVE', 'STEP_UP_AUTH', 'DECLINE', 'PEND · SHAP']), 'mari');
      }
    },
    ledger: {
      spawn() { return new Train('ledger', 'l-a'); },
      peek(t) { return t.t.key !== 'l-b'; },
      next(t) {
        const k = t.t.key;
        if (k === 'l-a') {
          const [a, b] = shares(sim.t);
          const r = Math.random() * 100;
          const track = r < a ? 'l-pa' : r < a + b ? 'l-pb' : 'l-pc';
          t.slow = 1;
          if (track === 'l-pa' && degraded()) t.slow = 0.42;
          return { track };
        }
        if (k === 'l-pa' && t.dir < 0) {
          t.slow = 1; t.setClass('decl', false);
          return { track: Math.random() < 0.08 ? 'l-pc' : 'l-pb' };
        }
        if (k === 'l-pa' || k === 'l-pb' || k === 'l-pc') { t.slow = 1; return { track: 'l-b' }; }
        return null;
      },
      arrive(t, id) {
        if (id === 'sigA') {                          // breaker open: call never sent, safe to fail over
          t.dwell = 0.25; t.setClass('decl', true);
          if (sim.on && !sim.done) sim.counts.fail++;
          t.afterDwell = tr => { tr.dir = -1; tr.slow = 0.9; tr.last = 'sigA'; };
          return;
        }
        if (id === 'ls-pspa' && degraded() && t.dir > 0) {
          t.dwell = 0.9;
          const r = Math.random();
          if (r < 0.40) return;                       // approved
          if (r < 0.55) {                             // timeout or 5xx: ambiguous
            t.flags.unk = true; t.setClass('unk', true);
            if (sim.on && !sim.done) sim.counts.unk++;
            return;
          }
          t.setClass('decl', true);                   // definitive decline: fail over
          if (sim.on && !sim.done) sim.counts.fail++;
          t.afterDwell = tr => { tr.dir = -1; tr.slow = 0.9; tr.last = 'ls-pspa'; };
          return;
        }
        if (id === 'ls-unk' && t.flags.unk) {
          t.dwell = 2.4;
          t.afterDwell = tr => { tr.flags.unk = false; tr.setClass('unk', false); tagAt('ls-unk', 'RESOLVED', 'ledger', true); };
        }
        if (id === 'ls-ledger' && sim.on && !sim.done) sim.counts.cap++;
      },
      end() { tagAt('ls-recon', 'RECONCILED', 'ledger'); }
    },
    legal: {
      spawn() {
        const t = new Train('legal', 'q-a');
        t.twin = 'q-s';
        t.twinCar = makeCar('legal');
        t.twinCar.style.display = 'none';
        return t;
      },
      peek(t) { return t.t.key !== 'q-b'; },
      next(t) { return t.t.key === 'q-a' ? { track: 'q-d' } : t.t.key === 'q-d' ? { track: 'q-b' } : null; },
      arrive(t, id) { if (id === 'lq-nli') t.dwell = 0.8; },
      end() { tagAt('lq-red', 'CITED ANSWER', 'legal', true); }
    },
    crypto: {
      spawn() {
        const t = new Train('crypto', 'c', { cars: 3, carW: 13 });
        t.d = 44;
        const hm = TRACKS.c.stations.find(s => s.id === 'c-hmac').d;
        t.gap = tr => lerp(9, 1.2, smooth(hm - 30, hm + 4, tr.d));
        return t;
      },
      peek() { return false; },
      next() { return null; },
      arrive(t, id) { if (id === 'c-hmac') { t.dwell = 0.9; tagAt('c-hmac', 'BOUND', 'crypto', true); } },
      end() { tagAt('c-pkg', '.cryptoflow', 'crypto'); }
    }
  };
  const SPAWN = { mari: 2.3, ledger: 1.35, legal: 3.0, crypto: 3.6 };
  const spawnClock = { mari: 0, ledger: 0.6, legal: 1.2, crypto: 1.8 };
  function trySpawn(line) {
    const first = line === 'mari' ? 'm-a' : line === 'ledger' ? 'l-a' : line === 'legal' ? 'q-a' : 'c';
    for (const o of trains) if (!o.dead && o.t.key === first && o.d < 60) return false;
    trains.push(BEH[line].spawn());
    return true;
  }
  function stepTrains(dt) {
    for (const line of ORDER) {
      spawnClock[line] -= dt;
      if (spawnClock[line] <= 0) { if (trySpawn(line)) spawnClock[line] = SPAWN[line] * (0.8 + Math.random() * 0.4); else spawnClock[line] = 0.3; }
    }
    for (const t of trains) t.step(dt);
    for (let i = trains.length - 1; i >= 0; i--) if (trains[i].dead) trains.splice(i, 1);
  }
  function renderTrains() { for (const t of trains) t.render(); }

  /* ----------------------------------------------------------------- ride */
  const RIDES = {
    mari:   () => ['m-a', 'm-b'],
    ledger: () => ['l-a', (sim.on || sim.done) ? 'l-pb' : 'l-pa', 'l-b'],
    legal:  () => ['q-a', 'q-d', 'q-b'],
    crypto: () => ['c']
  };
  let ride = null;
  function buildRoute(keys) {
    let L = 0; const xs = [], ys = []; const stops = []; const parts = [];
    keys.forEach((k, idx) => {
      const t = TRACKS[k];
      const start = idx === 0 ? 0 : 1;
      for (let i = start; i < t.lut.n; i++) { xs.push(t.lut.xs[i]); ys.push(t.lut.ys[i]); }
      parts.push({ key: k, off: L, len: t.lut.L });
      t.stations.forEach(s => { if (ST[s.id] && ST[s.id].name && !stops.some(o => o.id === s.id)) stops.push({ id: s.id, d: L + s.d }); });
      if (k === 'q-d') {
        const tw = TRACKS['q-s'].stations.find(s => s.id === 'lq-bm25');
        if (tw) stops.push({ id: 'lq-bm25', d: L + tw.d + 0.001 });
      }
      L += t.lut.L;
    });
    stops.sort((a, b) => a.d - b.d);
    const n = xs.length;
    return { lut: { L: (n - 1) * STEP, n, xs: Float32Array.from(xs), ys: Float32Array.from(ys) }, stops, parts };
  }

  const panel = $('#panel'), desk = $('#desk'), tip = $('#tip');
  const led = $('#rideLed'), ledV = $('#ledV'), ledK = $('#ledK'), ledDots = $('#ledDots'), ledBullet = $('#ledBullet');
  const rideCtl = $('#rideCtl'), rideProg = $('#rideProg'), rPause = $('#rPause');
  let lastFocus = null;

  function startRide(line, fromId) {
    stopRide(true);
    closeDesk(true);
    const route = buildRoute(RIDES[line]());
    const g = el('g', { class: 'car ride', 'data-line': line }, gTrains);
    el('circle', { class: 'ride-ring', cx: 0, cy: 0, r: 22, stroke: LINES[line].hex }, g);
    el('rect', { class: 'body', x: -17, y: -7.5, width: 34, height: 15, rx: 7.5 }, g);
    el('rect', { class: 'win', x: -11, y: -1.8, width: 22, height: 3.6, rx: 1.8 }, g);
    let twin = null;
    if (line === 'legal') {
      twin = el('g', { class: 'car ride', 'data-line': line }, gTrains);
      el('rect', { class: 'body', x: -17, y: -7.5, width: 34, height: 15, rx: 7.5 }, twin);
      twin.style.display = 'none';
    }
    let i0 = 0;
    if (fromId) { const k = route.stops.findIndex(s => s.id === fromId); if (k > 0) i0 = k; }
    ride = { line, route, el: g, twin, i: i0, d: Math.max(0, route.stops[0].d - 50), v: 0, dwell: 0, dwellMax: 0, paused: false, arrived: false };
    svg.dataset.focus = line;
    if (!reduced) mapEl.classList.add('riding');
    $$('.status-row').forEach(b => b.classList.toggle('is-on', b.dataset.line === line));
    // LED
    ledBullet.textContent = LINES[line].letter;
    ledBullet.className = 'bullet b-' + line;
    ledDots.innerHTML = route.stops.map(() => '<i></i>').join('');
    led.hidden = false;
    setLed('Next', ST[route.stops[ride.i].id].name);
    rideCtl.hidden = false;
    rPause.textContent = 'Pause'; rPause.setAttribute('aria-pressed', 'false');
    bringMapIntoView();
    requestAnimationFrame(() => { measure(); renderRide(true); });
    if (reduced || i0 > 0) arriveRide(i0);
    kick();
  }
  function stopRide(silent) {
    if (!ride) return;
    ride.el.remove(); if (ride.twin) ride.twin.remove();
    const line = ride.line;
    ride = null;
    led.hidden = true;
    rideCtl.hidden = true;
    mapEl.classList.remove('riding');
    delete svg.dataset.focus;
    $$('.status-row').forEach(b => b.classList.remove('is-on'));
    requestAnimationFrame(() => { measure(); setCamTarget(fitBox()); });
    if (!silent) {
      const back = lastFocus;
      closePanel();
      if (back && document.contains(back)) back.focus({ preventScroll: true });
      else { const b = $(`.status-row[data-line="${line}"]`); if (b) b.focus({ preventScroll: true }); }
      lastFocus = null;
    }
  }
  function setLed(k, v) {
    ledK.textContent = k;
    ledV.textContent = v;
    if (!reduced) { ledV.classList.remove('flip'); void ledV.offsetWidth; ledV.classList.add('flip'); }
  }
  function updateDots() {
    if (!ride) return;
    $$('i', ledDots).forEach((d, k) => d.classList.toggle('on', k <= ride.i));
  }
  function arriveRide(i) {
    const s = ride.route.stops[i];
    ride.i = i; ride.d = s.d; ride.v = 0; ride.arrived = true;
    ride.dwellMax = reduced ? Infinity : (i === ride.route.stops.length - 1 ? Infinity : 5.6);
    ride.dwell = ride.dwellMax;
    if (ride.paused) ride.dwell = Infinity;
    setLed('Now at', ST[s.id].name);
    updateDots();
    openStation(s.id, { ride: true });
    if (reduced && mqNarrow.matches) scrollMapTo(s.id);
  }
  function rideGo(delta) {
    if (!ride) return;
    const i = clamp(ride.i + delta, 0, ride.route.stops.length - 1);
    if (i === ride.i && ride.arrived) return;
    arriveRide(i);
    renderRide();
  }
  function stepRide(dt) {
    if (!ride) return;
    if (ride.arrived) {
      if (ride.dwell !== Infinity) {
        ride.dwell -= dt;
        rideProg.style.width = `${(1 - ride.dwell / ride.dwellMax) * 100}%`;
        if (ride.dwell <= 0) {
          ride.arrived = false;
          const nx = ride.route.stops[ride.i + 1];
          if (nx) setLed('Next', ST[nx.id].name);
          rideProg.style.width = '0%';
        }
      }
      return;
    }
    const nx = ride.route.stops[ride.i + (ride.d >= ride.route.stops[ride.i].d - 0.01 ? 1 : 0)];
    if (!nx) return;
    const to = nx.d - ride.d;
    const vcap = Math.sqrt(2 * 200 * Math.max(0, to)) + 3;
    ride.v = Math.min(ride.v + 200 * dt, 135, vcap);
    const mv = ride.v * dt;
    if (mv >= to) {
      arriveRide(ride.route.stops.indexOf(nx));
    } else ride.d += mv;
  }
  function routePart(d) {
    const parts = ride.route.parts;
    for (const p of parts) if (d <= p.off + p.len) return p;
    return parts[parts.length - 1];
  }
  function renderRide(snap) {
    if (!ride) return;
    at(ride.route.lut, ride.d, P);
    ride.el.setAttribute('transform', `translate(${P.x.toFixed(1)} ${P.y.toFixed(1)}) rotate(${(P.a * 57.2958).toFixed(1)})`);
    if (ride.twin) {
      const part = routePart(ride.d);
      if (part.key === 'q-d') {
        at(TRACKS['q-s'].lut, ride.d - part.off, P2);
        ride.twin.setAttribute('transform', `translate(${P2.x.toFixed(1)} ${P2.y.toFixed(1)}) rotate(${(P2.a * 57.2958).toFixed(1)})`);
        ride.twin.style.display = '';
      } else ride.twin.style.display = 'none';
    }
    if (!reduced) {
      // camera follows the train; between the dense/sparse pair it frames both
      let py = P.y;
      const sid = ride.route.stops[ride.i].id;
      if (sid === 'lq-bm25' && ride.arrived) py = 750;
      setCamTarget(rideZoomBox(P.x, py), snap);
    }
  }

  /* ---------------------------------------------------------------- panel */
  let activeId = null;
  let panelOpenFor = null;
  function showEl(node) {
    node.hidden = false;
    if (reduced) { node.classList.add('in'); return; }
    requestAnimationFrame(() => requestAnimationFrame(() => node.classList.add('in')));
  }
  function hideEl(node) {
    node.classList.remove('in');
    if (reduced) { node.hidden = true; return; }
    setTimeout(() => { if (!node.classList.contains('in')) node.hidden = true; }, 260);
  }
  function setActive(id) {
    if (activeId && stEls[activeId]) stEls[activeId].g.classList.remove('is-active');
    activeId = id;
    if (id && stEls[id]) stEls[id].g.classList.add('is-active');
  }
  function openStation(id, opts = {}) {
    const s = ST[id];
    if (!s) return;
    if (!desk.hidden) hideEl(desk);
    const L = LINES[s.line];
    const list = lineStops[s.line];
    $('#pBullet').textContent = L.letter;
    $('#pBullet').className = 'bullet b-' + s.line;
    $('#pLine').textContent = `${L.name} · station ${list.indexOf(id) + 1} of ${list.length}`;
    const title = $('#pTitle');
    title.textContent = s.name;
    if (!reduced) { title.classList.remove('swap'); void title.offsetWidth; title.classList.add('swap'); }
    $('#pSub').textContent = s.sub;
    $('#pJob').textContent = s.job;
    $('#pNote').textContent = s.note;
    const ch = $('#pChange');
    if (s.x2) {
      const o = ST[s.x2], ol = LINES[o.line];
      ch.hidden = false;
      ch.innerHTML = `<span class="bullet b-${o.line}" aria-hidden="true">${ol.letter}</span><span>Change here for ${ol.name}: ${o.name}</span>`;
      ch.dataset.to = s.x2;
    } else ch.hidden = true;
    const acts = $('#pActs');
    acts.innerHTML = '';
    const isRide = !!(ride && opts.ride);
    rideCtl.hidden = !isRide;
    if (isRide) {
      $('#rPrev').disabled = ride.i === 0;
      $('#rNext').disabled = ride.i === ride.route.stops.length - 1;
      if (ride.i === ride.route.stops.length - 1) {
        rideProg.style.width = '100%';
        setLed('End of the line', L.name);
        addAct(acts, 'a', 'Open the repository', { href: L.repo, target: '_blank', rel: 'noopener', cls: 'act act-y' });
        if (s.line === 'ledger' && !sim.on) addAct(acts, 'button', 'Now break PSP_A', { cls: 'act act-red', on: () => triggerFailure() });
        const nextLine = ORDER[(ORDER.indexOf(s.line) + 1) % ORDER.length];
        addAct(acts, 'button', `Ride ${LINES[nextLine].name}`, { cls: 'act', on: () => startRide(nextLine) });
      }
    } else {
      addAct(acts, 'button', 'Ride from here', { cls: 'act act-y', on: () => startRide(s.line, id) });
      if (s.line === 'ledger' && !sim.on) addAct(acts, 'button', 'Trigger signal failure', { cls: 'act act-red', on: () => triggerFailure() });
      addAct(acts, 'a', 'Repository', { href: L.repo, target: '_blank', rel: 'noopener', cls: 'act' });
    }
    $('#panelSim').hidden = !(sim.on && !sim.done);
    setActive(id);
    panelOpenFor = id;
    if (panel.hidden || !panel.classList.contains('in')) showEl(panel);
    if (opts.focus) setTimeout(() => title.focus({ preventScroll: true }), reduced ? 0 : 60);
  }
  function addAct(parent, tagName, label, o) {
    const n = document.createElement(tagName);
    n.className = o.cls || 'act';
    n.textContent = label;
    if (tagName === 'a') { n.href = o.href; if (o.target) { n.target = o.target; n.rel = o.rel; } }
    else { n.type = 'button'; n.addEventListener('click', o.on); }
    parent.appendChild(n);
    return n;
  }
  function closePanel(restore) {
    if (panel.hidden) return;
    hideEl(panel);
    const id = panelOpenFor;
    setActive(null);
    panelOpenFor = null;
    if (restore && lastFocus && document.contains(lastFocus)) { lastFocus.focus({ preventScroll: true }); }
    else if (restore && id && stEls[id]) stEls[id].g.focus({ preventScroll: true });
    lastFocus = null;
  }

  /* -------------------------------------------------------- signal desk */
  const pspRows = {};
  $$('.psp-row', desk).forEach(r => { pspRows[r.dataset.psp] = { row: r, bar: $('.psp-bar span', r), v: $('.psp-v', r), lamp: $('.lamp', r), brk: $('.brk-t', r) }; });
  const dClock = $('#dClock'), dPhase = $('#dPhase'), dRun = $('#dRun'), dReset = $('#dReset');
  const chart = $('#shareChart');
  const ctx = chart.getContext && chart.getContext('2d');
  const stateEls = {};
  $$('[data-state-for]').forEach(n => { stateEls[n.dataset.stateFor] = n; });
  let lastDeskPaint = -1;

  function openDesk(focus) {
    if (!panel.hidden) { hideEl(panel); setActive(null); panelOpenFor = null; }
    showEl(desk);
    sizeChart();
    paintDesk(true);
    if (focus) setTimeout(() => $('#dTitle').focus({ preventScroll: true }), reduced ? 0 : 60);
  }
  function closeDesk(silent) {
    if (desk.hidden) return;
    hideEl(desk);
    if (!silent && !ride) setCamTarget(fitBox());
  }
  function triggerFailure() {
    if (ride) stopRide(true);
    lastFocus = document.activeElement;
    sim.on = true; sim.done = false; sim.t = 30; sim.hist = [[30, ...shares(30)]];
    sim.counts = { cap: 0, fail: 0, unk: 0 };
    sim.rmAcc = 0;
    svg.classList.add('failing');
    svg.dataset.focus = 'ledger';
    // trains already on PSP_A slow down
    trains.forEach(t => { if (t.t.key === 'l-pa' && t.dir > 0) t.slow = 0.42; });
    dRun.hidden = true; dReset.hidden = false;
    $('#totCap').textContent = '—'; $('#totAtt').textContent = '—';
    setStatus('ledger', 'Signal failure at PSP_A', 'alarm');
    bringMapIntoView();
    openDesk(true);
    requestAnimationFrame(() => { measure(); if (!reduced) setCamTarget(regionBox(330, 400, 900, 300)); });
    kick();
  }
  function resetFailure() {
    sim.on = false; sim.done = false; sim.t = 30; sim.hist = [];
    svg.classList.remove('failing');
    delete svg.dataset.focus;
    trains.forEach(t => { t.slow = 1; });
    dRun.hidden = false; dReset.hidden = true;
    $('#totCap').textContent = '—'; $('#totAtt').textContent = '—';
    setStatus('ledger', 'Good service', '');
    paintDesk(true);
    setCamTarget(fitBox());
  }
  function finishFailure() {
    sim.done = true;
    setStatus('ledger', 'Rerouted via PSP_B', 'warn');
    tick($('#totCap'), 96.4); tick($('#totAtt'), 87.7);
    dPhase.textContent = 'Run complete'; dPhase.classList.remove('alarm');
  }
  function tick(node, target) {
    if (reduced) { node.textContent = target.toFixed(1) + '%'; return; }
    const t0 = performance.now();
    const f = now => {
      const k = clamp((now - t0) / 1100, 0, 1);
      node.textContent = (target * easeOut(k)).toFixed(1) + '%';
      if (k < 1) requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  }
  function setStatus(line, text, cls) {
    const n = stateEls[line];
    if (!n) return;
    n.textContent = text;
    n.className = 'status-state' + (cls ? ' ' + cls : '');
  }
  function stepSim(dt) {
    if (!sim.on || sim.done) return;
    const rate = sim.t < 45 ? 1 : 5;
    sim.t = Math.min(80, sim.t + dt * rate);
    const last = sim.hist[sim.hist.length - 1];
    if (!last || sim.t - last[0] >= 0.25) sim.hist.push([sim.t, ...shares(sim.t)]);
    if (sim.t >= 80) finishFailure();
  }
  function paintDesk(force) {
    const key = Math.round(sim.t * 10) + (sim.on ? 100000 : 0) + (sim.done ? 200000 : 0) + (desk.hidden ? 0 : 400000);
    if (!force && key === lastDeskPaint) return;
    lastDeskPaint = key;
    const [a, b, c] = shares(sim.t);
    const vals = { A: a, B: b, C: c };
    const phase = brk();
    const live = sim.on || sim.done;
    for (const k in vals) if (shareText[k]) shareText[k].textContent = vals[k].toFixed(1) + '%';
    if (shareText.A) shareText.A.classList.toggle('down', live);
    signals.A.setAttribute('class', 'signal ' + (phase === 'open' ? 'r' : live ? 'a' : 'g'));
    const simTxt = $('#panelSimText');
    if (simTxt) simTxt.textContent = `Signal failure · t = ${Math.floor(sim.t)} s`;
    if (!$('#panelSim').hidden && !(sim.on && !sim.done)) $('#panelSim').hidden = true;
    if (desk.hidden && !force) return;
    dClock.textContent = `t = ${Math.floor(sim.t)} s`;
    if (sim.on && !sim.done) {
      dPhase.classList.add('alarm');
      dPhase.textContent = phase === 'counting' ? 'PSP_A degraded' : phase === 'open' ? 'Breaker open · rerouting' : 'Fast-forward · probing PSP_A';
    } else if (!sim.done) { dPhase.textContent = 'PSP_A healthy'; dPhase.classList.remove('alarm'); }
    for (const k in vals) {
      const r = pspRows[k];
      r.bar.style.width = vals[k].toFixed(1) + '%';
      r.v.textContent = vals[k].toFixed(1) + '%';
    }
    const ra = pspRows.A;
    ra.row.classList.toggle('open', phase === 'open');
    ra.lamp.className = 'lamp ' + (phase === 'open' ? 'lamp-red' : live ? 'lamp-amber' : 'lamp-green');
    ra.brk.textContent = phase;
    $('#cCap').textContent = sim.counts.cap;
    $('#cFail').textContent = sim.counts.fail;
    $('#cUnk').textContent = sim.counts.unk;
    drawChart();
  }
  let chartW = 320, chartH = 76, dpr = 1;
  function sizeChart() {
    if (!ctx) return;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    chartW = chart.clientWidth || 320; chartH = chart.clientHeight || 76;
    chart.width = Math.round(chartW * dpr); chart.height = Math.round(chartH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function drawChart() {
    if (!ctx) return;
    const W = chartW, H = chartH, padL = 4, padR = 4, padT = 6, padB = 14;
    ctx.clearRect(0, 0, W, H);
    const x = t => padL + (t - 30) / 50 * (W - padL - padR);
    const y = v => padT + (1 - v / 100) * (H - padT - padB);
    ctx.strokeStyle = '#2f2c28'; ctx.lineWidth = 1;
    ctx.font = '10px "Fragment Mono", monospace'; ctx.fillStyle = '#8d877b';
    [30, 40, 50, 60, 70, 80].forEach(t => {
      ctx.beginPath(); ctx.moveTo(x(t) + 0.5, padT); ctx.lineTo(x(t) + 0.5, H - padB); ctx.stroke();
      ctx.fillText(String(t), clamp(x(t) - 6, 0, W - 14), H - 3);
    });
    const hist = sim.hist.length ? sim.hist : [[30, ...shares(30)]];
    // stacked areas: A bottom, B middle, C top
    const layers = [[1, '#e9e4d8'], [2, '#f0b400'], [3, '#7fa2ff']];
    let base = hist.map(() => 0);
    layers.forEach(([idx, col]) => {
      const top = hist.map((h, i) => base[i] + h[idx]);
      ctx.beginPath();
      hist.forEach((h, i) => { const px = x(h[0]), py = y(top[i]); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); });
      for (let i = hist.length - 1; i >= 0; i--) ctx.lineTo(x(hist[i][0]), y(base[i]));
      ctx.closePath();
      ctx.fillStyle = col; ctx.globalAlpha = 0.92; ctx.fill(); ctx.globalAlpha = 1;
      base = top;
    });
    if (hist.length < 2) { // a sliver so the empty chart reads as "waiting"
      ctx.fillStyle = '#e9e4d8'; ctx.fillRect(x(30), y(95.7), 2, y(0) - y(95.7));
    }
    const nowX = x(hist[hist.length - 1][0]);
    ctx.strokeStyle = '#ffb42a'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(nowX, padT); ctx.lineTo(nowX, H - padB); ctx.stroke();
  }

  /* -------------------------------------------------------------- helpers */
  function bringMapIntoView() {
    const r = mapEl.getBoundingClientRect();
    // Rides and the failure desk use the map's full height, so pin the map's top
    // edge to the viewport top (the desk overlays the map and would otherwise clip).
    if (Math.abs(r.top) <= 2) return;
    const target = scrollY + r.top;
    window.scrollTo({ top: Math.max(0, target), behavior: reduced ? 'auto' : 'smooth' });
  }
  function scrollMapTo(id) {
    if (!mqNarrow.matches || mapEl.classList.contains('riding')) return;
    const s = ST[id];
    const ctm = svg.getScreenCTM();
    if (!ctm) return;
    const pt = svg.createSVGPoint(); pt.x = s.x; pt.y = s.y;
    const sp = pt.matrixTransform(ctm);
    const box = scrollEl.getBoundingClientRect();
    scrollEl.scrollTo({ left: scrollEl.scrollLeft + sp.x - box.left - box.width / 2, top: scrollEl.scrollTop + sp.y - box.top - box.height * 0.3, behavior: reduced ? 'auto' : 'smooth' });
  }
  function showTip(id) {
    const s = ST[id];
    const ctm = svg.getScreenCTM();
    if (!ctm || !s) return;
    const pt = svg.createSVGPoint(); pt.x = s.x; pt.y = s.y;
    const sp = pt.matrixTransform(ctm);
    const box = mapEl.getBoundingClientRect();
    tip.innerHTML = '';
    const b = document.createElement('b'); b.textContent = s.sub || LINES[s.line].name;
    tip.append(b, document.createTextNode(s.job));
    tip.hidden = false;
    const tw = tip.offsetWidth, th = tip.offsetHeight;
    let x = sp.x - box.left - tw / 2;
    let y = sp.y - box.top + (s.lab[1] > 0 ? 54 : -th - 46);
    if (s.lab[1] < 0 && y < 8) y = sp.y - box.top + 22;
    x = clamp(x, 8, box.width - tw - 8);
    y = clamp(y, 8, box.height - th - 8);
    tip.style.left = x + 'px'; tip.style.top = y + 'px';
    requestAnimationFrame(() => tip.classList.add('in'));
  }
  function hideTip() { tip.classList.remove('in'); tip.hidden = true; }

  /* ----------------------------------------------------------------- events */
  svg.addEventListener('click', e => {
    const st = e.target.closest('.station');
    if (st) {
      hideTip();
      const id = st.dataset.id;
      if (ride && ride.line === ST[id].line) {
        const k = ride.route.stops.findIndex(s => s.id === id);
        if (k >= 0) { arriveRide(k); renderRide(); return; }
      }
      if (ride) stopRide(true);
      lastFocus = st;
      openStation(id);
      return;
    }
    if (e.target.closest('.signbtn')) triggerFailure();
  });
  svg.addEventListener('keydown', e => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const st = e.target.closest('.station');
    if (st) {
      e.preventDefault();
      if (ride) stopRide(true);
      lastFocus = st;
      openStation(st.dataset.id, { focus: true });
      return;
    }
    if (e.target.closest('.signbtn')) { e.preventDefault(); triggerFailure(); }
  });
  svg.addEventListener('pointerover', e => {
    if (e.pointerType === 'touch') return;
    const st = e.target.closest('.station');
    if (st && !ride) showTip(st.dataset.id);
  });
  svg.addEventListener('pointerout', e => {
    const st = e.target.closest('.station');
    if (st && !st.contains(e.relatedTarget)) hideTip();
  });
  svg.addEventListener('focusin', e => {
    const st = e.target.closest('.station');
    if (st && !ride && !mqNarrow.matches) showTip(st.dataset.id);
  });
  svg.addEventListener('focusout', hideTip);

  $('#pClose').addEventListener('click', () => { if (ride) stopRide(); else { closePanel(true); } });
  $('#pChange').addEventListener('click', e => {
    const to = e.currentTarget.dataset.to;
    if (ride) stopRide(true);
    openStation(to, { focus: true });
  });
  $('#rPrev').addEventListener('click', () => rideGo(-1));
  $('#rNext').addEventListener('click', () => rideGo(1));
  $('#rExit').addEventListener('click', () => stopRide());
  rPause.addEventListener('click', () => {
    if (!ride) return;
    ride.paused = !ride.paused;
    rPause.textContent = ride.paused ? 'Resume' : 'Pause';
    rPause.setAttribute('aria-pressed', String(ride.paused));
    if (ride.arrived) ride.dwell = ride.paused ? Infinity : Math.min(ride.dwellMax, 2.5);
    kick();
  });
  $('#backToDesk').addEventListener('click', () => openDesk(true));
  $('#dClose').addEventListener('click', () => { closeDesk(); if (!ride) delete svg.dataset.focus; if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true }); lastFocus = null; });
  dRun.addEventListener('click', triggerFailure);
  dReset.addEventListener('click', resetFailure);

  $('#rideBtn').addEventListener('click', e => { lastFocus = e.currentTarget; startRide(e.currentTarget.dataset.line || 'ledger'); });
  $$('.status-row').forEach(b => {
    b.addEventListener('click', () => { lastFocus = b; startRide(b.dataset.line); });
    b.addEventListener('mouseenter', () => { if (!ride && !sim.on) svg.dataset.focus = b.dataset.line; });
    b.addEventListener('mouseleave', () => { if (!ride && !sim.on) delete svg.dataset.focus; });
    b.addEventListener('focus', () => { if (!ride && !sim.on) svg.dataset.focus = b.dataset.line; });
    b.addEventListener('blur', () => { if (!ride && !sim.on) delete svg.dataset.focus; });
  });
  $$('[data-ride]').forEach(b => b.addEventListener('click', () => { lastFocus = b; startRide(b.dataset.ride); }));
  $$('[data-fail]').forEach(b => b.addEventListener('click', () => { lastFocus = b; triggerFailure(); }));
  $$('.stop-btn').forEach(b => b.addEventListener('click', () => {
    const id = b.closest('.stop').dataset.station;
    if (ride) stopRide(true);
    lastFocus = b;
    bringMapIntoView();
    setTimeout(() => { scrollMapTo(id); openStation(id, { focus: true }); }, reduced ? 0 : 450);
  }));

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (ride) { stopRide(); e.preventDefault(); return; }
      if (!panel.hidden) { closePanel(true); e.preventDefault(); return; }
      if (!desk.hidden) { $('#dClose').click(); e.preventDefault(); }
      return;
    }
    if (ride && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
      const tag = (e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea') return;
      e.preventDefault();
      rideGo(e.key === 'ArrowRight' ? 1 : -1);
    }
  });

  /* ------------------------------------------------------------- the loop */
  let running = false, visible = !document.hidden, onscreen = true, raf = 0, lastT = 0;
  function wants() {
    if (!visible || !onscreen) return false;
    if (!reduced) return true;
    return sim.on && !sim.done;
  }
  function kick() {
    if (running || !wants()) return;
    running = true; lastT = performance.now();
    raf = requestAnimationFrame(frame);
  }
  let camDirty = true;
  function frame(now) {
    if (!wants()) { running = false; return; }
    const dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;
    if (!reduced) {
      stepSim(dt);
      stepTrains(dt);
      stepRide(dt);
      renderTrains();
      renderRide();
      stepTags(dt);
      const k = 1 - Math.exp(-dt * 3.6);
      let moved = false;
      for (const p of ['x', 'y', 'w', 'h']) {
        const diff = camT[p] - cam[p];
        if (Math.abs(diff) > 0.05) { cam[p] += diff * k; moved = true; }
        else cam[p] = camT[p];
      }
      if (moved || camDirty) { applyCam(); camDirty = false; }
    }
    paintDesk(false);
    raf = requestAnimationFrame(frame);
  }
  document.addEventListener('visibilitychange', () => { visible = !document.hidden; if (visible) kick(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(es => { onscreen = es[0].isIntersecting; if (onscreen) kick(); }, { threshold: 0 }).observe(mapEl);
  }
  // reduced motion: replay advances in discrete steps without moving trains
  function rmStep() {
    if (!reduced || !sim.on || sim.done) return;
    sim.t = Math.min(80, sim.t + (sim.t < 45 ? 1 : 5));
    sim.hist.push([sim.t, ...shares(sim.t)]);
    if (sim.t >= 80) finishFailure();
    paintDesk(true);
  }
  setInterval(rmStep, 1000);

  function onResize() {
    measure();
    if (ride) renderRide(true);
    else if (sim.on && !desk.hidden && !reduced) setCamTarget(regionBox(330, 400, 900, 300), true);
    else setCamTarget(fitBox(), true);
    sizeChart(); drawChart();
  }
  if ('ResizeObserver' in window) new ResizeObserver(onResize).observe(svg);
  else addEventListener('resize', onResize);

  mqReduce.addEventListener && mqReduce.addEventListener('change', e => { reduced = e.matches; if (!reduced) kick(); else renderStatic(); });

  /* --------------------------------------------------------------- intro */
  function prewarm(seconds) {
    warming = true;
    const dt = 1 / 30;
    for (let i = 0; i < seconds * 30; i++) stepTrains(dt);
    warming = false;
    // fade any finishing trains out instantly
    trains.forEach(t => { if (t.done) t.kill(); });
    for (let i = trains.length - 1; i >= 0; i--) if (trains[i].dead) trains.splice(i, 1);
  }
  function renderStatic() { renderTrains(); renderRide(); applyCam(); paintDesk(true); }
  function intro() {
    if (reduced) { gTrains.style.opacity = 1; return; }
    const E = 'cubic-bezier(.16,1,.3,1)';
    const lineDelay = { mari: 80, ledger: 220, legal: 360, crypto: 500 };
    visPaths.forEach(v => {
      const L = v.p.getTotalLength();
      const delay = lineDelay[v.line] + v.at * 900;
      [v.p, v.c].forEach(p => {
        p.style.strokeDasharray = `${L} ${L + 40}`;
        const a = p.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0 }], { duration: 1250, delay, easing: E, fill: 'backwards' });
        a.onfinish = () => { p.style.strokeDasharray = ''; };
      });
    });
    for (const id in stEls) {
      const s = ST[id];
      const delay = lineDelay[s.line] + 250 + clamp((Math.abs(s.x - BULLETS[s.line][0]) / 1500), 0, 1) * 1000;
      stEls[id].g.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 600, delay, easing: E, fill: 'backwards' });
    }
    $$('.xcap, .rb, .signal, .signbtn, .share, .buffer, .buffer-t', svg).forEach((n, i) => {
      n.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: 900 + i * 25, easing: E, fill: 'backwards' });
    });
    gTrains.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, delay: 1500, easing: E, fill: 'backwards' });
    $$('.status-row').forEach((b, i) => b.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 600, delay: 250 + i * 70, easing: E, fill: 'backwards' }));
  }

  measure();
  setCamTarget(fitBox(), true);
  prewarm(45);
  renderTrains();
  paintDesk(true);
  sizeChart(); drawChart();
  intro();
  kick();
})();
