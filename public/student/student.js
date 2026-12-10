/* Student view: overworld engine. Everything here is drawn in code: terrain, sprites, type, sound. */
(() => {
'use strict';
const D = document, W = window;
const $ = id => D.getElementById(id);
const mq = W.matchMedia('(prefers-reduced-motion: reduce)');
let reduced = mq.matches;
if (mq.addEventListener) mq.addEventListener('change', e => { reduced = e.matches; });

const stage = $('stage'), walk = $('walk'), cv = $('map');
if (!stage || !cv || !cv.getContext) return;

/* ---------------- palette ---------------- */
const C = {
  ink:'#1b1530', ink2:'#2a2347', cream:'#fff8ec', white:'#ffffff',
  g0:'#b6f07a', g1:'#7fd650', g2:'#46a843', g3:'#2b7a3d', g4:'#1d5234',
  d0:'#e6a76a', d1:'#b8723f', d2:'#7f4630', d3:'#4f2a26',
  s0:'#dfe0ea', s1:'#a9abc4', s2:'#70739a', s3:'#474a6e', s4:'#2e3052',
  sa0:'#fbe3a0', sa1:'#e9bd6b', sa2:'#c18a49',
  w0:'#a7f0f5', w1:'#4cc4e0', w2:'#2a86c2', w3:'#1f5a96',
  r0:'#ff7b72', r1:'#e8434f', r2:'#a32842',
  o0:'#ffb35c', o1:'#f07c2e', o2:'#b8521f',
  p0:'#c3a1ff', p1:'#8a5cd6', p2:'#5a3a9e', p3:'#3a2670',
  gold:'#ffd23f', gold2:'#e0a420', gold3:'#fff1a8',
  skin:'#f2b48a', skin2:'#cf8660', hair:'#3a2622',
  b0:'#7fb0ff', b1:'#3b6fd6', b2:'#2a4ea3',
  a0:'#ffcf5a', a1:'#f08a3c', a2:'#c4492e'
};
const hex = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const RGB = {}; for (const k in C) RGB[k] = hex(C[k]);

/* ---------------- utils ---------------- */
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = t => t * t * (3 - 2 * t);
const easeOut = t => 1 - Math.pow(1 - t, 3);
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function hash2(x, y) { let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
const bayer = (x, y) => BAY[((y & 3) << 2) + (x & 3)];
function vnoise(x, y, cell, seed) {
  const gx = Math.floor(x / cell), gy = Math.floor(y / cell), fx = x / cell - gx, fy = y / cell - gy;
  const s = seed | 0;
  const a = hash2(gx + s * 131, gy), b = hash2(gx + 1 + s * 131, gy), c = hash2(gx + s * 131, gy + 1), d = hash2(gx + 1 + s * 131, gy + 1);
  const sx = smooth(fx), sy = smooth(fy);
  return lerp(lerp(a, b, sx), lerp(c, d, sx), sy);
}
const mixRGB = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const css = c => 'rgb(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ')';
function cnv(w, h) { const c = D.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); return c; }

/* ---------------- tiny 3x5 pixel font ---------------- */
const GL = {
  A:'010101111101101',B:'110101110101110',C:'011100100100011',D:'110101101101110',E:'111100110100111',F:'111100110100100',
  G:'011100101101011',H:'101101111101101',I:'111010010010111',J:'001001001101010',K:'101101110101101',L:'100100100100111',
  M:'101111111101101',N:'110101101101101',O:'010101101101010',P:'110101110100100',Q:'010101101110011',R:'110101110101101',
  S:'011100010001110',T:'111010010010010',U:'101101101101111',V:'101101101101010',W:'101101111111101',X:'101101010101101',
  Y:'101101010010010',Z:'111001010100111','0':'111101101101111','1':'010110010010111','2':'110001010100111','3':'110001010001110',
  '4':'101101111001001','5':'111100110001110','6':'011100111101111','7':'111001010010010','8':'111101111101111','9':'111101111001110',
  '+':'000010111010000','/':'001001010100100','!':'010010010000010','?':'110001010000010','.':'000000000000010','-':'000000111000000',
  '*':'010111010101000',' ':'000000000000000'
};
function tiny(g, s, x, y, col, k) {
  k = k || 1; g.fillStyle = col; let cx = x;
  for (const ch of String(s).toUpperCase()) {
    const gl = GL[ch];
    if (gl) for (let i = 0; i < 15; i++) if (gl.charCodeAt(i) === 49) g.fillRect(cx + (i % 3) * k, y + ((i / 3) | 0) * k, k, k);
    cx += 4 * k;
  }
}
const tinyW = (s, k) => String(s).length * 4 * (k || 1) - (k || 1);
function tinyOut(g, s, x, y, col, k) {
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [1, -1], [-1, 1]]) tiny(g, s, x + dx, y + dy, C.ink, k);
  tiny(g, s, x, y, col, k);
}
function star5(g, x, y, col) {
  const rows = ['00100', '01110', '11111', '01110', '01010'];
  g.fillStyle = col;
  for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) if (rows[j][i] === '1') g.fillRect(x + i, y + j, 1, 1);
}

/* ---------------- sprite kit ---------------- */
function pen(g) {
  const r = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  return {
    g, r,
    p: (x, y, c) => r(x, y, 1, 1, c),
    ell: (cx, cy, rx, ry, c) => { for (let y = -ry; y <= ry; y++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry + 0.25)))); r(cx - w, cy + y, w * 2 + 1, 1, c); } },
    tri: (x, y, w, h, c) => { for (let i = 0; i < h; i++) { const hw = Math.max(1, Math.round((i + 1) / h * w / 2)); r(Math.round(x + w / 2 - hw), y + i, hw * 2, 1, c); } },
    triR: (x, y, w, h, c) => { for (let i = 0; i < h; i++) { const hw = Math.max(1, Math.round((i + 1) / h * w / 2)); r(Math.round(x + w / 2), y + i, hw, 1, c); } },
    text: (s, x, y, c) => tiny(g, s, x, y, c, 1),
    bricks: (x, y, w, h, base, mort, lite) => {
      r(x, y, w, h, base);
      for (let yy = y + 2, row = 0; yy < y + h; yy += 3, row++) {
        r(x, yy, w, 1, mort);
        for (let xx = x + (row % 2 ? 3 : 0); xx < x + w; xx += 6) r(xx, yy - 2, 1, 2, mort);
      }
      if (lite) for (let k = 0; k < (w * h) / 45; k++) r(x + ((hash2(k, x * 7 + y) * (w - 1)) | 0), y + ((hash2(y + 3, k * 5 + x) * h) | 0), 2, 1, lite);
    },
    win: (x, y, w, h, glass, frame) => { r(x, y, w, h, frame || C.ink); r(x + 1, y + 1, w - 2, h - 2, glass); r(x + 1, y + 1, 1, 1, C.w0); }
  };
}
function outline(c, col) {
  const g = c.getContext('2d'), w = c.width, h = c.height;
  const id = g.getImageData(0, 0, w, h), a = id.data, m = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) m[i] = a[i * 4 + 3] > 0 ? 1 : 0;
  const [R, G, B] = hex(col);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; if (m[i]) continue;
    if ((x > 0 && m[i - 1]) || (x < w - 1 && m[i + 1]) || (y > 0 && m[i - w]) || (y < h - 1 && m[i + w])) { a[i * 4] = R; a[i * 4 + 1] = G; a[i * 4 + 2] = B; a[i * 4 + 3] = 255; }
  }
  g.putImageData(id, 0, 0);
}
function ringOnly(c, col) {
  const o = cnv(c.width, c.height), g = o.getContext('2d');
  const src = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
  const w = c.width, h = c.height; g.fillStyle = col;
  const on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && src[(y * w + x) * 4 + 3] > 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) g.fillRect(x, y, 1, 1);
  return o;
}
function mk(w, h, fn, ol) {
  const c = cnv(w + 2, h + 2), g = c.getContext('2d');
  g.translate(1, 1); const meta = {}; fn(pen(g), meta); g.setTransform(1, 0, 0, 1, 0, 0);
  if (ol !== null) outline(c, ol || C.ink);
  c.meta = meta; return c;
}
function flipX(c) { const o = cnv(c.width, c.height), g = o.getContext('2d'); g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(c, 0, 0); o.meta = c.meta; return o; }

/* ---------------- level data from the DOM (the real content) ---------------- */
const items = [...D.querySelectorAll('#levels > li')];
const N = items.length;
if (!N) return;
function readPages(li) { return [...li.querySelectorAll('.pg')].map(p => ({ tab: p.querySelector('.pg-k').textContent.trim(), text: p.querySelector('.pg-t').textContent.replace(/\s+/g, ' ').trim() })); }
const LV = items.map((li, i) => {
  const loot = li.querySelector('.lv-loot');
  return {
    i, el: li, area: li.dataset.area, biome: li.dataset.biome,
    title: li.querySelector('.lv-title').textContent.trim(),
    meta: li.querySelector('.lv-meta').textContent.trim(),
    pages: readPages(li),
    chest: loot ? { name: loot.dataset.name, icon: loot.dataset.icon, el: loot, opened: false, t: 0 } : null,
    cta: li.querySelector('.lv-cta'),
    unlocked: false, unT: -9
  };
});
const KEYS = LV.map(l => l.biome);
const CC = { rating: 1415, highestRating: 1453, stars: 2 };
D.querySelectorAll('[data-cc]').forEach(el => { const k = el.dataset.cc; if (k in CC) CC[k] = +el.textContent || CC[k]; });

/* ---------------- world layout ---------------- */
const SP = 300, X0 = 230, BAND = 96, CLIFF = 44, TOP = 128, TH = TOP + BAND + CLIFF + 14;
const WW = X0 + SP * (N - 1) + 260;
const NYB = [56, 44, 62, 46, 58, 64, 42, 56, 36];
const NX = LV.map((_, i) => X0 + i * SP), NY = LV.map((_, i) => NYB[i % NYB.length]);
const BX = []; for (let i = 0; i < N - 1; i++) BX.push((NX[i] + NX[i + 1]) / 2);

/* path: catmull-rom through the nodes, resampled to 1px arc steps */
const ctrl = [{ x: -10, y: NY[0] + 6 }];
for (let i = 0; i < N; i++) {
  ctrl.push({ x: NX[i], y: NY[i] });
  if (i < N - 1) ctrl.push({ x: (NX[i] + NX[i + 1]) / 2 + ((i % 3) - 1) * 18, y: clamp((NY[i] + NY[i + 1]) / 2 + (i % 2 ? 14 : -14), 16, 80) });
}
ctrl.push({ x: WW + 10, y: NY[N - 1] - 4 });
const PX = [], PY = [];
(() => {
  const raw = [];
  const cr = (a, b, c, d, t) => { const t2 = t * t, t3 = t2 * t; return 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3); };
  for (let i = 0; i < ctrl.length - 1; i++) {
    const p0 = ctrl[Math.max(0, i - 1)], p1 = ctrl[i], p2 = ctrl[i + 1], p3 = ctrl[Math.min(ctrl.length - 1, i + 2)];
    for (let s = 0; s < 80; s++) { const t = s / 80; raw.push({ x: cr(p0.x, p1.x, p2.x, p3.x, t), y: cr(p0.y, p1.y, p2.y, p3.y, t) }); }
  }
  raw.push(ctrl[ctrl.length - 1]);
  let acc = 0, need = 0;
  for (let i = 1; i < raw.length; i++) {
    const a = raw[i - 1], b = raw[i], l = Math.hypot(b.x - a.x, b.y - a.y);
    while (need <= acc + l) { const t = l ? (need - acc) / l : 0; PX.push(a.x + (b.x - a.x) * t); PY.push(a.y + (b.y - a.y) * t); need += 1; }
    acc += l;
  }
})();
const PL = PX.length;
const ND = NX.map((x, i) => { let best = 0, bd = 1e9; for (let k = 0; k < PL; k++) { const d = (PX[k] - x) ** 2 + (PY[k] - NY[i]) ** 2; if (d < bd) { bd = d; best = k; } } return best; });
const YX = new Float32Array(WW + 1).fill(NaN);
for (let k = 0; k < PL; k++) { const x = Math.round(PX[k]); if (x >= 0 && x <= WW) YX[x] = PY[k]; }
for (let x = 0; x <= WW; x++) if (isNaN(YX[x])) YX[x] = x ? YX[x - 1] : NY[0];
const pathY = x => YX[clamp(Math.round(x), 0, WW)];

function biomeAt(x, y) {
  let b = 0; while (b < N - 1 && x >= BX[b]) b++;
  if (b > 0 && x - BX[b - 1] < 12) { if (bayer(x, y) > (x - BX[b - 1] + 12) / 24) b--; }
  else if (b < N - 1 && BX[b] - x < 12) { if (bayer(x, y) < (x - BX[b] + 12) / 24) b++; }
  return b;
}
const DI = KEYS.indexOf('docks');
const dockL = DI > 0 ? BX[DI - 1] : -1e9, dockR = DI >= 0 && DI < N - 1 ? BX[DI] : -1e9;
function isWater(x, y) { if (DI < 0 || y < 24) return false; const e = 5 * Math.sin(y * 0.31); return x > dockL + 26 + e && x < dockR - 26 - e; }

/* ---------------- biomes ---------------- */
const BIO = {
  town:   { g:['#b6f07a','#7fd650','#46a843','#2b7a3d'], cliff:[C.d1,C.d2,C.d3], trail:'dirt', fl:[C.cream,C.gold,C.r0], acc:C.g1 },
  campus: { g:['#a9ec7a','#6fcc55','#3f9e48','#28703c'], cliff:[C.d1,C.d2,C.d3], trail:'stone', fl:[C.cream,C.p0], acc:C.b0 },
  arena:  { g:[C.sa0,C.sa1,'#d9a659',C.sa2], cliff:[C.sa2,C.d2,C.d3], trail:'sand', acc:C.r1 },
  castle: { g:['#8fd26a','#56ad4f','#33803f','#225c36'], cliff:[C.s2,C.s3,C.s4], trail:'stone', fl:[C.cream,C.b0], acc:C.b0 },
  autumn: { g:['#d7cf68','#a9a64a','#7a8240','#56602f'], cliff:[C.d1,C.d2,C.d3], trail:'dirt', fl:[C.a1,C.a2], acc:C.a1 },
  docks:  { g:[C.sa0,C.sa1,'#d9a659',C.sa2], cliff:[C.w2,C.w3,'#173f73'], trail:'wood', acc:C.w1 },
  tower:  { g:['#8fc79a','#5f9f7c','#3f7a66','#2b564f'], cliff:[C.s2,C.s3,C.s4], trail:'stone', fl:[C.p0,'#ffe0ff'], acc:C.p0 },
  foundry:{ g:['#8d829c','#6c6380','#504862','#3a334a'], cliff:[C.s3,C.s4,C.ink2], trail:'iron', acc:C.o1 },
  summit: { g:['#ffffff','#e4e8f8','#bfc6e2','#959dc4'], cliff:[C.s1,C.s2,C.s3], trail:'snow', acc:C.gold3 }
};
const BR = KEYS.map(k => { const b = BIO[k] || BIO.town; return { key: k, g: b.g.map(hex), cliff: b.cliff.map(hex), trail: b.trail, fl: b.fl ? b.fl.map(hex) : null, acc: b.acc }; });

