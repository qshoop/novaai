/* NOVA AI — GSAP + ScrollTrigger animations (graceful if GSAP is missing) */
(function () {
  'use strict';
  const { $, $$, fa } = window.NOVA;
  if (!window.gsap) return;
  gsap.registerPlugin(ScrollTrigger);

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile = matchMedia('(max-width: 900px)').matches;

  function formatCount(el, v) {
    const dec = +el.dataset.dec || 0;
    el.textContent = fa(v, { minimumFractionDigits: dec, maximumFractionDigits: dec });
  }
  function countUp(el) {
    const end = parseFloat(el.dataset.count), o = { v: 0 };
    gsap.to(o, { v: end, duration: reduce ? 0 : 1.6, ease: 'power2.out', onUpdate: () => formatCount(el, o.v), onComplete: () => formatCount(el, end) });
  }

  if (reduce) { $$('[data-count]').forEach(el => formatCount(el, parseFloat(el.dataset.count))); return; }

  /* Hero entrance — one orchestrated sequence */
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
  tl.from('[data-hero]', { y: 34, opacity: 0, duration: .8, stagger: .12 })
    .from('#robot', { y: 60, scale: .92, opacity: 0, duration: 1.2 }, 0.1)
    .from('.robot-halo', { opacity: 0, duration: 1.4 }, 0.1)
    .from('.fcard', { scale: .7, opacity: 0, duration: .8, stagger: .15, ease: 'back.out(1.6)' }, 0.6)
    .from('.feat', { y: 40, opacity: 0, duration: .7, stagger: .08 }, 0.9);

  /* Continuous float (subtle, GPU transforms only) */
  gsap.to('#robot', { y: -14, duration: 3.6, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 1.4 });
  gsap.to('.robot-halo', { opacity: .65, scale: 1.06, duration: 3, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  $$('.fcard').forEach((c, i) => {
    if (mobile && i > 1) return;
    gsap.to(c, { y: i % 2 ? 12 : -12, duration: 2.6 + i * .4, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 1.6 + i * .2 });
  });
  gsap.to('.orb', { x: 40, y: -30, duration: 9, ease: 'sine.inOut', yoyo: true, repeat: -1, stagger: 2 });

  /* Robot parallax on pointer (desktop only) */
  if (!mobile && matchMedia('(hover:hover)').matches) {
    const vis = $('.hero-visual');
    const rx = gsap.quickTo('#robotWrap', 'x', { duration: .8, ease: 'power2.out' });
    const ry = gsap.quickTo('#robotWrap', 'rotationY', { duration: .8, ease: 'power2.out' });
    vis.addEventListener('pointermove', e => {
      const r = vis.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - .5;
      rx(px * 18); ry(px * 6);
    });
    vis.addEventListener('pointerleave', () => { rx(0); ry(0); });
  }

  /* Hero parallax on scroll */
  gsap.to('.swoosh', { yPercent: 12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  /* Section reveals */
  const once = { once: true };
  gsap.from('.dash-copy > *:not(.cube)', { y: 36, opacity: 0, duration: .8, stagger: .1, ease: 'power3.out', scrollTrigger: { trigger: '.dash-copy', start: 'top 80%', ...once } });
  gsap.from('.cube', { opacity: 0, scale: .8, duration: 1.2, scrollTrigger: { trigger: '.dash-copy', start: 'top 70%', ...once } });

  /* Dashboard entrance: container fades, inner pieces slide in, stats count, chart draws */
  ScrollTrigger.create({
    trigger: '#dash', start: 'top 80%', once: true,
    onEnter() {
      gsap.from('#dash', { opacity: 0, duration: .9, ease: 'power2.out' });
      gsap.from('.dtab', { x: 24, opacity: 0, duration: .5, stagger: .07, delay: .3 });
      gsap.from('.stat', { y: 24, opacity: 0, duration: .6, stagger: .12, delay: .4 });
      gsap.from('.chart-card', { y: 30, opacity: 0, duration: .7, delay: .6 });
      $$('[data-count]').forEach(countUp);
      gsap.from('#dots circle', { scale: 0, transformOrigin: 'center', duration: .4, stagger: .1, delay: 1, ease: 'back.out(2)' });
    }
  });

  const batch = (sel, vars = {}) => ScrollTrigger.batch(sel, {
    start: 'top 88%', once: true,
    onEnter: els => gsap.from(els, { y: 44, opacity: 0, duration: .75, stagger: .1, ease: 'power3.out', clearProps: 'transform,opacity', ...vars })
  });
  gsap.from('.sec-head', { y: 24, opacity: 0, duration: .7, scrollTrigger: { trigger: '.tools-sec', start: 'top 80%', ...once } });
  batch('.tool'); batch('.plan'); batch('.testi');
  gsap.from('.pricing-copy > *', { y: 30, opacity: 0, duration: .7, stagger: .1, scrollTrigger: { trigger: '.pricing-copy', start: 'top 85%', ...once } });
  gsap.from('.testi-sec .sec-head', { y: 24, opacity: 0, duration: .7, scrollTrigger: { trigger: '.testi-sec', start: 'top 85%', ...once } });
  gsap.from('.footer-in > *', { y: 26, opacity: 0, duration: .7, stagger: .12, scrollTrigger: { trigger: '.footer', start: 'top 95%', ...once } });

  /* Magnetic-feel hover for primary buttons (desktop only) */
  if (matchMedia('(hover:hover)').matches) {
    $$('.btn-primary.btn-lg').forEach(b => {
      b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * .08, y: (e.clientY - r.top - r.height / 2) * .12, duration: .3 }); });
      b.addEventListener('pointerleave', () => gsap.to(b, { x: 0, y: 0, duration: .5, ease: 'elastic.out(1,.5)' }));
    });
  }

  /* Pause infinite animations when tab hidden */
  document.addEventListener('visibilitychange', () => gsap.ticker[document.hidden ? 'sleep' : 'wake']?.());
  addEventListener('load', () => ScrollTrigger.refresh());
})();
