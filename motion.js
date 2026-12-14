// EEPRON motion layer v2 — Home + About (runs after premium.js)
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // Scroll cue on hero
  const hero = document.querySelector('.video-hero, .about-page-hero');
  if (hero && !reduce) hero.appendChild(Object.assign(document.createElement('div'), { className: 'm-scroll-cue', ariaHidden: 'true' }));

  // Per-item stagger index (--k) for lists and icon groups
  ['.craft-points', '.bulk ul', '.benefit-grid', '.journey-steps', '.about-features', '.inner-card-grid'].forEach(sel =>
    $$(sel).forEach(g => [...g.children].forEach((c, i) => c.style.setProperty('--k', i))));

  // Extra reveal targets
  const add = (sel, cls) => $$(sel).forEach(el => { el.classList.add('reveal'); if (cls) el.classList.add(cls); });
  add('.craft-image', 'clip-soft');
  add('.journey-steps, .craft-points, .bulk ul');
  add('.inner-band .inner-card-grid article');
  add('.gallery-item, .product-card-full');
  // images that are wrapped by clip reveals keep the soft zoom-in
  $$('.craft-image').forEach(el => el.classList.remove('clip-soft'));

  // Staggered delays for new groups
  ['.gallery-grid', '.benefit-grid', '.about-features', '.journey-steps', '.inner-card-grid', '.quote-grid'].forEach(sel =>
    $$(sel).forEach(g => [...g.children].forEach((c, i) => { if (c.classList.contains('reveal')) c.style.setProperty('--d', (i % 6) * 0.1 + 's'); })));

  // Dedicated observer for the new reveal targets (mirrors premium.js behaviour)
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    e.target.classList.add('visible');
    const d = parseFloat(e.target.style.getPropertyValue('--d')) || 0;
    setTimeout(() => e.target.classList.add('settled'), 1500 + d * 1000);
  }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  $$('.reveal:not(.visible)').forEach(el => io.observe(el));

  // Skill bars: drive width from the inline value so CSS can animate from 0
  $$('.skill-row').forEach(row => {
    const bar = row.querySelector('i>span');
    if (!bar) return;
    row.style.setProperty('--w', bar.style.width || '0%');
    const obs = new IntersectionObserver(es => {
      if (es.some(e => e.isIntersecting)) { row.classList.add('is-visible'); obs.disconnect(); }
    }, { threshold: 0.45 });
    obs.observe(row);
  });

  if (reduce || !fine) return;

  // Cursor spotlight on cards
  $$('.benefit-card, .inner-card-grid article, .journey-step').forEach(c => {
    c.addEventListener('pointermove', e => {
      const r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      c.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  // Subtle 3D tilt (applied once the reveal has settled)
  $$('.benefit-card, .quote-grid blockquote, .inner-card-grid article').forEach(c => {
    c.classList.add('tilt');
    c.addEventListener('pointermove', e => {
      if (!c.classList.contains('settled')) return;
      const r = c.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
      c.classList.remove('tilt-out');
      c.style.setProperty('--ry', (px * 8).toFixed(2) + 'deg');
      c.style.setProperty('--rx', (-py * 8).toFixed(2) + 'deg');
      c.style.setProperty('--ty', '-6px');
    });
    c.addEventListener('pointerleave', () => {
      c.classList.add('tilt-out');
      ['--rx', '--ry', '--ty'].forEach(p => c.style.removeProperty(p));
    });
  });

  // Gentle mouse parallax on the expertise visual
  const ev = document.querySelector('.expertise-visual');
  if (ev) {
    const img = ev.querySelector('img'), stamp = ev.querySelector('.quality-stamp');
    ev.addEventListener('pointermove', e => {
      const r = ev.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      if (img) img.style.translate = `${x * 16}px ${y * 12}px`;
      if (stamp) stamp.style.translate = `${x * -26}px ${y * -20}px`;
    });
    ev.addEventListener('pointerleave', () => { if (img) img.style.translate = ''; if (stamp) stamp.style.translate = ''; });
  }
})();
