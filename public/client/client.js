/* Client view: "DEVANSH build kit".
   Every drawing on this page is generated from one isometric model below
   (2px ink line art, one yellow marker colour). Vanilla JS + GSAP 3.12.5. */
(function () {
  'use strict';

  try { localStorage.setItem('dk-persona', 'client'); } catch (e) { /* storage blocked */ }

  var root = document.documentElement;
  root.classList.add('js');
  var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var G = window.gsap || null;
  var ST = window.ScrollTrigger || null;
  if (G && ST) G.registerPlugin(ST);
  if (G) G.ticker.lagSmoothing(0); // one-shot sequences land on time even after a dropped frame
  var onFrame = function (fn) { if (window.requestAnimationFrame) requestAnimationFrame(function () { fn(); }); };
  var ANIM = !!G && !RM;
  if (RM) root.classList.add('rm');

  /* ------------------------------------------------------------------ */
  /* Isometric geometry                                                  */
  /* ------------------------------------------------------------------ */
  var U = 20, KX = Math.cos(Math.PI / 6) * U, KY = 0.5 * U;
  var COL = null; // collects projected points while a part is drawn (for bounding boxes)

  function pr(x, y, z) {
    var p = [(x - y) * KX, (x + y) * KY - z * U];
    if (COL) COL.push(p);
    return p;
  }
  function vec(d) { return [(d[0] - d[1]) * KX, (d[0] + d[1]) * KY - d[2] * U]; }
  function r1(v) { return Math.round(v * 10) / 10; }
  function join(a) { return a.map(function (p) { return r1(p[0]) + ' ' + r1(p[1]); }).join(' L'); }
  function closed(a) { return 'M' + join(a) + 'Z'; }
  function open(a) { return 'M' + join(a); }
  function P(cls, d) { return '<path class="' + cls + '" d="' + d + '"/>'; }

  function box(x0, x1, y0, y1, z0, z1) {
    return P('f ft', closed([pr(x0, y0, z1), pr(x1, y0, z1), pr(x1, y1, z1), pr(x0, y1, z1)])) +
      P('f fr', closed([pr(x1, y0, z1), pr(x1, y1, z1), pr(x1, y1, z0), pr(x1, y0, z0)])) +
      P('f fl', closed([pr(x0, y1, z1), pr(x1, y1, z1), pr(x1, y1, z0), pr(x0, y1, z0)]));
  }
  function onPlane(axis, k, a, b) {
    return axis === 'x' ? pr(k, a, b) : axis === 'y' ? pr(a, k, b) : pr(a, b, k);
  }
  function ringPts(c, axis, r, a0, a1, n) {
    var out = [];
    for (var i = 0; i <= n; i++) {
      var t = a0 + (a1 - a0) * i / n, u = r * Math.cos(t), v = r * Math.sin(t);
      out.push(axis === 'x' ? pr(c[0], c[1] + u, c[2] + v) : axis === 'y' ? pr(c[0] + u, c[1], c[2] + v) : pr(c[0] + u, c[1] + v, c[2]));
    }
    return out;
  }
  function ring(c, axis, r, cls) { return P(cls || 'f', closed(ringPts(c, axis, r, 0, Math.PI * 2, 36).slice(0, -1))); }
  function quad(axis, k, a0, a1, b0, b1, cls) {
    return P(cls || 'ln', closed([onPlane(axis, k, a0, b0), onPlane(axis, k, a1, b0), onPlane(axis, k, a1, b1), onPlane(axis, k, a0, b1)]));
  }
  function seg(a, b) { return P('ln', open([pr(a[0], a[1], a[2]), pr(b[0], b[1], b[2])])); }
  function cyl(cx, cy, r, z0, z1, bands) {
    var N = 48, T = [], B = [], i;
    for (i = 0; i < N; i++) {
      var t = i / N * Math.PI * 2;
      T.push(pr(cx + r * Math.cos(t), cy + r * Math.sin(t), z1));
      B.push(pr(cx + r * Math.cos(t), cy + r * Math.sin(t), z0));
    }
    var lo = 0, hi = 0;
    T.forEach(function (p, j) { if (p[0] < T[lo][0]) lo = j; if (p[0] > T[hi][0]) hi = j; });
    function walk(from, to, dir) { var o = [], j = from; for (;;) { o.push(j); if (j === to) break; j = (j + dir + N) % N; } return o; }
    var a = walk(lo, hi, 1), b = walk(lo, hi, -1);
    function avg(idx) { return idx.reduce(function (s, j) { return s + T[j][1]; }, 0) / idx.length; }
    var front = avg(a) > avg(b) ? a : b;
    var back = (front === a ? b : a).slice().reverse();
    var body = front.map(function (j) { return B[j]; }).concat(back.map(function (j) { return T[j]; }));
    var s = P('f fr', closed(body)) + P('f ft', closed(T));
    (bands || []).forEach(function (z) {
      s += P('ln', open(front.map(function (j) { var t = j / N * Math.PI * 2; return pr(cx + r * Math.cos(t), cy + r * Math.sin(t), z); })));
    });
    return s;
  }
  function tube(d, w) {
    return '<path class="tb-o" style="--tw:' + w + 'px" d="' + d + '"/><path class="tb-i" style="--tw:' + w + 'px" d="' + d + '"/>';
  }

  /* ------------------------------------------------------------------ */
  /* The product model: base + seven parts + step hardware               */
  /* ------------------------------------------------------------------ */
  var DOWELS = [[6.2, 2], [9.4, 3.2], [3.2, 7.15], [9.95, 7]];

  var PARTS = {
    base: {
      name: 'Base (your idea)', anchor: [6, 5, 0], ex: [-7, 5, 0], inv: [0, 0, 0],
      draw: function () {
        return box(0, 12, 0, 10, -0.7, 0) + DOWELS.map(function (d) { return ring([d[0], d[1], 0], 'z', 0.28, 'ln'); }).join('');
      }
    },
    dowels: {
      name: 'Fixings', anchor: [7, 5, 0.9], ex: [0, 0, 4], inv: [0, 0, 0],
      draw: function () { return DOWELS.map(function (d) { return cyl(d[0], d[1], 0.22, 0, 0.9); }).join(''); }
    },
    D: {
      name: 'Data pipeline', anchor: [2.6, 2.6, 3], ex: [-2, -3, 6], inv: [-3.4, -2.6, 2.4],
      draw: function () {
        return cyl(2.6, 2.6, 1.7, 0, 3, [1, 2]) + box(4.25, 5.1, 2.3, 2.9, 1.1, 1.6) +
          ring([2.6, 2.6, 3], 'z', 0.55, 'ln');
      }
    },
    A: {
      name: 'API module', anchor: [7.75, 2.5, 2.4], ex: [4, -3, 5], inv: [5.6, -4.4, -0.4],
      draw: function () {
        var s = box(5, 10.5, 0.8, 4.2, 0, 2.4);
        [1.7, 2.5, 3.3].forEach(function (y) { s += ring([10.5, y, 1.25], 'x', 0.3, 'ln'); });
        [0.75, 1.2, 1.65].forEach(function (z) { s += seg([5.7, 4.2, z], [8.6, 4.2, z]); });
        s += quad('y', 4.2, 9.1, 9.9, 0.7, 1.7, 'ln');
        return s;
      }
    },
    B: {
      name: 'ML module', anchor: [7.75, 2.5, 4.4], ex: [5, 0, 8], inv: [4.2, -3.6, 4.4],
      draw: function () {
        var s = box(5.4, 10.1, 1.2, 3.8, 2.4, 4.4);
        s += quad('z', 4.4, 6.4, 9.2, 2.0, 3.0, 'ln');
        s += quad('x', 10.1, 1.6, 2.0, 2.8, 3.5, 'ln') + quad('x', 10.1, 2.3, 2.7, 2.8, 4.0, 'ln') + quad('x', 10.1, 3.0, 3.4, 2.8, 3.3, 'ln');
        s += ring([6.6, 3.8, 3.4], 'y', 0.55, 'ln') + seg([6.6, 3.8, 3.4], [6.95, 3.8, 3.78]);
        s += ring([8.3, 3.8, 3.4], 'y', 0.55, 'ln') + seg([8.3, 3.8, 3.4], [7.92, 3.8, 3.72]);
        return s;
      }
    },
    C: {
      name: 'LLM / RAG module', anchor: [7.8, 2.5, 6.4], ex: [0, 0, 7], inv: [-0.6, -1.8, 9.4],
      draw: function () {
        var s = box(6.7, 8.9, 2.25, 2.75, 4.4, 6.4);
        [[5.95, 8.5], [5.55, 8.1], [5.15, 8.5], [4.75, 7.6]].forEach(function (l) { s += seg([7.1, 2.75, l[0]], [l[1], 2.75, l[0]]); });
        return s;
      }
    },
    F: {
      name: 'Web front-end', anchor: [3.2, 7.6, 4.6], ex: [-4, 4, 5], inv: [-5, 2.6, 1.4],
      draw: function () {
        var s = box(2.0, 4.4, 6.6, 7.9, 0, 0.25) + box(3.0, 3.4, 7.0, 7.4, 0.25, 1.3) + box(0.5, 5.9, 7.4, 7.8, 1.2, 4.6);
        s += quad('y', 7.8, 0.85, 5.55, 1.55, 4.25, 'scr');
        s += quad('y', 7.8, 1.2, 5.2, 3.7, 3.95, 'ln') + quad('y', 7.8, 1.2, 2.9, 1.9, 3.4, 'ln');
        s += seg([3.3, 7.8, 3.2], [5.2, 7.8, 3.2]) + seg([3.3, 7.8, 2.75], [4.8, 7.8, 2.75]) + seg([3.3, 7.8, 2.3], [5.0, 7.8, 2.3]);
        return s;
      }
    },
    G: {
      name: 'Security layer', anchor: [7.2, 8.45, 2.45], ex: [0, 5, 3], inv: [0.8, 5.6, 0],
      draw: function () {
        var arc = ringPts([7.2, 8.45, 2.0], 'y', 0.45, Math.PI, 0, 16);
        var d = open([pr(6.75, 8.45, 1.45)].concat(arc).concat([pr(7.65, 8.45, 1.45)]));
        return tube(d, 4) + box(6.3, 8.1, 8.0, 8.9, 0, 1.5) +
          ring([7.2, 8.9, 0.95], 'y', 0.17, 'ln') + seg([7.2, 8.9, 0.78], [7.2, 8.9, 0.42]);
      }
    },
    E: {
      name: 'Mobile app', anchor: [10, 7.1, 5], ex: [5, 3, 4], inv: [5.2, 3.0, 0.2],
      draw: function () {
        var s = box(9.3, 11.0, 5.7, 8.5, 0, 0.5) + box(9.8, 10.25, 5.95, 8.25, 0.5, 5.0);
        s += quad('x', 10.25, 6.15, 8.05, 0.95, 4.55, 'scr');
        [[6.45, 3.65], [7.25, 3.65], [6.45, 2.85], [7.25, 2.85], [6.45, 2.05], [7.25, 2.05]].forEach(function (q) {
          s += quad('x', 10.25, q[0], q[0] + 0.55, q[1], q[1] + 0.55, 'ln');
        });
        s += seg([10.25, 6.75, 0.73], [10.25, 7.45, 0.73]);
        return s;
      }
    },
    booklet: {
      name: 'Docs', anchor: [2.3, 11.8, -0.45], ex: [-3, 4, 4], inv: [0, 0, 0],
      draw: function () {
        return box(1.0, 3.6, 10.9, 12.7, -0.7, -0.45) + quad('z', -0.45, 1.4, 3.2, 11.2, 11.75, 'ln') +
          seg([1.4, 12.05, -0.45], [3.2, 12.05, -0.45]) + seg([1.4, 12.35, -0.45], [2.6, 12.35, -0.45]);
      }
    },
    key: {
      name: 'Keys', anchor: [5.4, 11.6, -0.7], ex: [3, 4, 4], inv: [0, 0, 0],
      draw: function () {
        return ring([4.6, 11.6, -0.7], 'z', 0.5, 'f') + ring([4.6, 11.6, -0.7], 'z', 0.2, 'ln') +
          seg([5.1, 11.6, -0.7], [6.8, 11.6, -0.7]) + seg([6.3, 11.6, -0.7], [6.3, 11.95, -0.7]) + seg([6.75, 11.6, -0.7], [6.75, 11.9, -0.7]);
      }
    }
  };
  var MODULES = ['D', 'A', 'B', 'C', 'F', 'G', 'E'];

  function drawPart(id) {
    COL = [];
    var svg = PARTS[id].draw();
    var bb = bounds(COL);
    COL = null;
    return { svg: svg, bb: bb };
  }
  function bounds(pts) {
    var b = [Infinity, Infinity, -Infinity, -Infinity];
    pts.forEach(function (p) { b[0] = Math.min(b[0], p[0]); b[1] = Math.min(b[1], p[1]); b[2] = Math.max(b[2], p[0]); b[3] = Math.max(b[3], p[1]); });
    return b;
  }
  function grow(b, c) { return [Math.min(b[0], c[0]), Math.min(b[1], c[1]), Math.max(b[2], c[2]), Math.max(b[3], c[3])]; }

  /* ------------------------------------------------------------------ */
  /* The little figure                                                   */
  /* ------------------------------------------------------------------ */
  var LS = [[-9, -79], [-15, -63], [-14, -49]], RS = [[9, -79], [15, -63], [14, -49]], RH = [[9, -79], [19, -68], [11, -58]];
  var ARMS = {
    stand: [LS, RS],
    read: [[[-9, -79], [-17, -66], [-8, -62]], [[9, -79], [17, -66], [8, -62]]],
    measure: [[[-9, -79], [-23, -80], [-37, -84]], RH],
    build: [[[-9, -79], [-21, -70], [-33, -70]], RS],
    inspect: [[[-9, -79], [-22, -84], [-27, -96]], RH],
    thumbs: [LS, [[9, -79], [22, -88], [23, -104]]],
    give: [[[-9, -79], [-23, -74], [-36, -74]], RS],
    stack: [LS, [[9, -79], [18, -70], [22, -62]]]
  };
  function ln(d) { return '<path class="ln" d="' + d + '"/>'; }
  function circ(cls, x, y, r) { return '<circle class="' + cls + '" cx="' + x + '" cy="' + y + '" r="' + r + '"/>'; }
  var TORSO = 'M-12 -76 Q-12 -87 -2 -87 L2 -87 Q12 -87 12 -76 L12 -46 L-12 -46 Z';
  function line2(a, b) { return 'M' + a[0] + ' ' + a[1] + ' L' + b[0] + ' ' + b[1]; }
  var UNDER = {
    read: P('f', 'M-14 -84 L11 -87 L14 -60 L-11 -57 Z') + ln('M-9 -80 L7 -82') + ln('M-8 -75 L8 -77') + ln('M-8 -70 L3 -71'),
    stack: P('f', 'M17 -40 L47 -44 L49 -36 L19 -32 Z') + P('f', 'M17 -32 L47 -36 L49 -28 L19 -24 Z') + P('f', 'M16 -24 L46 -28 L48 -20 L18 -16 Z') +
      P('f', 'M17 -16 L47 -20 L49 -12 L19 -8 Z') + P('f', 'M16 -8 L46 -12 L48 -4 L18 0 Z')
  };
  var OVER = {
    measure: tube('M-37 -84 L-45 -97', 3.5),
    build: tube('M-33 -70 L-33 -81 L-43 -81', 3),
    inspect: tube('M-27 -96 L-31 -102', 4) + circ('f', -36.5, -108, 8) + ln('M-40.5 -111 Q-38 -114 -34.5 -113'),
    thumbs: tube('M23 -106 L23 -115', 4.5) + ln('M-14 -106 L-19 -109') + ln('M-15 -94 L-21 -93') + ln('M-9 -115 L-12 -120'),
    give: circ('f', -42, -74, 5) + circ('ln', -42, -74, 1.8) + ln('M-47 -74 L-60 -74') + ln('M-55 -74 L-55 -70') + ln('M-59 -74 L-59 -71')
  };
  function figure(pose) {
    var a = ARMS[pose] || ARMS.stand;
    var s = tube('M-5 -47 L-6 -6', 8) + tube('M5 -47 L6 -6', 8) + tube('M-6 -3.5 L-14 -3.5', 7) + tube('M6 -3.5 L14 -3.5', 7);
    s += tube(line2(a[0][0], a[0][1]), 7) + tube(line2(a[1][0], a[1][1]), 7);
    s += P('f', TORSO) + circ('f', 0, -99, 9.5);
    s += UNDER[pose] || '';
    s += tube(line2(a[0][1], a[0][2]), 7) + tube(line2(a[1][1], a[1][2]), 7);
    s += OVER[pose] || '';
    return s;
  }
  var FIG_BB = [-64, -124, 52, 2];

  /* ------------------------------------------------------------------ */
  /* SVG plumbing: stroke widths stay 2px on screen at any scale (DPR-   */
  /* independent vector output)                                          */
  /* ------------------------------------------------------------------ */
  var sized = [];
  function fitStroke(svg) {
    var vb = svg.viewBox && svg.viewBox.baseVal;
    var w = svg.getBoundingClientRect().width;
    if (!vb || !vb.width || !w) return;
    var k = vb.width / w, base = parseFloat(svg.getAttribute('data-sw') || '2');
    svg.style.setProperty('--sw', (base * k).toFixed(3) + 'px');
    svg.style.setProperty('--da', (5 * k).toFixed(2) + 'px ' + (4.5 * k).toFixed(2) + 'px');
    svg.style.setProperty('--k', k.toFixed(4));
  }
  var ro = window.ResizeObserver ? new ResizeObserver(function (es) { es.forEach(function (e) { fitStroke(e.target); }); }) : null;
  function track(svg) { sized.push(svg); if (ro) ro.observe(svg); fitStroke(svg); }
  window.addEventListener('resize', function () { if (!ro) sized.forEach(fitStroke); });

  function setVB(svg, b, pad) {
    var x = b[0] - pad, y = b[1] - pad, w = b[2] - b[0] + pad * 2, h = b[3] - b[1] + pad * 2;
    svg.setAttribute('viewBox', r1(x) + ' ' + r1(y) + ' ' + r1(w) + ' ' + r1(h));
    svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
  }

  /* mini drawings: one part (or a figure) on its own */
  function mini(svg) {
    var id = svg.getAttribute('data-mini');
    if (id === 'fig') {
      svg.innerHTML = '<g class="pose on">' + figure(svg.getAttribute('data-pose') || 'stand') + '</g>';
      setVB(svg, svg.getAttribute('data-pose') === 'stack' ? [-24, -124, 52, 2] : FIG_BB, 4);
    } else if (id === 'checks') {
      svg.innerHTML = badge(0, 0) + '';
      setVB(svg, [-11, -11, 11, 11], 2);
      svg.querySelector('.badge').classList.add('on');
    } else if (id === 'live') {
      var p = drawPart('E');
      svg.innerHTML = '<g class="part lit">' + p.svg + '</g>' + signals(pr(10, 7.1, 5.0));
      setVB(svg, grow(p.bb, [p.bb[0], p.bb[1] - 34, p.bb[2], p.bb[3]]), 4);
    } else if (id.indexOf('+') > -1) {
      var b = null, s = '';
      id.split('+').forEach(function (k) { var q = drawPart(k); s += '<g class="part">' + q.svg + '</g>'; b = b ? grow(b, q.bb) : q.bb; });
      svg.innerHTML = s; setVB(svg, b, 4);
    } else if (PARTS[id]) {
      var q = drawPart(id);
      svg.innerHTML = '<g class="part" data-part="' + id + '">' + q.svg + '</g>';
      setVB(svg, q.bb, 4);
    }
    track(svg);
  }

  function badge(x, y) {
    return '<g class="badge" transform="translate(' + r1(x) + ' ' + r1(y) + ')"><g class="bd-s">' +
      circ('f bd-c', 0, 0, 9) + '<path class="ln bd-k" d="M-4.2 0.4 L-1.2 3.6 L4.6 -3.4"/></g></g>';
  }
  function signals(p) {
    var s = '<g class="sig" transform="translate(' + r1(p[0]) + ' ' + r1(p[1] - 8) + ')">';
    [8, 14, 20].forEach(function (r, i) {
      var a0 = -Math.PI * 0.78, a1 = -Math.PI * 0.22;
      s += '<path class="ln sg" style="--i:' + i + '" d="M' + r1(r * Math.cos(a0)) + ' ' + r1(r * Math.sin(a0)) +
        ' A' + r + ' ' + r + ' 0 0 1 ' + r1(r * Math.cos(a1)) + ' ' + r1(r * Math.sin(a1)) + '"/>';
    });
    return s + '</g>';
  }

  /* ------------------------------------------------------------------ */
  /* Scene: a drawing whose parts can fly in along dashed arrows          */
  /* ------------------------------------------------------------------ */
  var SID = 0;
  var FIG_AT = [16, 3.6, -0.7];
  var BADGE_AT = { D: [2.6, 2.6, 3.0], A: [10.5, 4.2, 1.9], C: [8.9, 2.5, 6.4], F: [0.5, 7.6, 4.6], G: [8.1, 8.9, 1.5], E: [10.25, 5.95, 5.0] };
  var FOOTPRINT = function () {
    return quad('z', 0, 5, 10.5, 0.8, 4.2, 'dash') + P('dash', closed(ringPts([2.6, 2.6, 0], 'z', 1.7, 0, Math.PI * 2, 40))) +
      quad('z', 0, 2.0, 4.4, 6.6, 7.9, 'dash') + quad('z', 0, 6.3, 8.1, 8.0, 8.9, 'dash') + quad('z', 0, 9.3, 11.0, 5.7, 8.5, 'dash');
  };

  function Scene(svg, cfg) {
    var sid = ++SID, self = this;
    this.svg = svg; this.parts = {}; this.pose = null;
    var bb = null, html = '<defs></defs><g class="L-parts">';
    cfg.ids.forEach(function (id) {
      if (id === 'fp') { html += '<g class="fp">' + FOOTPRINT() + '</g>'; return; }
      var q = drawPart(id);
      bb = bb ? grow(bb, q.bb) : q.bb;
      var ghost = cfg.ghost && cfg.ghost.indexOf(id) > -1;
      html += '<g class="part' + (ghost ? ' ghost' : '') + '" data-part="' + id + '"><g class="mv">' + q.svg + '</g></g>';
    });
    html += '</g><g class="L-guides"></g><g class="L-fx">';
    if (cfg.badges) MODULES.forEach(function (id) {
      if (!BADGE_AT[id] || cfg.ids.indexOf(id) < 0) return;
      var p = pr.apply(null, BADGE_AT[id]);
      html += badge(p[0] + 4, p[1] - 14).replace('class="badge"', 'class="badge" data-for="' + id + '"');
    });
    if (cfg.signals) { html += signals(pr(3.2, 7.6, 4.6)) + signals(pr(10, 7.1, 5.0)); bb = grow(bb, [bb[0], bb[1] - 26, bb[2], bb[3]]); }
    html += '<g class="snaps"></g></g>';
    if (cfg.figure) {
      var f = pr.apply(null, FIG_AT);
      html += '<g class="fig" transform="translate(' + r1(f[0]) + ' ' + r1(f[1]) + ')"><g class="fig-hop">';
      (cfg.poses || ['stand']).forEach(function (p) { html += '<g class="pose" data-pose="' + p + '">' + figure(p) + '</g>'; });
      html += '</g></g>';
      bb = grow(bb, [f[0] + FIG_BB[0], f[1] + FIG_BB[1], f[0] + FIG_BB[2], f[1] + FIG_BB[3]]);
    }
    html += '<g class="L-lab"></g>';
    if (cfg.extraBB) bb = grow(bb, cfg.extraBB);
    svg.innerHTML = html;
    setVB(svg, bb, cfg.pad || 12);
    this.bb = bb;
    this.defs = svg.querySelector('defs');
    this.guides = svg.querySelector('.L-guides');
    this.snaps = svg.querySelector('.snaps');
    this.labels = svg.querySelector('.L-lab');
    this.fig = svg.querySelector('.fig-hop');
    cfg.ids.forEach(function (id) {
      if (id === 'fp') return;
      var g = svg.querySelector('.part[data-part="' + id + '"]');
      var key = cfg.vec || 'ex';
      var E = vec(PARTS[id][key] || [0, 0, 0]);
      var st = { id: id, g: g, mv: g.querySelector('.mv'), t: 1, lift: 0, E: E, C: [E[0] * 0.08, E[1]], A: pr.apply(null, (COL = null, PARTS[id].anchor)), on: true, sid: sid };
      self.parts[id] = st;
    });
    this.fp = svg.querySelector('.fp');
    track(svg);
  }
  Scene.prototype.pos = function (st, t) {
    var u = 1 - t;
    return [u * u * st.E[0] + 2 * u * t * st.C[0], u * u * st.E[1] + 2 * u * t * st.C[1]];
  };
  Scene.prototype.apply = function (st) {
    var p = this.pos(st, st.t);
    st.mv.setAttribute('transform', 'translate(' + r1(p[0]) + ' ' + r1(p[1] - st.lift) + ')');
  };
  Scene.prototype.set = function (id, t, visible) {
    var st = this.parts[id]; if (!st) return;
    st.t = t; st.on = visible !== false;
    if (G) G.killTweensOf(st);
    this.apply(st);
    st.g.style.opacity = st.on ? 1 : 0;
    st.g.style.visibility = st.on ? 'visible' : 'hidden';
  };
  Scene.prototype.arrow = function (st) {
    var pts = [], self = this;
    for (var i = 0; i <= 24; i++) {
      var t = 0.1 + 0.76 * i / 24, p = self.pos(st, t);
      pts.push([st.A[0] + p[0], st.A[1] + p[1] - 6]);
    }
    var a = pts[pts.length - 1], b = pts[pts.length - 2];
    var ang = Math.atan2(a[1] - b[1], a[0] - b[0]), L = 8, w = 0.5;
    var h1 = [a[0] - L * Math.cos(ang - w), a[1] - L * Math.sin(ang - w)], h2 = [a[0] - L * Math.cos(ang + w), a[1] - L * Math.sin(ang + w)];
    var d = open(pts), head = 'M' + join([h1, a, h2]);
    var mid = 'm' + st.sid + '-' + st.id + '-' + Math.random().toString(36).slice(2, 7);
    var ns = 'http://www.w3.org/2000/svg';
    var mask = document.createElementNS(ns, 'mask');
    mask.setAttribute('id', mid); mask.setAttribute('maskUnits', 'userSpaceOnUse');
    mask.setAttribute('x', '-3000'); mask.setAttribute('y', '-3000'); mask.setAttribute('width', '6000'); mask.setAttribute('height', '6000');
    mask.innerHTML = '<path d="' + d + '" fill="none" stroke="#fff" stroke-width="14" stroke-linecap="round"/>';
    this.defs.appendChild(mask);
    var g = document.createElementNS(ns, 'g');
    g.setAttribute('class', 'arrow');
    g.innerHTML = '<g mask="url(#' + mid + ')"><path class="dash" d="' + d + '"/></g><path class="ln ah" d="' + head + '"/>';
    this.guides.appendChild(g);
    var mp = mask.firstChild, len = mp.getTotalLength();
    mp.style.strokeDasharray = len; mp.style.strokeDashoffset = len;
    return { g: g, mask: mask, mp: mp, len: len, head: g.querySelector('.ah') };
  };
  Scene.prototype.snap = function (st) {
    var ns = 'http://www.w3.org/2000/svg', g = document.createElementNS(ns, 'g'), A = st.A;
    g.setAttribute('class', 'snap');
    g.setAttribute('transform', 'translate(' + r1(A[0]) + ' ' + r1(A[1] - 4) + ')');
    g.innerHTML = ln('M-13 -6 L-20 -11') + ln('M0 -12 L0 -20') + ln('M13 -6 L20 -11');
    this.snaps.appendChild(g);
    if (!G) { g.remove(); return; }
    G.fromTo(g.children, { opacity: 0, scale: 0.4, transformOrigin: '50% 100%' }, {
      opacity: 1, scale: 1, duration: 0.16, ease: 'power2.out', stagger: 0.02,
      onComplete: function () { G.to(g, { opacity: 0, duration: 0.3, delay: 0.12, onComplete: function () { g.remove(); } }); }
    });
  };
  /* fly a part in along its dashed arrow; returns a timeline */
  Scene.prototype.flyIn = function (id, opt) {
    var st = this.parts[id], self = this; opt = opt || {};
    if (!st) return null;
    if (!ANIM) { this.set(id, 1, true); return null; }
    G.killTweensOf(st);
    var arr = this.arrow(st);
    var tl = G.timeline({ onComplete: function () { arr.g.remove(); arr.mask.remove(); } });
    st.t = 0; st.on = true; this.apply(st);
    st.g.style.visibility = 'visible';
    tl.fromTo(st.g, { opacity: 0 }, { opacity: 1, duration: 0.22, ease: 'power1.out' }, 0);
    tl.to(arr.mp, { strokeDashoffset: 0, duration: 0.38, ease: 'power2.inOut' }, 0.05);
    tl.fromTo(arr.head, { opacity: 0 }, { opacity: 1, duration: 0.1 }, 0.36);
    tl.to(st, { t: 1, duration: opt.dur || 0.62, ease: 'back.out(2.1)', onUpdate: function () { self.apply(st); } }, 0.3);
    tl.to(arr.g, { opacity: 0, duration: 0.22 }, 0.62);
    tl.add(function () { self.snap(st); if (opt.onSnap) opt.onSnap(); }, 0.3 + (opt.dur || 0.62) * 0.5);
    return tl;
  };
  Scene.prototype.flyOut = function (id) {
    var st = this.parts[id], self = this;
    if (!st) return null;
    if (!ANIM) { this.set(id, 0, false); return null; }
    G.killTweensOf(st);
    return G.timeline()
      .to(st, { t: 0, duration: 0.38, ease: 'power2.in', onUpdate: function () { self.apply(st); } }, 0)
      .to(st.g, { opacity: 0, duration: 0.2, ease: 'power1.in' }, 0.18)
      .add(function () { st.on = false; st.g.style.visibility = 'hidden'; });
  };
  Scene.prototype.setPose = function (p, instant) {
    if (!this.fig || this.pose === p) return;
    this.pose = p;
    var poses = this.fig.querySelectorAll('.pose');
    poses.forEach(function (g) { g.classList.toggle('on', g.getAttribute('data-pose') === p); });
    if (ANIM && !instant) {
      G.fromTo(this.fig, { y: 0 }, { keyframes: [{ y: -9, duration: 0.16, ease: 'power2.out' }, { y: 0, duration: 0.42, ease: 'bounce.out' }] });
    }
  };
  Scene.prototype.lift = function (id, on) {
    var st = this.parts[id], self = this; if (!st) return;
    st.g.classList.toggle('hi', on);
    if (!ANIM) { st.lift = on ? 5 : 0; this.apply(st); return; }
    G.to(st, { lift: on ? 7 : 0, duration: on ? 0.32 : 0.24, ease: on ? 'back.out(2.4)' : 'power2.out', overwrite: 'auto', onUpdate: function () { self.apply(st); } });
  };

  /* ------------------------------------------------------------------ */
  /* Shared hover linking between drawings and lists                     */
  /* ------------------------------------------------------------------ */
  var linked = [];
  function hoverPart(id, on) {
    linked.forEach(function (s) { if (s.parts[id] && s.parts[id].on) s.lift(id, on); });
    document.querySelectorAll('.prt[data-part="' + id + '"], .lab[data-part="' + id + '"]').forEach(function (el) { el.classList.toggle('hi', on); });
  }
  function bindDrawingHover(scene, tip) {
    Object.keys(scene.parts).forEach(function (id) {
      if (MODULES.indexOf(id) < 0) return;
      var g = scene.parts[id].g;
      g.addEventListener('pointerenter', function (e) {
        hoverPart(id, true);
        if (tip) { tip.textContent = id + ' · ' + PARTS[id].name; tip.classList.add('on'); moveTip(tip, e); }
      });
      g.addEventListener('pointermove', function (e) { if (tip) moveTip(tip, e); });
      g.addEventListener('pointerleave', function () { hoverPart(id, false); if (tip) tip.classList.remove('on'); });
      g.addEventListener('click', function () {
        var row = document.getElementById('part-' + id);
        if (row && scene.svg.closest('.cover')) row.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' });
      });
    });
  }
  function moveTip(tip, e) {
    var box = tip.parentElement.getBoundingClientRect();
    tip.style.transform = 'translate(' + Math.round(e.clientX - box.left + 14) + 'px,' + Math.round(e.clientY - box.top - 34) + 'px)';
  }

  /* ------------------------------------------------------------------ */
  /* 1. Cover: the finished product assembling itself                   */
  /* ------------------------------------------------------------------ */
  var coverSvg = document.getElementById('cover-art');
  var cover = null;
  if (coverSvg) {
    cover = new Scene(coverSvg, { ids: ['base'].concat(MODULES), figure: true, poses: ['stand', 'build', 'thumbs'], signals: true, pad: 10 });
    linked.push(cover);
    bindDrawingHover(cover, document.getElementById('cover-tip'));
    var playCover = function () {
      if (!ANIM) {
        MODULES.forEach(function (id) { cover.set(id, 1, true); });
        coverSvg.classList.add('lit'); cover.setPose('thumbs', true);
        return;
      }
      coverSvg.classList.remove('lit');
      cover.setPose('build', true);
      MODULES.forEach(function (id) { cover.set(id, 0, false); });
      var tl = G.timeline({ delay: 0.35 });
      tl.fromTo(cover.parts.base.g, { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0);
      MODULES.forEach(function (id, i) { tl.add(cover.flyIn(id), 0.25 + i * 0.3); });
      tl.add(function () { coverSvg.classList.add('lit'); cover.setPose('thumbs'); }, '>-0.1');
      return tl;
    };
    // drawn assembled by default; the assembly plays once the page is actually painting
    MODULES.forEach(function (id) { cover.set(id, 1, true); });
    coverSvg.classList.add('lit'); cover.setPose('thumbs', true);
    if (ANIM) onFrame(playCover);
    var replay = document.getElementById('replay');
    if (replay) {
      if (!ANIM) replay.hidden = true;
      replay.addEventListener('click', function () { playCover(); });
    }
  }

  /* mini drawings everywhere */
  document.querySelectorAll('svg[data-mini]').forEach(mini);

  /* ------------------------------------------------------------------ */
  /* 2. Parts inventory: exploded view, linked with the list             */
  /* ------------------------------------------------------------------ */
  var invSvg = document.getElementById('inv-art');
  if (invSvg) {
    var inv = new Scene(invSvg, { ids: ['base'].concat(MODULES), vec: 'inv', ghost: ['base'], pad: 14 });
    linked.push(inv);
    // grow viewBox to the exploded extent + labels
    var ebb = inv.bb;
    MODULES.forEach(function (id) {
      var st = inv.parts[id];
      var q = drawPart(id).bb;
      ebb = grow(ebb, [q[0] + st.E[0] - 30, q[1] + st.E[1] - 30, q[2] + st.E[0] + 30, q[3] + st.E[1] + 10]);
    });
    setVB(invSvg, ebb, 8);
    fitStroke(invSvg);
    // labels and guide lines (static, revealed with the explode)
    var LAB_OFF = { D: [-30, -26], A: [34, -10], B: [34, -24], C: [-30, -16], F: [-34, -12], G: [-30, 18], E: [32, 14] };
    var gl = '', lab = '';
    MODULES.forEach(function (id) {
      var st = inv.parts[id], A = st.A, E = st.E;
      gl += '<path class="dash guide" d="M' + r1(A[0] + E[0]) + ' ' + r1(A[1] + E[1]) + ' L' + r1(A[0]) + ' ' + r1(A[1]) + '"/>';
      var o = LAB_OFF[id], x = A[0] + E[0] + o[0], y = A[1] + E[1] + o[1];
      lab += '<g class="lab" data-part="' + id + '"><path class="ln" d="M' + r1(A[0] + E[0]) + ' ' + r1(A[1] + E[1]) + ' L' + r1(x) + ' ' + r1(y) + '"/>' +
        circ('f lab-c', r1(x), r1(y), 11) + '<text x="' + r1(x) + '" y="' + r1(y + 4.6) + '" text-anchor="middle">' + id + '</text></g>';
    });
    inv.guides.innerHTML = gl;
    inv.labels.innerHTML = lab;
    bindDrawingHover(inv, null);
    var explode = { p: 0 };
    var applyExplode = function () {
      MODULES.forEach(function (id) { var st = inv.parts[id]; st.t = 1 - explode.p; inv.apply(st); });
      inv.guides.style.opacity = Math.max(0, (explode.p - 0.55) / 0.45);
      inv.labels.style.opacity = Math.max(0, (explode.p - 0.7) / 0.3);
    };
    if (ANIM && ST) {
      applyExplode();
      G.to(explode, {
        p: 1, ease: 'none', onUpdate: applyExplode,
        scrollTrigger: { trigger: invSvg, start: 'top 85%', end: 'center 45%', scrub: 0.6 }
      });
    } else { explode.p = 1; applyExplode(); }
  }

  document.querySelectorAll('.prt[data-part]').forEach(function (row) {
    var id = row.getAttribute('data-part');
    row.addEventListener('pointerenter', function () { hoverPart(id, true); });
    row.addEventListener('pointerleave', function () { hoverPart(id, false); });
    row.addEventListener('focusin', function () { hoverPart(id, true); });
    row.addEventListener('focusout', function () { hoverPart(id, false); });
  });

  /* ------------------------------------------------------------------ */
  /* 3. Steps: scroll-driven assembly                                    */
  /* ------------------------------------------------------------------ */
  var stepSvg = document.getElementById('step-art');
  if (stepSvg) {
    var steps = new Scene(stepSvg, {
      ids: ['base', 'dowels', 'fp'].concat(MODULES).concat(['booklet', 'key']),
      figure: true, poses: ['stand', 'read', 'measure', 'build', 'inspect', 'thumbs', 'give'],
      badges: true, signals: true, pad: 10
    });
    linked.push(steps);
    var PLAN = { base: 1, dowels: 2 }; MODULES.forEach(function (m) { PLAN[m] = 3; }); PLAN.booklet = 6; PLAN.key = 6;
    var POSES = ['stand', 'read', 'measure', 'build', 'inspect', 'thumbs', 'give'];
    var cur = -1;
    var numEl = document.getElementById('stage-num');
    var dots = document.querySelectorAll('.stage-dots li');
    var stepEls = document.querySelectorAll('.step[data-step]');
    var badges = stepSvg.querySelectorAll('.badge');
    Object.keys(steps.parts).forEach(function (id) { steps.set(id, 0, false); });
    if (steps.fp) steps.fp.style.opacity = 0;

    var STEP_ANIM = ANIM;
    var go = function (n, instant) {
      if (n === cur) return;
      var prev = cur; cur = n;
      var forward = n > prev;
      var ANIM = STEP_ANIM && !instant;
      var k = 0;
      Object.keys(PLAN).forEach(function (id) {
        var want = PLAN[id] <= n, st = steps.parts[id];
        if (!st) return;
        if (want && !st.on) {
          if (ANIM && forward) { var tl = steps.flyIn(id); if (tl) tl.delay(k++ * (id.length === 1 ? 0.2 : 0.12)); }
          else steps.set(id, 1, true);
        } else if (!want && st.on) {
          if (ANIM) steps.flyOut(id); else steps.set(id, 0, false);
        }
      });
      // footprints: drawn on at Scope, hidden under modules afterwards
      if (steps.fp) {
        var fpOn = n === 2;
        if (ANIM) G.to(steps.fp, { opacity: fpOn ? 1 : 0, duration: 0.4 }); else steps.fp.style.opacity = fpOn ? 1 : 0;
      }
      // badges: Test
      badges.forEach(function (b, i) {
        var on = n === 4;
        b.classList.toggle('on', on);
        if (ANIM) {
          var s = b.firstChild;
          if (on) G.fromTo(s, { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.5, delay: 0.15 + i * 0.09, ease: 'back.out(2.6)' });
          else G.to(s, { scale: 0, duration: 0.2, transformOrigin: '50% 50%' });
        } else if (G) G.set(b.firstChild, { scale: on ? 1 : 0, transformOrigin: '50% 50%' });
      });
      stepSvg.classList.toggle('lit', n >= 5);
      steps.setPose(POSES[Math.max(0, n)] || 'stand', !ANIM);
      if (numEl) {
        var label = n > 0 ? String(n) : '';
        if (ANIM && numEl.textContent !== label) {
          G.timeline().to(numEl, { yPercent: forward ? -60 : 60, opacity: 0, duration: 0.14, ease: 'power2.in' })
            .add(function () { numEl.textContent = label; })
            .fromTo(numEl, { yPercent: forward ? 60 : -60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.32, ease: 'back.out(2)' });
        } else numEl.textContent = label;
      }
      dots.forEach(function (d, i) { d.classList.toggle('done', i + 1 < n); d.classList.toggle('now', i + 1 === n); });
      stepEls.forEach(function (el) { el.classList.toggle('now', +el.getAttribute('data-step') === n); });
    };
    go(6, true); // finished state by default (and for reduced motion)

    var armSteps = function () {
      if (ANIM) go(1, true); // open on step 1 so the stage never starts empty
      if (!('IntersectionObserver' in window)) return;
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          var n = +e.target.getAttribute('data-step');
          if (e.isIntersecting) go(n);
          else if (n === 1 && e.boundingClientRect.top > 0 && cur === 1) go(RM || !ANIM ? 6 : 1);
        });
      }, { rootMargin: '-58% 0px -41% 0px' });
      stepEls.forEach(function (el) { io.observe(el); });
    };
    onFrame(armSteps);
    // progress rail fills with scroll (scrubbed)
    var rail = document.querySelector('.stage-rail i');
    if (rail && ANIM && ST) {
      G.fromTo(rail, { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.steps-list', start: 'top 60%', end: 'bottom 60%', scrub: true } });
    }
  }

  /* ------------------------------------------------------------------ */
  /* 4. Finished pieces: each drawn from the parts it used               */
  /* ------------------------------------------------------------------ */
  var pieceScenes = [];
  document.querySelectorAll('svg[data-piece]').forEach(function (svg) {
    var ids = svg.getAttribute('data-piece').split(',');
    var s = new Scene(svg, { ids: ['base'].concat(MODULES.filter(function (m) { return ids.indexOf(m) > -1; })), pad: 8 });
    if (svg.hasAttribute('data-lit')) svg.classList.add('lit');
    pieceScenes.push({ s: s, ids: ids, svg: svg, done: false });
    linked.push(s);
  });
  if (pieceScenes.length) {
    if (ANIM && 'IntersectionObserver' in window) onFrame(function () {
      pieceScenes.forEach(function (p) { p.ids.forEach(function (id) { p.s.set(id, 0, false); }); });
      var pio = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          var p = pieceScenes.filter(function (x) { return x.svg === e.target; })[0];
          if (!p || p.done) return;
          p.done = true; pio.unobserve(e.target);
          MODULES.filter(function (m) { return p.ids.indexOf(m) > -1; }).forEach(function (id, i) {
            var tl = p.s.flyIn(id, { dur: 0.5 }); if (tl) tl.delay(0.1 + i * 0.16);
          });
        });
      }, { threshold: 0.45 });
      pieceScenes.forEach(function (p) { pio.observe(p.svg); });
    });
  }

  /* ------------------------------------------------------------------ */
  /* 5. The brief: a form that builds a parts list                       */
  /* ------------------------------------------------------------------ */
  var form = document.getElementById('brief-form');
  if (form) {
    var buildSvg = document.getElementById('build-art');
    var build = buildSvg ? new Scene(buildSvg, { ids: ['base'].concat(MODULES), figure: true, poses: ['stand', 'build', 'thumbs'], signals: true, pad: 8 }) : null;
    if (build) {
      MODULES.forEach(function (id) { build.set(id, 0, false); });
      build.setPose('stand', true);
      linked.push(build);
    }
    var boxes = form.querySelectorAll('input[name="parts"]');
    var list = document.getElementById('kit-list');
    var empty = document.getElementById('kit-empty');
    var count = document.getElementById('kit-count');
    var unsure = document.getElementById('p-unsure');

    var labelOf = function (cb) { return cb.getAttribute('data-label'); };
    var chosen = function () { return Array.prototype.filter.call(boxes, function (b) { return b.checked; }); };

    var renderRow = function (cb, animate) {
      var id = cb.value;
      var li = document.createElement('li');
      li.className = 'kit-row';
      li.setAttribute('data-part', id);
      var art = id === 'X' ? '<span class="kit-q" aria-hidden="true">?</span>' : '<svg class="iso mini" data-mini="' + id + '" data-sw="1.6" aria-hidden="true"></svg>';
      li.innerHTML = art + '<span class="kit-n"><b>1×</b> ' + (id === 'X' ? '' : '<span class="kit-code">' + id + '</span> ') + labelOf(cb) + '</span>' +
        '<button type="button" class="kit-x" aria-label="Remove ' + labelOf(cb) + '"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4 L12 12 M12 4 L4 12"/></svg></button>';
      li.querySelector('.kit-x').addEventListener('click', function () {
        cb.checked = false; cb.dispatchEvent(new Event('change', { bubbles: true })); cb.focus();
      });
      var order = Array.prototype.indexOf.call(boxes, cb), placed = false;
      Array.prototype.forEach.call(list.children, function (row) {
        if (placed) return;
        var other = form.querySelector('input[name="parts"][value="' + row.getAttribute('data-part') + '"]');
        if (Array.prototype.indexOf.call(boxes, other) > order) { list.insertBefore(li, row); placed = true; }
      });
      if (!placed) list.appendChild(li);
      var m = li.querySelector('svg[data-mini]'); if (m) mini(m);
      if (animate && ANIM) G.fromTo(li, { x: -24, opacity: 0, backgroundColor: 'rgba(255,204,0,1)' }, { x: 0, opacity: 1, backgroundColor: 'rgba(255,204,0,0)', duration: 0.55, ease: 'back.out(1.8)', clearProps: 'backgroundColor' });
    };
    var sync = function (cb) {
      var id = cb.value;
      var row = list.querySelector('[data-part="' + id + '"]');
      if (cb.checked && !row) renderRow(cb, true);
      if (!cb.checked && row) {
        if (ANIM) G.to(row, { x: 20, opacity: 0, duration: 0.22, ease: 'power2.in', onComplete: function () { row.remove(); } });
        else row.remove();
      }
      if (build && build.parts[id]) {
        if (cb.checked && !build.parts[id].on) build.flyIn(id, { dur: 0.55 });
        if (!cb.checked && build.parts[id].on) build.flyOut(id);
      }
      var n = chosen().length;
      empty.hidden = n > 0;
      var real = chosen().filter(function (b) { return b.value !== 'X'; }).length;
      count.textContent = real === 0 ? (n ? 'Parts to be decided' : 'No parts yet') : real + (real === 1 ? ' part' : ' parts') + ' + your idea';
      if (build) {
        buildSvg.classList.toggle('lit', real === MODULES.length);
        build.setPose(real ? 'build' : 'stand');
      }
      if (n) clearError('parts');
    };
    Array.prototype.forEach.call(boxes, function (cb) {
      cb.addEventListener('change', function () { sync(cb); });
      if (cb.checked) sync(cb);
    });
    // hovering a choice lifts the matching part
    form.querySelectorAll('.pick').forEach(function (lab) {
      var cb = lab.querySelector('input'), id = cb.value;
      if (!PARTS[id]) return;
      lab.addEventListener('pointerenter', function () { if (build && build.parts[id].on) build.lift(id, true); });
      lab.addEventListener('pointerleave', function () { if (build && build.parts[id].on) build.lift(id, false); });
    });

    // timeline chips fill the free-text field
    var tlInput = document.getElementById('f-when');
    form.querySelectorAll('.chip').forEach(function (chip) {
      chip.addEventListener('click', function () {
        tlInput.value = chip.getAttribute('data-v');
        form.querySelectorAll('.chip').forEach(function (c) { c.setAttribute('aria-pressed', String(c === chip)); });
        tlInput.focus();
      });
    });
    tlInput.addEventListener('input', function () {
      form.querySelectorAll('.chip').forEach(function (c) { c.setAttribute('aria-pressed', String(c.getAttribute('data-v') === tlInput.value)); });
    });

    /* validation */
    var MSG = {
      parts: 'Pick at least one part, or tick “Not sure yet”.',
      desc: 'Tell me what you’re building. One or two sentences is enough.',
      name: 'Add your name so I know who I’m writing to.',
      email: 'Add your email so I can reply.',
      emailBad: 'That email doesn’t look complete. Check it has an @ and a domain, like name@example.com.'
    };
    var F = {
      parts: { el: boxes[0], err: document.getElementById('e-parts'), wrap: document.getElementById('fs-parts') },
      desc: { el: document.getElementById('f-desc'), err: document.getElementById('e-desc') },
      name: { el: document.getElementById('f-name'), err: document.getElementById('e-name') },
      email: { el: document.getElementById('f-email'), err: document.getElementById('e-email') }
    };
    var EMAIL = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[^\s@.]{2,}$/;
    var check = function (k) {
      if (k === 'parts') return chosen().length ? '' : MSG.parts;
      var v = F[k].el.value.trim();
      if (k === 'desc') return v.length ? '' : MSG.desc;
      if (k === 'name') return v.length ? '' : MSG.name;
      if (k === 'email') return !v ? MSG.email : EMAIL.test(v) ? '' : MSG.emailBad;
      return '';
    };
    var showError = function (k, msg) {
      var f = F[k];
      f.err.textContent = msg; f.err.hidden = !msg;
      if (k === 'parts') { f.wrap.classList.toggle('bad', !!msg); Array.prototype.forEach.call(boxes, function (b) { b.setAttribute('aria-invalid', msg ? 'true' : 'false'); }); }
      else { f.el.setAttribute('aria-invalid', msg ? 'true' : 'false'); f.el.closest('.field').classList.toggle('bad', !!msg); }
    };
    function clearError(k) { if (F && F[k] && !F[k].err.hidden) showError(k, ''); }
    ['desc', 'name', 'email'].forEach(function (k) {
      F[k].el.addEventListener('blur', function () { if (F[k].el.value.trim() || F[k].el.getAttribute('aria-invalid') === 'true') showError(k, check(k)); });
      F[k].el.addEventListener('input', function () { if (F[k].el.getAttribute('aria-invalid') === 'true') showError(k, check(k)); });
    });

    var summary = document.getElementById('err-summary');
    var status = document.getElementById('send-status');
    var copyBtn = document.getElementById('copy-brief');

    var compose = function () {
      var parts = chosen().map(function (b) { return b.value === 'X' ? '- Not sure yet, help me choose' : '- ' + b.value + ': ' + labelOf(b); });
      var when = tlInput.value.trim() || 'Not set';
      var name = F.name.el.value.trim(), email = F.email.el.value.trim();
      var short = chosen().filter(function (b) { return b.value !== 'X'; }).map(function (b) { return labelOf(b); });
      var subject = 'Build brief: ' + (short.length ? short.join(', ') : 'parts to decide') + ' (' + name + ')';
      var body = [
        'Hi Devansh,', '',
        'Parts list:', parts.join('\n'), '',
        'What I want built:', F.desc.el.value.trim(), '',
        'Timeline: ' + when, '',
        'Name: ' + name, 'Email: ' + email, '',
        '(Sent from the build kit at devansh.qzz.io/client)'
      ].join('\n');
      return { subject: subject, body: body };
    };

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var errs = [];
      ['parts', 'desc', 'name', 'email'].forEach(function (k) { var m = check(k); showError(k, m); if (m) errs.push([k, m]); });
      status.hidden = true;
      if (errs.length) {
        summary.innerHTML = '<h3>A few things to fix before sending:</h3><ul>' + errs.map(function (x) {
          var target = x[0] === 'parts' ? boxes[0].id : F[x[0]].el.id;
          return '<li><a href="#' + target + '">' + x[1] + '</a></li>';
        }).join('') + '</ul>';
        summary.hidden = false;
        summary.querySelectorAll('a').forEach(function (a) {
          a.addEventListener('click', function (ev) { ev.preventDefault(); var t = document.getElementById(a.getAttribute('href').slice(1)); if (t) t.focus(); });
        });
        summary.focus();
        if (ANIM) G.fromTo(summary, { x: -8 }, { x: 0, duration: 0.5, ease: 'elastic.out(1, 0.35)' });
        return;
      }
      summary.hidden = true;
      var c = compose();
      var href = 'mailto:work.devanshkumar@gmail.com?subject=' + encodeURIComponent(c.subject) + '&body=' + encodeURIComponent(c.body.replace(/\n/g, '\r\n'));
      if (build) build.setPose('thumbs');
      status.hidden = false;
      status.focus();
      window.location.href = href;
    });

    copyBtn.addEventListener('click', function () {
      var c = compose();
      var text = 'To: work.devanshkumar@gmail.com\nSubject: ' + c.subject + '\n\n' + c.body;
      var done = function (ok) {
        copyBtn.textContent = ok ? 'Brief copied' : 'Copy failed, select the text in your email instead';
        setTimeout(function () { copyBtn.textContent = 'Copy brief instead'; }, 2400);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
      else {
        var ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        var ok = false; try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
        ta.remove(); done(ok);
      }
    });
  }

  /* small "!" and do/don't panel figures are data-mini svgs (handled above) */

  /* keep ScrollTrigger measurements right once fonts settle */
  // drawings start in their settled state; transitions only after the first painted frame
  onFrame(function () { onFrame(function () { root.classList.add('ready'); }); });
  if (!window.requestAnimationFrame) root.classList.add('ready');
  if (ST && document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ST.refresh(); });
})();
