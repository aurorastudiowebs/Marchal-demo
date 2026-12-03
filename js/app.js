(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  /* .still is set in <head> from the system setting; visitors can override it. */
  const root = document.documentElement;
  const reduce = { get matches() { return root.classList.contains('still'); } };
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem('marchal.' + k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem('marchal.' + k, JSON.stringify(v)); } catch { /* private mode */ } },
  };
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  /* ---------- Language ---------- */
  const urlLang = new URLSearchParams(location.search).get('lang');
  let lang = ['en', 'ro'].includes(urlLang) ? urlLang : store.get('lang', 'en');
  const CUR = { EUR: '€', MDL: 'L', USD: '$' };
  let cur = store.get('cur', 'EUR'); if (!CUR[cur]) cur = 'EUR';
  const t = () => UI[lang];
  const L = v => Array.isArray(v) ? v[lang === 'ro' ? 1 : 0] : v;
  /* Every price is stored in EUR and tagged with data-eur, so a currency change only rewrites the text. */
  function money(eur) {
    const n = new Intl.NumberFormat(lang === 'ro' ? 'ro-RO' : 'en-GB', { useGrouping: 'always', maximumFractionDigits: 0 }).format(eur * fx.rates[cur]);
    return lang === 'ro' || cur === 'MDL' ? `${n}\u00a0${CUR[cur]}` : CUR[cur] + n;
  }
  const price = eur => `<span data-eur="${eur}">${money(eur)}</span>`;

  /* Exchange rates: refreshed once a day, remembered between visits.
     The built-in rates are only used if the service cannot be reached. */
  const FALLBACK = { rates: { EUR: 1, MDL: 20.065442, USD: 1.084711 }, date: Date.UTC(2026, 11, 3), next: 0 };
  const valid = f => f && ['MDL', 'USD'].every(k => f.rates?.[k] > 0) && f.date > 0;
  let fx = store.get('fx', null); if (!valid(fx)) fx = FALLBACK;
  async function refreshRates() {
    if (Date.now() < fx.next) return;
    try {
      const r = await fetch('https://open.er-api.com/v6/latest/EUR', { signal: AbortSignal.timeout(8000), referrerPolicy: 'no-referrer' });
      const j = await r.json();
      const f = { rates: { EUR: 1, MDL: j.rates.MDL, USD: j.rates.USD }, date: j.time_last_update_unix * 1000, next: j.time_next_update_unix * 1000 };
      if (j.result !== 'success' || !valid(f)) return;
      fx = f; store.set('fx', fx); renderPrices();
    } catch { /* offline: keep the last known rates */ }
  }

  function applyLang() {
    document.documentElement.lang = lang;
    document.title = t().title;
    $('meta[name=description]').content = t().desc;
    $$('[data-t]').forEach(e => {
      e.dataset.en ??= e.textContent;
      e.textContent = lang === 'ro' ? RO[e.dataset.t] : e.dataset.en;
    });
    $$('[data-ta]').forEach(e => {
      const [attr, key] = e.dataset.ta.split(':');
      e.dataset.enA ??= e.getAttribute(attr);
      e.setAttribute(attr, lang === 'ro' ? RO[key] : e.dataset.enA);
    });
    $$('[data-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === lang));
    renderAll();
  }
  function renderAll() {
    renderPrices(); renderCourses(); renderMenu(); renderTableside(); renderGallery(); renderBooking(); renderStatus(); renderWishes(); syncPause(); syncMotion();
  }
  $$('[data-lang]').forEach(b => b.addEventListener('click', () => {
    if (b.dataset.lang === lang) return;
    lang = b.dataset.lang; store.set('lang', lang); applyLang();
  }));

  /* ---------- "My evening": dishes carried into the reservation ---------- */
  let wishes = new Set(store.get('wishes', []).filter(k => DISHES[k]));
  const heart = on => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${on ? 'M5 12.5l4.5 4.5L19 7.5' : 'M12 5v14M5 12h14'}"/></svg>`;
  function toggleWish(k) {
    wishes.has(k) ? wishes.delete(k) : wishes.add(k);
    store.set('wishes', [...wishes]);
    $$(`[data-wish="${k}"]`).forEach(paintWish);
    renderWishes();
    $('#live').textContent = t().listN(wishes.size);
  }
  function paintWish(b) {
    const k = b.dataset.wish, on = wishes.has(k);
    b.setAttribute('aria-pressed', on);
    b.innerHTML = heart(on) + (b.dataset.text ? `<span>${on ? t().added : t().add}</span>` : '');
    if (!b.dataset.text) b.setAttribute('aria-label', t().addX(L(DISHES[k].n)));
  }
  function renderWishes() {
    $$('[data-count]').forEach(c => { c.hidden = !wishes.size; c.textContent = wishes.size; c.setAttribute('aria-label', t().listN(wishes.size)); });
    $('#wishes').innerHTML = wishes.size
      ? `<h3>${t().wishes}</h3><ul>${[...wishes].map(k => `<li>${esc(L(DISHES[k].n))}<button type="button" data-drop="${k}" aria-label="${esc(t().remX(L(DISHES[k].n)))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg></button></li>`).join('')}</ul>` : '';
  }
  document.addEventListener('click', e => {
    const w = e.target.closest('[data-wish]'), d = e.target.closest('[data-drop]'), o = e.target.closest('[data-open]');
    if (w) toggleWish(w.dataset.wish);
    if (d) { toggleWish(d.dataset.drop); $('#resH').setAttribute('tabindex', '-1'); $('#resH').focus({ preventScroll: true }); }
    if (o) openDish(o.dataset.open);
  });

  /* ---------- Prices, courses, tableside ---------- */
  function renderPrices() {
    $$('[data-eur]').forEach(e => { e.textContent = money(+e.dataset.eur); });
    $$('[data-cur]').forEach(b => b.setAttribute('aria-pressed', b.dataset.cur === cur));
    $('#cur').value = cur;
    $('#rate span').textContent = t().rate(new Intl.DateTimeFormat(lang === 'ro' ? 'ro-RO' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(fx.date));
    $('#rate a').textContent = t().rateBy;
  }
  function setCurrency(c) { cur = c; store.set('cur', cur); renderPrices(); }
  $('#cur').addEventListener('change', e => setCurrency(e.target.value));

  function renderCourses() {
    $$('.course-t').forEach(e => {
      const k = e.dataset.dish, d = DISHES[k];
      e.innerHTML = `<h3>${esc(L(d.n))}</h3><p>${esc(L(d.d))}</p>` +
        (d.p ? `<p class="solo">${t().alone} <b>${price(d.p)}</b></p>` : `<p class="solo">${t().tastingOnly}</p>`) +
        (d.p ? `<button class="wish" type="button" data-wish="${k}" data-text="1"></button>` : '');
    });
    $$('.course-t .wish').forEach(paintWish);
  }
  function renderTableside() {
    $('#tsList').innerHTML = REST[0].items.map(k => `<li><h3>${esc(L(DISHES[k].n))}</h3><b>${price(DISHES[k].p)}</b><p>${esc(L(DISHES[k].d))}</p></li>`).join('');
  }

  /* ---------- Menu ---------- */
  let menu = 'dinner', veganOnly = false;
  const tabs = $$('[data-menu]');

  function row(k) {
    const d = DISHES[k], n = esc(L(d.n));
    const name = d.img ? `<button class="row-n" type="button" data-open="${k}" aria-haspopup="dialog">${n}</button>` : `<span class="row-n">${n}</span>`;
    return `<li class="row${d.img ? ' has-img' : ''}" ${d.img ? `data-img="${d.img}"` : ''}>
      ${d.img ? `<img class="row-i" src="assets/img/dish-${d.img}-750.webp" alt="" loading="lazy" width="72" height="72">` : ''}
      <div class="row-t">${name}${d.d ? `<p>${esc(L(d.d))}</p>` : ''}${d.v ? `<p class="veg">${t().vegan}</p>` : ''}</div>
      <b class="row-p">${price(d.p)}</b>
      <button class="row-w" type="button" data-wish="${k}"></button></li>`;
  }
  function setBlock(g) {
    return `<p class="set-note">${esc(L(g.note))}</p><div class="sets">${g.set.map(s => `<div class="set"><h4><span>${esc(L(s.n))}</span><b>${price(s.p)}</b></h4>
      <ol>${s.items.map(k => `<li><span>${esc(L(DISHES[k].n))}</span> ${esc(L(DISHES[k].d))}</li>`).join('')}</ol>
      ${s.pair.map(([n, p]) => `<p class="pair"><span>${esc(L(n))}</span><b>${price(p)}</b></p>`).join('')}</div>`).join('')}</div>`;
  }
  function renderMenu() {
    const groups = MENUS[menu]
      .map(g => veganOnly ? (g.set ? null : { ...g, items: g.items.filter(k => DISHES[k].v) }) : g)
      .filter(g => g && (g.set || g.items.length));
    tabs.forEach(b => { const on = b.dataset.menu === menu; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
    const body = $('#menuBody');
    body.setAttribute('aria-labelledby', 'tab-' + menu);
    body.innerHTML = groups.length
      ? groups.map((g, i) => `<section class="group" id="m-${i}" aria-labelledby="mh-${i}"><h3 id="mh-${i}" tabindex="-1">${esc(L(g.t))}</h3>${g.set ? setBlock(g) : `<ul>${g.items.map(row).join('')}</ul>`}</section>`).join('')
      : `<p class="empty">${t().noVegan}</p>`;
    $('#menuCats').innerHTML = groups.map((g, i) => `<a href="#m-${i}">${esc(L(g.t))}</a>`).join('');
    $$('.row-w', body).forEach(paintWish);
    spy();
  }
  function swapMenu() {
    renderMenu();
    if (!reduce.matches) $('#menuBody').animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.7,.2,1)' });
  }
  tabs.forEach((b, i) => {
    b.addEventListener('click', () => { menu = b.dataset.menu; swapMenu(); });
    b.addEventListener('keydown', e => {
      const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      const n = tabs[(to + tabs.length) % tabs.length];
      menu = n.dataset.menu; swapMenu(); n.focus();
    });
  });
  $('#vegan').addEventListener('change', e => { veganOnly = e.target.checked; swapMenu(); });
  $$('[data-cur]').forEach(b => b.addEventListener('click', () => setCurrency(b.dataset.cur)));

  let spyIO;
  function spy() {
    spyIO?.disconnect();
    const links = $$('#menuCats a');
    spyIO = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) links.forEach(a => a.getAttribute('href') === '#' + e.target.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    }), { rootMargin: '-25% 0px -65% 0px' });
    $$('.group').forEach(g => spyIO.observe(g));
  }

  /* Dish preview that follows the pointer.
     Ported to vanilla JS from "Hover Image List" by educalvolpz on 21st.dev. */
  const peek = $('#peek'), peekImg = $('img', peek);
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
    let x = 0, y = 0, px = 0, py = 0, raf = 0, on = false;
    const tick = () => {
      const k = reduce.matches ? 1 : .16, vx = x - px;
      px += vx * k; py += (y - py) * k;
      peek.style.transform = `translate3d(${px}px,${py}px,0) rotate(${reduce.matches ? 0 : clamp(vx * .04, -5, 5)}deg)`;
      raf = on || Math.abs(vx) > .4 ? requestAnimationFrame(tick) : 0;
    };
    const body = $('#menuBody');
    body.addEventListener('pointermove', e => {
      const r = e.target.closest('.has-img');
      x = Math.min(e.clientX + 36, innerWidth - peek.offsetWidth - 24);
      y = clamp(e.clientY - peek.offsetHeight / 2, 84, innerHeight - peek.offsetHeight - 16);
      if (r && !on) { px = x; py = y; }
      on = !!r; peek.classList.toggle('on', on);
      if (r) { const s = `assets/img/dish-${r.dataset.img}-750.webp`; if (!peekImg.src.endsWith(s)) peekImg.src = s; }
      if (on && !raf) raf = requestAnimationFrame(tick);
    });
    const off = () => { on = false; peek.classList.remove('on'); };
    body.addEventListener('pointerleave', off);
    addEventListener('scroll', off, { passive: true });
  }

  /* ---------- Dialogs ---------- */
  $$('dialog').forEach(d => {
    d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) d.close(); });
    d.addEventListener('close', () => document.documentElement.classList.remove('locked'));
  });
  const show = d => { if (!d.open) d.showModal(); document.documentElement.classList.add('locked'); };
  const X = () => `<button class="x" type="button" data-close aria-label="${t().close}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button>`;
  const arrows = () => `<div class="steps"><button type="button" data-go="-1" aria-label="${t().prev}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H4M10 6l-6 6 6 6"/></svg></button><button type="button" data-go="1" aria-label="${t().next}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16M14 6l6 6-6 6"/></svg></button></div>`;

  $('#navOpen').addEventListener('click', () => show($('#navPanel')));
  $$('#navPanel a').forEach(a => a.addEventListener('click', () => $('#navPanel').close()));

  $$('[data-about]').forEach(b => b.addEventListener('click', () => { show($('#about')); $('#aboutH').focus(); }));
  new ResizeObserver(([e]) => root.style.setProperty('--note', e.target.offsetHeight + 'px')).observe($('#note'));

  const shot = Object.keys(DISHES).filter(k => DISHES[k].img);
  let dishK;
  function openDish(k) {
    dishK = k;
    const d = DISHES[k];
    $('#dish').innerHTML = `${X()}<div class="dish-i"><img src="assets/img/dish-${d.img}-1500.webp" alt=""></div>
      <div class="dish-t"><h2 id="dishH" tabindex="-1">${esc(L(d.n))}</h2><p class="lead">${esc(L(d.d))}</p>${d.v ? `<p>${t().vegan}</p>` : ''}
      <p class="dish-p">${price(d.p)}</p><button class="btn wish" type="button" data-wish="${k}" data-text="1"></button>${arrows()}</div>`;
    paintWish($('#dish .wish'));
    peek.classList.remove('on');
    show($('#dish'));
    $('#dishH').focus();
  }
  const stepDish = n => openDish(shot[(shot.indexOf(dishK) + n + shot.length) % shot.length]);

  /* ---------- Gallery ---------- */
  let photo = 0;
  function renderGallery() {
    $('#fan').innerHTML = GALLERY.map((g, i) => `<button type="button" class="leaf${g.paper ? ' on-paper' : ''}" data-photo="${i}" aria-label="${esc(t().openPhoto(L(g.c)))}" aria-haspopup="dialog">
      <img src="assets/img/${g.f}.webp" alt="" width="${g.w}" height="${g.h}" loading="lazy" decoding="async"><span>${esc(L(g.c))}</span></button>`).join('');
  }
  function openPhoto(i) {
    photo = (i + GALLERY.length) % GALLERY.length;
    const g = GALLERY[photo];
    $('#light').innerHTML = `${X()}<figure><img src="assets/img/${g.f}.webp" width="${g.w}" height="${g.h}" alt="${esc(L(g.c))}"${g.paper ? ' class="on-paper"' : ''}><figcaption>${esc(L(g.c))}</figcaption></figure>${arrows()}`;
    show($('#light'));
  }
  $('#fan').addEventListener('click', e => { const b = e.target.closest('[data-photo]'); if (b) openPhoto(+b.dataset.photo); });
  const steppers = [[$('#dish'), stepDish], [$('#light'), n => openPhoto(photo + n)]];
  steppers.forEach(([d, go]) => {
    d.addEventListener('click', e => {
      const b = e.target.closest('[data-go]');
      if (b) { go(+b.dataset.go); $(`[data-go="${b.dataset.go}"]`, d)?.focus(); }
    });
    d.addEventListener('keydown', e => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); });
  });

  /* ---------- Copenhagen clock ---------- */
  const pad = n => String(n).padStart(2, '0');
  function cph() {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Copenhagen', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, x.value]));
    const key = `${p.year}-${p.month}-${p.day}`;
    return { key, min: +p.hour * 60 + +p.minute, day: parse(key).getDay() };
  }
  const parse = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
  const keyOf = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const hm = m => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;

  function renderStatus() {
    const { min, day } = cph(), weekend = day === 0 || day === 6;
    const sv = [['breakfast', 420, weekend ? 660 : 630], ...(day ? [['lunch', 720, 900]] : []), ['dinner', 1080, 1440]];
    const now = sv.find(s => min >= s[1] && min < s[2]), next = sv.find(s => min < s[1]);
    $('#status').textContent = now ? t().open(t().sv[now[0]], now[2] === 1440 ? t().midnight : hm(now[2])) : t().nextS(t().sv[next[0]], hm(next[1]));
    $('#status').classList.toggle('is-open', !!now);
  }
  setInterval(renderStatus, 60000);

  /* ---------- Reservation ----------
     Calendar keyboard model and slot radio group adapted to vanilla JS from
     "Booking Calendar" (PrequelUI Animate, MIT) on 21st.dev. */
  const blank = { guests: 2, date: null, time: null, step: 'pick', name: '', email: '', phone: '', notes: '' };
  const saved = store.get('booking', null);
  let bk = saved && saved.date >= cph().key ? { ...blank, ...saved } : { ...blank };
  let view = parse(bk.date || cph().key); view.setDate(1);
  let focusKey = bk.date || null;
  const box = $('#booking');
  const loc = () => lang === 'ro' ? 'ro-RO' : 'en-GB';
  const fmt = (k, o) => new Intl.DateTimeFormat(loc(), o).format(parse(k));
  const longDate = k => fmt(k, { weekday: 'long', day: 'numeric', month: 'long' });
  const maxKey = () => { const d = parse(cph().key); d.setMonth(d.getMonth() + 6); return keyOf(d); };

  function slots(k) {
    const n = cph(), d = parse(k).getDay(), out = {};
    const make = (a, b) => { const r = []; for (let m = a; m <= b; m += 30) if (k !== n.key || m > n.min + 30) r.push(hm(m)); return r; };
    if (d !== 0) out.lunch = make(720, 840);
    out.dinner = make(1080, 1290);
    return out;
  }
  const free = k => k >= cph().key && k <= maxKey() && Object.values(slots(k)).some(a => a.length);

  function renderSentence() {
    syncTable();
    const [a, g, b, d, c, tm, e] = t().sent(bk.guests, bk.date && longDate(bk.date), bk.time, t().num);
    $('#sentence').innerHTML = `${a}<em>${g}</em>${b}<em class="${bk.date ? '' : 'todo'}">${d}</em>${c}${tm ? `<em>${tm}</em>` : ''}${e}`;
  }

  /* The living table mirrors the reservation: guests, hour of day, name, confirmation. */
  const TOUR = ['scallop', 'turbot', 'terrine'];
  let course = -1;
  MarchalTable.mount($('#table'), $('#tableS'));
  MarchalTable.motion(reduce.matches);
  function syncTable() {
    MarchalTable.set({ guests: bk.guests, day: bk.time && bk.time < '17:00', name: bk.name, done: bk.step === 'done' });
    $('#serve').textContent = course < 0 ? t().lift : t().nextC;
    $('#served').textContent = course < 0 ? (matchMedia('(hover:hover)').matches ? t().candle : t().candleT) : L(DISHES[TOUR[course]].n);
  }
  /* One course at a time: a reveal always finishes before the next can start. */
  let serving = false;
  async function serve() {
    if (serving) return;
    serving = true; $('#serve').classList.add('busy');
    const next = (course + 1) % TOUR.length;
    await MarchalTable.serve(TOUR[next]);
    course = next; syncTable();
    if (MarchalTable.ready && !reduce.matches) await new Promise(r => setTimeout(r, 2200));
    serving = false; $('#serve').classList.remove('busy');
  }
  $('#serve').addEventListener('click', serve);
  $('#table').addEventListener('click', serve);
  /* The first course reveals itself when the table comes into view. */
  const reveal = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    reveal.disconnect();
    setTimeout(() => { if (course < 0) serve(); }, reduce.matches ? 0 : 1700);
  }, { threshold: .7 });
  reveal.observe($('#tableS'));

  function calendar() {
    const y = view.getFullYear(), m = view.getMonth(), total = new Date(y, m + 1, 0).getDate(), lead = (new Date(y, m, 1).getDay() + 6) % 7;
    const keys = Array.from({ length: total }, (_, i) => keyOf(new Date(y, m, i + 1)));
    const firstFree = keys.find(free);
    const tab = keys.includes(focusKey) && free(focusKey) ? focusKey : firstFree;
    const cells = [...Array(lead).fill(null), ...keys]; while (cells.length % 7) cells.push(null);
    const wd = Array.from({ length: 7 }, (_, i) => new Date(2024, 0, 1 + i));
    const today = cph().key, title = new Intl.DateTimeFormat(loc(), { month: 'long', year: 'numeric' }).format(view);
    const atStart = keyOf(view) <= today, atEnd = keyOf(new Date(y, m + 1, 1)) > maxKey();
    let h = `<div class="cal-h"><button type="button" data-m="-1" aria-label="${t().prevM}" ${atStart ? 'disabled' : ''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><h4 id="calT" aria-live="polite">${title}</h4><button type="button" data-m="1" aria-label="${t().nextM}" ${atEnd ? 'disabled' : ''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button></div>
      <div class="cal" role="grid" aria-labelledby="calT"><div role="row">${wd.map(d => `<span role="columnheader" aria-label="${new Intl.DateTimeFormat(loc(), { weekday: 'long' }).format(d)}">${new Intl.DateTimeFormat(loc(), { weekday: 'short' }).format(d).slice(0, 2)}</span>`).join('')}</div>`;
    for (let i = 0; i < cells.length; i += 7) h += `<div role="row">${cells.slice(i, i + 7).map(k => k
      ? `<span role="gridcell" aria-selected="${k === bk.date}"><button type="button" data-d="${k}" ${free(k) ? '' : 'disabled'} tabindex="${k === tab ? 0 : -1}" ${k === today ? 'aria-current="date"' : ''} aria-label="${fmt(k, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}">${+k.slice(8)}</button></span>`
      : '<span role="gridcell"></span>').join('')}</div>`;
    return h + '</div>';
  }
  function times() {
    if (!bk.date) return `<p class="hint">${t().pickDate}</p>`;
    const s = slots(bk.date), all = Object.values(s).flat();
    if (!all.length) return `<p class="hint">${t().noTimes}</p>`;
    const tab = all.includes(bk.time) ? bk.time : all[0];
    return `<div role="radiogroup" aria-label="${t().time}">${Object.entries(s).filter(([, a]) => a.length).map(([k, a]) => `<p class="slot-h">${t()[k]}</p><div class="slots">${a.map(x => `<button type="button" role="radio" aria-checked="${x === bk.time}" tabindex="${x === tab ? 0 : -1}" data-time="${x}">${x}</button>`).join('')}</div>`).join('')}</div><p class="hint">${t().tz}</p>`;
  }

  function renderBooking() {
    renderSentence();
    if (bk.step === 'done') {
      box.innerHTML = `<div class="done"><h3 tabindex="-1">${esc(t().done(bk.name))}</h3><p>${t().doneP}</p>
        <a class="btn" href="https://www.sevenrooms.com/explore/marchal/reservations/create/search" target="_blank" rel="noopener">${t().real}</a>
        <div class="done-a"><button class="link" type="button" data-step="pick">${t().edit}</button><button class="link" type="button" data-cancel>${t().cancel}</button></div></div>`;
      return;
    }
    if (bk.step === 'details') {
      const f = (id, type, ac, req) => `<div class="field"><label for="f-${id}">${t()[id]}</label><input id="f-${id}" name="${id}" type="${type}" autocomplete="${ac}" value="${esc(bk[id])}" ${req ? 'required aria-required="true"' : ''} aria-describedby="e-${id}"><p class="err" id="e-${id}"></p></div>`;
      box.innerHTML = `<form novalidate><div class="sum" role="alert" tabindex="-1" hidden></div>${f('name', 'text', 'name', 1)}${f('email', 'email', 'email', 1)}${f('phone', 'tel', 'tel')}
        <div class="field"><label for="f-notes">${t().notes}</label><textarea id="f-notes" name="notes" rows="3" aria-describedby="h-notes">${esc(bk.notes)}</textarea><p class="hint" id="h-notes">${t().notesH}</p></div>
        <div class="acts"><button class="btn btn-line" type="button" data-step="pick">${t().back}</button><button class="btn" type="submit">${t().send}</button></div></form>`;
      return;
    }
    box.innerHTML = `<fieldset class="guests"><legend>${t().guests}</legend><div>${[1, 2, 3, 4, 5, 6, 7, 8].map(n => `<label><input type="radio" name="guests" value="${n}" ${n === bk.guests ? 'checked' : ''} aria-label="${t().guestN(n)}"><span>${n}</span></label>`).join('')}</div><p class="hint">${t().more} <a href="tel:+4533120094">+45 33 12 00 94</a></p></fieldset>
      <div class="when"><div class="cal-w">${calendar()}</div><div class="time-w"><h4>${t().time}</h4>${times()}</div></div>
      <p class="err" id="needDT" role="alert"></p>
      <div class="acts"><button class="btn" type="button" data-step="details">${t().cont}</button></div>`;
  }
  const redraw = sel => { renderBooking(); if (sel) $(sel, box)?.focus({ preventScroll: true }); };
  const keep = () => store.set('booking', bk);

  box.addEventListener('change', e => { if (e.target.name === 'guests') { bk.guests = +e.target.value; renderSentence(); } });
  box.addEventListener('input', e => { if (e.target.name in blank && e.target.name !== 'guests') { bk[e.target.name] = e.target.value; if (e.target.name === 'name') syncTable(); } });
  box.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const s = b.dataset;
    if (s.m) { view.setMonth(view.getMonth() + +s.m); redraw(`[data-m="${s.m}"]:not(:disabled)`); }
    if (s.d) { bk.date = focusKey = s.d; if (!Object.values(slots(s.d)).flat().includes(bk.time)) bk.time = null; redraw(`[data-d="${s.d}"]`); }
    if (s.time) { bk.time = s.time; redraw(`[data-time="${s.time}"]`); }
    if (s.step === 'details' && !(bk.date && bk.time)) { $('#needDT').textContent = t().needDT; return; }
    if (s.step) { bk.step = s.step; redraw(s.step === 'details' ? '#f-name' : '[name=guests]:checked'); }
    if ('cancel' in s) { bk = { ...blank }; focusKey = null; store.set('booking', null); redraw('[name=guests]:checked'); }
  });
  box.addEventListener('keydown', e => {
    const d = e.target.dataset?.d, tm = e.target.dataset?.time;
    if (d) {
      const by = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
      const date = parse(d); let to;
      if (by) { for (let i = 1; i < 40; i++) { const c = parse(d); c.setDate(c.getDate() + by * i); if (free(keyOf(c))) { to = keyOf(c); break; } } }
      else if (e.key === 'PageDown' || e.key === 'PageUp') { const c = new Date(date.getFullYear(), date.getMonth() + (e.key === 'PageDown' ? 1 : -1), Math.min(28, date.getDate())); if (free(keyOf(c))) to = keyOf(c); }
      else if (e.key === 'Home' || e.key === 'End') { const a = $$('[data-d]:not(:disabled)', box); to = (e.key === 'Home' ? a[0] : a.at(-1)).dataset.d; }
      else return;
      e.preventDefault();
      if (to) { focusKey = to; view = parse(to); view.setDate(1); redraw(`[data-d="${to}"]`); }
    }
    if (tm) {
      const a = $$('[data-time]', box), i = a.indexOf(e.target);
      const n = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: a.length - 1 }[e.key];
      if (n === undefined) return;
      e.preventDefault(); bk.time = a[(n + a.length) % a.length].dataset.time; redraw(`[data-time="${bk.time}"]`);
    }
  });
  const check = { name: v => v.trim() ? '' : t().eName, email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : t().eMail };
  const mark = (id, msg) => { const i = $('#f-' + id); i.setAttribute('aria-invalid', !!msg); $('#e-' + id).textContent = msg; return msg; };
  box.addEventListener('focusout', e => { const n = e.target.name; if (check[n] && e.target.value.trim()) mark(n, check[n](e.target.value)); });
  box.addEventListener('submit', e => {
    e.preventDefault();
    const bad = Object.keys(check).map(k => [k, mark(k, check[k](bk[k]))]).filter(x => x[1]);
    const sum = $('.sum', box);
    sum.hidden = !bad.length;
    if (bad.length) { sum.innerHTML = `<h4>${t().eSum}</h4><ul>${bad.map(([k, m]) => `<li><a href="#f-${k}">${m}</a></li>`).join('')}</ul>`; sum.focus(); return; }
    bk.name = bk.name.trim(); bk.step = 'done'; keep(); redraw('.done h3');
  });
  box.addEventListener('click', e => { const a = e.target.closest('.sum a'); if (a) { e.preventDefault(); $(a.getAttribute('href')).focus(); } });
  $('[data-reserve-tasting]').addEventListener('click', () => {
    if (bk.step === 'done') return;
    bk.step = 'pick';
    if (bk.date && (slots(bk.date).dinner || []).includes('19:00')) bk.time = '19:00';
    renderBooking();
  });

  /* ---------- Hero: film closes into a plate ---------- */
  const hero = $('.hero'), stage = $('#stage'), bar = $('#bar'), video = $('#video');
  let W, H, R0, R1, intro = reduce.matches ? 1 : 0, t0 = 0, queued = false;
  const inOut = x => x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2;
  const measure = () => {
    W = stage.clientWidth; H = stage.clientHeight;
    R0 = Math.hypot(W, H) * .62; R1 = Math.min(W * .37, H * .31);
  };
  function frame(now) {
    queued = false;
    const top = hero.getBoundingClientRect().top, p = clamp(-top / (hero.offsetHeight - H || 1));
    bar.classList.toggle('solid', scrollY > 8);
    bar.classList.toggle('past', top < -(hero.offsetHeight - H) * .98);
    if (reduce.matches) return;
    if (intro < 1) { t0 ||= now; intro = clamp((now - t0) / 1500); ask(); }
    const open = 1 - inOut(intro), q = Math.max(inOut(clamp(p / .78)), open);
    if (top > -hero.offsetHeight) {
      stage.style.setProperty('--r', `${(R0 + (R1 - R0) * q).toFixed(1)}px`);
      stage.style.setProperty('--q', q.toFixed(4));
      stage.style.setProperty('--k', clamp((q - .8) / .2).toFixed(4));   // hold full size until the plate is small enough to be filled
      stage.style.setProperty('--v', clamp((inOut(clamp(p / .78)) - .9) / .08).toFixed(3));
      stage.style.setProperty('--s', clamp((p - .5) / .25).toFixed(3));
      stage.style.setProperty('--f', (1 - Math.max(clamp(p / .16), open)).toFixed(3));
    }
  }
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', () => { measure(); ask(); });
  measure(); ask();

  /* Only the dark kitchen scenes loop, so the wordmark always stays readable. */
  const LOOP_END = 5.2;
  let userPaused = reduce.matches;
  /* Held in memory so it can rewind on any host, including ones without range requests. */
  const film = fetch(video.dataset.src).then(r => r.ok ? r.blob() : Promise.reject()).then(b => URL.createObjectURL(b)).catch(() => video.dataset.src);
  let onScreen = true;
  const play = () => film.then(src => {
    if (!video.src) video.src = src;
    if (onScreen && !userPaused) return video.play().catch(() => {});
  });
  video.addEventListener('timeupdate', () => { if (video.currentTime >= LOOP_END) { video.currentTime = 0; } });
  video.addEventListener('ended', () => { video.currentTime = 0; play(); });
  function syncPause() {
    stage.classList.toggle('rest', userPaused);
    $('#pause').classList.toggle('paused', userPaused);
    $('#pause').setAttribute('aria-label', userPaused ? t().play : t().pause);
  }
  ['play', 'pause'].forEach(n => video.addEventListener(n, syncPause));
  $('#pause').addEventListener('click', () => { userPaused = !userPaused; if (userPaused) video.pause(); else play(); syncPause(); });
  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; if (onScreen && !userPaused) play(); else video.pause(); }).observe(hero);

  document.addEventListener('visibilitychange', () => { if (!document.hidden) play(); });

  function syncMotion() { $('#motionFoot').textContent = reduce.matches ? t().mOn : t().mOff; }
  $$('[data-motion]').forEach(b => b.addEventListener('click', () => {
    const off = root.classList.toggle('still');
    store.set('motion', off ? 'off' : 'on');
    MarchalTable.motion(off);
    intro = off ? 1 : 0; t0 = 0; userPaused = off;
    if (off) video.pause(); else { scrollTo({ top: 0, behavior: 'instant' }); play(); }
    syncPause(); syncMotion(); measure(); ask();
  }));

  applyLang();
  refreshRates();
})();
