/* NOVA AI — interactive features (all simulated on the frontend) */
(function () {
  'use strict';
  const { $, $$, fa, toast, openModal } = window.NOVA;

  /* ---------- Dashboard tabs ---------- */
  const tabs = $$('.dtab'), panes = $$('.tabpane');
  function showTab(name) {
    tabs.forEach(t => { const on = t.dataset.tab === name; t.classList.toggle('active', on); t.setAttribute('aria-selected', on); });
    panes.forEach(p => p.classList.toggle('active', p.dataset.pane === name));
    if (name === 'overview') drawChart();
    if (name === 'docs') requestAnimationFrame(() => { const i = $('.bar i'); i.style.transition = 'width 1s'; i.style.width = i.dataset.w + '%'; });
    if (name === 'chat' && !$('#miniMsgs').children.length) addMsg($('#miniMsgs'), 'سلام! من دستیار نووا هستم. چطور می‌توانم کمکتان کنم؟', 'bot');
  }
  tabs.forEach(t => t.addEventListener('click', () => showTab(t.dataset.tab)));

  /* ---------- Chart ---------- */
  const DATA = {
    7: { l: ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه'], v: [38, 62, 50, 88, 56, 74, 34] },
    30: { l: ['هفته ۱', 'هفته ۲', 'هفته ۳', 'هفته ۴', 'هفته ۵'], v: [52, 70, 64, 92, 80] }
  };
  const W = 520, H = 170, PAD = 14;
  function drawChart() {
    const range = $('#rangeSel').value, d = DATA[range], n = d.v.length;
    const step = (W - PAD * 2) / (n - 1);
    const pts = d.v.map((v, i) => [W - PAD - i * step, H - 14 - (v / 100) * (H - 40)]); // RTL: first point on the right
    let path = `M${pts[0][0]},${pts[0][1]}`;
    for (let i = 1; i < n; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], cx = (x0 + x1) / 2;
      path += ` C${cx},${y0} ${cx},${y1} ${x1},${y1}`;
    }
    $('#line').setAttribute('d', path);
    $('#area').setAttribute('d', `${path} L${pts[n - 1][0]},${H} L${pts[0][0]},${H}Z`);
    $('#grid').innerHTML = [0, 1, 2, 3].map(i => `<line x1="0" x2="${W}" y1="${14 + i * 44}" y2="${14 + i * 44}" stroke="#24264A" stroke-dasharray="3 5" opacity=".6"/>`).join('');
    $('#dots').innerHTML = pts.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="5" data-i="${i}" tabindex="0" aria-label="${d.l[i]}: ${fa(d.v[i] * 12)} درخواست"/>`).join('');
    $('#chartX').innerHTML = d.l.map(x => `<span>${x}</span>`).join('');
    const line = $('#line'), len = line.getTotalLength?.() || 800;
    line.style.strokeDasharray = len; line.style.strokeDashoffset = len;
    line.getBoundingClientRect();
    line.style.transition = 'stroke-dashoffset 1.2s ease'; line.style.strokeDashoffset = 0;
    window.NOVA.chartData = d;
  }
  $('#rangeSel').addEventListener('change', drawChart);
  const tip = $('#chartTip');
  function showTip(c) {
    const d = window.NOVA.chartData, i = +c.dataset.i, card = $('.chart-card').getBoundingClientRect(), r = c.getBoundingClientRect();
    tip.textContent = `${d.l[i]}: ${fa(d.v[i] * 12)} درخواست`; tip.hidden = false;
    tip.style.left = (r.left + r.width / 2 - card.left) + 'px'; tip.style.top = (r.top - card.top) + 'px';
  }
  const dots = $('#dots');
  dots.addEventListener('mouseover', e => e.target.matches('circle') && showTip(e.target));
  dots.addEventListener('focusin', e => e.target.matches('circle') && showTip(e.target));
  dots.addEventListener('click', e => e.target.matches('circle') && showTip(e.target));
  dots.addEventListener('mouseleave', () => tip.hidden = true);
  dots.addEventListener('focusout', () => tip.hidden = true);
  drawChart();

  /* ---------- Chat engine (predefined replies) ---------- */
  const REPLIES = [
    [/قیمت|هزینه|پلن|طرح|اشتراک/, 'طرح پایه ۹۹ هزار تومان، طرح حرفه‌ای ۲۹۹ هزار تومان و طرح سازمانی ۹۹۹ هزار تومان در ماه است. طرح حرفه‌ای محبوب‌ترین انتخاب کاربران است.'],
    [/تصویر|عکس|نقاشی/, 'با ابزار تولید تصویر، فقط کافی است صحنهٔ موردنظرتان را توصیف کنید؛ مثلاً «شهر آینده‌نگر در شب با نورهای بنفش». در چند ثانیه چند نمونه می‌گیرید.'],
    [/امکانات|ویژگی|چه کار/, 'نووا AI چت هوشمند، تولید تصویر، تولید متن، تحلیل داده و تبدیل گفتار به متن را در یک پنل کنار هم قرار داده است.'],
    [/پشتیبان|کمک|مشکل/, 'تیم پشتیبانی هر روز و ۲۴ ساعته پاسخگوست. کاربران طرح حرفه‌ای به پشتیبانی اولویت‌دار دسترسی دارند.'],
    [/داده|تحلیل|گزارش/, 'فایل یا اعداد خود را وارد کنید تا ابزار تحلیل داده روندها را پیدا کند و یک گزارش خلاصه برایتان بنویسد.'],
    [/متن|محتوا|مقاله|پست/, 'برای تولید محتوا موضوع، لحن و طول متن را بگویید. مقاله، توضیح محصول و پست شبکه‌های اجتماعی از پرکاربردترین خروجی‌هاست.'],
    [/سلام|درود|hi|hello/i, 'سلام! خوش آمدید 👋 دربارهٔ قیمت‌ها، امکانات یا ابزارها بپرسید.'],
    [/ممنون|مرسی|تشکر/, 'خواهش می‌کنم! اگر سؤال دیگری دارید در خدمتم.']
  ];
  const FALLBACK = 'این یک دموی نمایشی است و پاسخ‌ها از پیش تعریف شده‌اند. دربارهٔ «قیمت»، «امکانات»، «تولید تصویر» یا «پشتیبانی» بپرسید.';
  function addMsg(box, text, who) {
    const m = document.createElement('div'); m.className = 'msg ' + who; m.textContent = text;
    box.appendChild(m); box.scrollTop = box.scrollHeight; return m;
  }
  function reply(box, q) {
    const typing = document.createElement('div'); typing.className = 'msg bot typing'; typing.innerHTML = '<i></i><i></i><i></i>';
    box.appendChild(typing); box.scrollTop = box.scrollHeight;
    const hit = REPLIES.find(r => r[0].test(q));
    setTimeout(() => { typing.remove(); addMsg(box, hit ? hit[1] : FALLBACK, 'bot'); }, 700 + Math.random() * 500);
  }
  function wireChat(form, input, box) {
    form.addEventListener('submit', e => {
      e.preventDefault(); const q = input.value.trim(); if (!q) return;
      addMsg(box, q, 'me'); input.value = ''; reply(box, q);
    });
  }
  wireChat($('#miniForm'), $('#miniInput'), $('#miniMsgs'));
  wireChat($('#chatForm'), $('#chatInput'), $('#chatMsgs'));

  /* floating chat panel */
  const panel = $('#chatPanel'), fab = $('#fab');
  function toggleChat(open) {
    const o = open ?? panel.hidden; panel.hidden = !o;
    if (o) { if (!$('#chatMsgs').children.length) addMsg($('#chatMsgs'), 'سلام! من دستیار نمایشی نووا هستم 🤖 دربارهٔ چه چیزی می‌پرسید؟', 'bot'); $('#chatInput').focus(); }
    window.NOVA.chatOpen = o;
  }
  fab.addEventListener('click', () => toggleChat());
  $('[data-close-chat]').addEventListener('click', () => toggleChat(false));
  $('#quick').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    addMsg($('#chatMsgs'), b.textContent, 'me'); reply($('#chatMsgs'), b.textContent);
  });
  document.addEventListener('click', e => {
    const c = e.target.closest('[data-chat-topic]'); if (!c) return;
    toggleChat(true); const t = c.dataset.chatTopic;
    addMsg($('#chatMsgs'), `دربارهٔ «${t}» بیشتر بگویید`, 'me'); reply($('#chatMsgs'), t);
  });

  /* ---------- Image generation (simulated) ---------- */
  const SAMPLES = ['شهر آینده‌نگر', 'کوهستان نئونی', 'ربات در غروب', 'جنگل بنفش'];
  $('#imgForm').addEventListener('submit', e => {
    e.preventDefault();
    const p = $('#imgPrompt').value.trim();
    if (!p) return toast('ابتدا توضیح تصویر را بنویسید.');
    const cells = $$('#imgGrid .ph');
    cells.forEach(c => { c.className = 'ph gen'; c.textContent = ''; c.style.background = ''; });
    cells.forEach((c, i) => setTimeout(() => {
      c.className = 'ph done'; c.textContent = SAMPLES[i] + ' — ' + p.slice(0, 22);
      c.style.background = `linear-gradient(${120 + i * 50}deg,#${['3a1a9a', '0a4a9a', '6a1a9a', '0a6a8a'][i]},#0b0d20)`;
    }, 700 + i * 350));
    setTimeout(() => toast('تصاویر نمونه آماده شد (شبیه‌سازی‌شده).'), 700 + 4 * 350);
  });

  /* ---------- Tools (simulated outputs) ---------- */
  const OUT = {
    'تبدیل گفتار به متن': 'فایل صوتی نمونه (۰۲:۱۴) پردازش شد:\n«سلام، جلسهٔ امروز دربارهٔ برنامهٔ محتوایی آذرماه است و سه موضوع اصلی داریم…»',
    'تحلیل داده‌ها': 'خلاصهٔ تحلیل نمونه:\n• فروش ۱۸٪ نسبت به ماه قبل رشد داشته است.\n• بیشترین بازدید در روزهای چهارشنبه ثبت شده.\n• پیشنهاد: انتشار محتوا را به عصر منتقل کنید.',
    'تولید محتوای متنی': 'پیش‌نویس نمونه:\n«هوش مصنوعی فقط یک ابزار نیست؛ همکاری است که ایده‌های شما را در چند ثانیه به متن آماده تبدیل می‌کند…»',
    'تولید محتوا': 'پیش‌نویس نمونه:\n«هوش مصنوعی فقط یک ابزار نیست؛ همکاری است که ایده‌های شما را در چند ثانیه به متن آماده تبدیل می‌کند…»',
    'تولید تصویر': 'سه تصویر نمونه با موضوع «شهر آینده در شب» تولید شد.\nاندازه: ۱۰۲۴×۱۰۲۴ · سبک: نئونی'
  };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-tool]'); if (!b) return;
    const name = b.dataset.tool;
    $('#toolT').textContent = name; $('#toolOut').textContent = 'در حال پردازش…';
    openModal('toolModal');
    setTimeout(() => { $('#toolOut').textContent = OUT[name] || 'نتیجهٔ نمونه آماده است.'; }, 900);
  });

  /* ---------- Pricing selection ---------- */
  const plans = $$('.plan'); let chosen = null;
  const PRICE = { 'پایه': '۹۹', 'حرفه‌ای': '۲۹۹', 'سازمانی': '۹۹۹' };
  function pickPlan(p) {
    plans.forEach(x => x.classList.toggle('selected', x === p)); chosen = p.dataset.plan;
    $('#planDesc').textContent = 'طرح موردنظر خود را تأیید کنید.';
    $('#planSum').innerHTML = `<b>طرح ${chosen}</b><span>${PRICE[chosen]} هزار تومان / ماه</span><span class="muted">بدون تعهد؛ هر زمان لغو کنید.</span>`;
    openModal('planModal');
  }
  plans.forEach(p => {
    p.addEventListener('click', e => { if (!e.target.closest('.plan-btn')) { plans.forEach(x => x.classList.toggle('selected', x === p)); } });
    $('.plan-btn', p).addEventListener('click', e => { e.stopPropagation(); pickPlan(p); });
  });
  $('#planConfirm').addEventListener('click', () => {
    window.NOVA.closeModals(); toast(`طرح ${chosen} انتخاب شد (نمایشی). برای ادامه حساب بسازید.`);
  });
  $('#comparePlans').addEventListener('click', () => {
    $('#plans').scrollIntoView({ behavior: 'smooth', block: 'center' });
    plans.forEach((p, i) => setTimeout(() => { p.classList.add('selected'); setTimeout(() => p.classList.remove('selected'), 700); }, i * 350));
    toast('پلن‌ها را مقایسه کنید و یکی را انتخاب کنید.');
  });

  /* ---------- Demo modal ---------- */
  let demoTimer;
  document.addEventListener('nova:modal-opened', e => {
    if (e.detail !== 'demoModal') return;
    const steps = $$('.demo-step'), bar = $('#demoBar'); let i = 0;
    steps.forEach(s => s.classList.remove('on')); bar.style.transition = 'none'; bar.style.width = '0';
    clearInterval(demoTimer);
    demoTimer = setInterval(() => {
      steps.forEach((s, k) => s.classList.toggle('on', k <= i));
      bar.style.transition = 'width .6s'; bar.style.width = ((i + 1) / steps.length * 100) + '%';
      if (++i >= steps.length) clearInterval(demoTimer);
    }, 900);
  });
  document.addEventListener('nova:modal-closed', () => clearInterval(demoTimer));

  /* ---------- Dashboard header buttons ---------- */
  $('#notifBtn').addEventListener('click', () => { $('#notifBtn .dot').style.display = 'none'; toast('۲ اعلان جدید: پروژهٔ «برنامه محتوایی» ذخیره شد.'); });
  $('#themeBtn').addEventListener('click', () => toast('این دموی نمایشی فقط حالت تیره دارد.'));
})();
