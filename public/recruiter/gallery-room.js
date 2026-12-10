/* Recruiter view: the exhibition's motion. Everything here is an enhancement: the page is
   complete, readable plain DOM without it, and prefers-reduced-motion turns all of it off
   except the floor plan's "you are here" marker. */
(() => {
  'use strict';
  const d = document;
  const html = d.documentElement;
  const mq = (q) => window.matchMedia(q);
  const reduce = mq('(prefers-reduced-motion: reduce)');
  const finePointer = mq('(hover: hover) and (pointer: fine)');
  const walkable = mq('(min-width: 1024px) and (min-height: 620px) and (max-height: 1600px)');
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  const bar = d.querySelector('.bar');
  const works = d.querySelector('.works');
  const track = works && works.querySelector('.track');
  const rail = works && works.querySelector('.walk-line');
  const plan = d.querySelector('.plan');
  const dot = plan && plan.querySelector('.plan-dot');
  const planLinks = plan ? [...plan.querySelectorAll('a[data-room]')] : [];
  const light = d.querySelector('.light');

  /* ── geometry, measured on layout changes only ───────────────────────────── */
  let walking = false;
  let walkTop = 0;
  let maxX = 0;
  let rooms = []; // [{ n, top, bottom }]
  let boxes = []; // floor-plan room boxes: [{ left, width }]
  let doorX = -11;

  const docTop = (el) => el.getBoundingClientRect().top + window.scrollY;

  function measure() {
    walking = !!works && walkable.matches && !reduce.matches;
    works.classList.toggle('walk', walking);
    if (walking) {
      // stop when the last work's right edge meets the right margin (mirrors the track's left padding)
      const last = track.lastElementChild;
      const pad = parseFloat(getComputedStyle(track).paddingLeft) || 0;
      const lastRight = last ? last.getBoundingClientRect().right - track.getBoundingClientRect().left : track.scrollWidth;
      maxX = Math.max(0, lastRight + pad - works.clientWidth);
      works.style.height = `${window.innerHeight + maxX}px`;
      walkTop = docTop(works);
    } else {
      works.style.height = '';
      track.style.transform = '';
      maxX = 0;
    }
    // one stop per floor-plan link, in plan order; a stop may span several sections
    rooms = planLinks.map((a, i) => {
      const parts = [...d.querySelectorAll(`main [data-room="${a.dataset.room}"]`)];
      const lastPart = parts[parts.length - 1];
      return { n: i + 1, key: a.dataset.room, top: docTop(parts[0]), bottom: docTop(lastPart) + lastPart.offsetHeight };
    });
    if (plan) {
      const base = plan.getBoundingClientRect().left;
      boxes = planLinks.map((a) => {
        const r = a.querySelector('i').getBoundingClientRect();
        return { left: r.left - base, width: r.width };
      });
      doorX = boxes[0].left - 11;
    }
    x = target();
  }

  /* ── the horizontal walk: pinned frame, wall eased toward the scroll position ── */
  let x = 0;
  const walkProgress = () => (walking && maxX ? clamp((window.scrollY - walkTop) / maxX, 0, 1) : 0);
  const target = () => walkProgress() * maxX;

  // Keyboard: focusing a link on a work out of view walks the visitor to it.
  if (track) {
    track.addEventListener('focusin', (e) => {
      if (!walking) return;
      const work = e.target.closest('.work');
      if (!work) return;
      const pad = parseFloat(getComputedStyle(track).paddingLeft) || 0;
      const want = clamp(work.offsetLeft - pad, 0, maxX);
      if (Math.abs(want - x) < 2) return;
      window.scrollTo({ top: walkTop + want, behavior: 'instant' });
      x = want;
      paint();
    });
  }

  /* ── floor plan: current room + the red dot walking through it ───────────── */
  let current = 0;
  function plot() {
    if (!plan || !boxes.length) return;
    const y = window.scrollY + window.innerHeight * 0.45;
    const atEnd = window.scrollY + window.innerHeight >= d.documentElement.scrollHeight - 4;
    let n = 0;
    let p = 0;
    if (atEnd) { n = rooms.length; p = 1; }
    else {
      for (const r of rooms) if (y >= r.top) n = r.n;
      if (n && rooms[n - 1].key === '1' && walking) {
        const after = walkTop + maxX + window.innerHeight; // the walk, then "also in the collection"
        p = y < after ? walkProgress() * 0.8 : 0.8 + 0.2 * clamp((y - after) / (rooms[n - 1].bottom - after), 0, 1);
      } else if (n) {
        const r = rooms[n - 1];
        p = clamp((y - r.top) / (r.bottom - r.top), 0, 1);
      }
    }
    let px;
    if (!n) {
      const first = rooms[0];
      const into = clamp((y - (first.top - window.innerHeight)) / window.innerHeight, 0, 1);
      px = doorX + into * (boxes[0].left + 4 - doorX);
    } else {
      const b = boxes[n - 1];
      px = b.left + Math.min(4, (b.width - 7) / 2) + p * Math.max(0, b.width - 15);
    }
    dot.style.setProperty('--px', `${px.toFixed(1)}px`);
    if (n !== current) {
      planLinks.forEach((a, i) => (i + 1 === n ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current')));
      current = n;
    }
  }

  /* ── one frame loop for scroll-linked work ───────────────────────────────── */
  let ticking = false;
  function paint() {
    ticking = false;
    if (walking) {
      const t = target();
      const pinned = window.scrollY > walkTop && window.scrollY < walkTop + maxX;
      // Ease while the frame is pinned; snap once it is not, so the wall never drifts on screen.
      x = pinned ? x + (t - x) * 0.16 : t;
      if (Math.abs(t - x) < 0.25) x = t;
      track.style.transform = `translate3d(${(-x).toFixed(2)}px,0,0)`;
      if (rail) rail.style.setProperty('--p', maxX ? (x / maxX).toFixed(4) : 0);
      revealWalked();
      if (x !== t) request();
    }
    plot();
    if (bar) bar.classList.toggle('scrolled', window.scrollY > 8);
  }
  // In the walk, works arrive by translation; reveal them from the wall's position
  // rather than relying on intersection timing for transformed content.
  let walkWorks = [];
  function revealWalked() {
    if (!walkWorks.length || window.scrollY + window.innerHeight * 0.7 < walkTop) return;
    const edge = x + works.clientWidth * 0.82;
    walkWorks = walkWorks.filter((w) => {
      if (w.offsetLeft > edge) return true;
      w.classList.remove('unhung');
      const wl = w.querySelector('.wl');
      if (wl) wl.classList.remove('pending');
      return false;
    });
  }
  function request() {
    if (!ticking) { ticking = true; requestAnimationFrame(paint); }
  }

  window.addEventListener('scroll', request, { passive: true });
  let resizeTimer = 0;
  const relayout = () => { measure(); request(); };
  window.addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(relayout, 120); });
  [reduce, walkable].forEach((m) => m.addEventListener && m.addEventListener('change', relayout));
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(relayout);
  window.addEventListener('load', relayout);
  relayout();

  /* ── gallery lighting: a soft spotlight follows the pointer ──────────────── */
  if (light && finePointer.matches && !reduce.matches) {
    let lx = 0, ly = 0, queued = false;
    window.addEventListener('pointermove', (e) => {
      lx = e.clientX; ly = e.clientY;
      if (!queued) {
        queued = true;
        requestAnimationFrame(() => {
          queued = false;
          light.style.setProperty('--lx', `${lx}px`);
          light.style.setProperty('--ly', `${ly}px`);
          light.classList.add('on');
        });
      }
    }, { passive: true });
    d.addEventListener('pointerleave', () => light.classList.remove('on'));
  }

  /* ── hanging works and wall labels that fade up line by line ─────────────── */
  if (!reduce.matches && 'IntersectionObserver' in window) {
    const labels = [...d.querySelectorAll('.wl')];
    labels.forEach((wl) => {
      const lines = [];
      [...wl.children].forEach((c) => (c.tagName === 'DL' ? lines.push(...c.children) : lines.push(c)));
      lines.forEach((ln, i) => { ln.classList.add('ln'); ln.style.setProperty('--i', Math.min(i, 7)); });
      wl.classList.add('pending');
    });
    const reveal = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        en.target.classList.remove('pending');
        reveal.unobserve(en.target);
      });
    }, { threshold: 0.2 });
    labels.forEach((wl) => reveal.observe(wl));

    const hung = [...d.querySelectorAll('.work')];
    hung.forEach((w) => w.classList.add('unhung'));
    walkWorks = hung.slice();
    const hang = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        en.target.classList.remove('unhung');
        hang.unobserve(en.target);
      });
    }, { threshold: 0.3 });
    hung.forEach((w) => hang.observe(w));
  }

  html.classList.add('ready');
})();