/* ---------------- sprites ---------------- */
const SPR = {};
function tree(pal) {
  return mk(14, 18, P => {
    P.r(6, 12, 3, 6, C.d2); P.r(6, 12, 1, 6, C.d1);
    for (let y = 0; y < 13; y++) for (let x = 0; x < 14; x++) {
      const dx = x - 6.5, dy = y - 6.2; if (dx * dx / 46 + dy * dy / 40 > 1) continue;
      const s = dx * 0.55 + dy * 0.75, b = bayer(x, y);
      P.p(x, y, s < -2.4 - b * 1.6 ? pal[0] : s > 1.8 + b * 1.6 ? pal[2] : pal[1]);
    }
  });
}
function pine(pal, snow) {
  return mk(12, 20, P => {
    P.r(5, 16, 2, 4, C.d2);
    P.tri(0, 9, 12, 8, pal[1]); P.triR(0, 9, 12, 8, pal[2]);
    P.tri(1, 4, 10, 7, pal[1]); P.triR(1, 4, 10, 7, pal[2]);
    P.tri(2, 0, 8, 6, pal[1]); P.triR(2, 0, 8, 6, pal[2]);
    if (snow) { P.r(5, 0, 2, 2, C.white); P.r(3, 5, 5, 1, C.white); P.r(2, 10, 6, 1, C.white); P.r(4, 4, 2, 1, C.s0); }
  });
}
const GREEN = [C.g0, C.g2, C.g3], DGREEN = ['#7fd650', '#33803f', '#225c36'];
const AUT = [C.a0, C.a1, C.a2], PURP = ['#c9a8ff', '#8a5cd6', '#5a3a9e'];
function buildSprites() {
  SPR.tree = tree(GREEN); SPR.treeD = tree(DGREEN); SPR.treeA = tree(AUT); SPR.treeA2 = tree(['#ff9f6b', C.a2, '#8f3326']); SPR.treeP = tree(PURP);
  SPR.pine = pine(DGREEN); SPR.pineS = pine(['#cfe0ff', '#4f7a8a', '#2f5262'], true);
  SPR.bush = mk(10, 6, P => { P.ell(5, 3, 4, 2, C.g2); P.r(2, 1, 4, 1, C.g0); P.r(4, 5, 5, 1, C.g3); });
  SPR.bushD = mk(10, 6, P => { P.ell(5, 3, 4, 2, '#b08a4a'); P.r(2, 1, 4, 1, C.sa0); P.r(4, 5, 5, 1, C.d2); });
  SPR.rock = mk(8, 5, P => { P.ell(4, 3, 3, 2, C.s1); P.r(2, 1, 3, 1, C.s0); P.r(4, 4, 3, 1, C.s2); });
  SPR.rockS = mk(8, 5, P => { P.ell(4, 3, 3, 2, C.s1); P.r(1, 1, 6, 1, C.white); P.r(4, 4, 3, 1, C.s2); });
  SPR.rockD = mk(8, 5, P => { P.ell(4, 3, 3, 2, C.s3); P.r(2, 1, 3, 1, C.s2); P.r(4, 4, 3, 1, C.s4); });
  SPR.flower = mk(5, 3, P => { P.p(0, 2, C.g3); P.p(1, 1, C.cream); P.p(3, 0, C.gold); P.p(4, 2, C.r0); P.p(2, 2, C.g3); }, null);
  SPR.flowerP = mk(5, 3, P => { P.p(0, 2, C.g3); P.p(1, 1, C.p0); P.p(3, 0, C.cream); P.p(4, 2, C.p0); }, null);
  SPR.fence = mk(12, 6, P => { for (const x of [0, 5, 10]) P.r(x, 0, 2, 6, C.d1); P.r(0, 1, 12, 1, C.d0); P.r(0, 4, 12, 1, C.d0); });
  SPR.lamp = mk(5, 14, (P, m) => { P.r(2, 3, 1, 11, C.ink2); P.r(0, 13, 5, 1, C.s3); P.r(1, 0, 3, 3, C.gold); P.r(1, 0, 3, 1, C.s3); m.lights = [{ x: 1, y: 1, w: 3, h: 2, kind: 'lamp' }]; });
  SPR.bench = mk(10, 5, P => { P.r(0, 0, 10, 1, C.d1); P.r(0, 2, 10, 1, C.d0); P.r(1, 3, 1, 2, C.ink2); P.r(8, 3, 1, 2, C.ink2); });
  SPR.barrel = mk(6, 7, P => { P.r(0, 0, 6, 7, C.d1); P.r(0, 1, 6, 1, C.s3); P.r(0, 5, 6, 1, C.s3); P.r(1, 0, 1, 7, C.d0); });
  SPR.crate = mk(7, 7, P => { P.r(0, 0, 7, 7, C.d0); P.r(0, 0, 7, 1, C.d1); P.r(0, 6, 7, 1, C.d1); for (let k = 1; k < 6; k++) { P.p(k, k, C.d2); P.p(6 - k, k, C.d2); } });
  SPR.crystal = mk(6, 9, (P, m) => { const w = [1, 3, 5, 5, 5, 4, 3, 2, 1]; for (let y = 0; y < 9; y++) { const x0 = 3 - Math.ceil(w[y] / 2); P.r(x0, y, w[y], 1, C.p1); P.r(x0, y, Math.ceil(w[y] / 2), 1, C.p0); } P.p(2, 2, C.white); m.lights = [{ x: 1, y: 2, w: 4, h: 5, kind: 'crystal', col: C.p0 }]; });
  SPR.mush = mk(5, 5, P => { P.r(0, 1, 5, 2, C.r1); P.r(1, 0, 3, 1, C.r1); P.p(1, 1, C.cream); P.p(3, 0, C.cream); P.r(2, 3, 1, 2, C.cream); });
  SPR.leaves = mk(8, 3, P => { P.r(1, 0, 6, 1, C.a0); P.r(0, 1, 8, 2, C.a1); P.p(2, 2, C.a2); P.p(5, 1, C.a2); });
  SPR.bollard = mk(4, 5, P => { P.r(0, 0, 4, 5, C.s3); P.r(0, 0, 4, 1, C.s1); });
  SPR.anvil = mk(9, 6, P => { P.r(0, 0, 9, 2, C.s3); P.r(0, 0, 9, 1, C.s1); P.r(3, 2, 3, 2, C.s4); P.r(2, 4, 5, 2, C.s3); });
  SPR.cart = mk(10, 7, P => { P.r(0, 1, 10, 4, C.d1); P.r(0, 1, 10, 1, C.d0); P.r(2, 0, 2, 1, C.gold); P.r(5, 0, 3, 1, C.gold2); P.p(7, 0, C.gold); P.r(1, 5, 2, 2, C.ink); P.r(7, 5, 2, 2, C.ink); });
  SPR.books = mk(8, 6, P => { P.r(0, 4, 8, 2, C.r1); P.r(1, 2, 7, 2, C.b1); P.r(0, 0, 6, 2, C.g2); P.r(0, 4, 8, 1, C.cream); });
  SPR.torch = mk(3, 8, (P, m) => { P.r(1, 2, 1, 6, C.d2); P.r(0, 1, 3, 2, C.s3); m.torch = [{ x: 1, y: 0 }]; });
  SPR.snowman = mk(7, 10, P => { P.ell(3, 7, 3, 2, C.white); P.ell(3, 3, 2, 2, C.white); P.p(2, 2, C.ink); P.p(4, 2, C.ink); P.p(3, 3, C.o1); P.r(1, 5, 5, 1, C.r1); });

  /* landmarks */
  SPR.school = mk(70, 64, (P, m) => {
    const { r } = P; m.flags = [{ x: 35, y: 0, col: C.r1 }]; m.lights = [];
    P.bricks(6, 30, 58, 34, C.r1, C.r2, C.r0);
    r(3, 26, 64, 5, C.s3); r(3, 26, 64, 1, C.s2); r(3, 30, 64, 1, C.s4);
    P.bricks(27, 12, 16, 15, C.r1, C.r2, C.r0);
    P.tri(25, 0, 20, 12, C.s3); P.triR(25, 0, 20, 12, C.s4); r(25, 11, 20, 2, C.s4);
    P.ell(35, 19, 4, 4, C.cream); r(35, 16, 1, 3, C.ink); r(35, 19, 3, 1, C.ink);
    for (const x of [9, 15, 21, 45, 51, 57]) for (const y of [33, 50]) { P.win(x, y, 5, 7, C.w1); m.lights.push({ x: x + 1, y: y + 1, w: 3, h: 5 }); }
    r(20, 40, 30, 7, C.ink); P.text('SUNBEAM', 22, 41, C.gold);
    r(31, 49, 9, 15, C.d2); r(32, 48, 7, 1, C.d2); r(35, 50, 1, 13, C.d3); r(37, 56, 1, 1, C.gold);
    r(29, 62, 13, 2, C.s1);
  });
  const house = (roof, wall) => mk(24, 24, (P, m) => {
    const { r } = P; m.smoke = [{ x: 17, y: 1 }]; m.lights = [{ x: 16, y: 15, w: 3, h: 3 }];
    r(16, 2, 3, 8, C.r2); r(16, 2, 3, 1, C.s3);
    r(2, 11, 20, 13, wall); r(17, 11, 5, 13, C.s0);
    P.tri(-1, 0, 26, 12, roof); r(-1, 11, 26, 1, C.ink2);
    r(9, 16, 5, 8, C.d2); r(12, 20, 1, 1, C.gold); P.win(15, 14, 5, 5, C.w1);
  });
  SPR.houseA = house(C.r1, C.cream); SPR.houseB = house(C.b1, '#f6e7c8'); SPR.houseC = house(C.o2, C.cream);
  SPR.campus = mk(96, 60, (P, m) => {
    const { r } = P; m.flags = [{ x: 48, y: 2, col: C.b1 }]; m.lights = [];
    r(0, 26, 8, 30, C.s0); r(88, 26, 8, 30, C.s0); r(2, 30, 4, 6, C.w2); r(90, 30, 4, 6, C.w2);
    r(6, 22, 84, 34, C.s1);
    for (let k = 0; k < 5; k++) { const x = 16 + 14 * k; r(x, 28, 6, 20, C.s3); r(x + 1, 29, 4, 18, C.w2); r(x + 1, 29, 1, 1, C.w0); r(x + 1, 37, 4, 1, C.s3); m.lights.push({ x: x + 1, y: 29, w: 4, h: 18 }); }
    for (let k = 0; k < 6; k++) { const x = 10 + 14 * k; r(x - 1, 22, 6, 2, C.cream); r(x, 24, 4, 28, C.cream); r(x, 24, 1, 28, C.white); r(x + 3, 24, 1, 28, C.s0); r(x - 1, 52, 6, 2, C.s0); }
    r(2, 16, 92, 6, C.cream); r(2, 21, 92, 1, C.s0); r(2, 16, 92, 1, C.white);
    P.tri(2, 2, 92, 15, C.cream); P.tri(14, 7, 68, 9, C.s0); P.text('BU', 45, 9, C.b2);
    r(0, 54, 96, 2, C.s0); r(0, 56, 96, 2, C.s1); r(0, 58, 96, 2, C.s2);
  });
  SPR.arena = mk(100, 50, (P, m) => {
    const { r } = P; m.flags = [];
    r(10, 8, 80, 1, C.sa0); r(8, 9, 84, 1, C.sa0); r(6, 10, 88, 14, C.sa1); r(6, 10, 88, 1, C.sa0);
    for (let k = 0; k < 11; k++) { const x = 9 + k * 8; r(x + 1, 13, 2, 1, C.d3); r(x, 14, 4, 8, C.d3); }
    r(6, 23, 88, 1, C.sa2);
    r(2, 24, 96, 1, C.sa0); r(0, 25, 100, 25, C.sa1); r(0, 25, 100, 1, C.sa0);
    for (let k = 0; k < 9; k++) { if (k === 4) continue; const x = 5 + k * 11; r(x + 1, 30, 4, 1, C.d3); r(x, 31, 6, 14, C.d3); }
    r(46, 31, 8, 1, C.d3); r(44, 32, 12, 18, C.d3); for (let x = 46; x < 55; x += 3) r(x, 33, 1, 17, C.s3);
    r(0, 45, 100, 1, C.sa2); r(0, 49, 100, 1, C.sa2);
    for (const [x, c] of [[10, C.r1], [30, C.gold], [50, C.b1], [70, C.gold], [90, C.r1]]) m.flags.push({ x, y: 8, col: c });
  });
  SPR.castle = mk(104, 86, (P, m) => {
    const { r } = P; m.lights = []; m.flags = [{ x: 11, y: 1, col: C.gold }, { x: 93, y: 1, col: C.gold }, { x: 52, y: 28, col: C.b1 }];
    m.torch = [{ x: 40, y: 64 }, { x: 64, y: 64 }];
    P.bricks(22, 50, 6, 36, C.s1, C.s2, C.s0); P.bricks(76, 50, 6, 36, C.s1, C.s2, C.s0);
    for (const x of [22, 76]) { r(x, 46, 2, 4, C.s1); r(x + 4, 46, 2, 4, C.s1); }
    P.bricks(28, 34, 48, 52, C.s1, C.s2, C.s0);
    for (let x = 28; x < 76; x += 8) r(x, 29, 5, 5, C.s1);
    for (const tx of [0, 82]) {
      P.bricks(tx, 16, 22, 70, C.s1, C.s2, C.s0); r(tx + 17, 16, 5, 70, C.s2);
      P.tri(tx - 1, 0, 24, 17, C.b1); P.triR(tx - 1, 0, 24, 17, C.b2); r(tx - 1, 16, 24, 1, C.b2);
      for (const y of [34, 56]) { r(tx + 10, y, 2, 6, C.s4); m.lights.push({ x: tx + 10, y, w: 2, h: 6 }); }
    }
    r(47, 62, 10, 1, C.s4); r(45, 63, 14, 1, C.s4); r(44, 64, 16, 22, C.s4);
    for (let x = 46; x < 59; x += 3) r(x, 64, 1, 22, C.s3);
    for (let y = 67; y < 86; y += 4) r(44, y, 16, 1, C.s3);
    r(42, 54, 20, 7, C.ink); P.text('IEEE', 45, 55, C.gold);
    for (const x of [32, 66]) {
      r(x, 38, 6, 14, C.b1); r(x, 38, 1, 14, C.gold); r(x + 5, 38, 1, 14, C.gold); r(x, 52, 2, 2, C.b1); r(x + 4, 52, 2, 2, C.b1);
      P.p(x + 2, 43, C.gold); P.p(x + 3, 43, C.gold); P.p(x + 1, 44, C.gold); P.p(x + 4, 44, C.gold); P.p(x + 2, 45, C.gold); P.p(x + 3, 45, C.gold);
    }
  });
  SPR.raahi = mk(76, 52, (P, m) => {
    const { r } = P; m.lights = [];
    r(0, 26, 36, 26, C.d1); for (let y = 28; y < 52; y += 3) r(0, y, 36, 1, C.d2);
    for (let y = 27; y < 52; y += 3) { r(0, y, 1, 1, C.d0); r(35, y, 1, 1, C.d0); }
    P.tri(-2, 10, 40, 17, C.a2); P.triR(-2, 10, 40, 17, C.r2); r(-2, 26, 40, 1, C.d3);
    r(14, 38, 8, 14, C.d3); r(15, 39, 6, 13, C.d2); r(20, 45, 1, 1, C.gold);
    P.win(25, 32, 8, 6, C.w1); m.lights.push({ x: 26, y: 33, w: 6, h: 4 });
    r(54, 40, 3, 12, C.s3);
    r(45, 0, 22, 40, C.ink); r(44, 1, 24, 38, C.ink);
    r(46, 3, 20, 32, C.b2); r(46, 3, 20, 7, C.o1); P.text('RAAHI', 47, 4, C.cream);
    for (const [x, y] of [[50, 13], [51, 14], [52, 15], [54, 16], [56, 17], [58, 18], [59, 20], [58, 22], [56, 24], [54, 25], [54, 27], [56, 28]]) r(x, y, 1, 1, C.gold);
    r(58, 27, 3, 3, C.r1); r(59, 30, 1, 1, C.r1);
    r(49, 32, 14, 2, C.cream); r(53, 37, 6, 1, C.s2);
    m.lights.push({ x: 46, y: 3, w: 20, h: 32, kind: 'screen' });
  });
  SPR.sign = mk(64, 30, P => {
    const { r } = P; r(30, 2, 3, 28, C.d2); r(30, 2, 1, 28, C.d1);
    r(33, 2, 30, 7, C.d0); r(63, 4, 1, 3, C.d0); P.text('ANDROID', 35, 3, C.d3);
    r(11, 11, 19, 7, C.d0); r(10, 12, 1, 5, C.d0); r(9, 13, 1, 3, C.d0); P.text('IOS', 15, 12, C.d3);
    r(33, 20, 18, 7, C.d0); r(51, 21, 1, 5, C.d0); r(52, 22, 1, 3, C.d0); P.text('WEB', 36, 21, C.d3);
  });
  SPR.docks = mk(110, 66, (P, m) => {
    const { r } = P; m.lights = []; m.hook = { x: 104, y: 9 };
    r(70, 8, 6, 58, C.o1); for (let y = 8; y < 66; y += 6) { r(70, y, 6, 1, C.o2); for (let k = 0; k < 6; k++) r(70 + k, y + k, 1, 1, C.o2); }
    r(58, 5, 52, 4, C.o1); for (let x = 58; x < 110; x += 4) r(x, 5, 1, 4, C.o2); r(58, 5, 52, 1, C.o0);
    r(58, 9, 8, 6, C.s3); r(72, 10, 10, 8, C.gold); P.win(76, 11, 5, 4, C.w1);
    r(0, 26, 60, 40, C.s1); for (let x = 1; x < 60; x += 2) r(x, 26, 1, 40, C.s2);
    P.tri(-2, 6, 64, 21, C.r1); P.triR(-2, 6, 64, 21, C.r2); r(-2, 26, 64, 1, C.r2);
    r(14, 14, 32, 13, C.ink); P.text('BUILDIT', 17, 15, C.gold); P.text('500+/WK', 17, 21, C.cream);
    r(20, 40, 20, 26, C.s3); for (let y = 41; y < 52; y += 2) r(20, y, 20, 1, C.s2); r(20, 52, 20, 14, C.ink); r(22, 59, 6, 7, C.d1); r(30, 61, 7, 5, C.d0);
    P.win(46, 32, 8, 6, C.w1); m.lights.push({ x: 47, y: 33, w: 6, h: 4 }); P.win(4, 32, 8, 6, C.w1); m.lights.push({ x: 5, y: 33, w: 6, h: 4 });
  });
  SPR.ship = mk(58, 34, (P, m) => {
    const { r } = P; m.smoke = [{ x: 12, y: 0 }];
    const cc = [C.b1, C.o1, C.g2, C.r1, C.gold, C.b2];
    for (let k = 0; k < 4; k++) for (let j = 0; j < 2; j++) { const x = 24 + k * 8, y = 12 + j * 5; r(x, y, 8, 5, cc[(k + j * 2) % 6]); r(x, y, 1, 5, C.ink2); for (let xx = x + 2; xx < x + 8; xx += 2) r(xx, y + 1, 1, 3, 'rgba(27,21,48,.3)'); }
    r(4, 8, 16, 14, C.cream); r(4, 8, 16, 1, C.white); for (let x = 6; x < 18; x += 4) P.win(x, 11, 3, 3, C.w1);
    r(6, 4, 10, 4, C.cream); P.win(8, 5, 6, 3, C.w2);
    r(10, 0, 5, 5, C.gold); r(10, 1, 5, 1, C.ink);
    for (let y = 22; y < 34; y++) { const x0 = 1 + Math.max(0, y - 30), x1 = 57 - Math.round((y - 22) * 0.9); r(x0, y, x1 - x0, 1, y < 24 ? C.cream : y < 30 ? C.r1 : C.r2); }
    r(1, 22, 56, 1, C.white); r(46, 25, 2, 2, C.ink2);
  });
  SPR.tower = mk(48, 112, (P, m) => {
    const { r } = P; m.lights = []; m.orbit = { x: 24, y: 8 };
    P.bricks(4, 96, 40, 16, C.s1, C.s2, C.s0);
    P.bricks(10, 30, 28, 66, C.s1, C.s2, C.s0); r(34, 30, 4, 66, C.s2);
    for (let y = 32; y < 96; y++) if (hash2(y, 3) < 0.4) r(10 + ((hash2(y, 9) * 3) | 0), y, 1, 1, C.g2);
    for (const y of [40, 60, 80]) { r(20, y + 1, 8, 9, C.ink); r(21, y, 6, 1, C.ink); r(21, y + 1, 6, 8, C.p3); r(22, y + 2, 1, 2, C.p1); m.lights.push({ x: 21, y: y + 1, w: 6, h: 8 }); }
    r(4, 24, 40, 6, C.s0); r(4, 24, 40, 1, C.white); r(4, 29, 40, 1, C.s2);
    r(4, 20, 40, 1, C.s3); for (let x = 5; x < 44; x += 3) r(x, 20, 1, 4, C.s3);
    P.tri(4, 0, 40, 22, C.p1); P.triR(4, 0, 40, 22, C.p2); r(4, 21, 40, 2, C.p3);
    for (let k = 0; k < 9; k++) r(34 + k, 18 - k, 3, 2, C.s0);
    r(40, 10, 3, 2, C.gold);
    r(20, 100, 8, 12, C.d2); r(21, 99, 6, 1, C.d2); r(24, 101, 1, 11, C.d3);
  });
  SPR.foundry = mk(124, 66, (P, m) => {
    const { r } = P; m.lights = []; m.smoke = [{ x: 20, y: 0 }, { x: 62, y: 0 }, { x: 104, y: 0 }]; m.ember = [];
    for (const x of [16, 58, 100]) { P.bricks(x, 0, 8, 20, C.r2, C.d3, C.r1); r(x - 1, 0, 10, 2, C.s3); }
    for (let k = 0; k < 3; k++) { const x0 = k * 41 + 1; for (let i = 0; i < 14; i++) { const w = Math.round((i + 1) / 14 * 40); r(x0 + 40 - w, 12 + i, w, 1, C.s2); } r(x0 + 37, 13, 2, 13, C.w1); m.lights.push({ x: x0 + 37, y: 13, w: 2, h: 13 }); }
    P.bricks(0, 26, 124, 40, C.s3, C.s4, C.s2);
    const names = ['MARI', 'LEDGER', 'LEGALIQ'];
    for (let k = 0; k < 3; k++) {
      const cx = 21 + k * 41;
      r(cx - 13, 41, 26, 1, C.ink); r(cx - 14, 42, 28, 24, C.ink);
      for (let y = 43; y < 66; y++) for (let x = cx - 13; x < cx + 13; x++) { const f = (y - 43) / 23; P.p(x, y, f > 0.72 && bayer(x, y) < (f - 0.6) * 2 ? C.gold : f + 0.15 > bayer(x, y) ? C.o1 : C.r2); }
      r(cx - 5, 57, 10, 3, C.ink); r(cx - 7, 57, 2, 2, C.ink); r(cx - 2, 60, 4, 3, C.ink); r(cx - 4, 63, 8, 3, C.ink);
      m.lights.push({ x: cx - 13, y: 43, w: 26, h: 23, kind: 'fire' }); m.ember.push({ x: cx, y: 58 });
      const nm = names[k], tw = tinyW(nm); r(cx - Math.ceil(tw / 2) - 2, 31, tw + 4, 7, C.ink); P.text(nm, cx - Math.ceil(tw / 2), 32, C.gold);
    }
  });
  SPR.summit = mk(140, 74, P => {
    for (let y = 0; y < 74; y++) {
      const t = y / 73, hw = Math.round(6 + Math.pow(t, 0.65) * 63), cx = 70 + Math.round(Math.sin(y * 0.15) * 2);
      for (let x = cx - hw; x < cx + hw; x++) {
        const snow = y < 24 + Math.sin(x * 0.5) * 3 + (hash2(x, y) < 0.3 ? 2 : 0);
        let c;
        if (snow) c = x > cx + hw * 0.25 ? (bayer(x, y) < 0.5 ? C.s0 : C.white) : C.white;
        else { c = x < cx - hw * 0.15 ? C.s1 : C.s2; if ((y + (x >> 3)) % 9 === 0) c = C.s3; if (hash2(x, y) < 0.03) c = C.s3; }
        P.p(x, y, c);
      }
    }
  });
  SPR.pedestal = mk(16, 8, P => { P.r(0, 1, 16, 7, C.s1); P.r(0, 1, 16, 1, C.s0); P.r(0, 7, 16, 1, C.s2); P.text('YOU', 3, 2, C.p2); });

  /* avatar: 16x22, feet at y=20, facing right */
  const legsF = [[[5, 0], [9, 0]], [[6, -1], [7, 0]], [[9, 0], [5, 0]], [[7, 0], [6, -1]]];
  const armF = [1, 0, -1, 0];
  const avatar = (f, idle) => mk(16, 22, P => {
    const { r } = P; const bob = idle && f === 1 ? 1 : 0;
    const L = idle ? [[6, 0], [8, 0]] : legsF[f];
    for (let k = 0; k < 2; k++) { const [lx, ly] = L[k]; const c = k === 0 ? '#1e2140' : '#2b2f55'; r(lx, 17 + ly, 2, 3, c); r(lx, 20 + ly, 3, 1, k === 0 ? C.s1 : C.white); r(lx, 20 + ly, 1, 1, C.r1); }
    r(5, 15 + bob, 6, 2, '#2b2f55');
    r(2, 9 + bob, 3, 6, C.o1); r(2, 14 + bob, 3, 1, C.o2); r(2, 9 + bob, 3, 1, C.o0);
    r(5, 9 + bob, 6, 6, C.b1); r(5, 9 + bob, 1, 6, C.b2); r(4, 9 + bob, 1, 3, C.b2); r(9, 10 + bob, 1, 2, C.cream);
    r(5, 10 + bob, 1, 4, C.o2);
    const ax = idle ? 0 : armF[f];
    r(7 + ax, 10 + bob, 2, 4, C.b2); r(7 + ax, 14 + bob, 2, 1, C.skin);
    r(5, 3 + bob, 7, 6, C.skin); r(5, 2 + bob, 7, 2, C.hair); r(5, 4 + bob, 2, 3, C.hair); r(10, 4 + bob, 2, 1, C.hair); r(6, 1 + bob, 5, 1, C.hair);
    r(10, 5 + bob, 1, 2, C.ink); r(7, 5 + bob, 1, 2, C.skin2); r(11, 7 + bob, 1, 1, C.skin2);
  });
  SPR.walkR = [0, 1, 2, 3].map(f => avatar(f, false)); SPR.walkL = SPR.walkR.map(flipX);
  SPR.idleR = [0, 1].map(f => avatar(f, true)); SPR.idleL = SPR.idleR.map(flipX);
  SPR.ghost = ringOnly(mk(16, 22, P => { const t = avatar(0, true); P.g.drawImage(t, -1, -1); }, null), C.gold);

  /* chest: closed / ajar / open (14x14) */
  const chest = st => mk(14, 14, P => {
    const { r } = P;
    r(1, 7, 12, 7, C.d1); r(1, 10, 12, 1, C.d2); r(1, 13, 12, 1, C.d2);
    if (st === 0) { r(1, 3, 12, 4, C.d0); r(2, 2, 10, 1, C.d0); r(1, 6, 12, 1, C.d2); r(2, 3, 10, 1, C.cream); }
    else if (st === 1) { r(1, 1, 12, 4, C.d0); r(2, 0, 10, 1, C.d0); r(1, 5, 12, 1, C.d2); r(2, 6, 10, 1, C.gold); }
    else { r(1, 0, 12, 4, C.d2); r(1, 0, 12, 1, C.gold2); r(2, 1, 10, 2, C.d3); r(2, 5, 10, 2, C.gold); r(3, 5, 3, 1, C.gold3); }
    r(3, st === 2 ? 4 : 2, 1, st === 2 ? 10 : 12, C.gold2); r(10, st === 2 ? 4 : 2, 1, st === 2 ? 10 : 12, C.gold2);
    if (st === 0) { r(6, 6, 2, 3, C.gold); P.p(6, 7, C.ink); }
  });
  SPR.chest = [chest(0), chest(1), chest(2)];

  /* pads */
  SPR.padOff = mk(15, 7, P => { P.ell(7, 3, 7, 3, C.s2); P.ell(7, 3, 5, 2, C.s1); P.r(4, 1, 4, 1, C.s0); });
  SPR.padOn = mk(15, 7, P => { P.ell(7, 3, 7, 3, C.gold2); P.ell(7, 3, 5, 2, C.gold); P.r(4, 1, 4, 1, C.gold3); });

  /* npc members */
  SPR.npc = [C.r1, C.b1, C.gold, C.g2, C.p1, C.o1, C.cream].map(col => [0, 1].map(f => mk(4, 7, P => {
    P.r(1, 0, 2, 2, C.skin); P.r(1, 0, 2, 1, C.hair); P.r(0, 2, 4, 3, col);
    P.r(f ? 0 : 1, 5, 1, 2, C.ink2); P.r(f ? 3 : 2, 5, 1, 2, C.ink2);
  })));

  /* inventory icons */
  SPR.icon = {
    book: mk(12, 12, P => { const { r } = P; r(1, 0, 10, 10, C.b1); r(1, 0, 2, 10, C.b2); r(3, 9, 8, 3, C.cream); r(3, 11, 8, 1, C.s1); r(5, 2, 5, 1, C.gold); r(5, 4, 4, 1, C.gold3); }),
    disk: mk(12, 12, P => { const { r } = P; r(0, 0, 12, 12, C.b2); r(3, 0, 6, 4, C.s1); r(6, 1, 2, 2, C.s3); r(2, 6, 8, 6, C.cream); r(3, 8, 6, 1, C.s1); r(3, 10, 6, 1, C.s1); r(0, 0, 1, 1, C.b1); }),
    scroll: mk(12, 12, P => { const { r } = P; r(2, 1, 8, 10, C.cream); r(1, 0, 10, 2, C.d1); r(1, 10, 10, 2, C.d1); r(3, 4, 6, 1, C.s1); r(3, 6, 5, 1, C.s1); r(3, 8, 3, 1, C.s1); r(7, 7, 3, 3, C.r1); }),
    quill: mk(12, 12, P => { const { r } = P; r(0, 3, 8, 9, C.cream); r(1, 5, 5, 1, C.s1); r(1, 7, 6, 1, C.s1); r(1, 9, 4, 1, C.s1); for (let k = 0; k < 6; k++) r(10 - k, k, 2, 1, k < 4 ? C.p0 : C.p1); r(11, 0, 1, 2, C.p0); P.p(4, 6, C.ink); }),
    hammer: mk(12, 12, P => { const { r } = P; for (let k = 0; k < 7; k++) r(1 + k, 10 - k, 2, 2, k ? C.d1 : C.d2); r(5, 0, 7, 4, C.s1); r(5, 0, 7, 1, C.s0); r(11, 0, 1, 4, C.s2); })
  };

  /* portraits: [mouth][blink] */
  const face = (mouth, blink) => mk(18, 18, P => {
    const { r } = P;
    r(1, 15, 16, 3, C.b1); r(1, 15, 16, 1, C.b0); r(7, 15, 1, 3, C.cream); r(10, 15, 1, 3, C.cream);
    r(7, 13, 4, 2, C.skin2);
    r(4, 4, 10, 9, C.skin); r(5, 13, 8, 1, C.skin); r(3, 7, 1, 3, C.skin2); r(14, 7, 1, 3, C.skin2);
    r(4, 1, 10, 4, C.hair); r(3, 2, 1, 6, C.hair); r(14, 2, 1, 5, C.hair); r(5, 0, 8, 1, C.hair); r(4, 5, 4, 1, C.hair); r(11, 5, 2, 1, C.hair);
    r(5, 6, 3, 1, C.hair); r(10, 6, 3, 1, C.hair);
    if (blink) { r(6, 8, 2, 1, C.ink); r(10, 8, 2, 1, C.ink); } else { r(6, 7, 2, 2, C.ink); r(10, 7, 2, 2, C.ink); r(6, 7, 1, 1, C.white); r(10, 7, 1, 1, C.white); }
    r(9, 9, 1, 2, C.skin2); P.p(5, 10, C.r0); P.p(12, 10, C.r0);
    if (mouth) { r(7, 11, 4, 2, C.r2); r(8, 12, 2, 1, C.r0); } else r(7, 11, 4, 1, C.r2);
  });
  SPR.face = [[face(0, 0), face(0, 1)], [face(1, 0), face(1, 1)]];
  SPR.faceYou = mk(18, 18, P => {
    const { r } = P; r(1, 15, 16, 3, C.p2); r(4, 1, 10, 13, C.p3); r(3, 3, 12, 9, C.p3); r(7, 13, 4, 2, C.p3);
    tiny(P.g, '?', 6, 3, C.gold, 2);
  });

  /* moon + clouds + tufts */
  SPR.moon = mk(12, 12, P => { P.ell(6, 6, 5, 5, C.cream); P.ell(7, 5, 2, 2, C.s0); P.r(3, 7, 2, 2, C.s0); P.r(8, 8, 1, 1, C.s0); for (let y = 1; y < 12; y++) P.r(1 + Math.max(0, Math.abs(y - 6) - 2), y, 2, 1, C.s1); }, '#6a6aa8');
  const CLOUDV = [{ hi: '#ffffff', b: '#f1f5ff', sh: '#c9d6f2' }, { hi: '#ffe2cf', b: '#f4b7a8', sh: '#c4809a' }, { hi: '#5f61a0', b: '#4a4b86', sh: '#36376e' }];
  const cloud = (w, h, seed, v) => {
    const c = cnv(w, h), g = c.getContext('2d'), R = rng(seed), blobs = [];
    for (let k = 0; k < 6; k++) blobs.push([w * (0.15 + R() * 0.7), h * (0.45 + R() * 0.3), w * (0.12 + R() * 0.14), h * (0.28 + R() * 0.2)]);
    blobs.push([w / 2, h * 0.72, w * 0.46, h * 0.26]);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let inside = false, top = 1;
      for (const [bx, by, rx, ry] of blobs) { const d = ((x - bx) / rx) ** 2 + ((y - by) / ry) ** 2; if (d <= 1) { inside = true; top = Math.min(top, (y - (by - ry)) / (2 * ry)); } }
      if (!inside) continue;
      g.fillStyle = y > h * 0.78 - bayer(x, y) * 2 ? v.sh : top < 0.22 ? v.hi : v.b; g.fillRect(x, y, 1, 1);
    }
    return c;
  };
  SPR.clouds = [[46, 16, 3], [70, 20, 9], [34, 12, 21]].map(([w, h, s]) => CLOUDV.map(v => cloud(w, h, s, v)));
  SPR.tufts = KEYS.map(k => { const g = (BIO[k] || BIO.town).g; return [0, 1, 2].map(s => mk(7, 12, P => { const R = rng(s * 31 + 7); for (let j = 0; j < 5; j++) { const bx = 1 + j, h = 5 + ((R() * 7) | 0), lean = R() < 0.5 ? -1 : 1; for (let y = 0; y < h; y++) P.p(bx + (y > h * 0.6 ? lean : 0), 11 - y, y > h - 2 ? g[1] : g[3]); } }, null)); });
}

