(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const WA = 'https://wa.me/17262106650?text=';

  // bag: kept in this browser only. Shipping rule of the official shop: $7.50 for 1 item, $2.50 each extra, free from $140
  const C = window.CAT || {}, usd = n => '$' + n.toFixed(2), root = $('link[rel=stylesheet]').getAttribute('href').replace('site.css', '');
  let bag = {};
  try { const b = JSON.parse(localStorage.getItem('ct-bag')) || {}; for (const k in b) if (C[k] && b[k] > 0) bag[k] = Math.min(20, Math.floor(b[k])); } catch (e) {}
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const save = () => { try { localStorage.setItem('ct-bag', JSON.stringify(bag)); } catch (e) {} draw(); };
  const sum = () => { let n = 0, t = 0; for (const k in bag) { n += bag[k]; t += bag[k] * C[k][1]; } t = Math.round(t * 100) / 100; return { n, t, ship: !n || t >= 140 ? 0 : 5 + 2.5 * n }; };
  const say = x => { const s = $('#say'); s.textContent = ''; setTimeout(() => { s.textContent = x; }, 50); };
  const add = ids => { ids.forEach(i => { if (C[i]) bag[i] = Math.min(20, (bag[i] || 0) + 1); }); save(); };
  const pic = i => { const m = el('img'); m.src = root + 'img/' + C[i][2]; m.width = m.height = 72; m.alt = ''; return m; };
  function draw() {
    const s = sum(), box = $('#bag-body');
    $$('[data-n]').forEach(x => { x.textContent = s.n; });
    if (!box) return;
    box.textContent = '';
    if (!s.n) { box.append(el('p', 'soft', 'Nothing in here yet. The $9.99 sponge soap is a good first try.')); const a = el('a', 'btn', 'See the shop'); a.href = root + 'shop/'; box.append(a); return; }
    const left = Math.round((140 - s.t) * 100) / 100, bar = el('div', 'goal');
    bar.append(el('p', '', left > 0 ? usd(left) + ' more and shipping is free' : 'Your order ships free'));
    const m = el('progress'); m.max = 140; m.value = Math.min(140, s.t); m.setAttribute('aria-label', 'Progress to free shipping'); bar.append(m); box.append(bar);
    const ul = el('ul', 'lines');
    Object.keys(bag).forEach(i => {
      const li = el('li'), d = el('div'), q = el('div', 'qty');
      d.append(el('b', '', C[i][0]));
      const b = (t, l, f) => { const x = el('button', '', t); x.type = 'button'; x.setAttribute('aria-label', l + ' ' + C[i][0]); x.dataset.k = l + i; x.onclick = () => { f(); save(); (($$('#bag-body button').find(y => y.dataset.k === x.dataset.k)) || $('[data-bag-x]')).focus(); say('Total before tax ' + usd(sum().t + sum().ship)); }; return x; };
      q.append(b('−', 'One less', () => { if (--bag[i] < 1) delete bag[i]; }), el('span', '', bag[i]), b('+', 'One more', () => { bag[i] = Math.min(20, bag[i] + 1); }));
      const rm = b('Remove', 'Remove', () => { delete bag[i]; }); rm.className = 'rm'; q.append(rm);
      d.append(q); li.append(pic(i), d, el('span', 'pr', usd(bag[i] * C[i][1]))); ul.append(li);
    });
    box.append(ul);
    // 1 suggestion that helps: the cheapest item that reaches free shipping, else something small
    const rest = Object.keys(C).filter(i => !bag[i]).sort((a, b) => C[a][1] - C[b][1]);
    const sug = left > 0 && (left <= 50 ? rest.find(i => C[i][1] >= left) : ['6138', '5347', '6142', '6210'].find(i => !bag[i]));
    if (sug) { const x = el('div', 'sug'), d = el('div'), b = el('button', 'btn ln', 'Add'); d.append(el('b', '', C[sug][0] + ', ' + usd(C[sug][1])), el('span', 'soft', C[sug][1] >= left ? 'Makes your shipping free' : 'Adds only $2.50 shipping')); b.type = 'button'; b.setAttribute('aria-label', 'Add ' + C[sug][0]); b.onclick = () => { add([sug]); say(C[sug][0] + ' added'); $('[data-bag-x]').focus(); }; x.append(pic(sug), d, b); box.append(x); }
    const t = el('div', 'sums'); [['Products', usd(s.t)], ['Shipping', s.ship ? usd(s.ship) : 'Free'], ['Total before tax', usd(s.t + s.ship)]].forEach(r => { const d = el('div'); d.append(el('span', '', r[0]), el('span', '', r[1])); t.append(d); });
    const w = el('div', 'lt'); w.append(t); box.append(w);
    const ids = Object.keys(bag), wa = el('a', 'btn wide' + (ids.length === 1 ? ' ln' : ''), 'Order this bag on WhatsApp'); wa.target = '_blank'; wa.rel = 'noopener';
    wa.href = WA + encodeURIComponent('Hi, I would like to order:\n' + ids.map(i => bag[i] + ' x ' + C[i][0] + ' (no. ' + i + '), ' + usd(bag[i] * C[i][1])).join('\n') + '\nShipping: ' + (s.ship ? usd(s.ship) : 'free') + '\nTotal before tax: ' + usd(s.t + s.ship) + '\nMy ZIP code is: ');
    if (ids.length === 1) { const c = el('a', 'btn wide', 'Check out, ' + usd(s.t + s.ship) + ' plus tax'); c.href = 'https://cosmoturcousa.com/checkout/?add-to-cart=' + ids[0] + '&quantity=' + bag[ids[0]]; box.append(c); }
    box.append(wa, el('p', 'note', (ids.length === 1 ? 'Checkout opens on cosmoturcousa.com. ' : '') + 'WhatsApp opens with your list written out. Nothing is sent until you press send, and the shop confirms the total.'));
  }
  const bd = $('#bag');
  if (bd) {
    const shut = () => { bd.classList.remove('on'); setTimeout(() => bd.open && bd.close(), matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 220); };
    const openBag = () => { draw(); if (!bd.open) bd.showModal(); document.documentElement.classList.add('lock'); bd.offsetWidth; bd.classList.add('on'); };
    $$('[data-bag]').forEach(b => b.addEventListener('click', openBag));
    $('[data-bag-x]').addEventListener('click', shut);
    bd.addEventListener('click', e => { if (e.target === bd) shut(); });
    bd.addEventListener('cancel', e => { e.preventDefault(); shut(); });
    bd.addEventListener('close', () => { bd.classList.remove('on'); document.documentElement.classList.remove('lock'); });
    document.addEventListener('click', e => { const b = e.target.closest('[data-add]'); if (!b) return; const ids = b.dataset.add.split(','); add(ids); openBag(); say(ids.length > 1 ? ids.length + ' products added' : C[ids[0]][0] + ' added'); });
    addEventListener('storage', e => { if (e.key === 'ct-bag') { try { bag = JSON.parse(e.newValue) || {}; } catch (x) { bag = {}; } draw(); } });
    draw();
  }

  // phone menu
  const menu = $('#menu'), open = $('[data-menu-open]');
  if (menu && open) {
    let t;
    const end = () => { clearTimeout(t); if (menu.open) menu.close(); };
    const shut = () => { menu.classList.remove('on'); clearTimeout(t); t = setTimeout(end, matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 280); };
    open.addEventListener('click', () => { clearTimeout(t); document.documentElement.classList.add('lock'); if (!menu.open) menu.showModal(); menu.offsetWidth; menu.classList.add('on'); open.setAttribute('aria-expanded', 'true'); });
    $('[data-menu-close]').addEventListener('click', shut);
    menu.addEventListener('cancel', e => { e.preventDefault(); shut(); });
    menu.addEventListener('close', () => { menu.classList.remove('on'); open.setAttribute('aria-expanded', 'false'); document.documentElement.classList.remove('lock'); });
    matchMedia('(min-width:1100px)').addEventListener('change', e => e.matches && end());
    addEventListener('pagehide', end);
  }

  // header gets smaller after scrolling
  const top = $('.top');
  const size = () => { if (top.contains(document.activeElement) && document.activeElement.matches('input')) return; if (scrollY > 220) top.classList.add('is-compact'); else if (scrollY < 40) top.classList.remove('is-compact'); };
  addEventListener('scroll', size, { passive: true }); size();

  // phone search: the button opens a search box under the logo
  const fb = $('[data-find]');
  if (fb) {
    const box = $('#top-search'), set = on => { top.classList.toggle('find-on', on); fb.setAttribute('aria-expanded', String(on)); };
    fb.addEventListener('click', () => { const on = !top.classList.contains('find-on'); set(on); if (on) $('input', box).focus(); });
    $('[data-find-x]').addEventListener('click', () => { set(false); fb.focus(); });
    top.addEventListener('keydown', e => { if (e.key === 'Escape' && top.classList.contains('find-on')) { set(false); fb.focus(); } });
    document.addEventListener('pointerdown', e => { if (!top.contains(e.target)) set(false); });
    matchMedia('(min-width:1100px)').addEventListener('change', () => set(false));
  }

  // home slider: moves on its own until someone uses it, and can be paused
  const sl = $('[data-slider]');
  if (sl) {
    const all = $$('.slide', sl), pause = $('[data-pause]', sl); let at = 0, held = false, x = null, stopped = matchMedia('(prefers-reduced-motion:reduce)').matches;
    const show = n => { all[at].classList.remove('is-current'); at = (n + all.length) % all.length; all[at].classList.add('is-current'); $('[data-now]', sl).textContent = at + 1; };
    const label = () => { pause.setAttribute('aria-pressed', String(stopped)); pause.setAttribute('aria-label', stopped ? 'Play slides' : 'Pause slides'); };
    label();
    setInterval(() => { if (!stopped && !held && !document.hidden && sl.getBoundingClientRect().bottom > 0) show(at + 1); }, 7000);
    $$('[data-slide]', sl).forEach(b => b.addEventListener('click', () => { stopped = true; label(); show(at + +b.dataset.slide); }));
    pause.addEventListener('click', () => { stopped = !stopped; label(); });
    sl.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') held = true; }); sl.addEventListener('pointerleave', () => { held = false; });
    sl.addEventListener('focusin', e => { held = e.target.matches(':focus-visible'); }); sl.addEventListener('focusout', () => { held = false; });
    sl.addEventListener('touchstart', e => { x = e.touches[0].clientX; }, { passive: true });
    sl.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - x; if (Math.abs(d) > 50) { stopped = true; label(); show(at + (d < 0 ? 1 : -1)); } });
  }
  const rib = $('[data-ribbon]');
  if (rib) $('button', rib).addEventListener('click', e => { const on = rib.classList.toggle('is-paused'); e.currentTarget.setAttribute('aria-pressed', String(on)); e.currentTarget.setAttribute('aria-label', on ? 'Play the moving text' : 'Pause the moving text'); });

  // product tabs
  const tabs = $$('[role=tab]');
  const pick = t => tabs.forEach(b => { const on = b === t; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; $('#' + b.getAttribute('aria-controls')).hidden = !on; });
  if (tabs.length) {
    pick(tabs[0]);
    tabs.forEach((b, i) => { b.addEventListener('click', () => pick(b)); b.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { const n = tabs[(i + d + tabs.length) % tabs.length]; pick(n); n.focus(); } }); });
  }

  // quotes
  const row = $('.q-row');
  if (row) $$('[data-row]').forEach(b => b.addEventListener('click', () => row.scrollBy({ left: b.dataset.row * 400, behavior: 'smooth' })));

  // shop search and filter
  const list = $('#list');
  if (list) {
    const q = $('#sq'), cards = $$('.card', list), chips = $$('[data-f]'), p = new URLSearchParams(location.search);
    let cat = chips.some(c => c.dataset.f === p.get('cat')) ? p.get('cat') : 'all'; q.value = p.get('q') || '';
    const run = () => {
      const words = q.value.toLowerCase().split(/\s+/).filter(Boolean); let n = 0;
      cards.forEach(c => { const ok = (cat === 'all' || (cat === 'u10' && +c.dataset.price < 10) || c.dataset.cat.split(' ').includes(cat)) && words.every(w => c.dataset.q.includes(w) || (w.length > 3 && w.endsWith('s') && c.dataset.q.includes(w.slice(0, -1)))); c.hidden = !ok; n += ok; });
      chips.forEach(c => c.setAttribute('aria-pressed', String(c.dataset.f === cat)));
      $('#count').textContent = n + (n === 1 ? ' product' : ' products'); $('#none').hidden = n > 0;
      const s = new URLSearchParams(); if (cat !== 'all') s.set('cat', cat); if (q.value.trim()) s.set('q', q.value.trim()); history.replaceState(null, '', location.pathname + (s + '' ? '?' + s : ''));
    };
    chips.forEach(c => c.addEventListener('click', () => { cat = c.dataset.f; run(); }));
    q.addEventListener('input', run); $('#find').addEventListener('submit', e => { e.preventDefault(); run(); });
    const first = [...cards]; $('#sort').addEventListener('change', e => { const v = e.target.value; list.append(...(v ? [...cards].sort((a, b) => (a.dataset.price - b.dataset.price) * (v === 'up' ? 1 : -1)) : first)); });
    $('#clear').addEventListener('click', () => { cat = 'all'; q.value = ''; run(); q.focus(); }); run();
  }

  // gentle fade for parts below the first screen
  const fades = $$('.fade');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px' });
    fades.forEach(f => io.observe(f));
  } else fades.forEach(f => f.classList.add('in'));

  // bottom buy bar: shown when no buy button is on the screen
  const stick = $('.stick');
  if (stick) {
    const seen = new Set();
    const io = new IntersectionObserver(es => {
      es.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target));
      stick.classList.toggle('on', !seen.size);
    });
    $$('[data-buy]').forEach(b => io.observe(b));
  }

  // contact form: a sample, so it sends nothing
  const form = $('#contact');
  if (form) form.addEventListener('submit', e => {
    e.preventDefault();
    let bad;
    $$('[required]', form).forEach(i => {
      const ok = i.value.trim() && (i.type !== 'email' || /^\S+@\S+\.\S+$/.test(i.value.trim()));
      i.setAttribute('aria-invalid', String(!ok));
      $('#' + i.id + '-e').textContent = ok ? '' : i.dataset.err;
      if (!ok && !bad) bad = i;
    });
    if (bad) return bad.focus();
    const d = $('#sent');
    $('a', d).href = WA + encodeURIComponent('Hi, my name is ' + form.name.value.trim() + '. ' + form.message.value.trim());
    d.hidden = false; d.focus();
  });

  // scent quiz
  const quiz = $('#quiz');
  if (quiz && window.SCENTS) {
    const NOTES = { citrus: ['bergamot', 'lemon', 'orange', 'tangerine', 'mandarin'], fruit: ['peach', 'pineapple', 'pear', 'raspberry', 'apple', 'apricot', 'currant', 'cherry', 'plum', 'pomegranate', 'berry', 'black elderberry', 'black grape'], flowers: ['rose', 'turkish rose', 'jasmine', 'arabian jasmine', 'violet', 'lily', 'lily of the valley', 'peony', 'freesia', 'tuberose', 'orange blossom', 'african orange blossom'], vanilla: ['vanilla', 'tonka bean', 'whipped cream'], wood: ['sandalwood', 'cedarwood', 'cedar', 'oud', 'agarwood', 'mahogany', 'black wood', 'woody notes'], spice: ['cinnamon', 'saffron', 'pink pepper', 'red pepper', 'clove', 'cardamom'] };
    const f = new URLSearchParams(location.search).get('smell');
    const pre = f && $$('input[name=smell]', quiz).find(i => i.value === f);
    if (pre) pre.checked = true;
    quiz.addEventListener('submit', e => {
      e.preventDefault();
      const v = n => quiz.elements[n].value, err = $('#quiz-e');
      const miss = ['who', 'smell', 'note'].find(n => !v(n));
      if (miss) { err.textContent = 'Pick 1 answer for each question.'; $('input[name=' + miss + ']', quiz).focus(); return; }
      err.textContent = '';
      const top = window.SCENTS.filter(s => v('who') === 'any' || s.who === v('who') || s.who === 'unisex')
        .map(s => { const hit = s.notes.filter(n => NOTES[v('note')].includes(n.toLowerCase())); return { s, hit, score: (s.fam[0] === v('smell') ? 4 : s.fam.includes(v('smell')) ? 3 : 0) + Math.min(hit.length, 2) * 1.5 + (s.who === v('who') ? .5 : 0) }; })
        .sort((a, b) => b.score - a.score).slice(0, 3);
      const list = $('#res-list'); list.textContent = '';
      const words = { fresh: 'fresh', floral: 'floral', woody: 'woody', amber: 'warm' };
      top.forEach(({ s, hit }) => {
        const li = document.createElement('li');
        li.className = 'card'; li.style.setProperty('--t', '#f1e4d0');
        li.innerHTML = '<span class="im"><img width="600" height="600" loading="lazy"></span><div class="b"><h3></h3><p class="p">$49.99</p><p class="d"></p></div><button class="btn ln" type="button">Add to bag</button>';
        const im = $('img', li); im.src = '../img/scents/' + s.id + '.webp'; im.alt = 'D&P ' + s.name + ' perfume bottle';
        $('h3', li).textContent = s.name;
        const fam = s.fam.includes(v('smell')) ? words[v('smell')] : words[s.fam[0]];
        $('.d', li).textContent = 'A ' + fam + ' scent. ' + (hit.length ? 'Your note: ' + hit.slice(0, 2).join(' and ').toLowerCase() + '. ' : '') + 'All notes: ' + s.notes.join(', ').toLowerCase() + '.';
        $('button', li).dataset.add = s.id;
        list.append(li);
      });
      $('#res-add').dataset.add = top.map(t => t.s.id).join(',');
      const r = $('#res'); r.hidden = false; r.focus({ preventScroll: true }); r.scrollIntoView();
    });
  }
})();
