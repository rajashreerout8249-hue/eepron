// EEPRON premium motion layer
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // Scroll progress bar
  const bar = Object.assign(document.createElement('div'), { className: 'scroll-progress' });
  document.body.appendChild(bar);

  // Word-by-word headline reveal
  $$('.video-hero h1, .inner-hero-copy h1, .page-hero h1').forEach(h => {
    let n = 0;
    const split = node => [...node.childNodes].forEach(c => {
      if (c.nodeType === 3) {
        const f = document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach(t => {
          if (!t.trim()) return f.append(t);
          const w = document.createElement('span'); w.className = 'w';
          const i = document.createElement('i'); i.textContent = t; i.style.setProperty('--i', n++);
          w.append(i); f.append(w);
        });
        c.replaceWith(f);
      } else if (c.nodeType === 1 && c.tagName !== 'BR') split(c);
    });
    split(h);
  });

  // Extra reveal targets, directions and image wipes
  const add = (sel, cls = '') => $$(sel).forEach(el => { el.classList.add('reveal'); if (cls) el.classList.add(cls); });
  add('.section-heading, .featured-video-heading, .expertise-copy>*, .choose-copy>*, .about-story-copy>*, .footer-grid>div, .newsletter .wrap, .bulk-layout>div, .two-col>div:first-child, .quote-grid blockquote');
  add('.expertise-visual, .about-story-visual', 'from-right');
  add('.about-copy', 'from-left');
  add('.featured-video-frame, .choose-image, .about-photo, .about-story-image-frame, img.bulk-image', 'clip');

  // Stagger siblings
  new Set($$('.reveal').map(e => e.parentElement)).forEach(p => {
    if (p.classList.contains('product-carousel-track')) return;
    [...p.children].filter(c => c.classList.contains('reveal')).forEach((c, i) => c.style.setProperty('--d', (i % 6) * 0.1 + 's'));
  });

  const targets = new Map();
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    (targets.get(e.target) || []).forEach(el => {
      el.classList.add('visible');
      const d = parseFloat(el.style.getPropertyValue('--d')) || 0;
      setTimeout(() => el.classList.add('settled'), 1500 + d * 1000);
    });
  }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  $$('.reveal').forEach(el => {
    const t = el.classList.contains('clip') ? el.parentElement : el; // clipped elements have no visible area to observe
    if (!targets.has(t)) { targets.set(t, []); io.observe(t); }
    targets.get(t).push(el);
  });

  // Parallax (scroll-driven) + progress bar
  const par = [['.hero-video', .22, true], ['.inner-hero>img', .2, true], ['.choose-image>img', .08], ['.about-photo img', .08], ['.about-story-image-frame img', .08]]
    .flatMap(([s, k, top]) => $$(s).map(el => ({ el, k, top })));
  par.forEach(p => { if (!p.top) p.el.setAttribute('data-parallax', ''); });
  let ticking = false;
  const frame = () => {
    ticking = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    if (reduce) return;
    par.forEach(({ el, k, top }) => {
      if (top) return el.style.setProperty('--py', Math.min(scrollY, 900) * k + 'px');
      const r = el.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      el.style.setProperty('--py', (r.top + r.height / 2 - innerHeight / 2) * -k + 'px');
    });
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  frame();

  // Interactive "Why choose us" accordion
  const points = $$('.choose-point');
  points.forEach(pt => { const s = pt.querySelector('h3>span'); if (s) s.textContent = '↓'; });
  points.forEach(pt => pt.addEventListener('click', () => {
    points.forEach(o => { o.classList.toggle('active', o === pt); const s = o.querySelector('h3>span'); if (s) s.textContent = '↓'; });
    const s = pt.querySelector('h3>span'); if (s) s.textContent = '↓';
  }));

  // Magnetic buttons
  if (!reduce && matchMedia('(hover:hover)').matches) {
    $$('.button').forEach(b => {
      b.addEventListener('mousemove', e => {
        const r = b.getBoundingClientRect();
        b.style.translate = `${(e.clientX - r.left - r.width / 2) * .18}px ${(e.clientY - r.top - r.height / 2) * .3}px`;
      });
      b.addEventListener('mouseleave', () => { b.style.translate = ''; });
    });
  }

  // Smooth page transitions between internal pages
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a || a.target || e.metaKey || e.ctrlKey || e.shiftKey || reduce) return;
    const u = new URL(a.href, location.href);
    if (u.origin !== location.origin || (u.pathname === location.pathname && u.hash) || !/\.html$|\/$/.test(u.pathname)) return;
    e.preventDefault(); document.body.classList.add('leaving');
    setTimeout(() => { location.href = a.href; }, 280);
  });
  addEventListener('pageshow', () => document.body.classList.remove('leaving'));
})();