/* ---------------- background strips ---------------- */
const MTNV = [
  { far: '#b9cbf2', base: '#8193d0', lit: '#a6b8e8', snow: '#f4f8ff', haze: '#d4e4fa' },
  { far: '#c993b4', base: '#875c9a', lit: '#b47aa8', snow: '#ffd9c0', haze: '#f2a98e' },
  { far: '#3c3c7e', base: '#2a2a60', lit: '#3a3880', snow: '#9aa0d8', haze: '#2c2466' }
];
const HILV = [
  { base: '#5fb26a', lit: '#86d07a', tree: '#2f7048', dark: '#3f8a55' },
  { base: '#8a6a74', lit: '#b08078', tree: '#4a3248', dark: '#6a4a5a' },
  { base: '#243a5a', lit: '#2f4a6c', tree: '#141f3a', dark: '#1a2a48' }
];
function ridge(w, ks, seed) {
  const H = new Float32Array(w); let lo = 1e9, hi = -1e9;
  for (let x = 0; x < w; x++) { let v = 0; for (const [k, a, p] of ks) v += a * Math.sin(2 * Math.PI * k * x / w + p + seed); H[x] = v; lo = Math.min(lo, v); hi = Math.max(hi, v); }
  for (let x = 0; x < w; x++) H[x] = (H[x] - lo) / (hi - lo);
  return H;
}
const MTN_W = 640, MTN_H = 76, HIL_W = 512, HIL_H = 46;
function mtnStrip(v) {
  const c = cnv(MTN_W, MTN_H), g = c.getContext('2d');
  const far = ridge(MTN_W, [[2, 1, 0], [3, 0.6, 1], [5, 0.35, 2], [9, 0.18, 4]], 1.3);
  const near = ridge(MTN_W, [[1, 1, 0.5], [4, 0.5, 2], [7, 0.25, 1], [13, 0.12, 3]], 4.1);
  for (let x = 0; x < MTN_W; x++) {
    const tf = Math.round(MTN_H - 26 - far[x] * 46);
    for (let y = tf; y < MTN_H; y++) { g.fillStyle = y < tf + 3 && far[x] > 0.72 ? v.snow : v.far; g.fillRect(x, y, 1, 1); }
    const tn = Math.round(MTN_H - 12 - near[x] * 40);
    const slope = near[(x + 1) % MTN_W] - near[(x + MTN_W - 1) % MTN_W];
    for (let y = tn; y < MTN_H; y++) {
      let col = slope > 0.002 ? v.lit : v.base;
      if (near[x] > 0.66 && y < tn + 4 + (bayer(x, y) * 3 | 0)) col = v.snow;
      if (y > MTN_H - 14 && bayer(x, y) < (y - (MTN_H - 14)) / 14) col = v.haze;
      g.fillStyle = col; g.fillRect(x, y, 1, 1);
    }
  }
  return c;
}
function hilStrip(v) {
  const c = cnv(HIL_W, HIL_H), g = c.getContext('2d');
  const H = ridge(HIL_W, [[1, 1, 0], [2, 0.7, 1.2], [3, 0.45, 2.2], [6, 0.18, 0.4]], 2.2);
  const tops = [];
  for (let x = 0; x < HIL_W; x++) {
    const t = Math.round(HIL_H - 10 - H[x] * 24); tops.push(t);
    const slope = H[(x + 1) % HIL_W] - H[(x + HIL_W - 1) % HIL_W];
    for (let y = t; y < HIL_H; y++) { g.fillStyle = y < t + 3 && slope > 0 ? v.lit : (y > HIL_H - 6 && bayer(x, y) < 0.5 ? v.dark : v.base); g.fillRect(x, y, 1, 1); }
  }
  const R = rng(77);
  for (let x = 4; x < HIL_W - 4; x += 5 + ((R() * 9) | 0)) {
    const r = 2 + ((R() * 2) | 0), t = tops[x];
    g.fillStyle = v.tree;
    for (let yy = -r; yy <= r; yy++) { const w = Math.round(Math.sqrt(r * r - yy * yy)); g.fillRect(x - w, t - r + yy + 1, w * 2 + 1, 1); }
    g.fillRect(x, t, 1, 3);
  }
  return c;
}

