/* Avengers: Doomsday fan tribute.
 * Nothing plays by itself. Every clip is a numbered picture sequence (media/frames/<slot>/0000.jpg..., made by
 * tools/showcase/extract_frames.py) drawn on a canvas, and the scroll picks the frame: each video section pins,
 * scrolling plays its clip (backwards when you scroll up), and once the clip reaches its last frame the page moves on.
 * The orbit cards and the film strip move with the scroll themselves, so their clips play on their own (looping).
 * Phones load the smaller set in media/frames-sm. Stills are media/<slot>.jpg/.png/.webp.
 * Without the files, each slot shows animated placeholder art.
 * ?tour=1 : the page scrolls itself on a fixed timetable (reel recording). ?tour=wait holds at 0 until DOOM.start().
 */
(() => {
  const Q = new URLSearchParams(location.search);
  const TOUR = Q.has('tour');
  const SMALL = matchMedia('(max-width: 820px)').matches;
  const DIR = Q.get('frames') && Q.get('frames') !== '1' ? Q.get('frames') : SMALL ? 'frames-sm' : 'frames';
  const SPEED = 50;                              // vh of scrolling per second of clip
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const ease = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  const now = () => performance.now() / 1000;
  let T0 = TOUR && Q.get('tour') === 'wait' ? null : now();
  if (TOUR) document.body.classList.add('tour');
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);

  function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  /* ---------------------------------------------------------------- stars */
  const sc = $('#stars'), sx = sc.getContext('2d');
  const R0 = rng(11), STARS = Array.from({ length: 650 }, () => ({ x: R0(), y: R0(), z: .2 + R0() * .8, p: R0() * 6.28, s: R0() }));
  function sizeStars() { const d = Math.min(1.5, devicePixelRatio || 1); sc.width = innerWidth * d; sc.height = innerHeight * d; }
  sizeStars(); addEventListener('resize', sizeStars);
  function drawStars(t) {
    const W = sc.width, H = sc.height; sx.fillStyle = '#030405'; sx.fillRect(0, 0, W, H);
    const sy = scrollY;
    for (const s of STARS) {
      const y = ((s.y * H - sy * s.z * .08 + t * 4 * s.z) % H + H) % H, x = ((s.x * W + t * 2.5 * s.z) % W + W) % W;
      const a = (.35 + .65 * Math.abs(Math.sin(t * (.6 + s.s) + s.p))) * s.z;
      sx.fillStyle = s.s > .93 ? `rgba(190,255,220,${a})` : `rgba(235,242,255,${a})`;
      const r = s.z * (s.s > .97 ? 1.8 : 1.1); sx.fillRect(x, y, r, r);
    }
  }

  /* ---------------------------------------------------------------- placeholder art */
  const ART = {
    doom(c, w, h, t, r) {
      c.fillStyle = '#020604'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 4; i++) {
        const x = w * (.5 + .38 * Math.sin(t * .23 + i * 1.7)), y = h * (.55 + .3 * Math.cos(t * .19 + i * 2.3)), rr = w * (.35 + .1 * i);
        const g = c.createRadialGradient(x, y, 0, x, y, rr); g.addColorStop(0, `rgba(40,${160 + i * 20},90,.42)`); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
      }
      const sx_ = w * (.5 + .5 * Math.sin(t * .35)); const g = c.createLinearGradient(sx_ - w * .15, 0, sx_ + w * .15, 0);
      g.addColorStop(0, 'rgba(160,255,200,0)'); g.addColorStop(.5, 'rgba(160,255,200,.10)'); g.addColorStop(1, 'rgba(160,255,200,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
      c.strokeStyle = 'rgba(120,255,180,.55)'; c.lineWidth = 1; c.shadowColor = '#3dff9a'; c.shadowBlur = 8;
      for (let k = 0; k < 3; k++) {
        if (Math.sin(t * 3.1 + k * 2) < .55) continue;
        c.beginPath(); let x = w * r(), y = h * r(); c.moveTo(x, y);
        for (let j = 0; j < 6; j++) { x += (r() - .5) * w * .18; y += (r() - .3) * h * .14; c.lineTo(x, y); } c.stroke();
      }
      c.shadowBlur = 0;
    },
    thor(c, w, h, t, r, st) {
      c.fillStyle = '#02040c'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 5; i++) {
        const x = w * (.2 + .6 * ((i * .37 + t * .02) % 1)), y = h * (.15 + .2 * Math.sin(i + t * .1)), rr = w * .45;
        const g = c.createRadialGradient(x, y, 0, x, y, rr); g.addColorStop(0, 'rgba(60,90,160,.35)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
      }
      const cyc = 1.9, k = Math.floor(t / cyc), ph = (t % cyc) / cyc;
      if (st.k !== k) { st.k = k; const rr = rng(k * 97 + 3); st.bolt = []; let x = w * (.25 + .5 * rr()), y = 0; st.bolt.push([x, y]); while (y < h) { x += (rr() - .5) * w * .12; y += h * (.05 + .07 * rr()); st.bolt.push([x, y]); } }
      const a = ph < .35 ? (1 - ph / .35) : 0;
      if (a > 0) {
        c.fillStyle = `rgba(170,210,255,${a * .35})`; c.fillRect(0, 0, w, h);
        c.strokeStyle = `rgba(235,245,255,${a})`; c.lineWidth = 2.2; c.shadowColor = '#9fd8ff'; c.shadowBlur = 18;
        c.beginPath(); st.bolt.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); c.shadowBlur = 0;
      }
    },
    loki(c, w, h, t) {
      c.fillStyle = '#030703'; c.fillRect(0, 0, w, h);
      const cx = w / 2, cy = h / 2;
      for (let i = 0; i < 6; i++) {
        const a = t * .35 + i * 1.047, x = cx + Math.cos(a) * w * .28, y = cy + Math.sin(a) * h * .28;
        const g = c.createRadialGradient(x, y, 0, x, y, w * .42);
        g.addColorStop(0, i % 2 ? 'rgba(70,200,90,.40)' : 'rgba(210,170,60,.30)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
      }
    },
    cap(c, w, h, t, r, st) {
      const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#120a06'); g.addColorStop(.6, '#3a1c0a'); g.addColorStop(1, '#0a0503'); c.fillStyle = g; c.fillRect(0, 0, w, h);
      const s = c.createRadialGradient(w * .5, h * .78, 0, w * .5, h * .78, w * .55); s.addColorStop(0, 'rgba(255,170,80,.55)'); s.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = s; c.fillRect(0, 0, w, h);
      if (!st.p) { const rr = rng(5); st.p = Array.from({ length: 70 }, () => [rr(), rr(), .3 + rr()]); }
      for (const [px, py, v] of st.p) { const y = ((py - t * .04 * v) % 1 + 1) % 1; c.fillStyle = `rgba(255,${150 + v * 60},90,${.5 * v})`; c.fillRect(px * w + Math.sin(t + py * 9) * 6, y * h, 1.6, 1.6); }
    },
    ff(c, w, h, t, r, st) {
      c.fillStyle = '#02030b'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 4; i++) {
        const x = w * (.3 + .4 * Math.sin(t * .12 + i * 2)), y = h * (.5 + .3 * Math.cos(t * .1 + i)), g = c.createRadialGradient(x, y, 0, x, y, w * .5);
        g.addColorStop(0, i % 2 ? 'rgba(70,110,255,.38)' : 'rgba(150,80,255,.25)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
      }
      c.strokeStyle = 'rgba(150,190,255,.55)'; c.lineWidth = 1.5; c.shadowColor = '#7ab0ff'; c.shadowBlur = 14;
      c.beginPath(); c.ellipse(w / 2, h / 2, w * .22, h * .22, t * .2, 0, Math.PI * 2); c.stroke(); c.shadowBlur = 0;
      if (!st.p) { const rr = rng(8); st.p = Array.from({ length: 90 }, () => [rr(), rr(), rr()]); }
      for (const [px, py, v] of st.p) { c.fillStyle = `rgba(200,220,255,${.3 + .5 * v})`; c.fillRect(((px + t * .01 * v) % 1) * w, py * h, 1.2, 1.2); }
    },
    panther(c, w, h, t) {
      c.fillStyle = '#05030a'; c.fillRect(0, 0, w, h);
      const g = c.createRadialGradient(w / 2, h * .6, 0, w / 2, h * .6, w * .6); g.addColorStop(0, 'rgba(150,80,255,.45)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 14; i++) { const x = (i / 14) * w + Math.sin(t + i) * 4, a = .12 + .12 * Math.sin(t * 2 + i * 1.3); c.fillStyle = `rgba(190,150,255,${a})`; c.fillRect(x, 0, 1.2, h); }
    },
    space(c, w, h, t, r, st) {
      c.fillStyle = '#010203'; c.fillRect(0, 0, w, h);
      if (!st.p) { const rr = rng(2); st.p = Array.from({ length: 160 }, () => [rr(), rr(), rr()]); }
      for (const [px, py, v] of st.p) { c.fillStyle = `rgba(230,240,255,${.25 + .6 * v * Math.abs(Math.sin(t + v * 9))})`; c.fillRect(px * w, py * h, 1.1, 1.1); }
      const x = w * (.5 + .05 * Math.sin(t * .2)), y = h * .5, f = c.createRadialGradient(x, y, 0, x, y, w * .4);
      f.addColorStop(0, 'rgba(255,250,235,1)'); f.addColorStop(.06, 'rgba(255,230,170,.85)'); f.addColorStop(.3, 'rgba(255,170,80,.18)'); f.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = f; c.fillRect(0, 0, w, h);
      c.fillStyle = 'rgba(255,240,210,.5)'; c.fillRect(0, y - .6, w, 1.2);
    },
  };

  /* ---------------------------------------------------------------- media slots */
  const prog = sec => { const b = sec.getBoundingClientRect(); return clamp(-b.top / Math.max(1, b.height - innerHeight)); };
  const slots = $$('.slot').map((el, n) => {
    const cv = document.createElement('canvas'); el.appendChild(cv);
    const S = { el, cv, ctx: cv.getContext('2d'), art: ART[el.dataset.art] || ART.doom, r: rng(n * 31 + 7), st: {}, vis: false, media: false, seq: null, still: null };
    const b = el.getBoundingClientRect(); const asp = (b.width && b.height) ? b.width / b.height : 16 / 9;
    cv.width = asp >= 1 ? 320 : Math.round(320 * asp); cv.height = asp >= 1 ? Math.round(320 / asp) : 320;
    return S;
  });
  const shown = S => { S.media = true; S.el.classList.add('has-media'); S.el.parentElement.classList.add('has-media'); };
  let MANIFEST = {};
  fetch(`media/${DIR}/manifest.json`).then(r => r.ok ? r.json() : {}).catch(() => ({})).then(m => { MANIFEST = m || {}; slots.forEach(loadMedia); layout(); });

  function loadMedia(S) {
    const name = S.el.dataset.slot, m = MANIFEST[name];
    if (m) return setupSeq(S, name, m);
    const imgs = ['jpg', 'png', 'webp'];
    const tryImg = i => {
      if (i >= imgs.length) return;
      const im = new Image();
      im.onload = () => { S.still = im; S.el.appendChild(im); requestAnimationFrame(() => shown(S)); };
      im.onerror = () => tryImg(i + 1);
      im.src = `media/${name}.${imgs[i]}`;
    };
    tryImg(0);
  }

  // load order: first and last frame, then halves, quarters... so a fast scroll always has a close frame to show
  function bisect(n) {
    const out = [0, n - 1], seen = new Set(out), q = [[0, n - 1]];
    while (q.length) { const [a, b] = q.shift(); if (b - a < 2) continue; const m = (a + b) >> 1; if (!seen.has(m)) { seen.add(m); out.push(m); } q.push([a, m], [m, b]); }
    for (let i = 0; i < n; i++) if (!seen.has(i)) out.push(i);
    return out;
  }
  function setupSeq(S, name, m) {
    const c = document.createElement('canvas'); c.className = 'seq'; S.el.appendChild(c);
    S.seq = { name, n: m.n, fps: m.fps, c, x: c.getContext('2d'), imgs: new Array(m.n), order: bisect(m.n), next: 0, busy: 0, started: false, shown: 0, want: 0, drawn: -1 };
  }
  // one shared loader: the frame on screen first, then the clips nearest the screen, at most MAXBUSY at a time
  let BUSY = 0; const MAXBUSY = 6;
  function request(S, i, urgent) {
    const q = S.seq; if (q.imgs[i]) return;
    const im = new Image(); im.decoding = 'async'; if (urgent) im.fetchPriority = 'high';
    q.imgs[i] = im; BUSY++;
    im.onload = () => { im.ok = true; BUSY--; };
    im.onerror = () => { BUSY--; };
    im.src = `media/${DIR}/${q.name}/${String(i).padStart(4, '0')}.jpg`;
  }
  function pumpAll() {
    const seqs = slots.filter(S => S.seq && S.seq.started);
    for (const S of seqs) if (S.vis && !S.seq.imgs[S.seq.want]) request(S, S.seq.want, true);   // never wait for the frame you are looking at
    if (BUSY >= MAXBUSY) return;
    seqs.sort((a, b) => a.dist - b.dist);
    for (const S of seqs) {
      const q = S.seq;
      while (BUSY < MAXBUSY && q.next < q.order.length) { const i = q.order[q.next++]; if (!q.imgs[i]) request(S, i); }
      if (BUSY >= MAXBUSY) return;
    }
  }
  function nearest(q, i) { for (let d = 0; d < q.n; d++) { if (q.imgs[i - d] && q.imgs[i - d].ok) return i - d; if (q.imgs[i + d] && q.imgs[i + d].ok) return i + d; } return -1; }
  function draw(S, i) {
    const q = S.seq, im = q.imgs[i], dpr = Math.min(1.5, devicePixelRatio || 1);
    const w = Math.max(1, Math.round(S.el.clientWidth * dpr)), h = Math.max(1, Math.round(S.el.clientHeight * dpr));
    if (q.c.width !== w || q.c.height !== h) { q.c.width = w; q.c.height = h; }
    const iw = im.naturalWidth, ih = im.naturalHeight, k = Math.max(w / iw, h / ih), sw = w / k, sh = h / k;
    q.x.drawImage(im, (iw - sw) / 2, (ih - sh) / 2, sw, sh, 0, 0, w, h);
    q.drawn = i; if (!S.media) shown(S);
  }
  addEventListener('resize', () => slots.forEach(S => { if (S.seq) S.seq.drawn = -1; }));

  // which scroll position drives each clip
  const orbitSec = $('#heroes'), stripSec = $('#timeline'), strip = $('.strip');
  slots.forEach(S => {
    const fig = S.el.closest('.strip figure'), scrub = S.el.closest('.scrub');
    // the cards and the film strip already move with the scroll, so their clips simply play on a loop while on screen
    if (S.el.closest('.card') || fig) S.auto = true;
    else if (scrub) S.prog = () => prog(scrub);
    else S.prog = () => 0;
  });

  // a scrub scene is as long as its clip: one screen to arrive plus SPEED vh per second of footage
  function layout() {
    $$('.scrub').forEach(sec => {
      const sl = $('.slot', sec), m = sl && MANIFEST[sl.dataset.slot]; if (!m) return;
      sec.style.height = Math.round(Math.max(sec.classList.contains('pinned') ? 240 : 180, 100 + m.n / m.fps * SPEED)) + 'vh';
    });
  }

  const isVis = S => { const b = S.el.getBoundingClientRect(); return b.bottom > -80 && b.top < innerHeight + 80 && b.right > -80 && b.left < innerWidth + 80; };
  function drawSlots(t, dt) {
    const k = 1 - Math.exp(-dt * 10);
    for (const S of slots) {
      S.vis = isVis(S);
      const q = S.seq;
      if (q) {
        const b = S.el.getBoundingClientRect(); S.dist = b.bottom < 0 ? -b.bottom : Math.max(0, b.top - innerHeight);
        if (!q.started && S.dist < innerHeight * 3) q.started = true;
        if (S.auto) {          // loops at the clip's own speed, from its first frame each time it comes into view
          if (!S.vis) q.t0 = null; else { if (q.t0 == null) q.t0 = t; q.want = Math.floor((t - q.t0) * q.fps + 1e-6) % q.n; }
        } else {
          const target = S.prog() * (q.n - 1);
          q.shown += (target - q.shown) * k; if (Math.abs(target - q.shown) < .03) q.shown = target;   // glide, never jump
          q.want = Math.round(q.shown);
        }
        if (S.vis) { const i = nearest(q, q.want); if (i >= 0 && i !== q.drawn) draw(S, i); }
      }
      if (!S.vis || S.media) continue;
      S.art(S.ctx, S.cv.width, S.cv.height, t, S.r, S.st);
    }
    pumpAll();
  }
  // the recorder waits until every clip on screen shows exactly the frame it should
  window.__recReady = () => {
    for (const S of slots) {
      if (!isVis(S)) continue;
      if (!S.seq) continue;
      const q = S.seq, im = q.imgs[q.want];
      if (!im) { request(S, q.want, true); return false; }
      if (!(im.complete && im.naturalWidth)) return false;
      if (q.drawn !== q.want) draw(S, q.want);
    }
    return true;
  };

  /* ---------------------------------------------------------------- intro: unravel, then a flash that opens onto the hero */
  const intro = $('#intro'), un = $('.unravel'), flash = $('.flash'), stage = $('.intro-stage');
  const FINAL = un.dataset.text, GLY = '▓▒░<>/\\|#*01ΔΣ';
  let introDone = false;
  document.body.classList.add('lock');
  function endIntro() { if (introDone) return; introDone = true; intro.classList.add('done'); document.body.classList.remove('lock'); }
  $('.skip').addEventListener('click', endIntro);
  function runIntro(t) {
    if (introDone) return;
    const r = rng(Math.floor(t * 30));
    let s = ''; for (let i = 0; i < FINAL.length; i++) s += (FINAL[i] === ' ' || t > .25 + i * .035) ? FINAL[i] : GLY[Math.floor(r() * GLY.length)];
    if (un.textContent !== s) un.textContent = s;
    const g = t > 1.0 ? (t - 1.0) * 14 : 2;
    un.style.setProperty('--gx', ((r() - .5) * g).toFixed(1) + 'px');
    un.style.setProperty('--c1', Math.floor(r() * 70) + '%'); un.style.setProperty('--c2', Math.floor(r() * 30) + '%');
    un.style.transform = t > 1.2 ? `scale(${1 + (t - 1.2) * .25})` : '';
    flash.style.opacity = clamp((t - 1.3) / .25).toFixed(3);
    if (t >= 1.55) { stage.style.opacity = 0; endIntro(); }     // the white flash fades away over the first hero frame
  }

  /* ---------------------------------------------------------------- countdown */
  const RELEASE = new Date('2026-12-18T00:00:00').getTime(), CD = Object.fromEntries($$('[data-cd]').map(e => [e.dataset.cd, e]));
  function countdown() {
    let s = Math.max(0, Math.floor((RELEASE - Date.now()) / 1000));
    const v = { d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60 };
    for (const k in v) { const txt = String(v[k]).padStart(2, '0'); if (CD[k].textContent !== txt) CD[k].textContent = txt; }
  }

  /* ---------------------------------------------------------------- road to doomsday list */
  const FILMS = [
    [2008, 'Iron Man', 'Where it began'], [2012, 'The Avengers', 'The first assembly'], [2014, 'The Winter Soldier', 'Captain America'],
    [2016, 'Civil War', 'Captain America'], [2016, 'Doctor Strange', 'The mystic arts'], [2017, 'Spider-Man: Homecoming', 'A new hero'],
    [2017, 'Guardians Vol. 2', 'Out in the cosmos'], [2017, 'Thor: Ragnarok', 'The end of Asgard'], [2018, 'Black Panther', 'Wakanda forever'],
    [2018, 'Infinity War', 'Half of everything'], [2019, 'Endgame', 'Whatever it takes'], [2021, 'Loki', 'The sacred timeline'],
    [2022, 'Wakanda Forever', 'A new Black Panther'], [2024, 'Deadpool & Wolverine', 'The multiverse cracks'], [2025, 'The Fantastic Four', 'First Steps'],
    [2025, 'Thunderbolts*', 'Unlikely heroes'], [2026, 'Spider-Man: Brand New Day', 'In cinemas'], [2026, 'Avengers: Doomsday', '18 December'],
  ];
  $('.years').innerHTML = FILMS.map(([y, t, s], i) => `<li class="${i === FILMS.length - 1 ? 'final' : ''}"><div class="ttl">${t}<small>${s}</small></div><div class="yr">${y}</div></li>`).join('');

  /* ---------------------------------------------------------------- scroll-driven scenes */
  const cards = $$('.card'), oName = $('.orbit-name'), bar = $('.bar i');
  const thorSec = $('.spot.pinned'), beats = $$('.beat', thorSec);
  const roadSec = $('#road'), years = $('.years'), road = $('.road');
  const heroSec = $('#top'), cue = $('.cue');
  const reveals = $$('.reveal').map(el => ({ el, sec: el.closest('.scrub'), at: +el.dataset.in || 0 }));
  function scenes() {
    // orbit: the six cards turn round the ring only as you scroll
    const p = prog(orbitSec), R = innerWidth < 820 ? 260 : 430, base = p * 300;
    let front = null, best = -2;
    cards.forEach((c, i) => {
      const a = (base + i * 60) * Math.PI / 180, x = Math.sin(a) * R, z = Math.cos(a) * R;
      const d = (z / R + 1) / 2;                         // 0 at the back, 1 at the front
      c.style.transform = `translate3d(${x.toFixed(1)}px, ${(-d * 18).toFixed(1)}px, ${(z - R * .35).toFixed(1)}px) rotateY(${(Math.sin(a) * 28).toFixed(1)}deg) scale(${(.8 + .25 * d).toFixed(3)})`;
      c.style.opacity = (.25 + .75 * d).toFixed(3); c.style.zIndex = Math.round(d * 100);
      c.style.filter = `brightness(${(.45 + .6 * d).toFixed(2)})`;
      if (z > best) { best = z; front = c; }
    });
    const nm = $('h4', front).textContent; if (oName.textContent !== nm) oName.textContent = nm;
    // film strip slides across
    const ps = prog(stripSec), span = strip.scrollWidth - innerWidth * .88;
    strip.style.transform = `translate3d(${(-ps * span).toFixed(1)}px,0,0)`; bar.style.width = (ps * 100).toFixed(1) + '%';
    // Thor: two beats
    const pt = prog(thorSec);
    beats.forEach(b => b.classList.toggle('on', pt >= +b.dataset.from && pt < +b.dataset.to));
    // road: the years roll up past the centre line
    const pr = prog(roadSec), over = years.scrollHeight - road.clientHeight;
    years.style.transform = `translate3d(0,${(-pr * over).toFixed(1)}px,0)`;
    // words arrive partway through their clip
    reveals.forEach(R_ => R_.el.classList.toggle('in', R_.sec ? prog(R_.sec) >= R_.at : true));
    cue.classList.toggle('off', prog(heroSec) > .03);
  }

  /* ---------------------------------------------------------------- tour: the page scrolls itself (reel recording) */
  const at = (sel, p = 0) => { const s = $(sel); return s.offsetTop + p * Math.max(0, s.offsetHeight - innerHeight); };
  const PLAN = [   // [start s, section, progress inside it, seconds to get there]; clips play at about their real speed
    [3.0, '#top', 1, 7.2],
    [11.2, '#heroes', 0, 1.2], [12.6, '#heroes', 1, 4.6],
    [17.6, '#universe', 0, 1.0], [18.7, '#universe', 1, 4.0],
    [23.0, '.spot[data-tone="ff"]', 0, 1.0], [24.1, '.spot[data-tone="ff"]', 1, 3.4],
    [27.8, '.panels-sec', 0, 1.0],
    [30.0, '#timeline', 0, 1.0], [31.1, '#timeline', 1, 5.0],
    [36.4, '.spot.pinned', 0, 1.0], [37.5, '.spot.pinned', 1, 7.8],
    [45.6, '.spot[data-tone="cap"]', 0, 1.0], [46.7, '.spot[data-tone="cap"]', 1, 3.2],
    [50.2, '#road', 0, 1.0], [51.3, '#road', 1, 3.4],
    [55.0, '#finale', 0, 1.0], [56.1, '#finale', 1, 7.0],
  ];   // ends 63.1 s; record 65 s
  // long moves through a clip run at a steady speed (short soft start and stop), so the footage plays at its real pace
  const steady = x => { const r = .12, k = 1 / (1 - r); return x < r ? x * x / (2 * r) * k : x > 1 - r ? 1 - (1 - x) * (1 - x) / (2 * r) * k : (x - r / 2) * k; };
  let move = null, step = 0;
  function tour(t) {
    while (step < PLAN.length && t >= PLAN[step][0]) {
      const [t0, sel, p, d] = PLAN[step++]; move = { t0, d, y0: scrollY, y1: at(sel, p) };
    }
    if (move) {
      const k = clamp((t - move.t0) / move.d); window.scrollTo(0, move.y0 + (move.y1 - move.y0) * (move.d >= 2.5 ? steady(k) : ease(k)));
      if (k >= 1) move = null;
    }
  }

  /* ---------------------------------------------------------------- frame loop */
  let lastT = 0;
  function frame() {
    const t = window.__recT !== undefined ? window.__recT : T0 === null ? 0 : now() - T0;   // the recorder sets __recT to each frame's exact time
    const dt = clamp(t - lastT, 0, .1); lastT = t;
    drawStars(t); runIntro(t);
    if (TOUR) tour(t);
    scenes(); drawSlots(t, dt); countdown();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  window.DOOM = { slots, PLAN, endIntro, start() { T0 = now(); } };
})();
