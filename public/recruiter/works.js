/* Recruiter view, Room I: six moving-image works. Each canvas dramatises its project's
   real mechanism in off-white paint on a monochrome ground; the red dot appears only for
   the exceptional event. Every piece is a pure function of time, so a reduced-motion
   visitor gets one composed still frame and a hidden tab costs nothing.
   No JS: the painted figure in the HTML stays as the work. */
(() => {
  'use strict';
  const d = document;
  const frames = [...d.querySelectorAll('.canvas[data-piece]')];
  if (!frames.length || !window.HTMLCanvasElement) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ── paint and small helpers ─────────────────────────────────────────────── */
  const RED = '#d65a42';
  const P = (a) => `rgba(238,226,202,${a < 0 ? 0 : a > 1 ? 1 : a})`;
  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const seg = (t, a, b) => clamp01((t - a) / (b - a));
  const lerp = (a, b, k) => a + (b - a) * k;
  const out3 = (k) => 1 - (1 - k) ** 3;
  const inOut = (k) => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2);
  const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const fade = (t, a, b, c, e) => Math.min(seg(t, a, b), 1 - seg(t, c, e)); // in over [a,b], out over [c,e]

  function line(c, x1, y1, x2, y2, a, wd = 1) {
    c.strokeStyle = P(a); c.lineWidth = wd;
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
  }
  function dot(c, x, y, r, fill) {
    c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill();
  }
  function ring(c, x, y, r, stroke, wd = 1) {
    c.strokeStyle = stroke; c.lineWidth = wd; c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.stroke();
  }
  function label(c, str, x, y, s, a, align = 'left') {
    c.font = `600 ${Math.max(8, 9 * s).toFixed(1)}px "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif`;
    if ('letterSpacing' in c) c.letterSpacing = '0.08em';
    c.textAlign = align; c.textBaseline = 'middle'; c.fillStyle = P(a);
    c.fillText(str, x, y);
  }
  // partial polyline: draw the first k (0..1) of a list of points
  function trace(c, pts, k, a, wd = 1) {
    if (k <= 0 || pts.length < 2) return;
    const n = (pts.length - 1) * k;
    c.strokeStyle = P(a); c.lineWidth = wd; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i <= Math.floor(n); i++) c.lineTo(pts[i][0], pts[i][1]);
    const f = n - Math.floor(n), i = Math.floor(n);
    if (f > 0 && pts[i + 1]) c.lineTo(lerp(pts[i][0], pts[i + 1][0], f), lerp(pts[i][1], pts[i + 1][1], f));
    c.stroke();
  }
  // a rectangle outline drawn progressively around its perimeter
  function traceRect(c, x, y, w, h, k, a, wd = 1) {
    trace(c, [[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]], k, a, wd);
  }
  function bez(p0, p1, p2, p3, n = 28) {
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      pts.push([
        u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
        u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1],
      ]);
    }
    return pts;
  }

  /* ── MARI: transactions settle into a risk × uncertainty field ───────────── */
  function mari(c, w, h, t, s) {
    const L = w * 0.16, R = w * 0.9, T = h * 0.11, B = h * 0.68;
    const X = (r) => L + r * (R - L), Y = (u) => B - u * (B - T);
    c.lineWidth = 1; c.strokeStyle = P(0.13); c.strokeRect(L + 0.5, T + 0.5, R - L, B - T);
    line(c, L, Y(0.5), R, Y(0.5), 0.13);
    line(c, X(0.42), Y(0), X(0.42), Y(0.5), 0.1);
    line(c, X(0.78), Y(0), X(0.78), Y(0.5), 0.1);
    line(c, X(0.72), Y(0.5), X(0.72), Y(1), 0.1);
    const ac = [X(0.36), Y(0.75)], ar = Math.min(w * 0.09, (B - T) * 0.2);
    ring(c, ac[0], ac[1], ar, P(0.22));
    const ly = (u) => Y(u) - 8 * s;
    label(c, 'APPROVE', X(0.02), Y(0.06), s, 0.34);
    label(c, 'STEP-UP', X(0.45), Y(0.06), s, 0.34);
    label(c, 'DECLINE', X(0.8), Y(0.06), s, 0.34);
    label(c, 'ESCALATE', X(0.75), ly(0.92), s, 0.34);
    label(c, 'ABSTAIN', ac[0], ac[1] + ar + 10 * s, s, 0.4, 'center');

    const SP = 0.17, travel = 1.35, r0 = 1.6 * s;
    const k1 = Math.floor(t / SP), k0 = k1 - Math.ceil(7.2 / SP);
    for (let k = k0; k <= k1; k++) {
      const age = t - k * SP;
      if (age < 0) continue;
      const hk = hash(k), ha = hash(k + 0.31), hb = hash(k + 0.77);
      const type = hk < 0.016 ? 'decline' : hk < 0.1 ? 'abstain' : hk < 0.2 ? 'step' : hk < 0.25 ? 'esc' : 'ok';
      let tr, tu;
      if (type === 'decline') { tr = 0.83 + 0.13 * ha; tu = 0.08 + 0.32 * hb; }
      else if (type === 'step') { tr = 0.46 + 0.28 * ha; tu = 0.06 + 0.38 * hb; }
      else if (type === 'esc') { tr = 0.76 + 0.2 * ha; tu = 0.58 + 0.34 * hb; }
      else if (type === 'ok') { tr = 0.03 + 0.35 * ha; tu = 0.05 + 0.38 * hb; }
      let tx, ty;
      if (type === 'abstain') {
        const ang = ha * 6.2832, rad = ar * 0.62 * Math.sqrt(hb);
        tx = ac[0] + Math.cos(ang) * rad; ty = ac[1] + Math.sin(ang) * rad;
      } else { tx = X(tr); ty = Y(tu); }
      const sx = -4, sy = ty + (hash(k + 0.5) - 0.5) * h * 0.35;
      const life = type === 'abstain' ? 7 : type === 'decline' ? 6 : 4.4;
      if (age > life) continue;
      const a = 0.88 * (1 - seg(age, life - 1.4, life));
      const m = out3(seg(age, 0, travel));
      let x = lerp(sx, tx, m), y = lerp(sy, ty, m) - Math.sin(m * Math.PI) * h * 0.03;
      if (type === 'abstain') {
        if (age > travel && age < 4.3) {
          const br = 1 + 0.25 * Math.sin((age - travel) * 3.2);
          ring(c, x, y, 4.2 * s * br, P(0.42 * a));
        }
        const cl = inOut(seg(age, 4.3, 5.3)); // a second opinion clears it
        if (cl > 0) {
          const cx = X(0.05 + 0.33 * hash(k + 0.9)), cy = Y(0.06 + 0.36 * hash(k + 0.13));
          if (cl < 1) line(c, tx, ty, x, y, 0.16 * a);
          x = lerp(tx, cx, cl); y = lerp(ty, cy, cl);
        }
        dot(c, x, y, r0, P(a));
      } else if (type === 'decline') {
        const hit = age > travel;
        if (hit) {
          const e = seg(age, travel, travel + 1.1);
          if (e < 1) ring(c, x, y, lerp(3, 17, out3(e)) * s, `rgba(216,30,30,${0.85 * (1 - e)})`);
        }
        dot(c, x, y, r0 * (hit ? 1.5 : 1), hit ? `rgba(216,30,30,${a})` : P(a));
      } else {
        dot(c, x, y, r0, P(a * (type === 'ok' ? 0.85 : 1)));
      }
    }
  }

  /* ── LedgerSwitch: three PSP lines feeding a ledger that always balances ─── */
  function ledger(c, w, h, t, s) {
    const x0 = w * 0.1, x1 = w * 0.5, ys = [h * 0.22, h * 0.36, h * 0.5];
    const dx = w * 0.66, cx = w * 0.79, colW = w * 0.075, gapX = w * 0.02;
    const base = h * 0.7, top = h * 0.13, inX = dx + colW + gapX / 2;
    const CY = 14;
    const down = (tt) => { const cc = Math.floor(tt / CY), q = tt - cc * CY; return q > 5 && q < 10.5 ? ((cc % 3) + 3) % 3 : -1; };
    const nowDown = down(t);
    const SP = 0.34, travel = 2.5, M = 46, gap = (base - top) / M;
    const arrived = Math.max(0, Math.floor((t - travel) / SP) + 1);
    const level = arrived % M;
    const levelY = base - level * gap;

    for (let i = 0; i < 3; i++) {
      const bad = nowDown === i;
      if (bad) c.setLineDash([3 * s, 5 * s]);
      line(c, x0, ys[i], x1, ys[i], bad ? 0.22 : 0.3);
      c.setLineDash([]);
      trace(c, bez([x1, ys[i]], [x1 + w * 0.08, ys[i]], [inX, top - h * 0.06], [inX, top - 2]), 1, bad ? 0.06 : 0.14);
      label(c, `PSP ${'ABC'[i]}`, x0, ys[i] - 9 * s, s, bad ? 0.3 : 0.38);
      if (bad) dot(c, x0 - 9 * s, ys[i], 2.8 * s, RED);
    }
    // the ledger: debit and credit rise together, one tick per posted payment
    line(c, dx - 4 * s, base + 0.5, cx + colW + 4 * s, base + 0.5, 0.4);
    line(c, inX, top, inX, base, 0.1);
    for (let j = 1; j <= level; j++) {
      const y = base - j * gap + 0.5, a = j === level ? 0.95 : 0.5;
      line(c, dx, y, dx + colW, y, a);
      line(c, cx, y, cx + colW, y, a);
    }
    if (level) line(c, dx - 4 * s, levelY + 0.5, cx + colW + 4 * s, levelY + 0.5, 0.16);
    label(c, 'DR', dx + colW / 2, base + 11 * s, s, 0.4, 'center');
    label(c, 'CR', cx + colW / 2, base + 11 * s, s, 0.4, 'center');

    const k1 = Math.floor(t / SP), k0 = k1 - Math.ceil(travel / SP) - 1;
    for (let k = k0; k <= k1; k++) {
      const age = t - k * SP;
      if (age < 0 || age > travel) continue;
      const bad = down(k * SP);
      let li = Math.floor(hash(k) * 3);
      if (li === bad) li = (li + 1 + Math.floor(hash(k + 0.3) * 2)) % 3;
      const ph = age / travel;
      let x, y;
      if (ph < 0.64) { x = lerp(x0, x1, ph / 0.64); y = ys[li]; }
      else {
        const q = (ph - 0.64) / 0.36;
        const pts = bez([x1, ys[li]], [x1 + w * 0.08, ys[li]], [inX, top - h * 0.06], [inX, levelY - 3], 12);
        const n = q * 12, i = Math.min(11, Math.floor(n)), f = n - i;
        x = lerp(pts[i][0], pts[i + 1][0], f); y = lerp(pts[i][1], pts[i + 1][1], f);
      }
      dot(c, x, y, 1.7 * s, P(0.9 * (1 - seg(ph, 0.92, 1))));
    }
  }

  /* ── LegalIQ: two retrievers, one ranked column, an answer with citations ── */
  const LQ_LINES = 14;
  function legal(c, w, h, t, s) {
    const PER = 11.5, cyc = Math.floor(t / PER), ct = t - cyc * PER;
    const g = 1 - seg(ct, 10.6, 11.5);
    const px = w * 0.1, py = h * 0.13, lh = h * 0.04;
    const len = (i) => w * (i % 5 === 4 ? 0.12 + 0.08 * hash(i + 3) : 0.22 + 0.16 * hash(i + 3));
    const ly = (i) => py + i * lh + (i > 4 ? lh * 0.5 : 0) + (i > 9 ? lh * 0.5 : 0);
    const sh = (cyc % 3) * 1;
    const D = [1, 5, 8, 11].map((v) => (v + sh) % LQ_LINES), S = [5, 6, 11, 13].map((v) => (v + sh) % LQ_LINES);
    const hitX = (i) => px + len(i) * (0.3 + 0.55 * hash(i + 9));
    const bandY = lerp(py - lh, ly(LQ_LINES - 1) + lh, seg(ct, 0.3, 3.2));
    const beamX = lerp(px - 6, px + w * 0.4, seg(ct, 0.5, 3.2));
    const scanning = ct > 0.3 && ct < 3.3;
    if (scanning) {
      c.fillStyle = P(0.05); c.fillRect(px - 8 * s, bandY - lh * 0.8, w * 0.42, lh * 1.6);
      line(c, beamX, py - lh, beamX, ly(LQ_LINES - 1) + lh, 0.3);
    }
    for (let i = 0; i < LQ_LINES; i++) {
      const y = ly(i);
      const dLit = D.includes(i) && bandY > y;
      const sLit = S.includes(i) && beamX > hitX(i);
      line(c, px, y, px + len(i), y, (dLit ? 0.78 : 0.2) * g, dLit ? 1.5 : 1);
      if (sLit) dot(c, hitX(i), y, 2.1 * s, P(0.92 * g));
    }
    label(c, 'DENSE', px, py - lh * 1.3, s, 0.34 * g);
    label(c, 'SPARSE', px + w * 0.11, py - lh * 1.3, s, 0.34 * g);

    // reciprocal-rank fusion: overlap first, then alternate
    const both = D.filter((i) => S.includes(i));
    const rank = [...both, ...D.filter((i) => !both.includes(i)).slice(0, 2), ...S.filter((i) => !both.includes(i)).slice(0, 1)];
    const colX = w * 0.6, colY = (j) => h * 0.17 + j * h * 0.06;
    label(c, 'FUSED', colX, h * 0.17 - lh * 1.3, s, 0.34 * seg(ct, 3.2, 3.8) * g);
    rank.forEach((i, j) => {
      const k = inOut(seg(ct, 3.3 + j * 0.16, 4.6 + j * 0.16));
      if (k <= 0) return;
      const tx = colX, ty = colY(j), L = w * (0.27 - j * 0.035);
      const draw = (sx, sy) => line(c, lerp(sx, tx, k), lerp(sy, ty, k), lerp(sx, tx, k) + lerp(w * 0.08, L, k), lerp(sy, ty, k), 0.8 * g);
      if (both.includes(i) && k < 1) { draw(px, ly(i)); draw(hitX(i), ly(i)); } else draw(px, ly(i));
      if (k === 1) dot(c, tx - 7 * s, ty, 1.6 * s, P(0.6 * g));
    });

    // the answer, its citations, and the claim it cannot support
    const ay = h * 0.6, claims = [[0.6, 0.69], [0.71, 0.8], [0.82, 0.9]];
    const dk = seg(ct, 5, 6.2);
    claims.forEach(([a, b], j) => {
      const k = clamp01((dk * 3 - j));
      if (k <= 0) return;
      const struck = j === 2 && ct > 7.9;
      if (struck) c.setLineDash([2 * s, 3 * s]);
      line(c, w * a, ay, w * lerp(a, b, k), ay, (struck ? 0.32 : 0.92) * g, 1.5);
      c.setLineDash([]);
    });
    label(c, 'ANSWER', w * 0.6, ay - lh * 1.1, s, 0.34 * seg(ct, 5, 5.5) * g);
    [0, 1].forEach((j) => {
      const src = rank[j];
      const sx = w * ((claims[j][0] + claims[j][1]) / 2);
      const pts = bez([sx, ay + 2], [sx, ay + h * 0.16], [px + len(src) + w * 0.14, ly(src)], [px + len(src) + 3, ly(src)]);
      trace(c, pts, inOut(seg(ct, 6.3 + j * 0.4, 7.6 + j * 0.4)), 0.42 * g);
    });
    if (ct > 7.9) {
      const e = seg(ct, 7.9, 8.4);
      dot(c, w * 0.86, ay - 9 * s, 2.8 * s * out3(e), `rgba(216,30,30,${g})`);
      line(c, w * 0.82, ay + 5 * s, w * 0.9, ay - 5 * s, 0.55 * g * e);
    }
  }

  /* ── Vivek: a token stream, attention arcs, a gathered and flagged phrase ── */
  let vvCache = null;
  function vivekTape(s) {
    if (vvCache && vvCache.s === s) return vvCache;
    const N = 44, pos = [], wid = [];
    let p = 0;
    for (let k = 0; k < N; k++) { const wk = (6 + 22 * hash(k + 1.7)) * s; pos.push(p); wid.push(wk); p += wk + 6 * s; }
    vvCache = { s, N, pos, wid, total: p };
    return vvCache;
  }
  function vivek(c, w, h, t, s) {
    const tape = vivekTape(s), y = h * 0.42, bh = 5 * s, v = w / 15;
    const off = (v * t) % tape.total;
    const edge = (x) => clamp01(x / (w * 0.12)) * clamp01((w - x) / (w * 0.12));
    const xs = [];
    for (let k = 0; k < tape.N; k++) {
      let x = tape.pos[k] + off;
      if (x > w + 40) x -= tape.total;
      xs.push(x);
    }
    const cxOf = (k) => xs[k] + tape.wid[k] / 2;
    // phrases of three tokens; one of the four on the tape is flagged
    const phraseAt = (k) => k % 11 === 3;
    const flagged = (k) => k === 25;
    // attention arcs
    for (let k = 0; k < tape.N; k++) {
      if (hash(k + 0.7) > 0.36) continue;
      const j = k + 1 + Math.floor(hash(k + 0.9) * 4);
      if (j >= tape.N) continue;
      const a = cxOf(k), b = cxOf(j);
      if (b < a || b - a > w * 0.5) continue;
      const al = 0.22 * Math.min(edge(a), edge(b));
      if (al <= 0.01) continue;
      c.strokeStyle = P(al); c.lineWidth = 1; c.beginPath();
      c.ellipse((a + b) / 2, y - bh, (b - a) / 2, (b - a) * 0.42, 0, Math.PI, 0); c.stroke();
    }
    for (let k = 0; k < tape.N; k++) {
      let lift = 0, bright = 0;
      for (let q = k - 2; q <= k; q++) {
        if (q >= 0 && phraseAt(q)) {
          const mid = (xs[q] + xs[q + 2] + tape.wid[q + 2]) / 2;
          const g = clamp01(1 - Math.abs(mid - w * 0.55) / (w * 0.3));
          lift = Math.max(lift, inOut(g)); bright = Math.max(bright, g);
        }
      }
      const x = xs[k], a = edge(x + tape.wid[k] / 2);
      if (a <= 0) continue;
      c.fillStyle = P((0.5 + 0.45 * bright) * a);
      c.beginPath();
      if (c.roundRect) c.roundRect(x, y - bh / 2 - lift * 5 * s, tape.wid[k], bh, bh / 2); else c.rect(x, y - bh / 2 - lift * 5 * s, tape.wid[k], bh);
      c.fill();
    }
    for (let k = 0; k < tape.N - 2; k++) {
      if (!phraseAt(k)) continue;
      const x1 = xs[k], x2 = xs[k + 2] + tape.wid[k + 2], mid = (x1 + x2) / 2;
      if (x2 < x1) continue;
      const g = clamp01(1 - Math.abs(mid - w * 0.55) / (w * 0.3));
      if (g <= 0.02) continue;
      const by = y + 10 * s, a = 0.75 * g;
      line(c, x1, by - 3 * s, x1, by, a); line(c, x1, by, x2, by, a); line(c, x2, by, x2, by - 3 * s, a);
      line(c, mid, by, mid, by + 16 * s * g, a * 0.8);
      const fl = flagged(k);
      label(c, fl ? 'FLAGGED' : 'CONTEXT', mid, by + 24 * s, s, (fl ? 0.85 : 0.55) * g, 'center');
      if (fl) dot(c, mid, y - 16 * s, 2.9 * s * g, `rgba(216,30,30,${g})`);
    }
  }

  /* ── CryptoFlow: three modalities encrypted, bound by one thread, sealed ─── */
  const CF_PER = 13;
  function cfPlain(b, i, j) {
    if (b === 0) { const r = Math.hypot(i - 2.5, j - 2.5); return r > 1 && r < 2.7; }
    if (b === 1) return j % 2 === 0 && i < 6 - ((j * 3) % 4) * 0.7;
    return (i === 0 || i === 3) || j % 2 === 1;
  }
  function crypto(c, w, h, t, s) {
    const cyc = Math.floor(t / CF_PER), ct = t - cyc * CF_PER;
    const g = 1 - seg(ct, 12.3, 13);
    const b = w * 0.155, cy = h * 0.38, cell = b / 6;
    const pitchOpen = w * 0.21, pitchSealed = b + 6 * s;
    const sealK = inOut(seg(ct, 4.9, 6));
    const pitch = lerp(pitchOpen, pitchSealed, sealK);
    const cxs = [w * 0.53 - pitch, w * 0.53, w * 0.53 + pitch];
    // attack timeline on the middle block
    const out1 = inOut(seg(ct, 7.6, 8.3)) - inOut(seg(ct, 10, 10.8));
    const foreignIn = inOut(seg(ct, 7.8, 8.5)) - inOut(seg(ct, 9.3, 10));
    const snapped = ct > 8.3 && ct < 10.8;
    const quant = Math.floor(t * 9);

    const drawBlock = (bi, x, y, alpha, foreign) => {
      const x0 = x - b / 2, y0 = y - b / 2;
      c.lineWidth = 1; c.strokeStyle = P(0.28 * alpha); c.strokeRect(x0 + 0.5, y0 + 0.5, b, b);
      for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) {
        const idx = j * 6 + i;
        let on;
        if (foreign) on = hash(idx * 3.1 + 99) > 0.5;
        else {
          const shown = ct > (idx / 36) * 1.6;
          if (!shown) continue;
          const sStart = 1.8 + (idx / 36) * 1.2;
          if (ct < sStart) on = cfPlain(bi, i, j);
          else if (ct < sStart + 0.55) on = hash(idx + bi * 37 + quant * 1.3) > 0.5;
          else on = hash(idx + bi * 37 + cyc * 7.7) > 0.5;
        }
        if (!on) continue;
        c.fillStyle = P((foreign ? 0.5 : 0.7) * alpha);
        c.fillRect(x0 + i * cell + cell * 0.22, y0 + j * cell + cell * 0.22, cell * 0.56, cell * 0.56);
      }
    };
    drawBlock(0, cxs[0], cy, g);
    drawBlock(1, cxs[1], cy + out1 * b * 1.5, g * (1 - out1 * 0.85));
    drawBlock(2, cxs[2], cy, g);
    if (foreignIn > 0) drawBlock(1, cxs[1], cy + (1 - foreignIn) * b * 1.5, g * foreignIn, true);

    const names = ['IMAGING', 'REPORT', 'RECORD'];
    const na = 0.4 * (1 - sealK) * g;
    if (na > 0.01) names.forEach((n, i) => label(c, n, cxs[i], cy + b / 2 + 12 * s, s, na, 'center'));

    // the binding thread
    const xa = cxs[0] - b * 0.75, xb = cxs[2] + b * 0.75, N = 60;
    const pts = [];
    for (let i = 0; i <= N; i++) { const x = lerp(xa, xb, i / N); pts.push([x, cy + Math.sin((x - xa) / (b * 0.32)) * b * 0.2]); }
    const tk = seg(ct, 3.5, 4.8);
    if (!snapped) trace(c, pts, tk, 0.85 * g, 1.2);
    else {
      const e = out3(seg(ct, 8.3, 8.8)) * (1 - inOut(seg(ct, 10.2, 10.8)));
      const cut = N / 2, gapN = Math.round(e * 9);
      trace(c, pts.slice(0, Math.max(2, cut - gapN)), 1, 0.85 * g, 1.2);
      trace(c, pts.slice(Math.min(N - 1, cut + gapN)), 1, 0.85 * g, 1.2);
      dot(c, cxs[1], cy - b * 0.72, 3 * s * out3(seg(ct, 8.3, 8.6)) * (1 - seg(ct, 10.4, 10.8)), RED);
    }
    // the sealed bundle
    const bk = seg(ct, 5.6, 6.6);
    if (bk > 0) {
      const rejected = ct > 8.4 && ct < 10.4;
      if (rejected) c.setLineDash([3 * s, 4 * s]);
      traceRect(c, cxs[0] - b / 2 - 10 * s, cy - b / 2 - 14 * s, cxs[2] - cxs[0] + b + 20 * s, b + 28 * s, bk, (rejected ? 0.4 : 0.6) * g);
      c.setLineDash([]);
      const word = rejected ? 'REJECTED' : 'SEALED';
      const la = (rejected ? 0.8 : 0.5) * seg(ct, 6.4, 6.9) * g * (ct > 8.3 && ct < 8.5 ? 0 : 1);
      label(c, word, cxs[0] - b / 2 - 10 * s, cy + b / 2 + 26 * s, s, la);
    }
  }

  /* ── SatyaLabel: a label scanned, each mandated field boxed and ticked ───── */
  const SL_FIELDS = ['COMMODITY', 'NET QTY', 'MRP', 'MFG DATE', 'MANUFACTURER', 'ORIGIN', 'CONSUMER CARE'];
  function satya(c, w, h, t, s) {
    const PER = 10, cyc = Math.floor(t / PER), ct = t - cyc * PER;
    const g = 1 - seg(ct, 9.2, 10);
    const lx = w * 0.44, rx = w * 0.88, ty = h * 0.1, by = h * 0.72;
    c.lineWidth = 1; c.strokeStyle = P(0.35 * g); c.strokeRect(lx + 0.5, ty + 0.5, rx - lx, by - ty);
    line(c, lx + w * 0.04, ty + h * 0.06, lx + w * 0.3, ty + h * 0.06, 0.85 * g, 2);
    const missing = [2, 5, 3][((cyc % 3) + 3) % 3];
    const fy = (i) => ty + h * 0.15 + i * h * 0.075;
    const flen = (i) => w * (0.14 + 0.2 * hash(i + 4.4));
    const scanY = lerp(ty - 4, by + 4, seg(ct, 0.3, 5.2));
    const passT = (y) => 0.3 + 4.9 * (y - ty + 4) / (by - ty + 8);
    for (let i = 0; i < SL_FIELDS.length; i++) {
      const y = fy(i), fx = lx + w * 0.04, L = flen(i);
      if (i !== missing) line(c, fx, y, fx + L, y, 0.62 * g);
      const tp = passT(y);
      const bk = seg(ct, tp, tp + 0.35);
      const bw = (i === missing ? w * 0.22 : L) + 8 * s;
      traceRect(c, fx - 4 * s, y - 6 * s, bw, 12 * s, bk, (i === missing ? 0.5 : 0.42) * g);
      const nk = seg(ct, tp + 0.1, tp + 0.5);
      label(c, SL_FIELDS[i], w * 0.38, y, s, (i === missing ? 0.85 : 0.5) * nk * g, 'right');
      if (nk > 0) line(c, w * 0.39, y, fx - 6 * s, y, 0.14 * nk * g);
      const mk = seg(ct, tp + 0.35, tp + 0.6);
      const mx = fx - 4 * s + bw + 9 * s;
      if (mk <= 0) continue;
      if (i === missing) dot(c, mx + 3 * s, y, 3 * s * out3(mk), `rgba(216,30,30,${g})`);
      else trace(c, [[mx, y], [mx + 2.5 * s, y + 3 * s], [mx + 7 * s, y - 3.5 * s]], mk, 0.85 * g, 1.2);
    }
    if (ct > 0.3 && ct < 5.5) {
      c.fillStyle = P(0.05); c.fillRect(lx, scanY - 12 * s, rx - lx, 12 * s);
      line(c, lx - 6 * s, scanY, rx + 6 * s, scanY, 0.6);
    }
  }

  const PIECES = {
    mari: { draw: mari, still: 0 },
    ledgerswitch: { draw: ledger, still: 7.4 },
    legaliq: { draw: legal, still: 8.8 },
    vivek: { draw: vivek, still: 0 },
    cryptoflow: { draw: crypto, still: 9 },
    satyalabel: { draw: satya, still: 7 },
  };
  // MARI's still: a moment where a DECLINE has just landed and abstentions are waiting.
  for (let k = 40; k < 4000; k++) if (hash(k) < 0.016) { PIECES.mari.still = k * 0.17 + 2.2; break; }
  // Vivek's still: the flagged phrase centred on the wall.
  (() => { const tp = vivekTape(1); const v = 520 / 15; const want = 520 * 0.55 - (tp.pos[25] + tp.pos[27] + tp.wid[27]) / 2; PIECES.vivek.still = (((want % tp.total) + tp.total) % tp.total) / v; })();

  /* ── one shared loop over the works in view ──────────────────────────────── */
  const items = [];
  frames.forEach((frame) => {
    const piece = PIECES[frame.dataset.piece];
    if (!piece) return;
    const cv = d.createElement('canvas');
    cv.className = 'mv';
    cv.setAttribute('aria-hidden', 'true');
    frame.prepend(cv);
    frame.classList.add('is-moving');
    items.push({ frame, cv, ctx: cv.getContext('2d'), piece, w: 0, h: 0, s: 1, visible: false, phase: hash(items.length + 2) * 20 });
  });

  function size(it) {
    const r = it.frame.getBoundingClientRect();
    const w = it.frame.clientWidth || r.width, h = it.frame.clientHeight || r.height;
    if (!w || !h) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    it.cv.width = Math.round(w * dpr); it.cv.height = Math.round(h * dpr);
    it.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    it.w = w; it.h = h; it.s = w / 520;
  }
  function render(it, t) {
    if (!it.w) return;
    it.ctx.clearRect(0, 0, it.w, it.h);
    it.piece.draw(it.ctx, it.w, it.h, t, it.s);
  }
  const still = (it) => render(it, it.piece.still);

  let raf = 0;
  const t0 = performance.now();
  function frame(now) {
    raf = 0;
    if (d.hidden || reduce.matches) return;
    const t = (now - t0) / 1000;
    let any = false;
    for (const it of items) if (it.visible) { render(it, t + it.phase); any = true; }
    if (any) raf = requestAnimationFrame(frame);
  }
  const start = () => { if (!raf && !d.hidden && !reduce.matches) raf = requestAnimationFrame(frame); };

  const ro = 'ResizeObserver' in window ? new ResizeObserver((entries) => {
    entries.forEach((en) => {
      const it = items.find((i) => i.frame === en.target);
      if (!it) return;
      size(it);
      if (reduce.matches || !it.visible) still(it);
    });
    start();
  }) : null;
  items.forEach((it) => { size(it); still(it); if (ro) ro.observe(it.frame); });

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { const it = items.find((i) => i.frame === en.target); if (it) it.visible = en.isIntersecting; });
      start();
    }, { rootMargin: '80px' });
    items.forEach((it) => io.observe(it.frame));
  } else {
    items.forEach((it) => { it.visible = true; });
    start();
  }
  d.addEventListener('visibilitychange', start);
  if (reduce.addEventListener) reduce.addEventListener('change', () => { items.forEach(still); start(); });
  // Fonts arrive after first paint; repaint stills so their small labels use Hanken Grotesk.
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(() => items.forEach((it) => { if (reduce.matches || !it.visible) still(it); }));
})();