/* ---------------- terrain ---------------- */
let TB, TF;
const DYN = { flags: [], smokes: [], lights: [], torches: [], npcs: [], embers: [], shimmer: [], orbit: null, ship: null, hook: null, score: null, summit: null };
function buildTerrain() {
  TB = cnv(WW, TH); TF = cnv(WW, TH);
  const bg = TB.getContext('2d'), fg = TF.getContext('2d');
  const H = BAND + CLIFF + 14;
  const img = bg.createImageData(WW, H), A = img.data;
  const TM = new Uint8Array(WW * BAND);
  for (let k = 0; k < PL; k++) {
    const cx = Math.round(PX[k]), cy = Math.round(PY[k]);
    for (let dy = -5; dy <= 5; dy++) for (let dx = -6; dx <= 6; dx++) {
      const x = cx + dx, y = cy + dy; if (x < 0 || x >= WW || y < 0 || y >= BAND) continue;
      const dd = dx * dx * 0.7 + dy * dy, i = y * WW + x;
      if (dd <= 11) TM[i] = 2; else if (dd <= 22 && TM[i] === 0) TM[i] = 1;
    }
  }
  const INK = RGB.ink;
  for (let y = 0; y < H; y++) for (let x = 0; x < WW; x++) {
    const b = biomeAt(x, y), B = BR[b], key = B.key, G = B.g;
    let c;
    if (y < BAND) {
      const t = TM[y * WW + x];
      if (t) c = trailColor(B.trail, x, y, t);
      else c = ground(B, key, b, x, y);
    } else {
      const yy = y - BAND;
      if (yy >= CLIFF) c = INK;
      else if (key === 'docks' && x > dockL + 18 && x < dockR - 18) {
        const f = yy / CLIFF;
        c = f * 2.2 > bayer(x, y) + 1 ? INK : f * 2.2 > bayer(x, y) ? RGB.w3 : RGB.w2;
        if (hash2(x, y) < 0.02 && f < 0.5) c = RGB.w1;
      } else {
        const lip = 2 + (hash2(x, 1) < 0.3 ? (hash2(x, 2) * 4) | 0 : 0);
        if (yy < lip) c = yy === 0 ? G[2] : G[3];
        else {
          const off = vnoise(x, 0, 24, 3) * 4, band = Math.floor((yy + off) / 6);
          c = band % 2 ? B.cliff[0] : B.cliff[1];
          const rk = vnoise(x, yy, 4, 7) > 0.74;
          if (rk) c = B.cliff[2]; else if (vnoise(x, yy + 1, 4, 7) > 0.74) c = B.cliff[0];
          if (yy > CLIFF - 16 && bayer(x, y) < (yy - (CLIFF - 16)) / 16) c = INK;
        }
      }
    }
    const i = (y * WW + x) * 4; A[i] = c[0]; A[i + 1] = c[1]; A[i + 2] = c[2]; A[i + 3] = 255;
  }
  bg.putImageData(img, 0, TOP);

  /* landmarks + decor, painter-sorted by base y */
  const L = [];
  const lm = (spr, cx, by, kind) => L.push({ spr, x: cx, y: by, kind, land: true });
  const at = k => KEYS.indexOf(k);
  const i1 = at('town'), i2 = at('campus'), i3 = at('arena'), i4 = at('castle'), i5 = at('autumn'), i6 = at('docks'), i7 = at('tower'), i8 = at('foundry'), i9 = at('summit');
  if (i1 >= 0) { lm(SPR.school, NX[i1] + 16, NY[i1] - 16); lm(SPR.houseA, NX[i1] - 78, 34); lm(SPR.houseB, NX[i1] + 92, 26); lm(SPR.houseC, NX[i1] - 124, 60); }
  if (i2 >= 0) lm(SPR.campus, NX[i2] + 14, NY[i2] - 12);
  if (i3 >= 0) { lm(SPR.arena, NX[i3] + 22, NY[i3] - 16); DYN.score = { x: NX[i3] - 46, y: NY[i3] - 12 }; }
  if (i4 >= 0) lm(SPR.castle, NX[i4] + 12, NY[i4] - 14, 'castle');
  if (i5 >= 0) { lm(SPR.raahi, NX[i5] + 18, NY[i5] - 16); L.push({ spr: SPR.sign, x: NX[i5] - 40, y: NY[i5] + 14, block: true }); }
  if (i6 >= 0) lm(SPR.docks, NX[i6] - 6, 22, 'docks');
  if (i7 >= 0) lm(SPR.tower, NX[i7] + 34, NY[i7] - 12);
  if (i8 >= 0) lm(SPR.foundry, NX[i8] + 10, NY[i8] - 18);
  if (i9 >= 0) { lm(SPR.summit, NX[i9] + 34, NY[i9] - 10); DYN.summit = { x: NX[i9] + 26, y: NY[i9] - 3 }; }
  if (i3 >= 0) L.push({ x: DYN.score.x, y: DYN.score.y, box: [DYN.score.x - 22, DYN.score.x + 22], land: true, virtual: true });

  const blocks = L.filter(o => o.land || o.block).map(o => { const w = o.spr ? o.spr.width : 44; return { x0: o.x - w / 2 - 3, x1: o.x + w / 2 + 3, y: o.y + 5 }; });
  const near = [];
  const ok = (x, y) => {
    for (const b of blocks) if (x > b.x0 && x < b.x1 && y < b.y) return false;
    for (let i = 0; i < N; i++) if (Math.abs(x - NX[i]) < 22 && Math.abs(y - NY[i]) < 16) return false;
    for (const ch of CHESTS) if (Math.abs(x - ch.x) < 12 && Math.abs(y - ch.y) < 10) return false;
    for (const n of near) if (Math.abs(n[0] - x) < 7 && Math.abs(n[1] - y) < 5) return false;
    return true;
  };
  const DEC = {
    town: [['tree', 5], ['bush', 3], ['flower', 4], ['rock', 1], ['fence', 1]],
    campus: [['tree', 4], ['lamp', 2], ['bench', 1], ['bush', 3], ['flower', 3]],
    arena: [['rock', 3], ['barrel', 2], ['torch', 1], ['bushD', 3]],
    castle: [['pine', 5], ['rock', 2], ['flower', 2], ['bush', 2]],
    autumn: [['treeA', 4], ['treeA2', 3], ['leaves', 3], ['mush', 2], ['rock', 1]],
    docks: [['crate', 3], ['barrel', 3], ['bollard', 2], ['lamp', 1]],
    tower: [['crystal', 3], ['treeP', 3], ['mush', 2], ['flowerP', 3], ['books', 1]],
    foundry: [['rockD', 3], ['cart', 2], ['anvil', 1], ['barrel', 2], ['crate', 1]],
    summit: [['pineS', 5], ['rockS', 3], ['snowman', 1]]
  };
  for (let b = 0; b < N; b++) {
    const x0 = b ? BX[b - 1] : 0, x1 = b < N - 1 ? BX[b] : WW, key = KEYS[b], R = rng(100 + b * 17), tab = DEC[key] || DEC.town;
    const tot = tab.reduce((s, e) => s + e[1], 0);
    for (let k = 0; k < 110; k++) {
      const x = Math.round(x0 + 6 + R() * (x1 - x0 - 12)), y = Math.round(8 + R() * (BAND - 12));
      if (Math.abs(y - pathY(x)) < 10) continue;
      if (key === 'docks' && (isWater(x, y) || isWater(x, y + 3))) continue;
      if (!ok(x, y)) continue;
      let r = R() * tot, type = tab[0][0];
      for (const [t, w] of tab) { if ((r -= w) <= 0) { type = t; break; } }
      if (y > pathY(x) && y - pathY(x) < 20 && /tree|pine/.test(type)) continue;
      near.push([x, y]); L.push({ spr: SPR[type], x, y });
    }
  }
  L.sort((a, b) => a.y - b.y);
  for (const o of L) {
    if (o.virtual) continue;
    const s = o.spr, front = !o.land && o.y > pathY(o.x);
    const x0 = Math.round(o.x - s.width / 2), y0 = TOP + o.y - (s.height - 2);
    (front ? fg : bg).drawImage(s, x0, y0);
    const ox = x0 + 1, oy = y0 + 1 - TOP, m = s.meta || {};
    if (m.flags) for (const f of m.flags) DYN.flags.push({ x: ox + f.x, y: oy + f.y, col: f.col });
    if (m.smoke) for (const f of m.smoke) DYN.smokes.push({ x: ox + f.x, y: oy + f.y, t: hash2(ox, f.x) });
    if (m.lights) for (const l of m.lights) DYN.lights.push({ x: ox + l.x, y: oy + l.y, w: l.w, h: l.h, kind: l.kind || 'window', col: l.col });
    if (m.torch) for (const f of m.torch) DYN.torches.push({ x: ox + f.x, y: oy + f.y });
    if (m.ember) for (const f of m.ember) DYN.embers.push({ x: ox + f.x, y: oy + f.y });
    if (m.orbit) DYN.orbit = { x: ox + m.orbit.x, y: oy + m.orbit.y };
    if (m.hook) DYN.hook = { x: ox + m.hook.x, y: oy + m.hook.y };
    if (o.kind === 'castle') { const R = rng(5); for (let k = 0; k < 8; k++) DYN.npcs.push({ x: o.x - 40 + R() * 90, y: o.y + 2 + Math.round(R() * 6), v: (R() < 0.5 ? -1 : 1) * (6 + R() * 8), c: k % SPR.npc.length, x0: o.x - 44, x1: o.x + 52, pause: 0 }); }
  }
  if (DYN.hook) DYN.ship = { x: DYN.hook.x - 8, y: 50 };
  if (DYN.ship) DYN.smokes.push({ x: DYN.ship.x - 17, y: DYN.ship.y - 34, t: 0.5, ship: true });

  /* pier posts on docks */
  if (i6 >= 0) for (let x = Math.round(dockL + 30); x < dockR - 30; x += 9) { const y = Math.round(pathY(x)) + 5; if (isWater(x, y)) { bg.fillStyle = C.d3; bg.fillRect(x, TOP + y, 2, 4); bg.fillStyle = C.w3; bg.fillRect(x, TOP + y + 4, 2, 1); } }
  const R = rng(9);
  for (let k = 0; k < 420 && i6 >= 0; k++) { const x = Math.round(dockL + R() * (dockR - dockL)), y = Math.round(26 + R() * (BAND - 28)); if (isWater(x, y) && isWater(x + 3, y) && Math.abs(y - pathY(x)) > 6) DYN.shimmer.push({ x, y, p: R() * 6.28, w: 2 + ((R() * 3) | 0) }); }
}
function ground(B, key, b, x, y) {
  const G = B.g;
  if (key === 'docks') {
    if (isWater(x, y)) {
      const depth = clamp((y - 24) / 64, 0, 1) * 2, k = Math.floor(depth), f = depth - k;
      const ws = [RGB.w1, RGB.w2, RGB.w3]; let c = f > bayer(x, y) ? ws[Math.min(2, k + 1)] : ws[k];
      if (hash2(x * 3, y * 7) < 0.012) c = RGB.w0;
      return c;
    }
    if (y < 24) { const bx = (x + ((y >> 2) & 1) * 3) % 6, by = y % 4; if (by === 0 || bx === 0) return RGB.s2; return hash2(x, y) < 0.1 ? RGB.s0 : RGB.s1; }
  }
  if (y < 2) return G[3]; if (y < 3) return G[2];
  if (key === 'campus' || key === 'castle') {
    const ex = (x - NX[b] - 8) / (key === 'campus' ? 62 : 52), ey = (y - NY[b] + 12) / (key === 'campus' ? 24 : 20);
    if (ex * ex + ey * ey < 1) {
      if (key === 'campus') { const bx = (x + ((y >> 2) & 1) * 3) % 6, by = y % 4; if (by === 0 || bx === 0) return RGB.s1; return hash2(x, y) < 0.15 ? RGB.cream : RGB.s0; }
      const bx = (x + ((y >> 1) & 1) * 2 + ((y >> 2) * 3)) % 5; if (bx === 0 || y % 3 === 0) return RGB.s3; return hash2(x, y) < 0.3 ? RGB.s1 : RGB.s2;
    }
  }
  const n = vnoise(x, y, 16, b * 7 + 1) * 0.7 + vnoise(x, y, 5, b * 3 + 2) * 0.3;
  let c = G[1];
  if (n > 0.6) c = (n - 0.6) * 7 > bayer(x, y) ? G[0] : G[1];
  else if (n < 0.36) c = (0.36 - n) * 7 > bayer(x, y) ? G[2] : G[1];
  const h = hash2(x, y);
  if (key !== 'arena' && key !== 'summit' && key !== 'docks' && key !== 'foundry') {
    if (h < 0.035) c = G[2]; else if (hash2(x, y + 1) < 0.035) c = G[0];
    else if (h > 0.986 && B.fl) c = B.fl[((h * 1000) | 0) % B.fl.length];
  }
  if (key === 'arena' && h < 0.02) c = G[3];
  if (key === 'summit' && h < 0.015) c = RGB.s1;
  if (key === 'foundry') { const v = Math.abs(vnoise(x, y, 12, 9) - 0.5); if (v < 0.012) c = RGB.o1; else if (v < 0.022) c = RGB.r2; }
  return c;
}
function trailColor(type, x, y, t) {
  const h = hash2(x + 7, y + 3);
  if (t === 1) return type === 'dirt' ? RGB.d2 : type === 'sand' ? RGB.sa2 : type === 'stone' ? RGB.s2 : type === 'wood' ? RGB.d3 : type === 'iron' ? RGB.s4 : RGB.s1;
  switch (type) {
    case 'dirt': return h < 0.12 ? RGB.d1 : h > 0.94 ? RGB.sa0 : RGB.d0;
    case 'sand': return h < 0.1 ? RGB.sa2 : [242, 207, 134];
    case 'stone': { const row = Math.floor(y / 3), sx = x + (row & 1) * 2; if (y % 3 === 2 || sx % 5 === 4) return RGB.s2; const id = hash2(Math.floor(sx / 5), row); return id < 0.4 ? RGB.s0 : id < 0.8 ? [214, 206, 190] : RGB.s1; }
    case 'wood': return x % 4 === 0 ? RGB.d2 : x % 4 === 1 ? RGB.d0 : RGB.d1;
    case 'iron': return (x % 8 === 0 || y % 5 === 0) ? RGB.s4 : (x % 8 === 2 && y % 5 === 2) ? RGB.s1 : RGB.s3;
    default: return h < 0.1 ? RGB.s0 : RGB.white;
  }
}

