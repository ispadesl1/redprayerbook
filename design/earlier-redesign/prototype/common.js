/* Shared prototype logic: real app data (data.js), dates, fasting, routing.
   Each variant supplies window.V = { screens: {home, prayers, prayer, calendar, stub}, after?(route) } */
(function () {
  const D = window.RPB;
  const q = new URLSearchParams(location.search);
  // Fixed "now" so screenshots are reproducible: Wed 18 Nov 2026, 10:46 PM (Andy's local time).
  const NOW = q.has('live') ? new Date() : new Date(2026, 10, 18, 22, 46);
  const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const DOW = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  const parse = (s) => { const [y,m,d] = s.split('-').map(Number); return new Date(y, m-1, d); };
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

  function currentHour(d = NOW) {
    const h = d.getHours();
    return D.hours.find(x => h >= x.start && h < x.end) || D.hours[D.hours.length-1];
  }
  function clock(d = NOW) {
    let h = d.getHours(); const m = String(d.getMinutes()).padStart(2,'0');
    const ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12; return `${h}:${m} ${ap}`;
  }
  // Fasting, following the app's lib/fasting.ts rules for this season.
  function fastFor(d, church = d) {
    const s = parse(D.fast.start), e = parse(D.fast.end);
    const t = new Date(church.getFullYear(), church.getMonth(), church.getDate());
    const dow = d.getDay();
    if (t >= s && t <= e) {
      const day = Math.round((t - s) / 864e5) + 1;
      const strict = [1,3,5].includes(dow);
      return { inFast: true, name: D.fast.name, day, total: D.fast.total, left: D.fast.total - day,
        level: strict ? 'strict' : 'fish',
        today: strict ? 'No meat or dairy' : 'Fish, oil and wine permitted' };
    }
    if (dow === 3 || dow === 5) return { inFast: true, name: (dow===3?'Wednesday':'Friday') + ' Fast', level: 'weekly', today: 'No meat · Fish, dairy, oil permitted' };
    return { inFast: false, name: 'No Major Fast', level: 'free', today: 'All foods permitted today' };
  }
  function dayInfo(d, style = 'new') {
    // Old (Julian) calendar: the civil date shown is 13 days later than the Church date it commemorates.
    const church = style === 'old' ? new Date(d.getFullYear(), d.getMonth(), d.getDate() - 13) : d;
    const feast = D.feasts[ymd(church)] || null;
    const i = (church.getMonth() * 31 + church.getDate()) % 5;
    return { date: d, church, feast, fast: fastFor(d, church),
      epistle: D.sampleEpistles[i], gospel: D.sampleGospels[i] };
  }
  function monthCells(y, m) {
    const first = new Date(y, m, 1), n = new Date(y, m+1, 0).getDate();
    const cells = Array(first.getDay()).fill(null);
    for (let d = 1; d <= n; d++) cells.push(new Date(y, m, d));
    while (cells.length % 7) cells.push(null);
    return cells;
  }
  const allPrayers = D.sections.flatMap(s => s.prayers.map(p => ({...p, section: s})));
  const prayer = (slug) => allPrayers.find(p => p.slug === slug);
  const nextPrayer = (slug) => { const i = allPrayers.findIndex(p => p.slug === slug); return allPrayers[i+1]; };
  // Paragraphs with rubric spans for parenthetical directions like "(12 times)".
  function paras(t) {
    if (!t) return [];
    return t.split(/\n\n+/).map(p => esc(p).replace(/\n/g,'<br>').replace(/\(([^)]{2,80})\)/g, '<span class="rubric-inline">($1)</span>'));
  }

  const store = {
    get(k, f) { try { return JSON.parse(localStorage.getItem('rpbproto:'+k)) ?? f; } catch { return f; } },
    set(k, v) { try { localStorage.setItem('rpbproto:'+k, JSON.stringify(v)); } catch {} }
  };

  const state = { style: store.get('style','new'), month: [NOW.getFullYear(), NOW.getMonth()], open: store.get('open', ['morning']),
    search: '', size: store.get('size', 0), bookmarks: store.get('bm', []), done: store.get('done-'+ymd(NOW), []) };

  function route() {
    const h = location.hash.replace(/^#\/?/, '') || 'home';
    const [name, arg] = h.split('/');
    return { name, arg };
  }
  function render() {
    const r = route();
    const fn = V.screens[r.name] || V.screens.stub;
    const app = document.getElementById('app');
    app.innerHTML = fn(r);
    document.querySelectorAll('[data-tab]').forEach(el => {
      const on = el.dataset.tab === r.name || (el.dataset.tab === 'prayers' && r.name === 'prayer');
      el.toggleAttribute('data-active', on);
      if (on) el.setAttribute('aria-current', 'page'); else el.removeAttribute('aria-current');
    });
    document.body.dataset.route = r.name;
    if (V.after) V.after(r);
    if (!render.keepScroll) window.scrollTo(0, 0);
    render.keepScroll = false;
  }
  window.addEventListener('hashchange', render);

  // Delegated actions: data-act="name" data-arg="..."
  const acts = {
    toggleSection(id) {
      const i = state.open.indexOf(id);
      if (i >= 0) state.open.splice(i, 1); else state.open.push(id);
      store.set('open', state.open);
      const el = document.querySelector(`[data-section="${id}"]`);
      if (el) { el.toggleAttribute('data-open'); el.querySelector('[aria-expanded]')?.setAttribute('aria-expanded', el.hasAttribute('data-open')); }
    },
    style(v) { state.style = v; store.set('style', v); render.keepScroll = true; render(); },
    month(dir) { let [y,m] = state.month; m += Number(dir); if (m < 0) { m = 11; y--; } if (m > 11) { m = 0; y++; } state.month = [y,m]; render.keepScroll = true; render(); },
    day(s) { state.day = s; if (V.openDay) V.openDay(s); },
    closeDay() { if (V.closeDay) V.closeDay(); },
    size(dir) { state.size = Math.max(-2, Math.min(4, state.size + Number(dir))); store.set('size', state.size); document.documentElement.style.setProperty('--read-step', state.size); },
    bookmark(slug) { const i = state.bookmarks.indexOf(slug); if (i>=0) state.bookmarks.splice(i,1); else state.bookmarks.push(slug); store.set('bm', state.bookmarks); document.querySelectorAll(`[data-bm="${slug}"]`).forEach(b => b.setAttribute('aria-pressed', state.bookmarks.includes(slug))); },
    done(id) { const i = state.done.indexOf(id); if (i>=0) state.done.splice(i,1); else state.done.push(id); store.set('done-'+ymd(NOW), state.done); document.querySelectorAll(`[data-done="${id}"]`).forEach(b => b.setAttribute('aria-checked', state.done.includes(id))); if (V.afterDone) V.afterDone(); },
  };
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-act]');
    if (!t) return;
    e.preventDefault();
    acts[t.dataset.act]?.(t.dataset.arg);
  });
  document.addEventListener('input', (e) => {
    if (e.target.matches('[data-search]')) { state.search = e.target.value; V.filter?.(state.search); }
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') acts.closeDay(); });

  window.RP = { D, NOW, MONTHS, DOW, ymd, parse, esc, currentHour, clock, fastFor, dayInfo, monthCells, allPrayers, prayer, nextPrayer, paras, state, store, render, acts };
  document.documentElement.style.setProperty('--read-step', state.size);
  document.addEventListener('DOMContentLoaded', render);
})();
