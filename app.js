/* PERFECTIONIST DETAILING v4 — вся интерактивность. Без библиотек. */
(() => {
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const root = document.documentElement, body = document.body;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const lerp = (a, b, t) => a + (b - a) * t;

  /* ---------- 1. Заставка со счётчиком ---------- */
  const N = $('#preN'), L = $('#preL'), pre = $('#pre'); let pct = 0, loaded = false, started = false;
  addEventListener('load', () => loaded = true);
  const tickPre = () => {
    pct = Math.min(loaded ? 100 : 92, pct + (loaded ? 3 : .9));
    N.textContent = Math.round(pct); L.style.transform = `scaleX(${pct / 100})`;
    if (pct >= 100) return finish();
    requestAnimationFrame(tickPre);
  };
  const finish = () => {
    if (started) return; started = true;
    pre.classList.add('done'); root.classList.remove('is-loading'); body.classList.add('go');
    setTimeout(() => pre.remove(), 1400); countUp($$('.hero__stats b'));
  };
  tickPre(); setTimeout(finish, 4200);

  /* ---------- 2. Разбор текста по буквам ---------- */
  const split = el => {
    const txt = el.textContent.trim(); let n = 0; el.setAttribute('aria-label', txt);
    el.innerHTML = txt.split(' ').map(w => `<span class="w" aria-hidden="true">${[...w].map(c => `<span class="ch" style="--c:${n++}">${c}</span>`).join('')}</span>`).join(' ');
  };
  $$('.split').forEach(split); $$('.split-h').forEach(split);

  /* ---------- 3. Появление при прокрутке ---------- */
  $$('.rv,.rv-x').forEach((el, i) => el.style.setProperty('--d', (i % 4) * .08 + 's'));
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
  $$('.rv,.rv-x,.split-h,.gi').forEach(el => io.observe(el));

  /* ---------- 4. Счётчики ---------- */
  function countUp(list) {
    list.forEach(el => {
      const T = +el.dataset.n, S = el.dataset.s || '', t0 = performance.now();
      (function f(t) { const p = Math.min((t - t0) / 1900, 1); el.textContent = Math.floor((1 - Math.pow(1 - p, 4)) * T).toLocaleString('ru-RU') + (p < 1 ? '' : S); if (p < 1) requestAnimationFrame(f); })(t0);
    });
  }

  /* ---------- 5. Инерционная прокрутка ---------- */
  if (fine && !reduce) {
    let target = scrollY, cur = scrollY, raf = 0;
    const loop = () => { cur = lerp(cur, target, .085); if (Math.abs(target - cur) < .4) { cur = target; raf = 0; } else raf = requestAnimationFrame(loop); scrollTo({ top: cur, behavior: 'instant' }); };
    addEventListener('wheel', e => {
      if (e.ctrlKey || body.style.overflow === 'hidden' || root.classList.contains('is-loading') || $('#lb').classList.contains('on')) return;
      e.preventDefault(); target = Math.max(0, Math.min(root.scrollHeight - innerHeight, target + e.deltaY * (e.deltaMode === 1 ? 32 : 1)));
      if (!raf) raf = requestAnimationFrame(loop);
    }, { passive: false });
    addEventListener('scroll', () => { if (!raf) target = cur = scrollY; }, { passive: true });
  }

  /* ---------- 6. Курсор ---------- */
  if (fine && !reduce) {
    body.classList.add('has-cur'); const d = $('.cur-d'), r = $('.cur-r'), g = $('.cur-glow');
    let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my, gx = mx, gy = my;
    addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; d.style.transform = `translate(${mx}px,${my}px)`; });
    (function t() { rx = lerp(rx, mx, .18); ry = lerp(ry, my, .18); gx = lerp(gx, mx, .06); gy = lerp(gy, my, .06); r.style.transform = `translate(${rx}px,${ry}px)`; g.style.transform = `translate(${gx}px,${gy}px)`; requestAnimationFrame(t); })();
    document.addEventListener('mouseover', e => { const t = e.target; const v = !!t.closest('.card:not(.card--end),.gi'); r.classList.toggle('view', v); r.classList.toggle('hov', !v && !!t.closest('a,button,summary,input,select,textarea,.row,.cat')); });
  }

  /* ---------- 7. Hero: прожектор за курсором + искры ---------- */
  const hero = $('#top'), fx = $('#heroFx'); let hx = innerWidth * .72, hy = innerHeight * .42, tx = hx, ty = hy;
  hero.addEventListener('mousemove', e => { const b = hero.getBoundingClientRect(); tx = e.clientX - b.left; ty = e.clientY - b.top; });
  if (!reduce) (function s() { hx = lerp(hx, tx, .07); hy = lerp(hy, ty, .07); fx.style.setProperty('--mx', hx + 'px'); fx.style.setProperty('--my', hy + 'px'); requestAnimationFrame(s); })();
  const cv = $('#sparks');
  if (cv && !reduce) {
    const cx = cv.getContext('2d'); let W, H, on = true, P = [];
    const size = () => { const dpr = Math.min(devicePixelRatio || 1, 2); W = hero.clientWidth; H = hero.clientHeight; cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    const mk = init => ({ x: Math.random() * W, y: init ? Math.random() * H : H + 20, r: .6 + Math.random() * 2.2, vy: -(.12 + Math.random() * .45), ph: Math.random() * 6.28, c: Math.random() < .6 ? '196,225,255' : '142,197,255' });
    size(); P = Array.from({ length: innerWidth < 700 ? 30 : 75 }, () => mk(true)); addEventListener('resize', size);
    new IntersectionObserver(e => on = e[0].isIntersecting).observe(hero);
    (function f(t) {
      requestAnimationFrame(f); if (!on) return; cx.clearRect(0, 0, W, H); cx.globalCompositeOperation = 'lighter';
      for (const p of P) {
        const dx = p.x - hx, dy = p.y - hy, dd = Math.hypot(dx, dy);
        if (dd < 170) { p.x += dx / dd * (170 - dd) * .03; p.y += dy / dd * (170 - dd) * .03; }
        p.x += Math.sin(t / 1800 + p.ph) * .2; p.y += p.vy; if (p.y < -20) Object.assign(p, mk(false));
        const a = .35 + .35 * Math.sin(t / 700 + p.ph), g = cx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 6);
        g.addColorStop(0, `rgba(${p.c},${a})`); g.addColorStop(1, `rgba(${p.c},0)`); cx.fillStyle = g; cx.beginPath(); cx.arc(p.x, p.y, p.r * 6, 0, 6.283); cx.fill();
      }
    })(0);
  }
  const vid = $('.hero__v'); new IntersectionObserver(e => e[0].isIntersecting ? vid.play().catch(() => {}) : vid.pause(), { threshold: .05 }).observe(hero);

  /* ---------- 8. Шапка, прогресс, навигация, бургер ---------- */
  const hd = $('#hd'), bar = $('#bar'), burger = $('#burger'), nav = $('#nav');
  const heroIn = $('.hero__in');
  addEventListener('scroll', () => {
    const y = scrollY, m = root.scrollHeight - innerHeight; hd.classList.toggle('sc', y > 40); bar.style.transform = `scaleX(${m > 0 ? y / m : 0})`;
    if (y < innerHeight && !reduce) { heroIn.style.transform = `translateY(${y * .16}px)`; heroIn.style.opacity = Math.max(0, 1 - y / innerHeight * 1.25); }
  }, { passive: true });
  burger.addEventListener('click', () => { burger.classList.toggle('on'); nav.classList.toggle('on'); });
  $$('#nav a').forEach(a => a.addEventListener('click', () => { burger.classList.remove('on'); nav.classList.remove('on'); }));
  addEventListener('keydown', e => { if (e.key === 'Escape') { burger.classList.remove('on'); nav.classList.remove('on'); } });
  const secs = ['top', 'services', 'works', 'about', 'reviews', 'book'];
  const spy = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { const id = e.target.id; $$('.dots a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + id)); $$('#nav a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + id)); } }), { rootMargin: '-45% 0px -50% 0px' });
  secs.forEach(id => { const el = document.getElementById(id); el && spy.observe(el); });

  /* ---------- 9. «Манифест»: слова загораются при прокрутке ---------- */
  const sc = $('#scrub'); sc.innerHTML = sc.textContent.trim().split(' ').map(w => `<span>${w}</span>`).join(' '); const words = $$('span', sc);
  const lit = () => { const b = sc.getBoundingClientRect(), p = Math.min(1, Math.max(0, (innerHeight * .85 - b.top) / (b.height + innerHeight * .35))); const n = Math.round(p * words.length); words.forEach((w, i) => w.classList.toggle('lit', i < n)); };
  addEventListener('scroll', lit, { passive: true }); lit();

  /* ---------- 10. Услуги: вкладки, превью-фото за курсором, запись ---------- */
  const cats = $$('.cat'), panels = $$('.panel'), peek = $('#peek'), animRows = p => $$('.row', p).forEach((r, i) => r.style.setProperty('--i', i));
  panels.forEach(animRows);
  cats.forEach(c => c.addEventListener('click', () => { cats.forEach(x => x.classList.toggle('on', x === c)); panels.forEach(p => { const on = p.dataset.p === c.dataset.cat; p.classList.toggle('on', on); if (on) { p.querySelectorAll('.row').forEach(r => { r.style.animation = 'none'; r.offsetHeight; r.style.animation = ''; }); } }); }));
  let px = 0, py = 0, qx = 0, qy = 0;
  if (fine) {
    $('#panels').addEventListener('mouseover', e => { const r = e.target.closest('.row'); if (r) { peek.src = r.dataset.img; peek.classList.add('on'); } });
    $('#panels').addEventListener('mouseleave', () => peek.classList.remove('on'));
    $('#cats').addEventListener('mouseover', e => { const c = e.target.closest('.cat'); if (c) { peek.src = c.dataset.img; peek.classList.add('on'); } });
    $('#cats').addEventListener('mouseleave', () => peek.classList.remove('on'));
    addEventListener('mousemove', e => { px = e.clientX - 140; py = e.clientY - 250; });
    (function p() { qx = lerp(qx, px, .14); qy = lerp(qy, py, .14); peek.style.transform = `translate(${qx}px,${qy}px)`; requestAnimationFrame(p); })();
  }
  const fSvc = $('#fSvc');
  $$('.row').forEach(r => r.addEventListener('click', () => { fSvc.value = r.dataset.s; document.getElementById('book').scrollIntoView({ behavior: 'smooth' }); setTimeout(() => $('#fName').focus({ preventScroll: true }), 900); }));

  /* ---------- 11. Работы: горизонтальная прокрутка, привязанная к скроллу ---------- */
  const works = $('#works'), track = $('#track'), wbar = $('#wbar'), mobile = () => innerWidth <= 860;
  let workTravel = 0;
  const sizeWorks = () => {
    if (!works || !track) return;
    if (mobile()) { works.style.height = ''; track.style.transform = ''; workTravel = 0; if (wbar) wbar.style.transform = 'scaleX(0)'; return; }
    workTravel = Math.max(0, track.scrollWidth - innerWidth);
    works.style.height = (workTravel * .72 + innerHeight) + 'px';
    moveWorks();
  };
  const moveWorks = () => {
    if (mobile() || !workTravel) return;
    const r = works.getBoundingClientRect(), max = Math.max(1, works.offsetHeight - innerHeight), p = Math.min(1, Math.max(0, -r.top / max));
    track.style.transform = `translate3d(${-p * workTravel}px,0,0)`;
    if (wbar) wbar.style.transform = `scaleX(${p})`;
  };
  sizeWorks();
  addEventListener('load', () => { sizeWorks(); moveWorks(); });
  addEventListener('resize', () => { sizeWorks(); moveWorks(); });
  addEventListener('scroll', moveWorks, { passive: true });
  $$('#track img').forEach(i => { if (!i.complete) i.addEventListener('load', sizeWorks, { once: true }); });
  if ('ResizeObserver' in window) new ResizeObserver(() => { sizeWorks(); }).observe(track);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(sizeWorks);

  /* ---------- 12. Все работы + лайтбокс ---------- */
  const all = $('#all'), grid = $$('#allG .gi'), lb = $('#lb'), lbi = $('img', lb), lbc = $('.lb__c'); let idx = 0;
  $('#openAll').addEventListener('click', e => { e.preventDefault(); all.hidden = false; setTimeout(() => all.scrollIntoView({ behavior: 'smooth' }), 60); grid.forEach(g => io.observe(g)); });
  const show = (i, instant) => { idx = (i + grid.length) % grid.length; const set = () => { lbi.src = grid[idx].src; lbi.alt = grid[idx].alt; lbc.textContent = `${idx + 1} / ${grid.length}`; lbi.classList.remove('sw'); }; if (instant) return set(); lbi.classList.add('sw'); setTimeout(set, 180); };
  const open = i => { show(i, true); lb.classList.add('on'); body.style.overflow = 'hidden'; }, close = () => { lb.classList.remove('on'); body.style.overflow = ''; };
  $$('#track .card:not(.card--end)').forEach(c => c.addEventListener('click', () => open(grid.findIndex(g => g.dataset.src === c.dataset.src))));
  grid.forEach((g, i) => g.addEventListener('click', () => open(i)));
  $('.lb__x').onclick = close; $('.lb__p').onclick = () => show(idx - 1); $('.lb__nx').onclick = () => show(idx + 1); lb.addEventListener('click', e => { if (e.target === lb) close(); });
  addEventListener('keydown', e => { if (!lb.classList.contains('on')) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowLeft') show(idx - 1); if (e.key === 'ArrowRight') show(idx + 1); });
  let sx = 0; lb.addEventListener('touchstart', e => sx = e.touches[0].clientX, { passive: true }); lb.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1)); });

  /* ---------- 13. Магнитные кнопки и ripple ---------- */
  if (fine && !reduce) $$('.mag').forEach(b => { b.addEventListener('mousemove', e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .18}px,${(e.clientY - r.top - r.height / 2) * .3}px)`; }); b.addEventListener('mouseleave', () => b.style.transform = ''); });
  document.addEventListener('click', e => { const b = e.target.closest('.btn'); if (!b) return; const r = b.getBoundingClientRect(), s = Math.max(r.width, r.height) * 2.2, el = document.createElement('span'); el.className = 'ripple'; el.style.cssText = `width:${s}px;height:${s}px;left:${e.clientX - r.left - s / 2}px;top:${e.clientY - r.top - s / 2}px`; b.append(el); setTimeout(() => el.remove(), 800); });

  /* ---------- 14. Статус «открыто» по времени Омска (UTC+6) ---------- */
  const st = $('#status'), h = (new Date().getUTCHours() + 6) % 24, open_ = h >= 10 && h < 20;
  st.classList.toggle('cl', !open_); $('b', st).textContent = open_ ? 'Открыто сегодня до 20:00' : 'Сейчас закрыто · с 10:00';

  /* ---------- 15. Форма: маска телефона, проверка, отправка ---------- */
  const TG_TOKEN = 'YOUR_BOT_TOKEN_HERE', TG_CHAT = 'YOUR_CHAT_ID_HERE'; // см. README: токен лучше хранить на сервере
  const phone = $('#fPhone'), form = $('#form'), fDate = $('#fDate'); const todayLocal = new Date(); fDate.min = new Date(todayLocal.getTime() - todayLocal.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  const fmt = v => { let d = v.replace(/\D/g, ''); if (d[0] === '8') d = '7' + d.slice(1); if (d[0] !== '7') d = '7' + d; d = d.slice(0, 11); let r = '+7'; if (d.length > 1) r += ' (' + d.slice(1, 4); if (d.length >= 5) r += ') ' + d.slice(4, 7); if (d.length >= 8) r += '-' + d.slice(7, 9); if (d.length >= 10) r += '-' + d.slice(9, 11); return r; };
  phone.addEventListener('input', () => phone.value = fmt(phone.value)); phone.addEventListener('focus', () => { if (!phone.value) phone.value = '+7 ('; }); phone.addEventListener('blur', () => { if (phone.value.length < 5) phone.value = ''; });
  const err = (el, m) => { el.classList.add('bad'); el.parentElement.querySelector('em').textContent = m; };
  form.addEventListener('submit', async e => {
    e.preventDefault(); $$('.bad', form).forEach(x => x.classList.remove('bad')); $$('em', form).forEach(x => x.textContent = ''); let ok = true;
    const n = $('#fName'), p = phone, s = fSvc;
    if (!n.value.trim()) { err(n, 'Введите имя'); ok = false; } if (p.value.replace(/\D/g, '').length < 11) { err(p, 'Введите корректный номер'); ok = false; } if (!s.value) { err(s, 'Выберите услугу'); ok = false; } if (!ok) return;
    const text = `Новая заявка с сайта\nИмя: ${n.value.trim()}\nТелефон: ${p.value}\nАвто: ${$('#fCar').value || '—'}\nУслуга: ${s.value}\nДата: ${fDate.value || '—'}\nКомментарий: ${$('#fMsg').value || '—'}`;
    const btn = $('#fBtn'); btn.textContent = 'Отправка...'; btn.disabled = true;
    try {
      if (TG_TOKEN.startsWith('YOUR_')) window.open('https://wa.me/79994556546?text=' + encodeURIComponent(text), '_blank', 'noopener');
      else { const r = await fetch(`https://api.telegram.org/bot${TG_TOKEN}/sendMessage`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chat_id: TG_CHAT, text }) }); if (!r.ok) throw 0; }
      btn.style.display = 'none'; $('#ok').classList.add('show');
    } catch { btn.textContent = 'Ошибка. Позвоните: +7 999 455-65-46'; } finally { btn.disabled = false; }
  });
})();