/* chests: real loot from the DOM */
const CHESTS = [];
LV.forEach((L, i) => {
  if (!L.chest) return;
  let x = NX[i] + 26, y = NY[i] - 8;
  if (L.biome === 'docks') { x = NX[i] - 24; y = Math.round(pathY(x)) - 1; }
  CHESTS.push({ i, x, y });
  L.chest.pos = CHESTS[CHESTS.length - 1];
});

/* ---------------- canvas setup ---------------- */
const ctx = cv.getContext('2d', { alpha: false });
const wc = cnv(1, 1), wctx = wc.getContext('2d');
const skyC = cnv(4, 4), skyG = skyC.getContext('2d');
let vw = 0, vh = 0, sc = 2, dpr = 1, k = 1, GT = 90, segPx = 600, walkTop = 0, stageW = 0, stageH = 0;
let skyKey = '', skyPat = null, STARS = [], MTN = [], HIL = [], FG = [], CLOUDS = [], BIRDS = [];

function sizeAll(force) {
  const cw = stage.clientWidth, ch = stage.clientHeight;
  if (!force && cw === stageW && ch === stageH) return;
  const sBefore = stageW ? scrollS() : null;
  stageW = cw; stageH = ch;
  dpr = Math.min(2, W.devicePixelRatio || 1);
  const dw = cw * dpr, dh = ch * dpr;
  sc = clamp(Math.round(Math.min(dh / 216, dw / 240)), 2, 8);
  vw = Math.ceil(dw / sc); vh = Math.ceil(dh / sc); k = sc / dpr;
  cv.width = vw; cv.height = vh; cv.style.width = (vw * k) + 'px'; cv.style.height = (vh * k) + 'px';
  wc.width = vw; wc.height = vh;
  ctx.imageSmoothingEnabled = false; wctx.imageSmoothingEnabled = false;
  GT = Math.round(vh * (ch > cw * 1.1 ? 0.42 : 0.4));
  skyKey = '';
  const R = rng(42); STARS = [];
  for (let i = 0; i < Math.round(vw * GT / 260); i++) STARS.push({ x: R() * (vw + 40), y: R() * GT * 0.92, p: R() * 6.28, big: R() < 0.1 });
  segPx = Math.max(ch * 0.95, 560);
  walk.style.setProperty('--walkH', (segPx * (N - 1) + ch) + 'px');
  measure();
  if (sBefore !== null && state === 'play') W.scrollTo(0, walkTop + sBefore * segPx);
}
function measure() { walkTop = walk.getBoundingClientRect().top + W.scrollY; }
function scrollS() { return clamp((W.scrollY - walkTop) / segPx, 0, N - 1); }

/* ---------------- sky ---------------- */
const SKYK = [
  [0.00, '#7cc8ff', '#ffe9c2'], [0.32, '#4aa8f5', '#c4ecff'], [0.55, '#5f6fd0', '#ffc58a'],
  [0.68, '#46327f', '#ff8a6b'], [0.8, '#1c1a4a', '#5b3f8f'], [1.0, '#0f0d2e', '#2c2466']
].map(([t, a, b]) => [t, hex(a), hex(b)]);
const TINTK = [[0, [0, 0, 0, 0]], [0.45, [0, 0, 0, 0]], [0.6, [255, 150, 80, 0.1]], [0.7, [200, 90, 130, 0.2]], [0.82, [40, 30, 110, 0.36]], [1, [20, 16, 70, 0.46]]];
function keyAt(K, t) {
  for (let i = 0; i < K.length - 1; i++) if (t <= K[i + 1][0]) { const f = (t - K[i][0]) / (K[i + 1][0] - K[i][0]); return [i, f]; }
  return [K.length - 2, 1];
}
function ensureSky(t) {
  const key = Math.round(t * 300) + ':' + GT;
  if (key === skyKey) return; skyKey = key;
  const [i, f] = keyAt(SKYK, t);
  const top = mixRGB(SKYK[i][1], SKYK[i + 1][1], f), bot = mixRGB(SKYK[i][2], SKYK[i + 1][2], f);
  const h = GT + 6; skyC.width = 4; skyC.height = h;
  const img = skyG.createImageData(4, h), A = img.data, steps = 10;
  for (let y = 0; y < h; y++) for (let x = 0; x < 4; x++) {
    const q = (y / h) * steps, s = Math.floor(q), fr = q - s, ci = clamp(s + (fr > bayer(x, y) ? 1 : 0), 0, steps);
    const c = mixRGB(top, bot, Math.pow(ci / steps, 1.3)), o = (y * 4 + x) * 4;
    A[o] = c[0]; A[o + 1] = c[1]; A[o + 2] = c[2]; A[o + 3] = 255;
  }
  skyG.putImageData(img, 0, 0);
  skyPat = ctx.createPattern(skyC, 'repeat-x');
}
function variantW(t) {
  if (t < 0.5) return [[0, 1]];
  if (t < 0.64) return [[0, 1], [1, (t - 0.5) / 0.14]];
  if (t < 0.74) return [[1, 1]];
  if (t < 0.88) return [[1, 1], [2, (t - 0.74) / 0.14]];
  return [[2, 1]];
}

/* ---------------- state ---------------- */
let state = 'title', starting = false, teleport = false;
const av = { d: ND[0], walk: 0, face: 1, moving: false, hop: -9, speed: 0 };
let camX = 0, time = 0, last = 0, raf = 0, maxD = ND[0], keyDir = 0, ptrX = 0.5, shake = 0, irisT = reduced ? 1 : 0;
let xp = 0, shownXp = 0, lootOpen = -1, lastFocus = null, curLv = -1, inView = true, fwT = 0;
const parts = [], rings = [], beams = [], floats = [];
const dlg = { i: -1, page: 0, typing: false, n: 0, acc: 0, text: '' };

const titleEl = $('title'), startBtn = $('startBtn'), dlgEl = $('dlg'), lootEl = $('loot');
const vSpan = D.querySelector('#dlgText .v'), gSpan = D.querySelector('#dlgText .g');
const faceCtx = $('dlgFace').getContext('2d');
stage.dataset.title = '';

/* ---------------- sound (off by default) ---------------- */
const sfx = {
  ac: null, on: false, master: null,
  init() {
    try {
      if (!this.ac) { const A = W.AudioContext || W.webkitAudioContext; if (!A) return false; this.ac = new A(); this.master = this.ac.createGain(); this.master.gain.value = 0.6; this.master.connect(this.ac.destination); }
      if (this.ac.state === 'suspended') this.ac.resume();
      return true;
    } catch (e) { return false; }
  },
  tone(f, dur, type, vol, when, slide) {
    if (!this.on || !this.ac) return;
    const t = this.ac.currentTime + (when || 0), o = this.ac.createOscillator(), g = this.ac.createGain();
    o.type = type || 'square'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(f * slide, t + dur);
    g.gain.setValueAtTime(vol || 0.05, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(this.master); o.start(t); o.stop(t + dur + 0.03);
  },
  noise(dur, vol) {
    if (!this.on || !this.ac) return;
    const n = Math.floor(this.ac.sampleRate * dur), b = this.ac.createBuffer(1, n, this.ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = this.ac.createBufferSource(), g = this.ac.createGain(); s.buffer = b; g.gain.value = vol || 0.03; s.connect(g); g.connect(this.master); s.start();
  },
  blip() { this.tone(620 + Math.random() * 140, 0.03, 'square', 0.016); },
  page() { this.tone(880, 0.05, 'square', 0.03); this.tone(1175, 0.06, 'square', 0.025, 0.05); },
  start() { this.tone(988, 0.08, 'square', 0.05); this.tone(1319, 0.28, 'square', 0.05, 0.08); },
  unlock() { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.12, 'square', 0.045, i * 0.07)); this.tone(1568, 0.32, 'triangle', 0.05, 0.3); },
  chest() { [392, 494, 587, 784, 988, 1175].forEach((f, i) => this.tone(f, 0.09, 'square', 0.04, i * 0.05)); this.noise(0.22, 0.025); },
  pop() { this.tone(330, 0.12, 'triangle', 0.05, 0, 2.2); }
};
const soundBtn = $('soundBtn');
soundBtn.addEventListener('click', () => {
  sfx.on = !sfx.on;
  if (sfx.on && !sfx.init()) sfx.on = false;
  soundBtn.setAttribute('aria-pressed', String(sfx.on));
  soundBtn.title = 'Sound effects (' + (sfx.on ? 'on' : 'off') + ')';
  soundBtn.querySelector('use').setAttribute('href', sfx.on ? '#i-snd' : '#i-mute');
  if (sfx.on) sfx.page();
});

/* ---------------- HUD ---------------- */
const pipsEl = $('pips'), invEl = $('inv'), slots = {};
LV.forEach((L, i) => {
  const b = D.createElement('button'); b.type = 'button'; b.className = 'pip';
  b.setAttribute('aria-label', 'Go to level ' + (i + 1) + ': ' + L.area); b.title = 'LV ' + (i + 1) + ' · ' + L.area;
  b.addEventListener('click', () => goTo(i)); pipsEl.appendChild(b); L.pip = b;
  if (L.chest) {
    const s = D.createElement('button'); s.type = 'button'; s.className = 'slot'; s.disabled = true;
    s.setAttribute('aria-label', L.chest.name + ' (chest at level ' + (i + 1) + ', not opened yet)');
    const c = cnv(14, 14); s.appendChild(c); slots[i] = s; invEl.appendChild(s);
    s.addEventListener('click', () => openChest(i, false));
  }
});
const xpFill = $('xpFill'), xpMeter = $('xpMeter'), xpNum = $('xpNum'), lvNum = $('lvNum'), lvArea = $('lvArea');
let shownXpInt = -1;
function hudXP() {
  xpFill.style.setProperty('--xp', String(clamp(xp / 1000, 0, 1)));
  xpMeter.setAttribute('aria-valuenow', String(xp));
  xpMeter.classList.remove('gain'); void xpMeter.offsetWidth; xpMeter.classList.add('gain');
}
function hudLevel(i) {
  if (i === curLv) return; curLv = i;
  lvNum.textContent = String(i + 1); lvArea.textContent = LV[i].area;
  LV.forEach((L, j) => { L.pip.classList.toggle('here', j === i); });
}
const toastEl = $('toast'), announceEl = $('announce');
function toast(t) { toastEl.textContent = t; toastEl.classList.remove('on'); void toastEl.offsetWidth; toastEl.classList.add('on'); }
function announce(t) { announceEl.textContent = ''; setTimeout(() => { announceEl.textContent = t; }, 30); }

