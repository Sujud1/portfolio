(() => {
  const root = document.documentElement;
  root.classList.add('js');
  const $ = s => document.querySelector(s);
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wide = matchMedia('(min-width:900px) and (min-height:600px)');

  /* ---------- the character ---------- */
  const char = $('#char'), screen = $('#screen');
  const me = new Character(char.querySelector('.body')), bye = new Character($('#bye'));
  const all = [me, bye];
  const phrases = ["hi, i'm sujud ♡", 'building real software', 'learning every day ✦', 'open to internships'];
  const typed = $('#typed');
  let zoom = 0;

  if (calm) { typed.textContent = phrases[0]; }
  else {
    all.forEach(c => c.load().catch(() => {}));
    all.forEach(c => c.el.addEventListener('click', e => {
      c.nod = 0.35; c.blinkAt = 0;
      for (let i = 0; i < 6; i++) {
        const b = document.createElement('span');
        b.className = 'love'; b.textContent = i % 3 ? '♡' : '✦';
        b.style.cssText = `left:${e.clientX - 10}px;top:${e.clientY - 12}px;--dx:${(Math.random() - 0.5) * 150}px;--r:${(Math.random() - 0.5) * 70}deg;animation-delay:${i * 45}ms`;
        document.body.append(b); b.addEventListener('animationend', () => b.remove());
      }
    }));
    let last = performance.now();
    (function tick(now) {
      const dt = Math.min(0.033, Math.max(0, (now - last) / 1000)), t = now / 1000; last = now;
      if (!document.hidden) all.forEach(c => {
        if (!c.ready || !c.seen) return;
        if (c === me && zoom > 0.12) { c.tx = 0; c.ty = 0.05; c.hold = 0.4; }
        c.step(dt, t); c.draw(t);
        if (c === me) screen.style.transform = `translateY(${-c.breath * 3.6 / 716 * char.offsetHeight}px)`;
      });
      requestAnimationFrame(tick);
    })(last);
    let pi = 0, ci = 0, back = false;
    (function type() {
      const p = phrases[pi];
      typed.textContent = p.slice(0, back ? --ci : ++ci);
      let wait = back ? 38 : 85 + Math.random() * 60;
      if (!back && ci === p.length) { back = true; wait = 2600; }
      else if (back && ci === 0) { back = false; pi = (pi + 1) % phrases.length; wait = 350; }
      setTimeout(type, wait);
    })();
  }

  /* ---------- little symbols floating around her ---------- */
  const bits = $('#bits');
  [['{ }', 41, 17, 34], ['</>', 74, 13, 40], ['♡', 81, 38, 58], ['def', 88, 22, 26], ['✦', 38, 44, 32], ['git', 91, 55, 28], ['[ ]', 76, 66, 30], ['=>', 37, 78, 28], ['★', 68, 27, 24], ['SQL', 84, 78, 26], ['♡', 45, 8, 24], ['if()', 93, 9, 24]]
    .forEach(([t, x, y, s], i) => {
      const o = document.createElement('span'), b = document.createElement('b');
      b.textContent = t; o.append(b); o.dataset.d = s;
      o.style.cssText = `left:${x}%;top:${y}%;--s:${s}px;--t:${3.4 + (i * 7 % 5) * 0.6}s;color:${['#f08bbb', '#93d3cc', '#cf9fe2'][i % 3]}`;
      b.style.animationDelay = -i * 1.3 + 's';
      bits.append(o);
    });
  if (!calm) addEventListener('pointermove', e => {
    if (zoom > 0.3) return;
    const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
    [...bits.children].forEach(o => { o.style.transform = `translate(${-x * o.dataset.d}px,${-y * o.dataset.d}px)`; o.style.transition = 'transform .5s ease-out'; });
  }, { passive: true });

  /* ---------- words light up while reading ---------- */
  const readers = [...document.querySelectorAll('[data-read]')].map(p => {
    const words = [];
    (function split(node) {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const f = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(t => {
            if (!t.trim()) { if (t) f.append(' '); return; }
            const s = document.createElement('span');
            s.className = 'w'; s.textContent = t; words.push(s); f.append(s);
          });
          n.replaceWith(f);
        } else if (n.nodeType === 1) {
          if (n.matches('img,.chip')) { n.classList.add('w'); words.push(n); } else split(n);
        }
      });
    })(p);
    return { p, words };
  });

  /* ---------- projects ---------- */
  const work = $('#projects'), slides = [...document.querySelectorAll('.slide')], lamps = [...document.querySelectorAll('#lamps li')];
  let active = -1;
  function show(i) {
    if (i === active) return;
    active = i;
    slides.forEach((s, k) => s.classList.toggle('on', k === i));
    lamps.forEach((l, k) => { l.classList.toggle('on', k === i); l.firstElementChild.setAttribute('aria-current', k === i); });
    runDemos();
  }
  /* live demos run only while their project is on screen */
  const film = $('.film img');
  const demos = slides.map(s => {
    const d = s.querySelector('[data-demo]');
    if (d) return Demos[d.dataset.demo](d);
    return { start() { film.src = film.dataset.live; }, stop() {}, still() {} };
  });
  if (calm) demos.forEach(d => d.still());
  const seen = slides.map(() => false), going = slides.map(() => false);
  function runDemos() {
    if (calm) return;
    demos.forEach((d, i) => {
      const on = seen[i] && (!wide.matches || i === active);
      if (on !== going[i]) { going[i] = on; on ? d.start() : d.stop(); }
    });
  }
  const watch = new IntersectionObserver(es => { es.forEach(e => { seen[slides.findIndex(s => s.contains(e.target))] = e.isIntersecting; }); runDemos(); }, { threshold: 0.25 });
  slides.forEach(s => watch.observe(s.querySelector('.shot')));
  function goTo(i) {
    if (!wide.matches) { slides[i].scrollIntoView(); return; }
    const top = work.getBoundingClientRect().top + scrollY, len = work.offsetHeight - innerHeight;
    scrollTo({ top: top + len * (i + 0.5) / slides.length });
  }
  lamps.forEach((l, i) => l.firstElementChild.addEventListener('click', () => goTo(i)));

  /* latency trace: every project is a spike that you scroll past */
  const cv = $('#trace'), cx = cv.getContext('2d');
  const wave = u => {
    let y = Math.sin(u * 420) * 0.02 + Math.sin(u * 173 + 1) * 0.025;
    for (let i = 0; i < slides.length; i++) {
      const d = (u - (i + 0.5) / slides.length) * slides.length;
      y += Math.exp(-d * d * 90) * 0.78 - Math.exp(-(d - 0.16) * (d - 0.16) * 160) * 0.16;
    }
    return y;
  };
  function drawTrace(p) {
    if (!wide.matches) return;
    const dpr = Math.min(devicePixelRatio || 1, 2), w = cv.clientWidth, h = cv.clientHeight;
    if (cv.width !== Math.round(w * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, w, h);
    const at = u => h * 0.8 - wave(u) * h * 0.78;
    const line = (to, color, lw) => {
      cx.beginPath();
      for (let x = 0; x <= to * w; x += 2) x ? cx.lineTo(x, at(x / w)) : cx.moveTo(x, at(0));
      cx.strokeStyle = color; cx.lineWidth = lw; cx.lineJoin = 'round'; cx.stroke();
    };
    line(1, '#5b3349', 1.5); line(p, '#7dd8ce', 2.5);
    cx.beginPath(); cx.arc(p * w, at(p), 5, 0, 7); cx.fillStyle = '#fff'; cx.fill();
  }

  /* ---------- scroll ---------- */
  const hero = $('#hero'), copy = $('.hero-copy'), hint = $('#hint'), bar = $('.bar');
  let queued = false, lastY = 0, down = false;
  function frame() {
    queued = false;
    const vh = innerHeight, vw = innerWidth;
    zoom = calm ? 0 : clamp(scrollY / (hero.offsetHeight - vh * 1.6));
    const w = char.offsetWidth, h = char.offsetHeight;
    const need = Math.max(vw / (w * 0.547), vh / (h * 0.268)) * 1.12;
    const e = Math.pow(clamp(zoom / 0.92), 2.2);
    const s = Math.pow(need, e);
    const cy = vh - h + h * 0.689;                    // middle of the laptop screen
    const mid = char.offsetLeft + w / 2;               // she stands right of centre on wide screens
    const cxs = (vw / 2 - mid) * clamp(e * 1.8);
    const ty = Math.max(vh / 2 - cy, -(s - 1) * h * 0.311);   // never show a gap under her
    char.style.transform = `translate(${cxs}px,${ty}px) scale(${s})`;
    const fade = clamp(1 - zoom * 4);
    copy.style.opacity = hint.style.opacity = fade;
    copy.style.visibility = fade ? 'visible' : 'hidden';
    bits.style.opacity = clamp(1 - zoom * 2.2);
    screen.style.color = `rgba(45,26,36,${clamp(1 - (zoom - 0.5) * 5)})`;
    screen.querySelector('i').style.opacity = zoom > 0.6 ? 0 : '';

    readers.forEach(({ p, words }) => {
      const r = p.getBoundingClientRect();
      const t = calm ? 1 : clamp((vh * 0.82 - r.top) / (r.height + vh * 0.22));
      const n = Math.ceil(t * words.length);
      words.forEach((el, i) => el.classList.toggle('lit', i < n));
    });

    const wr = work.getBoundingClientRect();
    if (wide.matches) {
      const p = clamp(-wr.top / (work.offsetHeight - vh));
      show(Math.min(slides.length - 1, Math.floor(p * slides.length)));
      drawTrace(p);
    }
    bar.classList.toggle('dark', wr.top < 40 && wr.bottom > 40);
    if (Math.abs(scrollY - lastY) > 6) { down = scrollY > lastY; lastY = scrollY; }
    bar.classList.toggle('away', scrollY > 80 && down);
  }
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  addEventListener('load', ask);
  frame();

  /* ---------- terminal ---------- */
  const btn = $('#cliBtn'), box = $('#cliBox'), out = $('#cliOut'), form = $('#cliForm'), input = $('#cliIn');
  const print = (t, c) => { const d = document.createElement('div'); if (c) d.className = c; d.textContent = t; out.append(d); out.scrollTop = out.scrollHeight; };
  const list = slides.map(s => s.querySelector('h3').textContent);
  const cmds = {
    help: () => 'whoami     who is this\nls         list projects\ncd 1       go to project 1\nping       check the connection\ncontact    how to reach me\nhi         say hi to Sujud\nclear      clean the screen',
    whoami: () => 'Sujud Alatrash\nComputer Science, Ben-Gurion University\nArabic, Hebrew, English',
    ls: () => list.map((t, i) => `${i + 1}  ${t}`).join('\n'),
    cd: n => { const i = parseInt(n, 10) - 1; if (!slides[i]) return 'Try a number from 1 to ' + list.length; goTo(i); return 'Opening ' + list[i]; },
    ping: () => `${list.length} projects sent, ${list.length} received, 0% loss`,
    contact: () => { $('#contact').scrollIntoView(); return 'sogodal@post.bgu.ac.il'; },
    hi: () => { all.forEach(c => { c.nod = 0.35; c.blinkAt = 0; }); return 'hi! ♡'; },
    clear: () => { out.textContent = ''; }
  };
  function toggle(open) {
    box.hidden = !open; btn.setAttribute('aria-expanded', open);
    if (open) { if (!out.childElementCount) print('Type help to see the commands.'); input.focus({ preventScroll: true }); }
  }
  btn.addEventListener('click', () => toggle(box.hidden));
  box.addEventListener('keydown', e => { if (e.key === 'Escape') { toggle(false); btn.focus(); } });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const line = input.value.trim(); input.value = '';
    if (!line) return;
    print('~$ ' + line, 'in');
    const [c, a] = line.toLowerCase().split(/\s+/);
    const r = Object.hasOwn(cmds, c) ? cmds[c](a) : `${c}: command not found. Type help.`;
    if (r) print(r);
  });
})();
