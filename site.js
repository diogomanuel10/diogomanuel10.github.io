{
  const root = document.documentElement;
  const motion = root.classList.contains('js');
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];

  /* language */
  const setLang = l => {
    root.dataset.l = l;
    root.lang = l;
    try { localStorage.setItem('lang', l); } catch (e) {}
    for (const k of ['pt', 'en']) document.getElementById('b-' + k)?.setAttribute('aria-pressed', String(k === l));
    for (const a of $$('[data-pdf]')) a.href = `cv-${l}.pdf`;
    const tA = $('#tA'), tB = $('#tB');
    if (tA) { tA.textContent = l === 'pt' ? 'CÓDIGO' : 'CODE'; tB.textContent = l === 'pt' ? 'VOLEIBOL' : 'VOLLEYBALL'; }
  };
  setLang(root.dataset.l || 'pt');
  for (const k of ['pt', 'en']) document.getElementById('b-' + k)?.addEventListener('click', () => setLang(k));
  addEventListener('hashchange', () => { const h = location.hash.slice(1); if (h === 'pt' || h === 'en') setLang(h); });

  /* entrance animation: once per session, skippable */
  const intro = document.getElementById('intro');
  if (intro && root.classList.contains('intro')) {
    let done = false;
    const end = fast => {
      if (done) return; done = true;
      try { sessionStorage.setItem('intro', '1'); } catch (e) {}
      const rm = () => { root.classList.remove('intro', 'skip'); intro.remove(); };
      if (fast) { root.classList.add('skip'); setTimeout(rm, 260); } else rm();
    };
    intro.querySelector('.l2').addEventListener('animationend', () => end(false));
    setTimeout(() => end(false), 2600);
    intro.addEventListener('click', () => end(true));
    addEventListener('keydown', () => end(true), { once: true });
  } else intro?.remove();

  /* screenshot rotators (buttons always work; auto-advance only with motion) */
  for (const st of $$('[data-rot]')) {
    const imgs = [...st.querySelectorAll('img')];
    const btns = [...st.closest('.media').querySelectorAll('.dots button')];
    let i = 0, hold = false;
    const show = n => {
      i = (n + imgs.length) % imgs.length;
      imgs.forEach((im, k) => im.classList.toggle('on', k === i));
      btns.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
    };
    btns.forEach((b, k) => b.addEventListener('click', () => { show(k); hold = true; }));
    if (motion) {
      const media = st.closest('.media');
      media.addEventListener('pointerenter', () => hold = true);
      media.addEventListener('pointerleave', () => hold = false);
      setInterval(() => { if (!hold && !document.hidden) show(i + 1); }, 4500);
    }
  }

  if (motion) {
    /* name letters */
    const nm = $('#name');
    if (nm) {
      nm.setAttribute('aria-label', nm.textContent);
      let k = 0;
      nm.innerHTML = nm.textContent.split(' ').map(w => `<span class="w" aria-hidden="true">${[...w].map(c => `<span style="transition-delay:${k++ * 35}ms">${c}</span>`).join('')}</span>`).join(' ');
      const go = () => requestAnimationFrame(() => requestAnimationFrame(() => nm.classList.add('in')));
      if (root.classList.contains('intro')) setTimeout(go, 1750); else go();
    }

    /* reveal on view */
    const io = new IntersectionObserver(es => {
      for (const e of es) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }, { rootMargin: '0px 0px -8% 0px' });
    for (const el of $$('.rv')) {
      const sib = [...el.parentElement.children].filter(x => x.classList.contains('rv'));
      el.style.transitionDelay = Math.min(sib.indexOf(el), 5) * 90 + 'ms';
      io.observe(el);
    }

    /* count up */
    const cio = new IntersectionObserver(es => {
      for (const e of es) {
        if (!e.isIntersecting) continue;
        cio.unobserve(e.target);
        const el = e.target, n = +el.dataset.n, pre = el.dataset.p || '', t0 = performance.now();
        const tick = t => {
          const u = Math.min((t - t0) / 1400, 1), v = 1 - (1 - u) ** 3;
          el.textContent = pre + Math.round(n * v);
          if (u < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }
    }, { threshold: .6 });
    for (const el of $$('[data-n]')) { el.textContent = (el.dataset.p || '') + '0'; cio.observe(el); }

    /* scroll progress + timeline drawing */
    const prog = $('#prog'), tls = $$('.tl');
    const onScroll = () => {
      const h = root.scrollHeight - innerHeight;
      prog.style.transform = `scaleX(${h > 0 ? scrollY / h : 0})`;
      for (const tl of tls) {
        const r = tl.getBoundingClientRect();
        const p = Math.max(0, Math.min(1, (innerHeight * .8 - r.top) / r.height));
        tl.style.setProperty('--p', p.toFixed(3));
      }
    };
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll);
    onScroll();

    /* tilt */
    if (matchMedia('(pointer: fine)').matches) {
      for (const m of $$('.media')) {
        const t = m.querySelector('.tilt');
        m.addEventListener('pointermove', e => {
          const r = m.getBoundingClientRect();
          t.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 8 + 'deg');
          t.style.setProperty('--rx', -((e.clientY - r.top) / r.height - .5) * 6 + 'deg');
        });
        m.addEventListener('pointerleave', () => { t.style.setProperty('--rx', '0deg'); t.style.setProperty('--ry', '0deg'); });
      }
    }
  }

  /* volleyball court */
  const svg = $('#court');
  if (svg) {
    const NS = 'http://www.w3.org/2000/svg';
    const pg = $('#players'), ball = $('#ball'), sh = $('#shadow'), rip = $('#ripple'), sc = [$('#sA'), $('#sB')];
    const spots = [[255, 110], [255, 190], [255, 270], [130, 110], [130, 190], [130, 270]];
    const mk = (x, y, side) => {
      const c = document.createElementNS(NS, 'circle');
      c.setAttribute('r', 12);
      c.setAttribute('fill', side ? '#fff' : '#0f141d');
      c.setAttribute('stroke', side ? '#0f141d' : '#fff');
      c.setAttribute('stroke-width', 2.5);
      pg.appendChild(c);
      return { c, x, y, hx: x, hy: y, tx: x, ty: y };
    };
    const team = [spots.map(([x, y]) => mk(x, y, 0)), spots.map(([x, y]) => mk(600 - x, y, 1))];
    const draw = () => { for (const t of team) for (const p of t) { p.c.setAttribute('cx', p.x.toFixed(1)); p.c.setAttribute('cy', p.y.toFixed(1)); } };
    draw();

    if (motion) {
      const rnd = (a, b) => a + Math.random() * (b - a);
      const pick = a => a[Math.floor(Math.random() * a.length)];
      const score = [0, 0];
      let serve = 0, queue = [], seg = null, ripT = -1, ripAt = [0, 0], wait = 0, angle = 0, visible = true;
      const ox = s => s ? (x => 600 - x) : (x => x);
      const rally = () => {
        const segs = [];
        const sx = serve ? 565 : 35, sy = rnd(90, 290);
        let side = 1 - serve;
        let from = [sx, sy];
        let p = pick(team[side].slice(3));
        let to = [p.hx + rnd(-15, 15), p.hy + rnd(-25, 25)];
        segs.push({ from, to, h: 75, d: 1150, who: p });
        const crossings = 1 + Math.floor(Math.random() * 3);
        for (let k = 0; k < crossings; k++) {
          const setter = team[side][1], f = ox(side);
          const sTo = [f(270), rnd(160, 220)];
          segs.push({ from: to, to: sTo, h: 55, d: 750, who: setter });
          const att = pick([team[side][0], team[side][2]]);
          const aTo = [f(rnd(235, 265)), att.hy + rnd(-10, 10)];
          segs.push({ from: sTo, to: aTo, h: 70, d: 800, who: att });
          side = 1 - side;
          const g = ox(side);
          if (k === crossings - 1) {
            segs.push({ from: aTo, to: [g(rnd(80, 270)), rnd(85, 295)], h: 22, d: 430, end: 1 - side });
          } else {
            const def = pick(team[side].slice(3));
            const dTo = [def.hx + rnd(-20, 20), def.hy + rnd(-30, 30)];
            segs.push({ from: aTo, to: dTo, h: 22, d: 450, who: def });
            to = dTo;
          }
        }
        return segs;
      };
      let last = performance.now();
      const frame = now => {
        const dt = Math.min(now - last, 50); last = now;
        if (visible && !document.hidden) {
          if (!seg && wait <= 0) {
            if (!queue.length) queue = rally();
            seg = queue.shift(); seg.t = 0;
            if (seg.who) { seg.who.tx = seg.to[0]; seg.who.ty = seg.to[1]; }
          }
          if (seg) {
            seg.t += dt;
            const u = Math.min(seg.t / seg.d, 1);
            const x = seg.from[0] + (seg.to[0] - seg.from[0]) * u;
            const y = seg.from[1] + (seg.to[1] - seg.from[1]) * u;
            const z = 4 * seg.h * u * (1 - u);
            angle += dt * .4;
            ball.setAttribute('transform', `translate(${x.toFixed(1)} ${(y - z).toFixed(1)}) rotate(${angle.toFixed(0)}) scale(${(1 + z / 160).toFixed(3)})`);
            sh.setAttribute('cx', x.toFixed(1)); sh.setAttribute('cy', (y + 6).toFixed(1));
            sh.setAttribute('rx', (10 - z / 14).toFixed(1)); sh.setAttribute('opacity', (.28 - z / 420).toFixed(2));
            if (u >= 1) {
              if (seg.who) { seg.who.tx = seg.who.hx; seg.who.ty = seg.who.hy; }
              if (seg.end !== undefined) {
                score[seg.end]++;
                if (score[seg.end] > 25) { score[0] = 0; score[1] = 0; }
                sc[0].textContent = score[0]; sc[1].textContent = score[1];
                serve = seg.end; ripT = 0; ripAt = seg.to; wait = 900;
              }
              seg = null;
            }
          } else wait -= dt;
          if (ripT >= 0) {
            ripT += dt;
            const v = Math.min(ripT / 650, 1);
            rip.setAttribute('cx', ripAt[0]); rip.setAttribute('cy', ripAt[1]);
            rip.setAttribute('r', (6 + 34 * v).toFixed(1)); rip.setAttribute('opacity', (.9 * (1 - v)).toFixed(2));
            if (v >= 1) ripT = -1;
          }
          for (const t of team) for (const p of t) { p.x += (p.tx - p.x) * .06; p.y += (p.ty - p.y) * .06; }
          draw();
        }
        requestAnimationFrame(frame);
      };
      new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(svg);
      requestAnimationFrame(frame);
    }
  }
}
