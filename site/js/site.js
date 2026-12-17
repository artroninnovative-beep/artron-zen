(() => {
  const D = document;
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = () => matchMedia('(pointer:fine)').matches && innerWidth > 860;

  const revealNear = () => {
    D.querySelectorAll('[data-r]').forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.top < innerHeight * 0.95 && r.bottom > 0) el.classList.add('in');
    });
  };

  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px 0px 0px', threshold: 0.01 });
  D.querySelectorAll('[data-r]').forEach(el => io.observe(el));
  if (RM) D.querySelectorAll('[data-r]').forEach(el => el.classList.add('in'));
  revealNear();
  addEventListener('load', revealNear);

  const bar = D.getElementById('bar');
  const hero = D.getElementById('hero');
  const tickBar = () => {
    if (!bar) return;
    if (!hero) { bar.classList.add('lt'); return; }
    bar.classList.toggle('lt', hero.getBoundingClientRect().bottom < 72);
  };
  tickBar();

  /* thin brush scroll-progress */
  const prog = D.createElement('div');
  prog.className = 'ink-progress';
  prog.setAttribute('aria-hidden', 'true');
  prog.innerHTML = '<span></span>';
  D.body.appendChild(prog);
  const tickProg = () => {
    const doc = D.documentElement;
    const max = Math.max(1, doc.scrollHeight - innerHeight);
    prog.style.setProperty('--p', (scrollY / max).toFixed(4));
    const paper = !bar || bar.classList.contains('lt');
    prog.classList.toggle('paper', !!paper);
  };
  tickProg();

  addEventListener('scroll', () => { tickBar(); revealNear(); tickProg(); }, { passive: true });
  addEventListener('resize', () => { tickBar(); revealNear(); tickProg(); });

  /* editorial hero: ken burns is CSS; tilt, parallax, mist, type play */
  const ed = D.querySelector('.subhero.editorial');
  if (ed) {
    const scene = ed.querySelector('.scene');
    if (scene && !scene.closest('.scene-tilt')) {
      const tilt = D.createElement('div');
      tilt.className = 'scene-tilt';
      scene.parentNode.insertBefore(tilt, scene);
      tilt.appendChild(scene);
    }
    if (scene && !RM) {
        ['a', 'b'].forEach(n => {
          const d = D.createElement('div');
          d.className = 'drift ' + n;
          d.setAttribute('aria-hidden', 'true');
          ed.insertBefore(d, ed.querySelector('.scrim'));
        });
    }
    const tiltEl = ed.querySelector('.scene-tilt');
    const play = () => {
      ed.classList.add('play');
      const h1 = ed.querySelector('h1');
      if (h1) {
        const done = () => h1.classList.add('wiped');
        h1.addEventListener('animationend', done, { once: true });
        setTimeout(done, 2000);
      }
    };
    if (RM) { ed.classList.add('play'); const h1=ed.querySelector('h1'); if(h1) h1.classList.add('wiped'); }
    else requestAnimationFrame(play);

    if (!RM && tiltEl) {
      let mx = 0, my = 0, cx = 0, cy = 0, running = false;
      const apply = () => {
        const py = hero ? Math.min(40, Math.max(0, -hero.getBoundingClientRect().top * 0.12)) : 0;
        tiltEl.style.setProperty('--tx', cx.toFixed(2) + 'px');
        tiltEl.style.setProperty('--ty', cy.toFixed(2) + 'px');
        tiltEl.style.setProperty('--py', py.toFixed(2) + 'px');
      };
      const loop = () => {
        running = true;
        cx += (mx - cx) * 0.08;
        cy += (my - cy) * 0.08;
        apply();
        if (fine() && (Math.abs(mx - cx) > 0.05 || Math.abs(my - cy) > 0.05)) requestAnimationFrame(loop);
        else running = false;
      };
      if (fine()) {
        ed.addEventListener('pointermove', e => {
          const r = ed.getBoundingClientRect();
          mx = ((e.clientX - r.left) / r.width - 0.5) * 22;
          my = ((e.clientY - r.top) / r.height - 0.5) * 14;
          if (!running) loop();
        }, { passive: true });
        ed.addEventListener('pointerleave', () => { mx = 0; my = 0; if (!running) loop(); });
      }
      addEventListener('scroll', apply, { passive: true });
      apply();
    }
  }

  /* ink ripple on buttons and primary links */
  if (!RM) {
    const targets = D.querySelectorAll('.btn, .hcta, .ilink, .alink, .modgrid a');
    targets.forEach(el => {
      el.classList.add('inkable');
      el.addEventListener('pointerdown', e => {
        if (e.pointerType === 'touch' && e.button !== 0 && e.button !== -1) return;
        const r = el.getBoundingClientRect();
        const size = Math.max(r.width, r.height) * 1.15;
        const s = D.createElement('span');
        s.className = 'ink-ripple';
        s.style.width = s.style.height = size + 'px';
        s.style.left = (e.clientX - r.left - size / 2) + 'px';
        s.style.top = (e.clientY - r.top - size / 2) + 'px';
        el.appendChild(s);
        s.addEventListener('animationend', () => s.remove());
      });
    });
  }

  const sec = D.querySelector('.acad-C');
  if (sec) {
    const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    const tickPath = () => {
      if (RM) {
        sec.querySelectorAll('.bs').forEach(x => x.style.setProperty('--d', '0'));
        sec.querySelectorAll('.nd, .stg').forEach(n => n.classList.add('on'));
        return;
      }
      const r = sec.querySelector('.avis').getBoundingClientRect();
      const h = Math.max(r.height, 320);
      let p = (innerHeight * 0.92 - r.top) / Math.min(h * 0.72, innerHeight * 0.8);
      p = Math.min(1, Math.max(0, p));
      p = ease(p);
      sec.querySelectorAll('.bs').forEach(x => x.style.setProperty('--d', (1 - p).toFixed(4)));
      const th = innerWidth < 861 ? [0.12, 0.45, 0.78] : [0.2, 0.5, 0.82];
      sec.querySelectorAll('.nd').forEach((n, i) => n.classList.toggle('on', p >= th[i] - 0.04));
      sec.querySelectorAll('.stg').forEach((s, i) => s.classList.toggle('on', p >= th[i] - 0.04));
    };
    tickPath();
    addEventListener('scroll', tickPath, { passive: true });
    addEventListener('resize', tickPath);
  }
})();
