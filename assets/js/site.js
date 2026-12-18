/* Don Bigote — small enhancements. Everything reads and works without this file. */
{
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- Opening hours (all three shops keep the same hours) ----------
  // weekly: 0 = Sunday … 6 = Saturday, 24-hour times, null = closed.
  // exceptions: dated changes that win over the weekly hours (bank holidays, Christmas).
  const HOURS = {
    weekly: { 0: null, 1: ["10:00", "20:00"], 2: ["10:00", "20:00"], 3: ["10:00", "20:00"], 4: ["10:00", "20:00"], 5: ["10:00", "20:00"], 6: ["09:00", "18:00"] },
    exceptions: {
      "2026-12-24": ["09:00", "16:00"], "2026-12-25": null, "2026-12-26": null, "2026-12-27": ["10:00", "18:00"],
      "2026-12-31": ["09:00", "16:00"], "2027-01-01": null, "2027-01-02": null, "2027-01-03": null,
    },
  };
  const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const london = () => {
    const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/London", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
    }).formatToParts(new Date()).map((x) => [x.type, x.value]));
    const iso = `${p.year}-${p.month}-${p.day}`;
    return { iso, day: new Date(`${iso}T12:00:00Z`).getUTCDay(), mins: Number(p.hour) * 60 + Number(p.minute) };
  };
  const toMins = (hm) => { const [h, m] = hm.split(":").map(Number); return h * 60 + m; };
  const say = (m) => { const h = Math.floor(m / 60), mm = m % 60; return `${h % 12 || 12}${mm ? ":" + String(mm).padStart(2, "0") : ""}${h < 12 ? "am" : "pm"}`; };
  const hoursOn = (iso, day) => (iso in HOURS.exceptions ? HOURS.exceptions[iso] : HOURS.weekly[day]);
  const addDays = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return { iso: d.toISOString().slice(0, 10), day: d.getUTCDay() }; };
  const status = () => {
    const t = london(), h = hoursOn(t.iso, t.day);
    if (h && t.mins >= toMins(h[0]) && t.mins < toMins(h[1])) return { open: true, text: `Open until ${say(toMins(h[1]))}` };
    if (h && t.mins < toMins(h[0])) return { open: false, text: `Opens today ${say(toMins(h[0]))}` };
    for (let i = 1; i <= 14; i++) {
      const n = addDays(t.iso, i), nh = hoursOn(n.iso, n.day);
      if (nh) return { open: false, text: `Closed · opens ${i === 1 ? "tomorrow" : DAYS[n.day].slice(0, 3)} ${say(toMins(nh[0]))}` };
    }
    return { open: false, text: "Closed" };
  };
  const paint = () => {
    const s = status();
    for (const el of document.querySelectorAll("[data-status]")) { el.textContent = s.text; el.classList.toggle("open", s.open); el.hidden = false; }
  };
  paint();
  setInterval(paint, 60000);
  const today = london().iso;
  for (const el of document.querySelectorAll("[data-until]")) if (today > el.dataset.until) el.remove();
  for (const el of document.querySelectorAll("[data-year]")) el.textContent = today.slice(0, 4);

  // ---------- Header gets a hairline once the page moves ----------
  const top = document.querySelector(".top");
  const onScroll = () => top.classList.toggle("scrolled", window.scrollY > 8);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // ---------- Entrance and reveals ----------
  const go = () => requestAnimationFrame(() => root.classList.add("ready"));
  if (document.fonts && document.fonts.ready) Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 900))]).then(go);
  else go();

  const groups = [".block .head", ".shop", ".xmas", ".team", ".room-copy", ".pro-row li", ".grid li", ".tabs", ".quotes li"];
  const items = [];
  for (const sel of groups) {
    document.querySelectorAll(sel).forEach((el, i) => {
      el.classList.add("reveal");
      el.style.setProperty("--d", `${Math.min(i, 5) * 0.07}s`);
      items.push(el);
    });
  }
  if (reduce || !("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("in"));
  } else {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }, { rootMargin: "0px 0px -8% 0px" });
    items.forEach((el) => io.observe(el));
  }

  // ---------- Shop rows: the shop's photo follows the pointer ----------
  const preview = document.querySelector(".preview");
  if (preview && matchMedia("(hover: hover) and (pointer: fine)").matches && !reduce) {
    const img = preview.querySelector("img");
    let x = 0, y = 0, px = 0, py = 0, raf = 0, on = false;
    const loop = () => {
      px += (x - px) * 0.16; py += (y - py) * 0.16;
      preview.style.transform = `translate3d(${px + 28}px, ${py - 160}px, 0) rotate(${Math.max(-6, Math.min(6, (x - px) * 0.05))}deg)`;
      raf = on || Math.abs(x - px) > 0.5 ? requestAnimationFrame(loop) : 0;
    };
    for (const row of document.querySelectorAll(".shop[data-preview]")) {
      row.addEventListener("pointerenter", (e) => {
        if (!img.src.endsWith(row.dataset.preview)) img.src = row.dataset.preview;
        if (!on) { px = x = e.clientX; py = y = e.clientY; }
        on = true; preview.classList.add("on");
        if (!raf) raf = requestAnimationFrame(loop);
      });
      row.addEventListener("pointerleave", () => { on = false; preview.classList.remove("on"); });
    }
    window.addEventListener("pointermove", (e) => { x = e.clientX; y = e.clientY; }, { passive: true });
  }

  // ---------- Price tabs (all three lists show without JavaScript) ----------
  const tabs = document.querySelector("[data-tabs]");
  if (tabs) {
    const btns = [...tabs.querySelectorAll('[role="tab"]')];
    const select = (btn, focus) => {
      for (const b of btns) {
        const on = b === btn;
        b.setAttribute("aria-selected", String(on));
        b.tabIndex = on ? 0 : -1;
        document.getElementById(b.getAttribute("aria-controls")).hidden = !on;
      }
      if (focus) btn.focus();
    };
    tabs.classList.add("has-tabs");
    select(btns[0], false);
    tabs.addEventListener("click", (e) => { const b = e.target.closest('[role="tab"]'); if (b) select(b, false); });
    tabs.addEventListener("keydown", (e) => {
      const i = btns.indexOf(document.activeElement);
      const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: btns.length - 1 }[e.key];
      if (i < 0 || to === undefined) return;
      e.preventDefault();
      select(btns[(to + btns.length) % btns.length], true);
    });
  }
}
