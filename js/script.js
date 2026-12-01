/* NOVA AI — core: helpers, navigation, modals, toasts, forms */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const fa = (n, o) => Number(n).toLocaleString('fa-IR', o);

  /* ---------- Toast ---------- */
  function toast(msg, ms = 2800) {
    const box = $('#toasts');
    const t = document.createElement('div');
    t.className = 'toast'; t.textContent = msg; t.setAttribute('role', 'status');
    box.appendChild(t);
    setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 320); }, ms);
  }

  /* ---------- Modals ---------- */
  let lastFocus = null;
  function closeModals() {
    $$('.modal:not([hidden])').forEach(m => m.hidden = true);
    document.body.style.overflow = '';
    if (lastFocus) { lastFocus.focus?.(); lastFocus = null; }
    document.dispatchEvent(new Event('nova:modal-closed'));
  }
  function openModal(id) {
    const m = document.getElementById(id); if (!m) return;
    if (!lastFocus) lastFocus = document.activeElement;
    $$('.modal:not([hidden])').forEach(x => x.hidden = true);
    m.hidden = false; document.body.style.overflow = 'hidden';
    closeNav();
    (m.querySelector('input,button.btn') || m.querySelector('button'))?.focus();
    document.dispatchEvent(new CustomEvent('nova:modal-opened', { detail: id }));
  }
  document.addEventListener('click', e => {
    const o = e.target.closest('[data-open]');
    if (o) { e.preventDefault(); openModal(o.dataset.open); return; }
    if (e.target.closest('[data-close]') || e.target.classList.contains('modal')) closeModals();
    const t = e.target.closest('[data-toast]');
    if (t) { e.preventDefault(); toast(t.dataset.toast); }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeModals(); closeNav(); } });
  document.addEventListener('change', e => { const t = e.target.closest('input[data-toast]'); if (t) toast(t.dataset.toast); });

  /* ---------- Mobile nav ---------- */
  const burger = $('#burger'), nav = $('#nav');
  function closeNav() { nav.classList.remove('open'); burger.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); }
  burger.addEventListener('click', () => {
    const o = nav.classList.toggle('open');
    burger.classList.toggle('open', o); burger.setAttribute('aria-expanded', o);
  });
  $$('.nav a').forEach(a => a.addEventListener('click', closeNav));
  window.addEventListener('resize', () => { if (innerWidth > 900) closeNav(); });

  /* ---------- Header state, progress, active link ---------- */
  const header = $('#header'), prog = $('#progress');
  const links = $$('.nav a[href^="#"]');
  const secs = links.map(a => $(a.getAttribute('href'))).filter(Boolean);
  let tick = false;
  function onScroll() {
    header.classList.toggle('scrolled', scrollY > 24);
    const h = document.documentElement.scrollHeight - innerHeight;
    prog.style.transform = `scaleX(${h > 0 ? scrollY / h : 0})`;
let cur = secs[0];

const marker = 180;

secs.forEach(s => {
  const rect = s.getBoundingClientRect();

  if (rect.top <= marker && rect.bottom > marker) {
    cur = s;
  }
});

links.forEach(a => {
  a.classList.toggle(
    'active',
    a.getAttribute('href') === '#' + cur.id
  );
});
    links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + cur.id));
    tick = false;
  }
  window.addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* ---------- Simulated login / register ---------- */
  $$('form[data-form]').forEach(f => f.addEventListener('submit', e => {
    e.preventDefault();
    const kind = f.dataset.form, d = Object.fromEntries(new FormData(f));
    const err = f.querySelector('.err');
    const mail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (kind === 'register' && (d.name || '').trim().length < 3) return err.textContent = 'نام کامل خود را وارد کنید.';
    if (!mail.test(d.email || '')) return err.textContent = 'ایمیل واردشده معتبر نیست.';
    if ((d.pass || '').length < (kind === 'register' ? 6 : 4)) return err.textContent = kind === 'register' ? 'رمز عبور باید دست‌کم ۶ نویسه باشد.' : 'رمز عبور باید دست‌کم ۴ نویسه باشد.';
    err.textContent = '';
    const btn = f.querySelector('button[type=submit]'), old = btn.textContent;
    btn.disabled = true; btn.textContent = 'لطفاً صبر کنید…';
    setTimeout(() => {
      btn.disabled = false; btn.textContent = old; f.reset(); closeModals();
      toast(kind === 'login' ? 'خوش آمدید! ورود نمایشی با موفقیت انجام شد.' : 'حساب نمایشی شما ساخته شد 🎉');
      const hi = $('.dash-top h4'); if (hi && d.name) hi.textContent = `سلام، ${d.name.trim().split(' ')[0]} 👋`;
    }, 900);
  }));

  window.NOVA = { $, $$, fa, toast, openModal, closeModals };
})();
