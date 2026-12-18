/* Don Bigote Barbers: small progressive enhancements. The page works without this file. */
{
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  /* Footer year */
  for (const el of $$('[data-year]')) el.textContent = String(new Date().getFullYear());

  /* Header turns solid once the page scrolls */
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
  const main = $('main');
  const footer = $('.site-footer');

  const setMenu = (open) => {
    if (!toggle) return;
    toggle.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('nav-open', open);
    if (main) main.inert = open;
    if (footer) footer.inert = open;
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

  /* Opening hours: highlight today and show a live open/closed status.
     Hours are read from the list in the "Find us" section, so that list is the single source. */
  const hoursList = $('[data-hours]');
  const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const toMinutes = (hm) => {
    const [h, m] = hm.split(':').map(Number);
    return h * 60 + m;
  };
  const formatTime = (mins) => {
    const h24 = Math.floor(mins / 60);
    const m = mins % 60;
    const h = h24 % 12 || 12;
    return `${h}${m ? ':' + String(m).padStart(2, '0') : ''}${h24 < 12 ? 'am' : 'pm'}`;
  };

  // Current weekday and minutes past midnight in the shop's own time zone
  const shopNow = (timeZone) => {
    const now = new Date();
    try {
      const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone, weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23',
      }).formatToParts(now);
      const get = (type) => parts.find((p) => p.type === type)?.value;
      const day = SHORT.indexOf(get('weekday'));
      if (day > -1) return { day, mins: Number(get('hour')) * 60 + Number(get('minute')) };
    } catch { /* unknown time zone: fall back to the visitor's clock */ }
    return { day: now.getDay(), mins: now.getHours() * 60 + now.getMinutes() };
  };

  const updateHours = () => {
    if (!hoursList) return;
    const rows = $$('[data-day]', hoursList);
    const schedule = Array(7).fill(null);
    for (const row of rows) {
      const { day, open, close } = row.dataset;
      if (open && close) schedule[Number(day)] = [toMinutes(open), toMinutes(close)];
    }

    const { day, mins } = shopNow(hoursList.dataset.tz);
    const today = schedule[day];
    let isOpen = false;
    let text = '';

    if (today && mins >= today[0] && mins < today[1]) {
      isOpen = true;
      text = `Open now until ${formatTime(today[1])}`;
    } else if (today && mins < today[0]) {
      text = `Closed now, opens today at ${formatTime(today[0])}`;
    } else {
      for (let i = 1; i <= 7; i++) {
        const d = (day + i) % 7;
        if (schedule[d]) {
          text = `Closed now, opens ${i === 1 ? 'tomorrow' : DAY_NAMES[d]} at ${formatTime(schedule[d][0])}`;
          break;
        }
      }
    }

    for (const row of rows) {
      const isToday = Number(row.dataset.day) === day;
      row.classList.toggle('is-today', isToday);
      if (isToday) row.setAttribute('aria-current', 'date');
      else row.removeAttribute('aria-current');
    }

    for (const el of $$('[data-status]')) {
      el.textContent = text;
      el.dataset.state = isOpen ? 'open' : 'closed';
      el.hidden = !text;
    }

    const doorSign = $('#door-sign');
    if (doorSign) doorSign.textContent = isOpen ? 'Abierto' : 'Cerrado';
  };

  updateHours();
  setInterval(updateHours, 60 * 1000);

  /* Pause the hero animations when it is off screen; show the mobile booking bar after the hero */
  const hero = $('.hero');
  const heroActions = $('.hero-actions');
  const bar = $('.mobile-cta');

  if ('IntersectionObserver' in window) {
    if (hero) {
      const heroObserver = new IntersectionObserver(([entry]) => {
        hero.classList.toggle('is-offscreen', !entry.isIntersecting);
      });
      heroObserver.observe(hero);
    }

    if (heroActions && bar) {
      const barLinks = $$('a', bar);
      const setBar = (show) => {
        bar.classList.toggle('is-visible', show);
        bar.setAttribute('aria-hidden', String(!show));
        for (const a of barLinks) a.tabIndex = show ? 0 : -1;
      };
      const barObserver = new IntersectionObserver(([entry]) => {
        setBar(!entry.isIntersecting && entry.boundingClientRect.top < 0);
      });
      barObserver.observe(heroActions);
    }
  }
}
