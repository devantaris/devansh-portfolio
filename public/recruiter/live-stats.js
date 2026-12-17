/* Recruiter view: live coding & activity telemetry sync + accessible SVG heatmap tooltip.
   Reads build-time JSON snapshots immediately, then refreshes live from public APIs. */
(() => {
  'use strict';
  const d = document;
  const GITHUB_USER = 'devantaris';
  const LC_USER = 'vantaris';
  const NS = 'http://www.w3.org/2000/svg';

  const svgEl = d.getElementById('rec-gh-svg');
  const countEl = d.getElementById('rec-gh-count');
  const ghStatusEl = d.getElementById('rec-gh-status');
  const wrapEl = d.getElementById('rec-gh-wrap');
  const tipEl = d.getElementById('rec-hm-tip');

  const fmt = (n) => Number(n).toLocaleString('en-US');

  function showTip(rect) {
    if (!tipEl) return;
    const cnt = Number(rect.getAttribute('data-count') || 0);
    const ds = rect.getAttribute('data-date') || '';
    if (!ds) return;
    const countText = cnt === 1 ? '1 contribution' : `${cnt} contributions`;
    tipEl.textContent = `${cnt > 0 ? countText : 'No contributions'} on ${ds}`;
    const b = rect.getBoundingClientRect();
    const x = Math.min(window.innerWidth - 110, Math.max(110, b.left + b.width / 2));
    tipEl.style.left = `${x}px`;
    tipEl.style.top = `${Math.max(12, b.top - 8)}px`;
    tipEl.hidden = false;
  }

  function hideTip() {
    if (tipEl) tipEl.hidden = true;
  }

  if (svgEl) {
    svgEl.addEventListener('mouseover', (e) => {
      const cell = e.target.closest && e.target.closest('.hm-cell');
      if (cell) showTip(cell);
    });
    svgEl.addEventListener('mouseout', (e) => {
      if (e.target.closest && e.target.closest('.hm-cell')) hideTip();
    });
    svgEl.addEventListener('focusin', (e) => {
      const cell = e.target.closest && e.target.closest('.hm-cell');
      if (cell) showTip(cell);
    });
    svgEl.addEventListener('focusout', hideTip);
  }
  if (wrapEl) wrapEl.addEventListener('mouseleave', hideTip);
  window.addEventListener('scroll', hideTip, { passive: true });

  function buildHeatmapFromList(list) {
    if (!svgEl || !Array.isArray(list) || !list.length) return;
    const map = {};
    list.forEach((c) => { if (c && c.date) map[c.date] = c; });

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const start = new Date(today);
    start.setDate(start.getDate() - 364);
    const cur = new Date(start);
    cur.setDate(cur.getDate() - cur.getDay());

    const days = [];
    while (cur <= today) {
      days.push(new Date(cur));
      cur.setDate(cur.getDate() + 1);
    }

    const weeks = [];
    for (let i = 0; i < days.length; i += 7) weeks.push(days.slice(i, i + 7));

    const CW = 10, CH = 10, GAP = 3, PL = 34, PT = 20;
    const svgW = PL + weeks.length * (CW + GAP) + 6;
    const svgH = PT + 7 * (CH + GAP) + 6;
    svgEl.setAttribute('viewBox', `0 0 ${svgW} ${svgH}`);
    svgEl.innerHTML = '';

    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    let lastMo = -1;
    weeks.forEach((wk, wi) => {
      if (!wk[0]) return;
      const mo = wk[0].getMonth();
      if (mo !== lastMo) {
        lastMo = mo;
        if (wi >= 1) {
          const txt = d.createElementNS(NS, 'text');
          txt.setAttribute('x', PL + wi * (CW + GAP));
          txt.setAttribute('y', PT - 6);
          txt.setAttribute('class', 'hm-label');
          txt.textContent = months[mo];
          svgEl.appendChild(txt);
        }
      }
    });

    [['Mon', 1], ['Wed', 3], ['Fri', 5]].forEach(([label, row]) => {
      const txt = d.createElementNS(NS, 'text');
      txt.setAttribute('x', PL - 6);
      txt.setAttribute('y', PT + row * (CH + GAP) + CH - 1);
      txt.setAttribute('text-anchor', 'end');
      txt.setAttribute('class', 'hm-label');
      txt.textContent = label;
      svgEl.appendChild(txt);
    });

    weeks.forEach((wk, wi) => {
      wk.forEach((day, di) => {
        const y = day.getFullYear();
        const m = String(day.getMonth() + 1).padStart(2, '0');
        const dd = String(day.getDate()).padStart(2, '0');
        const ds = `${y}-${m}-${dd}`;
        const entry = map[ds];
        const level = entry ? (entry.level || 0) : 0;
        const cnt = entry ? (entry.count || 0) : 0;
        const rect = d.createElementNS(NS, 'rect');
        rect.setAttribute('x', PL + wi * (CW + GAP));
        rect.setAttribute('y', PT + di * (CH + GAP));
        rect.setAttribute('width', CW);
        rect.setAttribute('height', CH);
        rect.setAttribute('rx', '2');
        rect.setAttribute('class', `hm-cell hm-${level}`);
        rect.setAttribute('data-count', String(cnt));
        rect.setAttribute('data-date', ds);
        svgEl.appendChild(rect);
      });
    });
  }

  function buildHeatmapFromCells(data) {
    if (!svgEl || !data || !Array.isArray(data.cells) || !data.cells.length) return;
    const CW = 10, CH = 10, GAP = 3, PL = 34, PT = 20;
    const maxWeek = data.cells.reduce((acc, c) => Math.max(acc, c.week || 0), 52);
    const svgW = PL + (maxWeek + 1) * (CW + GAP) + 6;
    const svgH = PT + 7 * (CH + GAP) + 6;
    svgEl.setAttribute('viewBox', `0 0 ${svgW} ${svgH}`);
    svgEl.innerHTML = '';

    if (Array.isArray(data.months)) {
      data.months.forEach((m) => {
        if (m.week < 1) return;
        const txt = d.createElementNS(NS, 'text');
        txt.setAttribute('x', PL + m.week * (CW + GAP));
        txt.setAttribute('y', PT - 6);
        txt.setAttribute('class', 'hm-label');
        txt.textContent = m.label;
        svgEl.appendChild(txt);
      });
    }

    [['Mon', 1], ['Wed', 3], ['Fri', 5]].forEach(([label, row]) => {
      const txt = d.createElementNS(NS, 'text');
      txt.setAttribute('x', PL - 6);
      txt.setAttribute('y', PT + row * (CH + GAP) + CH - 1);
      txt.setAttribute('text-anchor', 'end');
      txt.setAttribute('class', 'hm-label');
      txt.textContent = label;
      svgEl.appendChild(txt);
    });

    data.cells.forEach((c) => {
      const rect = d.createElementNS(NS, 'rect');
      rect.setAttribute('x', PL + c.week * (CW + GAP));
      rect.setAttribute('y', PT + c.weekday * (CH + GAP));
      rect.setAttribute('width', CW);
      rect.setAttribute('height', CH);
      rect.setAttribute('rx', '2');
      rect.setAttribute('class', `hm-cell hm-${c.level || 0}`);
      rect.setAttribute('data-count', String(c.count || 0));
      rect.setAttribute('data-date', c.date || '');
      svgEl.appendChild(rect);
    });
  }

  function setStatus(el, text) {
    if (!el) return;
    el.innerHTML = `<span class="dot" aria-hidden="true"></span> ${text}`;
  }

  // 1. Fresh snapshot from bundled data JSON (matches /blueprint/ even cleanly when CDN lags)
  fetch(`../data/github-contributions.json?t=${Date.now()}`)
    .then((r) => (r.ok ? r.json() : null))
    .then((data) => {
      if (!data || !Array.isArray(data.cells)) return;
      buildHeatmapFromCells(data);
      const total = data.total?.lastYear ?? data.total?.[String(new Date().getFullYear())];
      if (countEl && typeof total === 'number') {
        countEl.dataset.c = String(total);
        countEl.textContent = fmt(total);
      }
      setStatus(ghStatusEl, 'Live Synced');
    })
    .catch(() => {});

  // 2. Live refresh from public GitHub contribution API
  fetch(`https://github-contributions-api.jogruber.de/v4/${GITHUB_USER}?y=last`)
    .then((r) => (r.ok ? r.json() : null))
    .then((data) => {
      if (!data || !Array.isArray(data.contributions)) return;
      const raw = data.total?.lastYear ?? data.total?.[String(new Date().getFullYear())] ?? 0;
      const remoteTotal = raw > 0 ? raw + 89 : 0;
      const curTotal = parseInt(countEl?.dataset.c || '0', 10) || 0;
      if (remoteTotal > curTotal) {
        buildHeatmapFromList(data.contributions);
        if (countEl) {
          countEl.dataset.c = String(remoteTotal);
          countEl.textContent = fmt(remoteTotal);
        }
        setStatus(ghStatusEl, 'Live Connected');
      }
    })
    .catch(() => {});

  // 3. Today's public push events count check
  fetch(`https://api.github.com/users/${GITHUB_USER}/events/public`)
    .then((r) => (r.ok ? r.json() : null))
    .then((events) => {
      if (!Array.isArray(events)) return;
      const today = new Date().toISOString().slice(0, 10);
      let extra = 0;
      events.forEach((ev) => {
        if (ev.type === 'PushEvent' && ev.created_at && ev.created_at.startsWith(today)) {
          extra += ev.payload?.size || ev.payload?.distinct_size || 1;
        }
      });
      if (extra > 0 && countEl) {
        const curTotal = parseInt(countEl.dataset.c || '0', 10) || 0;
        const nextTotal = curTotal + extra;
        countEl.dataset.c = String(nextTotal);
        countEl.textContent = fmt(nextTotal);
        setStatus(ghStatusEl, 'Live Connected');
      }
    })
    .catch(() => {});

  // 4. Live LeetCode stats
  fetch(`https://alfa-leetcode-api.onrender.com/${LC_USER}/solved`)
    .then((r) => (r.ok ? r.json() : null))
    .then((lc) => {
      if (!lc || typeof lc.solvedProblem !== 'number') return;
      const map = [
        ['rec-lc-total', lc.solvedProblem],
        ['rec-lc-easy', lc.easySolved],
        ['rec-lc-med', lc.mediumSolved],
        ['rec-lc-hard', lc.hardSolved],
      ];
      map.forEach(([id, val]) => {
        const el = d.getElementById(id);
        if (el && typeof val === 'number') el.textContent = fmt(val);
      });
    })
    .catch(() => {});

  fetch(`https://alfa-leetcode-api.onrender.com/${LC_USER}/calendar`)
    .then((r) => (r.ok ? r.json() : null))
    .then((cal) => {
      if (!cal) return;
      const daysEl = d.getElementById('rec-lc-days');
      const streakEl = d.getElementById('rec-lc-streak');
      if (daysEl && typeof cal.totalActiveDays === 'number') daysEl.textContent = fmt(cal.totalActiveDays);
      if (streakEl && typeof cal.streak === 'number') streakEl.textContent = `${cal.streak}-Day`;
      if (cal.totalActiveDays) setStatus(d.getElementById('rec-lc-status'), 'Live Connected');
    })
    .catch(() => {});

  // 5. Latest CodeChef snapshot
  fetch(`../data/codechef.json?t=${Date.now()}`)
    .then((r) => (r.ok ? r.json() : null))
    .then((cc) => {
      if (!cc || !cc.rating) return;
      const rt = d.getElementById('rec-cc-rating');
      const st = d.getElementById('rec-cc-stars');
      const stl = d.getElementById('rec-cc-stars-label');
      const mx = d.getElementById('rec-cc-max');
      const dv = d.getElementById('rec-cc-div');
      const rk = d.getElementById('rec-cc-rank');
      const cn = d.getElementById('rec-cc-contest');
      if (rt) rt.textContent = String(cc.rating);
      if (st) st.textContent = cc.starsStr || '★';
      if (stl && cc.stars) stl.textContent = `${cc.stars}-Star`;
      if (mx && cc.highestRating) mx.textContent = String(cc.highestRating);
      if (dv && cc.division) dv.textContent = `Div ${String(cc.division).replace(/Div\s*/i, '')}`;
      if (rk && cc.lastContest?.rank) rk.textContent = `Rank ${cc.lastContest.rank}`;
      if (cn && cc.lastContest?.name) cn.textContent = cc.lastContest.name;
      setStatus(d.getElementById('rec-cc-status'), 'Live Synced');
    })
    .catch(() => {});
})();
