(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const pages = $$('.page'), links = $$('.tabs a'), pill = $('.pill'), nav = $('.nav');
  const toast = msg => { const t = $('.toast'); t.textContent = msg; t.classList.add('show'); setTimeout(() => t.classList.remove('show'), 2400); };

  window.addEventListener('load', () => setTimeout(() => document.body.classList.add('loaded'), 350));

  /* page router */
  const movePill = el => { if (!el || !pill) return; pill.style.left = el.offsetLeft + 'px'; pill.style.width = el.offsetWidth + 'px'; };
  const reveal = page => {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
    $$('.r', page).forEach((el, i) => { el.classList.remove('in'); el.style.transitionDelay = Math.min(i * 60, 480) + 'ms'; io.observe(el); });
  };
  const go = id => {
    const page = $('#' + id) || pages[0];
    pages.forEach(p => p.classList.toggle('active', p === page));
    links.forEach(a => a.classList.toggle('on', a.hash === '#' + page.id));
    movePill($('.tabs a.on'));
    nav.classList.remove('open');
    window.scrollTo({ top: 0 });
    reveal(page);
    if (page.id === 'about') counters();
  };
  $$('[data-link]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); history.pushState(null, '', a.hash); go(a.hash.slice(1)); }));
  window.addEventListener('popstate', () => go(location.hash.slice(1) || 'about'));
  window.addEventListener('resize', () => movePill($('.tabs a.on')));
  $('.burger').addEventListener('click', () => nav.classList.toggle('open'));

  /* typing effect */
  const tEl = $('.type'), words = tEl.dataset.words.split('|');
  let w = 0, c = 0, del = false;
  (function type() {
    const word = words[w];
    tEl.textContent = word.slice(0, c += del ? -1 : 1);
    let d = del ? 35 : 70;
    if (!del && c === word.length) { del = true; d = 1600; }
    else if (del && c === 0) { del = false; w = (w + 1) % words.length; d = 300; }
    setTimeout(type, d);
  })();

  /* counters */
  function counters() {
    $$('[data-count]').forEach(el => {
      const end = +el.dataset.count, dec = +(el.dataset.dec || 0), t0 = performance.now();
      const step = t => { const p = Math.min((t - t0) / 1400, 1), v = end * (1 - Math.pow(1 - p, 3)); el.textContent = v.toFixed(dec); if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    });
  }

  /* custom cursor + magnetic buttons + tilt (pointer devices only) */
  if (matchMedia('(hover:hover)').matches) {
    const cur = $('.cursor');
    addEventListener('mousemove', e => { cur.style.left = e.clientX + 'px'; cur.style.top = e.clientY + 'px'; });
    $$('a,button,.tilt').forEach(el => { el.addEventListener('mouseenter', () => cur.classList.add('big')); el.addEventListener('mouseleave', () => cur.classList.remove('big')); });
    $$('.magnetic').forEach(b => {
      b.addEventListener('mousemove', e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .25}px,${(e.clientY - r.top - r.height / 2) * .35}px)`; });
      b.addEventListener('mouseleave', () => b.style.transform = '');
    });
    $$('.tilt').forEach(card => {
      card.addEventListener('mousemove', e => {
        const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        card.style.transform = `perspective(900px) rotateX(${(.5 - y) * 6}deg) rotateY(${(x - .5) * 6}deg) translateY(-4px)`;
        card.style.setProperty('--x', x * 100 + '%'); card.style.setProperty('--y', y * 100 + '%');
      });
      card.addEventListener('mouseleave', () => card.style.transform = '');
    });
  }

  /* project filters */
  $$('.filters button').forEach(b => b.addEventListener('click', () => {
    $$('.filters button').forEach(x => x.classList.toggle('on', x === b));
    $$('.proj').forEach(p => p.classList.toggle('hide', b.dataset.f !== 'all' && !p.dataset.cat.includes(b.dataset.f)));
  }));

  /* copy email */
  $('.copy').addEventListener('click', e => navigator.clipboard.writeText(e.target.dataset.copy).then(() => toast('Email copied to clipboard')));

  /* contact form -> opens mail app (no backend needed) */
  $('#form').addEventListener('submit', e => {
    e.preventDefault();
    const f = new FormData(e.target);
    location.href = `mailto:swayanshumallik49@gmail.com?subject=${encodeURIComponent('Portfolio enquiry from ' + f.get('name'))}&body=${encodeURIComponent(f.get('msg') + '\n\n— ' + f.get('name') + ' (' + f.get('email') + ')')}`;
    toast('Opening your mail app…'); e.target.reset();
  });

  go(location.hash.slice(1) || 'about');
})();