/* menu */
const menuBtn = $('menuBtn'), links = $('links');
menuBtn.addEventListener('click', e => { e.stopPropagation(); const o = links.classList.toggle('open'); menuBtn.setAttribute('aria-expanded', String(o)); });
D.addEventListener('click', e => { if (links.classList.contains('open') && !links.contains(e.target)) { links.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); } });

/* ---------------- flow ---------------- */
function pressStart() {
  if (state !== 'title' || starting) return;
  starting = true; sfx.start();
  startBtn.classList.add('go');
  setTimeout(() => start(false), reduced ? 0 : 420);
}
function start(fromScroll) {
  if (state === 'play') return;
  state = 'play'; starting = true;
  if (fromScroll && scrollS() > 0.5) teleport = true;
  titleEl.classList.add('out'); delete stage.dataset.title;
  const hadFocus = titleEl.contains(D.activeElement);
  setTimeout(() => { titleEl.hidden = true; }, reduced ? 0 : 480);
  if (hadFocus) { stage.setAttribute('tabindex', '-1'); stage.focus({ preventScroll: true }); }
  av.hop = time; irisT = 1;
}
function levelY(i) { return walkTop + (i >= N - 1 ? (N - 1) * segPx : (i + 0.06) * segPx); }
function goTo(i) {
  i = clamp(i, 0, N - 1);
  if (state === 'title') start(true);
  W.scrollTo({ top: Math.round(levelY(i)), behavior: reduced ? 'auto' : 'smooth' });
}
function targetD(s) {
  if (reduced) { const i = clamp(Math.round(s - 0.09), 0, N - 1); return ND[i]; }
  if (s >= N - 1) return ND[N - 1];
  const i = Math.min(N - 2, Math.floor(s)), f = s - i;
  const w = smooth(clamp((f - 0.3) / 0.58, 0, 1));
  return ND[i] + (ND[i + 1] - ND[i]) * w;
}
function nodeAt(d, tol) { for (let i = 0; i < N; i++) if (Math.abs(d - ND[i]) < tol) return i; return -1; }
function unlock(i, quiet) {
  const L = LV[i]; if (L.unlocked) return;
  L.unlocked = true; L.unT = quiet ? -9 : time; L.el.classList.add('done'); L.pip.classList.add('on');
  xp += 100; hudXP();
  if (quiet) return;
  sfx.unlock();
  toast('Level ' + (i + 1) + ' unlocked · ' + L.area);
  announce('Level ' + (i + 1) + ' unlocked: ' + L.area + '. ' + L.title + '.');
  const x = PX[ND[i]], y = PY[ND[i]], acc = (BIO[L.biome] || BIO.town).acc;
  floats.push({ text: '+100 XP', x, y: y - 30, t: 0, max: 1.5, col: C.gold });
  if (reduced) return;
  shake = 0.32;
  const R = Math.random, cols = [C.gold, C.gold3, C.cream, acc, C.gold];
  for (let k = 0; k < 80; k++) { const a = R() * Math.PI * 2, s = 40 + R() * 150; parts.push({ x, y: y - 6, vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.6 - 90, g: 240, life: 0.7 + R() * 0.8, t: 0, col: cols[k % cols.length], sz: R() < 0.25 ? 2 : 1, kind: 'px' }); }
  rings.push({ x, y, t: 0, max: 0.7 }); rings.push({ x, y, t: -0.12, max: 0.7 });
  beams.push({ x, y, t: 0, max: 1.1 });
  if (i === N - 1) fwT = 0.1;
}

/* ---------------- dialogue ---------------- */
const tabsEl = $('dlgTabs'), nextBtn = $('dlgNext'), chestBtn = $('dlgChest'), hintEl = $('dlgHint'), ctaEl = $('dlgCta');
function openDlg(i) {
  const L = LV[i]; dlg.i = i;
  dlgEl.hidden = false; dlgEl.classList.remove('off', 'on'); void dlgEl.offsetWidth; dlgEl.classList.add('on');
  $('dlgLv').textContent = 'LV ' + (i + 1); $('dlgArea').textContent = L.area;
  $('dlgTitle').textContent = L.title; $('dlgMeta').textContent = L.meta;
  tabsEl.innerHTML = '';
  L.pages.forEach((p, k) => { const b = D.createElement('button'); b.type = 'button'; b.className = 'dlg-tab'; b.textContent = p.tab; b.addEventListener('click', () => { setPage(k); sfx.page(); }); tabsEl.appendChild(b); });
  ctaEl.innerHTML = '';
  if (L.cta) [...L.cta.children].forEach(a => ctaEl.appendChild(a.cloneNode(true)));
  stage.dataset.dlg = '';
  setPage(0);
}
function setPage(kk) {
  const L = LV[dlg.i]; dlg.page = kk;
  dlg.text = L.pages[kk].text; dlg.n = 0; dlg.acc = 0; dlg.typing = !reduced;
  renderType();
  [...tabsEl.children].forEach((b, j) => { if (j === kk) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
  syncButtons();
}
function syncButtons() {
  const L = LV[dlg.i], kk = dlg.page;
  const lastPage = kk >= L.pages.length - 1;
  nextBtn.hidden = lastPage;
  chestBtn.hidden = !(L.chest && !L.chest.opened);
  if (L.chest) chestBtn.textContent = 'Open ' + L.chest.name;
  hintEl.hidden = !(lastPage && (!L.chest || L.chest.opened) && dlg.i < N - 1);
  measureDlg();
}
function renderType() { const n = dlg.typing ? dlg.n : dlg.text.length; vSpan.textContent = dlg.text.slice(0, n); gSpan.textContent = dlg.text.slice(n); }
function measureDlg() { stage.style.setProperty('--dlgH', dlgEl.offsetHeight + 'px'); }
function closeDlg() {
  if (dlg.i < 0) return;
  dlg.i = -1; dlg.typing = false; delete stage.dataset.dlg;
  dlgEl.classList.remove('on'); dlgEl.classList.add('off');
  setTimeout(() => { if (dlg.i < 0) dlgEl.hidden = true; }, reduced ? 0 : 170);
}
function advance() {
  if (dlg.i < 0) return;
  if (dlg.typing) { dlg.typing = false; renderType(); return; }
  const L = LV[dlg.i];
  if (dlg.page < L.pages.length - 1) { setPage(dlg.page + 1); sfx.page(); }
}
nextBtn.addEventListener('click', advance);
chestBtn.addEventListener('click', () => { if (dlg.i >= 0) openChest(dlg.i, true); });
dlgEl.addEventListener('click', e => { if (e.target.closest('button, a')) return; advance(); });

function action(viaKey) {
  if (state === 'title') { pressStart(); return; }
  if (lootOpen >= 0) { closeLoot(viaKey); return; }
  if (dlg.i >= 0) {
    if (dlg.typing) { advance(); return; }
    const L = LV[dlg.i];
    if (dlg.page < L.pages.length - 1) { advance(); return; }
    if (L.chest && !L.chest.opened) { openChest(dlg.i, viaKey); return; }
    if (dlg.i < N - 1) goTo(dlg.i + 1);
    return;
  }
  const pos = scrollS() - 0.06; goTo(Math.floor(pos + 0.05) + 1);
}

/* ---------------- loot ---------------- */
function drawIcon(c, name) { const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); const s = SPR.icon[name] || SPR.icon.book; g.drawImage(s, 0, 0); }
function chestScreen(i) {
  const p = LV[i].chest.pos, r = cv.getBoundingClientRect();
  return { x: r.left + (p.x - Math.round(camX)) * k, y: r.top + (GT + p.y - 8) * k };
}
function openChest(i, viaKey) {
  const L = LV[i], ch = L.chest; if (!ch) return;
  if (!L.unlocked) { goTo(i); return; }
  lastFocus = D.activeElement;
  if (!ch.opened) {
    ch.opened = true; ch.t = time; xp += 20; hudXP(); sfx.chest();
    floats.push({ text: '+20 XP', x: ch.pos.x, y: ch.pos.y - 24, t: 0, max: 1.4, col: C.gold3 });
    if (!reduced) {
      const R = Math.random;
      for (let k2 = 0; k2 < 46; k2++) parts.push({ x: ch.pos.x, y: ch.pos.y - 8, vx: (R() - 0.5) * 120, vy: -80 - R() * 140, g: 300, life: 0.8 + R() * 0.6, t: 0, col: [C.gold, C.gold3, C.cream, C.gold2][k2 % 4], sz: R() < 0.3 ? 2 : 1, kind: k2 % 5 ? 'px' : 'spark' });
      beams.push({ x: ch.pos.x, y: ch.pos.y - 4, t: 0, max: 0.8, w: 3 });
    }
    flyToSlot(i);
    if (dlg.i === i) syncButtons();
  }
  showLoot(i, viaKey);
}
function flyToSlot(i) {
  const slot = slots[i], L = LV[i];
  const done = () => {
    drawIcon(slot.querySelector('canvas'), L.chest.icon);
    slot.classList.add('got'); slot.classList.remove('pop'); void slot.offsetWidth; slot.classList.add('pop');
    slot.disabled = false; slot.setAttribute('aria-label', 'Open ' + L.chest.name);
  };
  if (!slot) return;
  const sr = slot.getBoundingClientRect();
  if (reduced || !sr.width || !slot.animate) { done(); return; }
  const src = chestScreen(i), ico = cnv(14, 14);
  drawIcon(ico, L.chest.icon);
  Object.assign(ico.style, { position: 'fixed', left: '0px', top: '0px', width: '42px', height: '42px', imageRendering: 'pixelated', zIndex: 40, pointerEvents: 'none' });
  D.body.appendChild(ico);
  const tx = sr.left + sr.width / 2 - 21, ty = sr.top + sr.height / 2 - 21, sx = src.x - 21, sy = src.y - 21;
  const a = ico.animate([
    { transform: `translate(${sx}px,${sy}px) scale(.6)` },
    { transform: `translate(${sx + (tx - sx) * 0.3}px,${Math.min(sy, ty) - 90}px) scale(1.5)`, offset: 0.4 },
    { transform: `translate(${tx}px,${ty}px) scale(.8)` }
  ], { duration: 850, easing: 'cubic-bezier(.45,0,.35,1)', fill: 'forwards' });
  a.onfinish = () => { ico.remove(); done(); sfx.pop(); };
}
function showLoot(i, viaKey) {
  const L = LV[i], ch = L.chest;
  $('lootLv').textContent = 'LV ' + (i + 1) + ' · ' + L.area;
  $('lootTitle').textContent = ch.name;
  drawIcon($('lootIco'), ch.icon);
  const body = $('lootBody'); body.innerHTML = '';
  [...ch.el.children].forEach(n => { if (!n.classList.contains('loot-h')) body.appendChild(n.cloneNode(true)); });
  lootEl.hidden = false; lootEl.classList.remove('on'); void lootEl.offsetWidth; lootEl.classList.add('on');
  lootOpen = i; stage.dataset.loot = '';
  lootEl.scrollTop = 0;
  lootEl.focus({ preventScroll: true });
}
function closeLoot(restore) {
  if (lootOpen < 0) return;
  lootOpen = -1; lootEl.hidden = true; delete stage.dataset.loot;
  if (!restore) return;
  if (lastFocus && lastFocus.isConnected && lastFocus !== D.body && lastFocus.offsetParent) lastFocus.focus({ preventScroll: true });
  else if (dlg.i >= 0 && !nextBtn.hidden) nextBtn.focus({ preventScroll: true });
  else { stage.setAttribute('tabindex', '-1'); stage.focus({ preventScroll: true }); }
}
$('lootClose').addEventListener('click', () => closeLoot(true));

/* chest hit targets (only while on screen) */
const hitsEl = $('hits');
CHESTS.forEach(c => {
  const b = D.createElement('button'); b.type = 'button'; b.className = 'hit'; b.hidden = true;
  b.setAttribute('aria-label', 'Open chest: ' + LV[c.i].chest.name);
  b.addEventListener('click', () => openChest(c.i, false));
  hitsEl.appendChild(b); c.btn = b;
});

/* ---------------- input ---------------- */
function inGameView() { const r = walk.getBoundingClientRect(); return r.bottom > W.innerHeight * 0.5 && r.top < W.innerHeight * 0.5; }
D.addEventListener('keydown', e => {
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  const tag = e.target && e.target.tagName, onCtl = /^(A|BUTTON|INPUT|TEXTAREA|SELECT|SUMMARY)$/.test(tag || '');
  if (e.key === 'Escape') { if (lootOpen >= 0) { closeLoot(true); e.preventDefault(); } if (links.classList.contains('open')) { links.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.focus(); } return; }
  if (!inGameView()) return;
  const kk = e.key;
  if (kk === 'ArrowRight' || kk === 'd' || kk === 'D') { e.preventDefault(); if (state === 'title') start(true); keyDir = 1; }
  else if (kk === 'ArrowLeft' || kk === 'a' || kk === 'A') { e.preventDefault(); if (state === 'title') start(true); keyDir = -1; }
  else if ((kk === 'Enter' || kk === ' ' || kk === 'Spacebar') && !onCtl) { e.preventDefault(); if (!e.repeat) action(true); }
});
D.addEventListener('keyup', e => {
  const kk = e.key;
  if ((kk === 'ArrowRight' || kk === 'd' || kk === 'D') && keyDir > 0) keyDir = 0;
  if ((kk === 'ArrowLeft' || kk === 'a' || kk === 'A') && keyDir < 0) keyDir = 0;
});
W.addEventListener('blur', () => { keyDir = 0; });
startBtn.addEventListener('click', e => { e.preventDefault(); pressStart(); });
$('padA').addEventListener('click', () => action(false));
$('padNext').addEventListener('click', () => { const pos = scrollS() - 0.06; goTo(Math.floor(pos + 0.05) + 1); });
$('padPrev').addEventListener('click', () => { const pos = scrollS() - 0.06; goTo(Math.ceil(pos - 0.05) - 1); });

function toWorld(e) { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / k + Math.round(camX), y: (e.clientY - r.top) / k - GT }; }
function hitTest(p) {
  for (const c of CHESTS) if (Math.abs(p.x - c.x) < 10 && p.y > c.y - 16 && p.y < c.y + 3) return { chest: c.i };
  for (let i = 0; i < N; i++) if (Math.abs(p.x - NX[i]) < 12 && Math.abs(p.y - NY[i]) < 10) return { node: i };
  return null;
}
cv.addEventListener('click', e => {
  if (state === 'title') return;
  const h = hitTest(toWorld(e)); if (!h) return;
  if (h.chest != null) openChest(h.chest, false); else goTo(h.node);
});
stage.addEventListener('pointermove', e => {
  ptrX = e.clientX / Math.max(1, W.innerWidth);
  if (e.target === cv) cv.classList.toggle('ptr', state === 'play' && !!hitTest(toWorld(e)));
}, { passive: true });
stage.addEventListener('scroll', () => { stage.scrollLeft = 0; stage.scrollTop = 0; });

W.addEventListener('scroll', () => {
  if (state === 'title' && W.scrollY > walkTop + 8) start(true);
  kick();
}, { passive: true });
W.addEventListener('resize', () => { sizeAll(false); kick(); });
D.addEventListener('visibilitychange', () => { if (D.hidden) { if (raf) cancelAnimationFrame(raf); raf = 0; keyDir = 0; } else kick(); });
if ('IntersectionObserver' in W) new IntersectionObserver(es => { inView = es[0].isIntersecting; kick(); }).observe(walk);

