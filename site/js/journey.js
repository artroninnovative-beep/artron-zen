// Progressive enhancement for the six static pages.
(() => {
  const root = document.documentElement;
  const one = (q, scope = document) => scope.querySelector(q);
  const all = (q, scope = document) => [...scope.querySelectorAll(q)];
  if (location.protocol === 'file:') {
    for (const a of all('a[href]')) {
      if (a.protocol === 'file:' && a.pathname.endsWith('/') && !a.getAttribute('href').startsWith('#')) a.pathname += 'index.html';
    }
  }
  const header = one('#bar');
  const menu = one('.menu');
  function setMenu(open) {
    header.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
  }
  menu.addEventListener('click', () => setMenu(!header.classList.contains('open')));
  document.addEventListener('click', e => {
    if (!menu.contains(e.target)) setMenu(false);
  });
  document.addEventListener('focusin', e => {
    if (!header.contains(e.target)) setMenu(false);
    for (let p = e.target; p && p.classList; p = p.parentElement) {
      if (p.hasAttribute('data-r')) p.classList.add('in');
    }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && header.classList.contains('open')) {
      setMenu(false);
      menu.focus();
    }
  });
  matchMedia('(max-width: 860px)').addEventListener('change', () => setMenu(false));
  const pause = one('.pause');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let noGL = false;
  const still = on => {
    root.classList.toggle('still', on || noGL);
    if (pause) {
      pause.hidden = motion.matches || noGL;
      pause.setAttribute('aria-pressed', String(on || noGL));
      one('span', pause).textContent = on ? 'เล่นภาพ' : 'ใช้ภาพนิ่ง';
    }
    dispatchEvent(new Event('scenechange'));
  };
  window.stillFallback = () => { noGL = true; still(true); };
  if (pause) {
    pause.addEventListener('click', () => still(!root.classList.contains('still')));
    one('#dust').addEventListener('webglcontextlost', window.stillFallback);
    if (motion.matches) pause.hidden = true;
    // A local multi-file copy cannot import ES modules in file mode.
    if (location.protocol === 'file:' && !window.singlePreview) window.stillFallback();
  }
  motion.addEventListener('change', () => still(motion.matches));
  const filter = one('.work-filter');
  if (filter) {
    const buttons = all('button', filter);
    const entries = all('[data-industry]');
    const apply = (category) => {
      for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.filter === category));
      for (const item of entries) {
        item.hidden = category !== 'all' && !item.dataset.industry.split(' ').includes(category);
      }
      one('[role="status"]', filter).textContent = entries.filter(item => !item.hidden).length + ' ผลงาน';
    };
    filter.hidden = false;
    for (const button of buttons) button.addEventListener('click', () => apply(button.dataset.filter));
    const showTarget = () => {
      const target = document.getElementById(location.hash.slice(1));
      if (target && target.matches('[data-industry]') && target.hidden) {
        apply('all');
        target.scrollIntoView();
      }
    };
    apply('all');
    addEventListener('hashchange', showTarget);
  }
  const industry = one('[name="industry"]');
  if (industry && !industry.value) {
    const topics = new Map([['factory','โรงงาน'],['hospital','โรงพยาบาล'],['energy','พลังงาน'],['agri','เกษตรกรรม']]);
    industry.value = topics.get(new URLSearchParams(location.search).get('topic')) || '';
  }
  for (const form of all('.qform')) {
    const fallback = one('.fallback', form);
    const status = one('[role="status"]', fallback);
    const draft = one('textarea', fallback);
    const body = () => all('[name]',form).filter(el => el.value.trim()).map(el => {
      const title = el.labels[0].textContent.replace(' (จำเป็น)','');
      return title + '  ' + el.value.trim();
    }).join('\r\n');
    fallback.hidden = false;
    form.addEventListener('input', () => { status.textContent = ''; draft.hidden = true; });
    form.addEventListener('submit', e => {
      e.preventDefault();
      const text = body();
      const url = form.action + '?subject=' + encodeURIComponent(form.dataset.subject) + '&body=' + encodeURIComponent(text);
      if (url.length > 1900) {
        status.textContent = 'ข้อความยาวเกินลิงก์อีเมล คัดลอกข้อความแล้ววางในอีเมลได้เลย';
        draft.value = text; draft.hidden = false; draft.select();
        return;
      }
      status.textContent = 'หากแอปอีเมลไม่เปิด ให้คัดลอกข้อความไปส่งเอง';
      location.href = url;
    });
    one('.copy-mail', form).addEventListener('click', async () => {
      if (!form.reportValidity()) return;
      const text = body();
      try {
        await navigator.clipboard.writeText(text);
        status.textContent = 'คัดลอกแล้ว วางในอีเมลแล้วกดส่งได้เลย';
      } catch {
        draft.value = text; draft.hidden = false; draft.select();
        status.textContent = 'เลือกข้อความด้านล่างแล้วคัดลอก';
      }
    });
  }
  for (const button of all('.map-load')) {
    const frame = one('.frame', button.closest('.gmap'));
    const map = one('iframe',frame);
    button.addEventListener('click', () => {
      if (!map.hasAttribute('src')) map.src = map.dataset.map;
      frame.hidden = !frame.hidden;
      button.setAttribute('aria-expanded', String(!frame.hidden));
      button.textContent = frame.hidden ? 'ดูแผนที่จาก Google Maps' : 'ซ่อนแผนที่';
    });
  }
})();
