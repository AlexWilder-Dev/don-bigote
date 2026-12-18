/* Don Bigote Male Grooming: small progressive enhancements. Everything works without this file. */
{
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  for (const el of $$('[data-year]')) el.textContent = String(new Date().getFullYear());

  /* Header border once the page scrolls */
  const header = $('.site-header');
  const sentinel = $('#top-sentinel');
  if (header && sentinel && 'IntersectionObserver' in window) {
    const headerObserver = new IntersectionObserver(([entry]) => {
      header.classList.toggle('is-scrolled', !entry.isIntersecting);
    });
    headerObserver.observe(sentinel);
  }

  /* Mobile menu */
  const toggle = $('.nav-toggle');
  const nav = $('#site-nav');
  const setMenu = (open) => {
    if (!toggle) return;
    toggle.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('nav-open', open);
    for (const el of [$('main'), $('.site-footer'), $('.notice')]) if (el) el.inert = open;
    if (open) $('a', nav)?.focus();
  };
  toggle?.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  nav?.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.body.classList.contains('nav-open')) {
      setMenu(false);
      toggle.focus();
    }
  });
  matchMedia('(min-width: 961px)').addEventListener('change', (e) => { if (e.matches) setMenu(false); });

  /* Opening hours: live status for each shop, Christmas notice.
     The hours live in the #hours-data JSON block in index.html. */
  let hours = null;
  try { hours = JSON.parse($('#hours-data')?.textContent || 'null'); } catch { hours = null; }

  const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const toMinutes = (hm) => { const [h, m] = hm.split(':').map(Number); return h * 60 + m; };
  const formatTime = (mins) => {
    const h24 = Math.floor(mins / 60);
    const m = mins % 60;
    return `${h24 % 12 || 12}${m ? ':' + String(m).padStart(2, '0') : ''}${h24 < 12 ? 'am' : 'pm'}`;
  };

  // Date (YYYY-MM-DD), weekday and minutes past midnight in the shop's time zone
  const shopClock = (date, timeZone) => {
    try {
      const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {
        timeZone, year: 'numeric', month: '2-digit', day: '2-digit', hour: 'numeric', minute: 'numeric', hourCycle: 'h23',
      }).formatToParts(date).map((p) => [p.type, p.value]));
      const iso = `${parts.year}-${parts.month}-${parts.day}`;
      return { iso, day: new Date(`${iso}T12:00:00Z`).getUTCDay(), mins: Number(parts.hour) * 60 + Number(parts.minute) };
    } catch {
      const pad = (n) => String(n).padStart(2, '0');
      return { iso: `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`, day: date.getDay(), mins: date.getHours() * 60 + date.getMinutes() };
    }
  };
  const addDays = (iso, n) => {
    const d = new Date(`${iso}T12:00:00Z`);
    d.setUTCDate(d.getUTCDate() + n);
    return { iso: d.toISOString().slice(0, 10), day: d.getUTCDay() };
  };
  const hoursFor = (iso, day) => {
    if (hours.exceptions && iso in hours.exceptions) return hours.exceptions[iso];
    return hours.weekly[String(day)] || null;
  };

  const statusText = (now) => {
    const today = hoursFor(now.iso, now.day);
    if (today) {
      const [open, close] = today.map(toMinutes);
      if (now.mins >= open && now.mins < close) return { open: true, text: `Open now until ${formatTime(close)}` };
      if (now.mins < open) return { open: false, text: `Closed now, opens today at ${formatTime(open)}` };
    }
    for (let i = 1; i <= 14; i++) {
      const next = addDays(now.iso, i);
      const h = hoursFor(next.iso, next.day);
      if (h) {
        const when = i === 1 ? 'tomorrow' : i < 7 ? DAY_NAMES[next.day] : `on ${DAY_NAMES[next.day]} ${Number(next.iso.slice(8))}`;
        return { open: false, text: `Closed now, opens ${when} at ${formatTime(toMinutes(h[0]))}` };
      }
    }
    return { open: false, text: 'Closed now' };
  };

  const updateHours = () => {
    if (!hours) return;
    const now = shopClock(new Date(), hours.timeZone);
    const { open, text } = statusText(now);
    for (const el of $$('[data-status]')) {
      el.textContent = text;
      el.dataset.state = open ? 'open' : 'closed';
      el.hidden = false;
    }
    const showNotice = Boolean(hours.noticeUntil) && now.iso < hours.noticeUntil;
    for (const el of $$('[data-notice]')) el.hidden = !showNotice;
  };
  updateHours();
  setInterval(updateHours, 60 * 1000);

  /* Price tabs (all three lists show without JavaScript) */
  const tabs = $('[data-tabs]');
  if (tabs) {
    const buttons = $$('[role="tab"]', tabs);
    const select = (btn, focus) => {
      for (const b of buttons) {
        const on = b === btn;
        b.setAttribute('aria-selected', String(on));
        b.tabIndex = on ? 0 : -1;
        document.getElementById(b.getAttribute('aria-controls')).hidden = !on;
      }
      if (focus) btn.focus();
    };
    tabs.classList.add('has-tabs');
    select(buttons[0], false);
    tabs.addEventListener('click', (e) => {
      const btn = e.target.closest('[role="tab"]');
      if (btn) select(btn, false);
    });
    tabs.addEventListener('keydown', (e) => {
      const i = buttons.indexOf(document.activeElement);
      if (i < 0) return;
      const keys = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: buttons.length - 1 };
      if (!(e.key in keys)) return;
      e.preventDefault();
      select(buttons[(keys[e.key] + buttons.length) % buttons.length], true);
    });
  }

  /* Mobile booking bar appears once the hero's booking buttons scroll away */
  const heroBook = $('.hero-book');
  const bar = $('.mobile-cta');
  if (heroBook && bar && 'IntersectionObserver' in window) {
    const links = $$('a', bar);
    const barObserver = new IntersectionObserver(([entry]) => {
      const show = !entry.isIntersecting && entry.boundingClientRect.top < 0;
      bar.classList.toggle('is-visible', show);
      bar.setAttribute('aria-hidden', String(!show));
      for (const a of links) a.tabIndex = show ? 0 : -1;
    });
    barObserver.observe(heroBook);
  }
}