/* ---------------- update ---------------- */
function update(dt) {
  time += dt;
  if (keyDir && state === 'play') W.scrollBy(0, keyDir * segPx * 1.1 * dt);
  const s = scrollS();
  const dT = state === 'title' ? ND[0] : targetD(s);
  const prev = av.d;
  if (teleport) {
    teleport = false; av.d = dT;
    for (let i = 0; i < N; i++) if (ND[i] < av.d - 3) unlock(i, true);
    camX = clamp(PX[Math.round(av.d)] - vw * 0.42, 0, WW - vw);
  } else if (reduced) { av.d = dT; av.moving = false; }
  else {
    const diff = dT - av.d, ad = Math.abs(diff);
    if (ad > 0.4) {
      const sp = Math.min(ad * 5 + 36, 900), step = Math.sign(diff) * Math.min(ad, sp * dt);
      av.d += step; av.walk += Math.abs(step); av.face = step > 0 ? 1 : -1; av.moving = true; av.speed = sp;
      if (sp > 260 && Math.random() < dt * 30) { const fx = PX[Math.round(av.d)], fy = PY[Math.round(av.d)]; parts.push({ x: fx - av.face * 3, y: fy, vx: -av.face * (10 + Math.random() * 20), vy: -8 - Math.random() * 10, g: 30, life: 0.4, t: 0, col: C.cream, sz: 1, kind: 'dust' }); }
    } else { av.d = dT; av.moving = false; }
  }
  av.d = clamp(av.d, 0, PL - 1);
  maxD = Math.max(maxD, av.d);
  if (state === 'play') {
    const lo = Math.min(prev, av.d) - 1.5, hi = Math.max(prev, av.d) + 1.5;
    for (let i = 0; i < N; i++) if (!LV[i].unlocked && ND[i] >= lo && ND[i] <= hi) unlock(i, false);
  }
  /* dialogue */
  const settled = Math.abs(dT - av.d) < 1.5;
  const here = settled ? nodeAt(av.d, 2.5) : -1;
  if (state === 'play' && here >= 0 && LV[here].unlocked) { if (dlg.i !== here) openDlg(here); }
  else if (dlg.i >= 0 && nodeAt(av.d, 4) < 0) closeDlg();
  if (lootOpen >= 0 && nodeAt(av.d, 6) !== lootOpen && av.moving) closeLoot(false);
  if (dlg.typing) {
    dlg.acc += dt * 70;
    let changed = false;
    while (dlg.acc >= 1 && dlg.n < dlg.text.length) { dlg.n++; dlg.acc -= 1; changed = true; if (dlg.n % 3 === 0) sfx.blip(); }
    if (dlg.n >= dlg.text.length) dlg.typing = false;
    if (changed || !dlg.typing) renderType();
  }
  /* hud level */
  let passed = 0; for (let i = 0; i < N; i++) if (ND[i] <= av.d + 3) passed = i;
  hudLevel(passed);
  if (shownXp !== xp) { shownXp += Math.sign(xp - shownXp) * Math.max(1, Math.ceil(Math.abs(xp - shownXp) * dt * 5)); if (Math.abs(xp - shownXp) < 1) shownXp = xp; }
  if ((shownXp | 0) !== shownXpInt) { shownXpInt = shownXp | 0; xpNum.textContent = String(shownXpInt); }
  /* camera */
  const ax = PX[Math.round(av.d)];
  let tx;
  if (state === 'title') tx = ax - vw * (stageW >= 900 && stageW > stageH * 1.2 ? 0.66 : 0.42) + (reduced ? 0 : (ptrX - 0.5) * 40 + Math.sin(time * 0.35) * 10);
  else tx = ax - vw * 0.42 + (av.moving && !reduced ? av.face * vw * 0.05 : 0);
  tx = clamp(tx, 0, WW - vw);
  if (reduced || !last) camX = tx; else camX += (tx - camX) * (1 - Math.exp(-dt * 3.4));
  camX = clamp(camX, 0, WW - vw);
  shake = Math.max(0, shake - dt);
  if (irisT < 1) irisT = Math.min(1, (performance.now() - bootT) / 900);
  /* ambient */
  if (!reduced) ambient(dt);
  for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.t += dt; if (p.t > p.life) { parts.splice(i, 1); continue; } p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.kind === 'px' || p.kind === 'spark') p.vx *= 1 - dt * 1.5; if (p.kind === 'rocket' && p.vy >= -10) { explode(p); parts.splice(i, 1); } }
  for (const arr of [rings, beams, floats]) for (let i = arr.length - 1; i >= 0; i--) { arr[i].t += dt; if (arr[i].t > arr[i].max) arr.splice(i, 1); }
  if (parts.length > 900) parts.splice(0, parts.length - 900);
}
function visible(x, pad) { const sx = x - camX; return sx > -(pad || 30) && sx < vw + (pad || 30); }
let smokeT = 0, emberT = 0;
function ambient(dt) {
  smokeT += dt; emberT += dt;
  if (smokeT > 0.28) {
    smokeT = 0;
    for (const s of DYN.smokes) {
      let x = s.x, y = s.y;
      if (s.ship && DYN.ship) { x = DYN.ship.x - 17; y = DYN.ship.y - 34 + Math.round(Math.sin(time * 1.4)); }
      if (visible(x)) parts.push({ x: x + (Math.random() - 0.5) * 2, y, vx: 5 + Math.random() * 4, vy: -9 - Math.random() * 5, g: 0, life: 2.4, t: 0, col: C.s0, sz: 1, kind: 'smoke' });
    }
  }
  if (emberT > 0.1) {
    emberT = 0;
    for (const e of DYN.embers) if (visible(e.x) && Math.random() < 0.6) parts.push({ x: e.x + (Math.random() - 0.5) * 20, y: e.y, vx: (Math.random() - 0.5) * 10, vy: -16 - Math.random() * 18, g: -4, life: 1 + Math.random() * 0.8, t: 0, col: Math.random() < 0.5 ? C.o0 : C.gold, sz: 1, kind: 'ember' });
  }
  for (const n of DYN.npcs) {
    if (n.pause > 0) { n.pause -= dt; continue; }
    n.x += n.v * dt;
    if (n.x < n.x0 || n.x > n.x1) { n.v = -n.v; n.x = clamp(n.x, n.x0, n.x1); }
    if (Math.random() < dt * 0.25) n.pause = 0.6 + Math.random() * 1.6;
  }
  if (LV[N - 1].unlocked && visible(NX[N - 1], vw)) {
    fwT -= dt;
    if (fwT <= 0) { fwT = 0.55 + Math.random() * 0.7; parts.push({ x: NX[N - 1] - 70 + Math.random() * 180, y: 0, vx: (Math.random() - 0.5) * 12, vy: -95 - Math.random() * 45, g: 70, life: 3, t: 0, col: C.gold3, sz: 1, kind: 'rocket' }); }
  }
}
function explode(p) {
  const cols = [[C.gold, C.gold3], [C.r0, C.cream], [C.p0, C.cream], [C.w0, C.b0], [C.o0, C.gold]][(Math.random() * 5) | 0];
  for (let i = 0; i < 34; i++) { const a = (i / 34) * Math.PI * 2, s = 34 + Math.random() * 26; parts.push({ x: p.x, y: p.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.85, g: 30, life: 1 + Math.random() * 0.5, t: 0, col: cols[i % 2], sz: 1, kind: 'spark' }); }
  sfx.tone(180 + Math.random() * 80, 0.18, 'triangle', 0.03, 0, 0.5);
}

