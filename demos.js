/* Small live demos, one per project. Each one runs only while it is on screen. */
const Demos = (() => {
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  // a script of timed steps that repeats and can be stopped at any moment
  function loop(run) {
    let id = 0;
    return {
      start() {
        const me = ++id, dead = () => me !== id;
        const wait = ms => new Promise((ok, no) => setTimeout(() => (dead() ? no(0) : ok()), ms));
        (async () => { for (;;) await run(wait); })().catch(e => { if (e) console.error(e); });
      },
      stop() { id++; }
    };
  }
  const type = async (node, text, wait, ms = 28) => { for (let i = 1; i <= text.length; i++) { node.textContent = text.slice(0, i); await wait(ms); } };

  /* 1. help desk: a ticket is created, the AI suggests, a person accepts */
  function desk(root) {
    root.innerHTML = `<div class="dk-top"><b>HelpDesk AI</b><span>simulation</span></div>
      <div class="dk-card"><small>Title</small><p class="dk-in dk-title"><span></span></p>
      <div class="dk-row"><div><small>Category</small><p class="dk-in dk-cat"></p></div><div><small>Priority</small><p class="dk-in">Medium</p></div></div>
      <span class="dk-btn dk-create"></span></div>
      <div class="dk-side"><p class="dk-wait">Asking for a suggestion…</p><div class="dk-sug"><small>AI suggestion</small><b>Network, medium priority</b><p>The user cannot connect to the VPN, which disturbs their work.</p>
      <div class="dk-act"><span class="dk-btn dk-yes">Accept</span><span class="dk-btn dk-edit">Edit</span><em>✓ Accepted by a person</em></div></div></div>
      <svg class="dk-cur" viewBox="0 0 16 20"><path d="M1 1v15l4-3.6 2.7 6 2.6-1.2-2.7-5.8H13z"/></svg>`;
    const T = 'VPN is not working', $ = s => root.querySelector(s);
    const title = $('.dk-title span'), cat = $('.dk-cat'), create = $('.dk-create'), yes = $('.dk-yes'), cur = $('.dk-cur');
    const set = c => { root.className = 'demo desk ' + c; };
    const fill = (t, c, b) => { title.textContent = t; cat.textContent = c; create.textContent = b; };
    // percentages, so the pointer stays on its button at any size
    const point = b => { const r = root.getBoundingClientRect(), q = b.getBoundingClientRect(); cur.style.left = 100 * (q.left + q.width * 0.6 - r.left) / r.width + '%'; cur.style.top = 100 * (q.top + q.height * 0.5 - r.top) / r.height + '%'; };
    const click = async (b, wait) => { point(b); await wait(850); b.classList.add('down'); await wait(170); b.classList.remove('down'); };
    const L = loop(async wait => {
      set(''); fill('', 'Other', 'Create ticket'); [create, yes].forEach(b => b.classList.remove('down')); cur.style.left = '46%'; cur.style.top = '88%'; await wait(600);
      set('typing'); await type(title, T, wait, 60); set(''); await wait(500);
      set('cur'); await click(create, wait); create.textContent = 'Ticket saved'; set('cur saved'); await wait(1400);
      set('cur saved sug'); await wait(2200);
      await click(yes, wait); set('cur saved sug ok'); cat.textContent = 'Network'; await wait(900);
      set('saved sug ok'); await wait(4200);
    });
    L.still = () => { fill(T, 'Network', 'Ticket saved'); set('saved sug ok'); };
    fill('', 'Other', 'Create ticket');
    return L;
  }

  /* 2. network monitor: a simulation you can break yourself, 10x faster than real time */
  function network(root) {
    root.innerHTML = `<div class="nt-top"><b>net-telemetry</b><span class="nt-note">simulation, 10x speed</span><button type="button" class="nt-break">Break the network</button></div>
      <div class="nt-tiles">${['cloudflare', 'google', 'lab'].map(n => `<div class="nt-t" data-n="${n}"><p>${n}</p><div><i>UP</i><i data-k="loss">0.0%</i><i data-k="ms">16 ms</i></div></div>`).join('')}</div>
      <canvas></canvas><div class="nt-log"></div><div class="nt-mail"><b>[FIRING] HighPacketLoss: lab</b><span></span></div>`;
    const cv = root.querySelector('canvas'), cx = cv.getContext('2d'), log = root.querySelector('.nt-log'), mail = root.querySelector('.nt-mail'), btn = root.querySelector('button');
    const tile = n => root.querySelector(`[data-n="${n}"]`);
    let timer, sim, fault, fired, mailed, hist, pings, quiet, still = 0;
    const say = (t, c) => { log.append(el('div', c, `${String(Math.floor(sim / 60)).padStart(2, '0')}:${String(Math.floor(sim % 60)).padStart(2, '0')}  ${t}`)); while (log.childElementCount > 3) log.firstChild.remove(); };
    function reset() { sim = 0; fault = -1; fired = mailed = false; hist = []; pings = []; quiet = 0; log.textContent = ''; mail.classList.remove('on'); say('all targets healthy', 'ok'); for (let i = 0; i < 60; i++) sample(); }
    function sample() {
      const bad = fault >= 0, n = 2;
      for (let i = 0; i < n; i++) { pings.push(bad && Math.random() < 0.2 ? 0 : 1); if (pings.length > 60) pings.shift(); }
      const loss = 100 * (1 - pings.reduce((a, b) => a + b, 0) / Math.max(1, pings.length));
      hist.push({ c: 16 + Math.random() * 3, g: 14.5 + Math.random() * 3, l: bad ? 100.5 + Math.random() * 8 : 0.05 + Math.random() * 0.12, loss });
      if (hist.length > 90) hist.shift();
    }
    function inject() { if (fault >= 0) return; fault = sim; fired = mailed = false; say('fault added: 100 ms delay, 20% loss', 'bad'); btn.textContent = 'Broken…'; btn.disabled = true; }
    function tick() {
      sim += 2; sample();
      const now = hist[hist.length - 1];
      if (fault < 0 && !fired && (quiet += 2) > 40) inject();
      if (fault >= 0) {
        const s = sim - fault;
        if (!fired && s >= 37.6) { fired = true; now.loss = Math.max(now.loss, 7); say('alert firing after 37.6 s', 'bad'); }
        if (fired && !mailed && s >= 68) { mailed = true; mail.lastChild.textContent = 'Packet loss is above 5%'; mail.classList.add('on'); say('email sent', 'warn'); }
        if (s > 120) { fault = -1; say('fault removed', 'ok'); }
      } else if (fired && now.loss < 5) { say('resolved', 'ok'); fired = false; quiet = -60; mail.classList.remove('on'); btn.textContent = 'Break the network'; btn.disabled = false; }
      paint(now);
    }
    function paint(d) {
      const set = (n, loss, ms) => {
        const t = tile(n), a = t.querySelector('[data-k=loss]'), b = t.querySelector('[data-k=ms]');
        a.textContent = loss.toFixed(1) + '%'; a.className = loss >= 5 ? 'red' : loss >= 1 ? 'yel' : '';
        b.textContent = ms < 1 ? Math.round(ms * 1000) + ' µs' : ms.toFixed(0) + ' ms'; b.className = ms >= 100 ? 'yel' : '';
      };
      set('cloudflare', 0, d.c); set('google', 0, d.g); set('lab', d.loss, d.l);
      const dpr = Math.min(devicePixelRatio || 1, 2), w = cv.clientWidth, h = cv.clientHeight; if (!w) return;
      if (cv.width !== Math.round(w * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
      cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, w, h);
      cx.strokeStyle = '#ffffff14'; cx.lineWidth = 1; for (let i = 1; i < 5; i++) { cx.beginPath(); cx.moveTo(0, h * i / 5); cx.lineTo(w, h * i / 5); cx.stroke(); }
      const y = ms => h * (0.93 - 0.84 * (Math.log10(ms) + 1.6) / 3.8);
      [['c', '#5794f2'], ['g', '#ff9830'], ['l', '#7dd8ce']].forEach(([k, c]) => {
        cx.beginPath(); hist.forEach((p, i) => { const X = w * i / 89, Y = y(p[k]); i ? cx.lineTo(X, Y) : cx.moveTo(X, Y); });
        cx.strokeStyle = c; cx.lineWidth = k === 'l' ? 2.6 : 1.7; cx.stroke();
      });
      cx.beginPath(); hist.forEach((p, i) => cx.lineTo(w * i / 89, h - h * 0.9 * Math.min(p.loss, 40) / 40)); cx.lineTo(w, h); cx.lineTo(0, h); cx.fillStyle = '#ff5b7f38'; cx.fill();
    }
    btn.addEventListener('click', e => { e.preventDefault(); inject(); });
    reset();
    return { start() { clearInterval(timer); reset(); btn.textContent = 'Break the network'; btn.disabled = false; tick(); timer = setInterval(tick, 200); }, stop() { clearInterval(timer); }, still() { paint(hist[hist.length - 1]); } };
  }

  /* 3. chatbot: question, answer with a citation, then the claim check */
  function chat(root) {
    root.innerHTML = `<div class="ch-pdf"><b>sample.pdf</b><div class="ch-page"><s></s><s></s><s></s><s class="hit"></s><s class="hit"></s><s></s><s></s><s></s><s></s></div><small></small></div>
      <div class="ch-talk"><div class="ch-q"><span></span></div><div class="ch-a"><p><span></span><sup>[1]</sup></p>
      <math display="block"><mrow><munderover><mo>∑</mo><mrow><mi>j</mi><mo>=</mo><mn>0</mn></mrow><mi>n</mi></munderover><mrow><mo>(</mo><mfrac linethickness="0"><mi>n</mi><mi>j</mi></mfrac><mo>)</mo></mrow><msup><mrow><mo>(</mo><mo>−</mo><mn>1</mn><mo>)</mo></mrow><mi>j</mi></msup><msup><mrow><mo>(</mo><mi>n</mi><mo>−</mo><mi>j</mi><mo>)</mo></mrow><mi>k</mi></msup></mrow></math>
      <div class="ch-ok">✓ 2 of 2 claims supported by the source</div></div></div>`;
    const Q = 'How many surjective functions are there from one finite set onto another?', A = 'For sets A with k elements and B with n elements, the number of onto functions is given by inclusion–exclusion:';
    const q = root.querySelector('.ch-q span'), a = root.querySelector('.ch-a p span'), s = root.querySelector('small');
    const set = c => { root.className = 'demo chat ' + c; };
    const L = loop(async wait => {
      set(''); q.textContent = a.textContent = ''; s.textContent = '63 chunks indexed'; await wait(500);
      set('q'); await type(q, Q, wait, 30); await wait(350);
      set('q look'); s.textContent = 'searching…'; await wait(1500);
      set('q found'); s.textContent = 'best passage found'; await wait(700);
      set('q found a'); await type(a, A, wait, 17); set('q found a c'); await wait(450);
      set('q found a c m'); await wait(1100); set('q found a c m ok'); await wait(4600);
    });
    L.still = () => { q.textContent = Q; a.textContent = A; set('q found a c m ok'); };
    return L;
  }

  /* 4. CI agent: eight failures gather into three causes */
  function ci(root) {
    root.innerHTML = `<div class="ci-cmd"><span>$</span> <b></b></div><div class="ci-dots">${'<i>F</i>'.repeat(8)}</div><div class="ci-sum"></div>
      <div class="ci-g">${[['KeyError: WEATHER_API_KEY', 'environment'], ["TypeError: unexpected argument 'timeout'", 'dependency'], ['AssertionError in test_units.py', 'code_bug']].map(x => `<div><p>${x[0]}</p><em>${x[1]}</em></div>`).join('')}</div>`;
    const cmd = root.querySelector('b'), sum = root.querySelector('.ci-sum'), dots = [...root.querySelectorAll('i')], group = [0, 1, 0, 2, 1, 0, 2, 1];
    const T = 'cfa analyze junit.xml --repo .', set = c => { root.className = 'demo ci ' + c; };
    const seat = [0, 0, 0];
    dots.forEach((d, i) => { const g = group[i], k = seat[g]++; d.style.setProperty('--x0', 6 + i * 11.6 + '%'); d.style.setProperty('--x1', 4.2 + g * 32 + k * 7 + '%'); d.style.setProperty('--c', ['#ff8cc4', '#7dd8ce', '#cf9fe2'][g]); d.style.transitionDelay = i * 50 + 'ms'; });
    const L = loop(async wait => {
      set(''); cmd.textContent = ''; sum.textContent = ''; await wait(400);
      await type(cmd, T, wait, 45); await wait(250); set('f'); sum.textContent = '8 failures'; await wait(1300);
      set('f g'); sum.textContent = '8 failures → 3 root causes'; await wait(1300); set('f g r'); await wait(1500); set('f g r v'); await wait(4800);
    });
    L.still = () => { cmd.textContent = T; sum.textContent = '8 failures → 3 root causes'; set('f g r v'); };
    return L;
  }

  /* 6. dataset QA: a scan line uncovers what the tool found */
  function scan(root) {
    const src = root.dataset.src;
    root.innerHTML = `<img class="under" src="${src}" alt=""><img class="over" src="${src}" alt=""><div class="sc-line"></div><div class="sc-log"></div>`;
    const over = root.querySelector('.over'), line = root.querySelector('.sc-line'), log = root.querySelector('.sc-log');
    const hits = [[0.32, 'face 0.93'], [0.5, 'face 0.95'], [0.52, 'face 0.94']];
    const at = p => { over.style.clipPath = `inset(0 0 ${100 - p * 100}% 0)`; line.style.top = p * 100 + '%'; line.style.opacity = p >= 1 ? 0 : 1; };
    const add = t => log.append(el('div', '', t));
    const L = loop(async wait => {
      at(0); log.textContent = ''; add('$ qa preannotate images/'); await wait(700);
      let k = 0;
      for (let p = 0; p <= 1.001; p += 0.0085) { at(p); while (k < 3 && p > hits[k][0]) add('✓ ' + hits[k++][1]); await wait(24); }
      at(1); add('3 draft boxes, ready for review'); await wait(4200);
    });
    L.still = () => { at(1); add('3 draft boxes, ready for review'); };
    return L;
  }
  return { desk, network, chat, ci, scan };
})();