/* ---------------- render ---------------- */
function render() {
  const cx = clamp(Math.round(camX), 0, WW - vw);
  const sx0 = shake > 0 ? Math.round((Math.random() - 0.5) * 4 * shake / 0.32) : 0, sy0 = shake > 0 ? Math.round((Math.random() - 0.5) * 3 * shake / 0.32) : 0;
  const X = wx => Math.round(wx) - cx + sx0, Y = wy => GT + Math.round(wy) + sy0;
  const t = clamp((camX + vw * 0.5) / WW, 0, 1);
  const tm = reduced ? 0 : time;
  const night = clamp((t - 0.7) / 0.18, 0, 1), dusk = clamp((t - 0.55) / 0.25, 0, 1);

  ensureSky(t);
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  ctx.fillStyle = skyPat || '#7cc8ff'; ctx.fillRect(0, 0, vw, GT + 6);
  ctx.fillStyle = C.ink; ctx.fillRect(0, GT + 4, vw, vh);
  if (night > 0) for (const s of STARS) {
    const a = night * (0.55 + 0.45 * Math.sin(tm * 2.2 + s.p)); if (a <= 0.05) continue;
    ctx.globalAlpha = a; ctx.fillStyle = C.cream;
    const x = Math.round(((s.x - camX * 0.02) % (vw + 40) + vw + 40) % (vw + 40)) - 20, y = Math.round(s.y);
    ctx.fillRect(x, y, 1, 1); if (s.big) { ctx.fillRect(x - 1, y, 3, 1); ctx.fillRect(x, y - 1, 1, 3); }
  }
  ctx.globalAlpha = 1;
  /* sun & moon */
  if (t < 0.8) {
    const k1 = clamp((t - 0.06) / 0.7, 0, 1), sx = Math.round(vw * (0.76 - t * 0.22)), sy = Math.round(lerp(GT * 0.2, GT + 14, Math.pow(k1, 1.5)));
    const col = css(mixRGB(RGB.gold3, RGB.o1, clamp((t - 0.42) / 0.3, 0, 1)));
    ctx.fillStyle = col; ctx.globalAlpha = 0.25;
    for (let y = -11; y <= 11; y++) { const w = Math.round(Math.sqrt(121 - y * y)); for (let x = -w; x <= w; x++) if (bayer(x + 8, y + 8) < 0.5) ctx.fillRect(sx + x, sy + y, 1, 1); }
    ctx.globalAlpha = 1;
    for (let y = -7; y <= 7; y++) { const w = Math.round(Math.sqrt(49 - y * y)); ctx.fillRect(sx - w, sy + y, w * 2 + 1, 1); }
    ctx.fillStyle = C.white; ctx.globalAlpha = 0.6; ctx.fillRect(sx - 4, sy - 4, 3, 2); ctx.globalAlpha = 1;
  }
  if (t > 0.66) { ctx.globalAlpha = clamp((t - 0.66) / 0.1, 0, 1); ctx.drawImage(SPR.moon, Math.round(vw * 0.2), Math.round(lerp(GT + 8, GT * 0.16, clamp((t - 0.66) / 0.24, 0, 1)))); ctx.globalAlpha = 1; }
  const wts = variantW(t);
  strip(MTN, wts, 0.12, GT - MTN_H + 10);
  /* clouds */
  for (const c of CLOUDS) {
    const set = SPR.clouds[c.s], w = set[0].width, span = vw + w * 2 + 120;
    const x = Math.round((((c.x + tm * c.v - camX * 0.06) % span) + span) % span) - w - 60, y = Math.round(c.yr * GT);
    for (const [v, a] of wts) { if (a <= 0) continue; ctx.globalAlpha = a * 0.95; ctx.drawImage(set[v], x, y); }
  }
  ctx.globalAlpha = 1;
  if (t < 0.62) {
    ctx.fillStyle = C.ink2; ctx.globalAlpha = 0.65 * (1 - clamp((t - 0.5) / 0.12, 0, 1));
    for (const b of BIRDS) {
      const span = vw + 60, x = Math.round((((b.x + tm * b.v - camX * 0.25) % span) + span) % span) - 30, y = Math.round(b.yr * GT + Math.sin(tm * 1.3 + b.p) * 3);
      if ((tm * 6 + b.p) % 2 < 1) { ctx.fillRect(x, y, 1, 1); ctx.fillRect(x + 1, y + 1, 1, 1); ctx.fillRect(x + 2, y, 1, 1); ctx.fillRect(x + 3, y - 1, 1, 1); ctx.fillRect(x - 1, y - 1, 1, 1); }
      else { ctx.fillRect(x - 1, y + 1, 1, 1); ctx.fillRect(x, y, 3, 1); ctx.fillRect(x + 3, y + 1, 1, 1); }
    }
    ctx.globalAlpha = 1;
  }
  strip(HIL, wts, 0.36, GT - HIL_H + 4);

  /* ---- world layer ---- */
  const g = wctx;
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  g.clearRect(0, 0, vw, vh);
  g.drawImage(TB, cx, 0, vw, TH, sx0, GT - TOP + sy0, vw, TH);
  /* water shimmer */
  g.fillStyle = C.w0;
  for (const w of DYN.shimmer) { const x = X(w.x); if (x < -4 || x > vw + 4) continue; if (Math.sin(tm * 2.1 + w.p) > 0.45 || reduced && w.p < 2) g.fillRect(x + Math.round(Math.sin(tm * 0.8 + w.p) * 2), Y(w.y), w.w, 1); }
  /* crane hook + ship */
  if (DYN.hook && visible(DYN.hook.x, 80)) {
    const hx = X(DYN.hook.x + Math.sin(tm * 0.7) * 1.5), hy0 = Y(DYN.hook.y), len = Math.round(26 + Math.sin(tm * 0.5) * 6);
    g.fillStyle = C.ink; g.fillRect(X(DYN.hook.x), hy0, 1, len); g.fillRect(hx - 1, hy0 + len, 3, 2);
    g.fillStyle = C.ink; g.fillRect(hx - 4, hy0 + len + 2, 9, 6); g.fillStyle = C.o1; g.fillRect(hx - 3, hy0 + len + 3, 7, 4); g.fillStyle = C.o0; g.fillRect(hx - 3, hy0 + len + 3, 7, 1);
  }
  if (DYN.ship && visible(DYN.ship.x, 80)) { const s = SPR.ship, bob = Math.round(Math.sin(tm * 1.4)); g.drawImage(s, X(DYN.ship.x) - (s.width >> 1), Y(DYN.ship.y) - s.height + 2 + bob); g.fillStyle = C.w0; g.fillRect(X(DYN.ship.x) - 26, Y(DYN.ship.y) + 1, 50, 1); }
  /* flags on landmarks */
  for (const f of DYN.flags) { if (!visible(f.x)) continue; flag(g, X(f.x), Y(f.y) - 9, 9, f.col, tm, null); }
  /* scoreboard */
  if (DYN.score && visible(DYN.score.x, 40)) {
    const bx = X(DYN.score.x), by = Y(DYN.score.y);
    g.fillStyle = C.ink; g.fillRect(bx - 1, by - 12, 3, 12);
    g.fillRect(bx - 21, by - 34, 42, 23); g.fillStyle = C.s4; g.fillRect(bx - 20, by - 33, 40, 21);
    for (let i = 0; i < CC.stars; i++) star5(g, bx - CC.stars * 3 + i * 6, by - 31, C.gold);
    tiny(g, 'NOW ' + CC.rating, bx - 17, by - 24, C.cream);
    tiny(g, 'TOP ' + CC.highestRating, bx - 17, by - 18, C.gold);
  }
  /* castle members */
  for (const n of DYN.npcs) { if (!visible(n.x)) continue; const fr = SPR.npc[n.c][n.pause > 0 || reduced ? 0 : ((tm * 6) | 0) % 2]; g.drawImage(fr, X(n.x) - 3, Y(n.y) - 8); }
  /* summit pedestal + reserved slot */
  if (DYN.summit && visible(DYN.summit.x)) {
    const px = X(DYN.summit.x), py = Y(DYN.summit.y);
    g.drawImage(SPR.pedestal, px - 9, py - 9);
    g.globalAlpha = 0.45 + 0.4 * Math.sin(tm * 3); g.drawImage(SPR.ghost, px - 9, py - 9 - 22); g.globalAlpha = 1;
  }
  /* walked path */
  g.fillStyle = C.cream;
  for (let d = ND[0]; d <= maxD; d += 7) { const x = X(PX[d | 0]); if (x < -2 || x > vw + 2) continue; g.fillRect(x, Y(PY[d | 0]), 2, 1); }
  /* nodes */
  let nextLocked = -1; for (let i = 0; i < N; i++) if (!LV[i].unlocked) { nextLocked = i; break; }
  for (let i = 0; i < N; i++) {
    if (!visible(NX[i], 30)) continue;
    const L = LV[i], x = X(NX[i]), y = Y(NY[i]);
    g.drawImage(L.unlocked ? SPR.padOn : SPR.padOff, x - 8, y - 4);
    tiny(g, String(i + 1), x - 1, y - 2, L.unlocked ? C.d3 : C.s3);
    if (i === nextLocked && state === 'play') { const r = 9 + ((tm * 6) | 0) % 4; g.fillStyle = C.gold; for (let a = 0; a < 24; a++) { const an = a / 24 * Math.PI * 2; g.fillRect(x + Math.round(Math.cos(an) * r), y + Math.round(Math.sin(an) * r * 0.45), 1, 1); } }
    if (L.unlocked) {
      const kk = L.unT < 0 ? 1 : easeOut(clamp((time - L.unT) / 0.5, 0, 1)), ph = Math.round(15 * kk);
      if (i === N - 1) flag(g, x + 10, y - ph, ph, C.gold, tm, '*');
      else flag(g, x + 10, y - ph, ph, C.gold, tm, String(i + 1));
    }
  }
  /* chests */
  for (const c of CHESTS) {
    const L = LV[c.i], ch = L.chest; if (!visible(c.x)) continue;
    const x = X(c.x), y = Y(c.y);
    const st = ch.opened ? (time - ch.t < 0.09 ? 1 : 2) : 0;
    g.drawImage(SPR.chest[st], x - 8, y - 15);
    if (!ch.opened && L.unlocked) {
      const bob = Math.round(Math.sin(tm * 5) * 1.5);
      g.fillStyle = C.ink; g.fillRect(x - 3, y - 27 + bob, 7, 9); g.fillStyle = C.cream; g.fillRect(x - 2, y - 26 + bob, 5, 7); tiny(g, '!', x - 1, y - 25 + bob, C.r1);
      if (((tm * 4) | 0) % 3 === 0) { g.fillStyle = C.gold3; g.fillRect(x + 6, y - 14, 1, 1); g.fillRect(x - 7, y - 8, 1, 1); }
    }
  }
  /* avatar */
  {
    const di = Math.round(av.d), x = X(PX[di]), y = Y(PY[di]);
    const hk = time - av.hop, hy = !reduced && hk < 0.5 ? -Math.round(Math.sin(Math.PI * hk / 0.5) * 9) : 0;
    g.fillStyle = 'rgba(27,21,48,0.35)'; g.fillRect(x - 4, y, 9, 1); g.fillRect(x - 3, y + 1, 7, 1);
    let spr;
    if (av.moving) spr = (av.face < 0 ? SPR.walkL : SPR.walkR)[((av.walk / 5) | 0) % 4];
    else spr = (av.face < 0 ? SPR.idleL : SPR.idleR)[reduced ? 0 : ((time * 1.8) | 0) % 2];
    g.drawImage(spr, x - 9, y - 21 + hy);
    if (state === 'title' && !reduced) { const b = Math.round(Math.sin(time * 3)); g.fillStyle = C.ink; g.fillRect(x - 3, y - 33 + b, 7, 9); g.fillStyle = C.cream; g.fillRect(x - 2, y - 32 + b, 5, 7); tiny(g, '?', x - 1, y - 31 + b, C.b1); }
  }
  g.drawImage(TF, cx, 0, vw, TH, sx0, GT - TOP + sy0, vw, TH);
  /* foreground tufts (parallax 1.3) */
  for (const f of FG) { const x = Math.round(f.x - camX * 1.3) + sx0; if (x < -10 || x > vw + 10) continue; g.drawImage(SPR.tufts[f.b][f.v], x, GT + BAND - 8 + f.dy + sy0); }
  /* time-of-day tint */
  const [ti, tf] = keyAt(TINTK, t), A = TINTK[ti][1], B = TINTK[ti + 1][1];
  const ta = lerp(A[3], B[3], tf);
  if (ta > 0.005) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(' + (lerp(A[0], B[0], tf) | 0) + ',' + (lerp(A[1], B[1], tf) | 0) + ',' + (lerp(A[2], B[2], tf) | 0) + ',' + ta.toFixed(3) + ')'; g.fillRect(0, 0, vw, vh); g.globalCompositeOperation = 'source-over'; }
  ctx.drawImage(wc, 0, 0);

  /* ---- lights ---- */
  for (const l of DYN.lights) {
    if (!visible(l.x, 20)) continue;
    let a;
    if (l.kind === 'fire') a = 0.7 + 0.2 * Math.sin(tm * 9 + l.x) + 0.1 * dusk;
    else if (l.kind === 'screen') a = 0.3 + 0.7 * dusk;
    else a = clamp((t - 0.56) / 0.14, 0, 1) * (l.kind === 'crystal' ? 0.9 : 1);
    if (a <= 0.02) continue;
    const x = X(l.x), y = Y(l.y);
    if (l.kind === 'window' || l.kind === 'lamp') { ctx.globalAlpha = a * 0.95; ctx.fillStyle = (l.x + l.y) % 3 ? C.gold3 : C.gold; ctx.fillRect(x, y, l.w, l.h); }
    const r = Math.max(l.w, l.h) + (l.kind === 'fire' ? 14 : l.kind === 'screen' ? 12 : 6);
    const gx = x + l.w / 2, gy = y + l.h / 2, col = l.kind === 'crystal' ? '195,161,255' : l.kind === 'screen' ? '127,176,255' : l.kind === 'fire' ? '255,140,60' : '255,210,110';
    const gr = ctx.createRadialGradient(gx, gy, 0, gx, gy, r); gr.addColorStop(0, 'rgba(' + col + ',' + (0.42 * a).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(' + col + ',0)');
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = gr; ctx.fillRect(gx - r, gy - r, r * 2, r * 2); ctx.globalCompositeOperation = 'source-over';
  }
  ctx.globalAlpha = 1;
  for (const tc of DYN.torches) {
    if (!visible(tc.x)) continue; const x = X(tc.x), y = Y(tc.y), fl = reduced ? 0 : (Math.random() * 3) | 0;
    ctx.fillStyle = C.r1; ctx.fillRect(x - 1, y - 2, 3, 2); ctx.fillStyle = C.o1; ctx.fillRect(x - 1 + (fl === 1 ? 1 : 0), y - 4, 2, 2); ctx.fillStyle = C.gold; ctx.fillRect(x, y - 5 - (fl === 2 ? 1 : 0), 1, 2);
    const gr = ctx.createRadialGradient(x, y - 3, 0, x, y - 3, 12); gr.addColorStop(0, 'rgba(255,170,70,.35)'); gr.addColorStop(1, 'rgba(255,170,70,0)');
    ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = gr; ctx.fillRect(x - 12, y - 15, 24, 24); ctx.globalCompositeOperation = 'source-over';
  }
  if (DYN.orbit && visible(DYN.orbit.x, 40)) {
    for (let i = 0; i < 7; i++) { const a = tm * 1.2 + i * 0.9, x = X(DYN.orbit.x + Math.cos(a) * 20), y = Y(DYN.orbit.y + Math.sin(a) * 6 - 4 + Math.sin(tm * 2 + i) * 2); ctx.fillStyle = i % 2 ? C.p0 : C.gold3; ctx.fillRect(x, y, 1, 1); if (i % 3 === 0) { ctx.globalAlpha = 0.5; ctx.fillRect(x - 1, y, 3, 1); ctx.fillRect(x, y - 1, 1, 3); ctx.globalAlpha = 1; } }
  }
  /* beams + rings */
  for (const b of beams) {
    const f = b.t / b.max, w = Math.max(1, Math.round((b.w || 7) * (1 - f))), x = X(b.x) - (w >> 1), y = Y(b.y);
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = (1 - f) * 0.8; ctx.fillStyle = C.gold; ctx.fillRect(x, 0, w, y); ctx.fillStyle = C.white; ctx.fillRect(x + (w >> 1), 0, 1, y); ctx.globalCompositeOperation = 'source-over';
  }
  ctx.globalAlpha = 1;
  for (const r of rings) {
    if (r.t < 0) continue; const f = r.t / r.max, rad = 4 + easeOut(f) * 34; ctx.fillStyle = f < 0.5 ? C.white : C.gold;
    if (f > 0.75 && ((r.t * 30) | 0) % 2) continue;
    const n = Math.max(16, Math.round(rad * 3));
    for (let a = 0; a < n; a++) { const an = a / n * Math.PI * 2; ctx.fillRect(X(r.x + Math.cos(an) * rad), Y(r.y + Math.sin(an) * rad * 0.45), 1, 1); }
  }
  /* particles */
  for (const p of parts) {
    const f = p.t / p.life, x = X(p.x), y = Y(p.y);
    if (x < -4 || x > vw + 4) continue;
    if (p.kind === 'smoke') { ctx.globalAlpha = (1 - f) * 0.55; ctx.fillStyle = night > 0.4 ? C.s2 : C.s0; const s = 1 + Math.round(f * 3); ctx.fillRect(x, y, s, s); continue; }
    if (f > 0.7 && ((p.t * 24) | 0) % 2) continue;
    ctx.globalAlpha = 1; ctx.fillStyle = p.col;
    if (p.kind === 'spark') { ctx.fillRect(x - 1, y, 3, 1); ctx.fillRect(x, y - 1, 1, 3); }
    else if (p.kind === 'rocket') { ctx.fillRect(x, y, 1, 2); ctx.globalAlpha = 0.5; ctx.fillRect(x, y + 2, 1, 2); }
    else ctx.fillRect(x, y, p.sz, p.sz);
  }
  ctx.globalAlpha = 1;
  for (const fl of floats) {
    const f = fl.t / fl.max; if (f > 0.75 && ((fl.t * 20) | 0) % 2) continue;
    const s = fl.text, x = X(fl.x) - (tinyW(s) >> 1), y = Y(fl.y) - Math.round(easeOut(Math.min(1, f * 1.4)) * 14);
    tinyOut(ctx, s, x, y, fl.col, 1);
  }
  /* iris on first load */
  if (irisT < 1) {
    const di = Math.round(av.d), ox = X(PX[di]), oy = Y(PY[di]) - 10, R = easeOut(irisT) * (Math.hypot(Math.max(ox, vw - ox), Math.max(oy, vh - oy)) + 4);
    ctx.fillStyle = C.ink;
    for (let y = 0; y < vh; y++) { const dy = y - oy; if (Math.abs(dy) >= R) { ctx.fillRect(0, y, vw, 1); continue; } const hw = Math.round(Math.sqrt(R * R - dy * dy)); ctx.fillRect(0, y, Math.max(0, ox - hw), 1); ctx.fillRect(ox + hw, y, vw, 1); }
  }
  /* portrait */
  if (dlg.i >= 0) {
    faceCtx.clearRect(0, 0, 20, 20);
    if (dlg.i === N - 1) faceCtx.drawImage(SPR.faceYou, 0, 0);
    else faceCtx.drawImage(SPR.face[dlg.typing && ((time * 12) | 0) % 2 ? 1 : 0][!reduced && time % 3.4 < 0.14 ? 1 : 0], 0, 0);
  }
  /* chest hit targets */
  for (const c of CHESTS) {
    const x = (c.x - cx) * k, y = (GT + c.y - 16) * k, w = 18 * k, show = x > -w && x < stageW && y > 0 && y < stageH && state === 'play';
    if (c.btn.hidden === show) c.btn.hidden = !show;
    if (show) { c.btn.style.width = w + 'px'; c.btn.style.height = w + 'px'; c.btn.style.transform = 'translate(' + Math.round(x - k) + 'px,' + Math.round(y) + 'px)'; }
  }
}
function strip(set, wts, f, y) {
  const w = set[0].width; let off = -((camX * f) % w); if (off > 0) off -= w; off = Math.round(off);
  for (const [v, a] of wts) { if (a <= 0) continue; ctx.globalAlpha = a; for (let x = off; x < vw; x += w) ctx.drawImage(set[v], x, Math.round(y)); }
  ctx.globalAlpha = 1;
}
function flag(g, x, y, h, col, tm, label) {
  g.fillRect(x, y, 1, h); g.fillStyle = C.gold3; g.fillRect(x, y - 1, 1, 1);
  const fr = ((tm * 5 + x * 0.13) | 0) % 2, w = label ? 9 : 6, hh = label ? 7 : 4;
  g.fillStyle = C.ink; g.fillRect(x + 1, y - 1 + fr, w + 1, hh + 2);
  g.fillStyle = col; g.fillRect(x + 1, y + fr, w, hh); g.fillRect(x + 1, y, w - 2, 1);
  if (label) { if (label === '*') star5(g, x + 3, y + 1 + fr, C.ink); else tiny(g, label, x + 1 + ((w - tinyW(label)) >> 1), y + 1 + fr, C.ink); }
}

/* ---------------- loop ---------------- */
let ready = false;
function kick() { if (ready && !raf && inView && !D.hidden) { last = 0; raf = requestAnimationFrame(loop); } }
function loop(now) {
  raf = 0;
  if (!inView || D.hidden) return;
  const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
  update(dt); last = now; render();
  raf = requestAnimationFrame(loop);
}

/* ---------------- boot ---------------- */
let bootT = 0;
function boot() {
  bootT = performance.now();
  buildSprites();
  MTN = MTNV.map(mtnStrip); HIL = HILV.map(hilStrip);
  buildTerrain();
  const R = rng(3);
  CLOUDS = []; for (let i = 0; i < 7; i++) CLOUDS.push({ s: i % 3, x: R() * 1400, yr: 0.08 + R() * 0.5, v: 2 + R() * 4 });
  BIRDS = []; for (let i = 0; i < 4; i++) BIRDS.push({ x: R() * 500, yr: 0.2 + R() * 0.35, v: 10 + R() * 8, p: R() * 6 });
  FG = []; for (let x = 0; x < WW * 1.3 + 400; x += 14 + ((R() * 30) | 0)) FG.push({ x, b: biomeAt(clamp(x / 1.3, 0, WW - 1), 50), v: (R() * 3) | 0, dy: (R() * 6) | 0 });
  sizeAll(true);
  ready = true;
  LV.forEach((L, i) => { if (slots[i]) drawIcon(slots[i].querySelector('canvas'), L.chest.icon); });
  hudLevel(0); hudXP(); xpMeter.classList.remove('gain');
  const q = new URLSearchParams(W.location.search), lv = parseInt(q.get('level') || '', 10);
  if (lv >= 1 && lv <= N) {
    state = 'play'; starting = true; titleEl.hidden = true; delete stage.dataset.title; irisT = 1;
    W.scrollTo(0, Math.round(levelY(lv - 1)));
    teleport = true;
  } else if (W.scrollY > walkTop + 8) {
    state = 'play'; starting = true; titleEl.hidden = true; delete stage.dataset.title; irisT = 1; teleport = true;
  }
  camX = clamp(PX[Math.round(av.d)] - vw * (state === 'title' && stageW >= 900 && stageW > stageH * 1.2 ? 0.66 : 0.42), 0, WW - vw);
  fetch('../data/codechef.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).then(j => {
    if (!j) return;
    if (+j.rating) CC.rating = +j.rating; if (+j.highestRating) CC.highestRating = +j.highestRating; if (+j.stars) CC.stars = clamp(+j.stars, 1, 7);
    D.querySelectorAll('[data-cc]').forEach(el => {
      const kk = el.dataset.cc, v = kk === 'contest' ? (j.lastContest && j.lastContest.name) : j[kk];
      if (v != null && v !== '') el.textContent = String(v);
    });
    LV.forEach(L => { L.pages = readPages(L.el); });
    if (dlg.i >= 0 && !dlg.typing) { dlg.text = LV[dlg.i].pages[dlg.page].text; renderType(); }
  }).catch(() => {});
  kick();
}
boot();
})();
