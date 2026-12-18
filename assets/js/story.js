// Don Bigote — "The haircut of your life".
// One appointment, told on scroll. Each pinned scene holds still while a scroll-linked
// timeline plays, and the stopwatch in the top bar runs from 00:00 to 45:00 (an adult cut
// is booked for about 45 minutes; the length of a half). Everything readable is in the
// HTML; this only animates it. Without GSAP, or with reduced motion, the page shows
// finished scenes.
{
  const root = document.documentElement;

  // ---------- Opening hours (all three shops keep the same hours) ----------
  // weekly: 0 = Sunday … 6 = Saturday, 24-hour times, null = closed.
  // exceptions: dated changes, which win over the weekly hours.
  const HOURS = {
    weekly: { 0: null, 1: ["10:00", "20:00"], 2: ["10:00", "20:00"], 3: ["10:00", "20:00"], 4: ["10:00", "20:00"], 5: ["10:00", "20:00"], 6: ["09:00", "18:00"] },
    exceptions: {
      "2026-12-24": ["09:00", "16:00"], "2026-12-25": null, "2026-12-26": null, "2026-12-27": ["10:00", "18:00"],
      "2026-12-31": ["09:00", "16:00"], "2027-01-01": null, "2027-01-02": null, "2027-01-03": null,
    },
  };
  const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  const london = (date = new Date()) => {
    const parts = Object.fromEntries(new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/London", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
    }).formatToParts(date).map((p) => [p.type, p.value]));
    const iso = `${parts.year}-${parts.month}-${parts.day}`;
    return { iso, day: new Date(`${iso}T12:00:00Z`).getUTCDay(), minutes: Number(parts.hour) * 60 + Number(parts.minute) };
  };
  const mins = (hm) => { const [h, m] = hm.split(":").map(Number); return h * 60 + m; };
  const say = (m) => { const h = Math.floor(m / 60), mm = m % 60; return `${h % 12 || 12}${mm ? ":" + String(mm).padStart(2, "0") : ""}${h < 12 ? "am" : "pm"}`; };
  const dayAfter = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return { iso: d.toISOString().slice(0, 10), day: d.getUTCDay() }; };
  const hoursOn = (iso, day) => (iso in HOURS.exceptions ? HOURS.exceptions[iso] : HOURS.weekly[day]);

  const now = london();
  const statusNow = () => {
    const t = london(), today = hoursOn(t.iso, t.day);
    if (today && t.minutes >= mins(today[0]) && t.minutes < mins(today[1])) return { open: true, text: `Open now, until ${say(mins(today[1]))}` };
    if (today && t.minutes < mins(today[0])) return { open: false, text: `Opens today at ${say(mins(today[0]))}` };
    for (let i = 1; i <= 14; i++) {
      const next = dayAfter(t.iso, i), h = hoursOn(next.iso, next.day);
      if (h) return { open: false, text: `Closed now. Opens ${i === 1 ? "tomorrow" : i < 7 ? DAY_NAMES[next.day] : `${DAY_NAMES[next.day]} ${Number(next.iso.slice(8))}`} at ${say(mins(h[0]))}` };
    }
    return { open: false, text: "Closed now" };
  };
  const paintStatus = () => {
    const s = statusNow();
    for (const el of document.querySelectorAll("[data-status]")) { el.textContent = s.text; el.classList.toggle("open", s.open); el.hidden = false; }
  };
  paintStatus();
  setInterval(paintStatus, 60000);
  for (const el of document.querySelectorAll("[data-until]")) if (now.iso > el.dataset.until) el.remove();
  for (const el of document.querySelectorAll("[data-year]")) el.textContent = now.iso.slice(0, 4);

  // ---------- Booking menu in the top bar ----------
  const bookBtn = document.querySelector(".book-menu button");
  const bookList = document.getElementById("book-list");
  if (bookBtn && bookList) {
    const setOpen = (open) => { bookBtn.setAttribute("aria-expanded", String(open)); bookList.hidden = !open; };
    bookBtn.addEventListener("click", () => setOpen(bookList.hidden));
    document.addEventListener("click", (e) => { if (!e.target.closest(".book-menu")) setOpen(false); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !bookList.hidden) { setOpen(false); bookBtn.focus(); } });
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

  // ---------- The story ----------
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const { gsap, ScrollTrigger, Lenis } = window;
  if (reduce || !gsap || !ScrollTrigger) {
    root.classList.remove("motion");
  } else {
    root.classList.add("motion", "lights"); // "lights": the sign switches on as the page opens
    gsap.registerPlugin(ScrollTrigger);
    const small = () => matchMedia("(max-width: 860px)").matches;

    let lenis = null;
    if (Lenis) {
      lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9 });
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    }
    for (const a of document.querySelectorAll('a[href^="#"]')) {
      a.addEventListener("click", (e) => {
        const target = a.getAttribute("href") === "#top" ? 0 : document.querySelector(a.getAttribute("href"));
        if (target === null || !lenis) return;
        e.preventDefault();
        lenis.scrollTo(target, { offset: -70, duration: 2 });
      });
    }

    // The stopwatch: minutes and seconds into the appointment, one hand, the chapter.
    const clockText = document.querySelector("[data-clock]");
    const chapterText = document.querySelector("[data-chapter]");
    const hand = document.querySelector(".clock .hand");
    const setClock = (secs, chapter) => {
      const s = Math.round(secs);
      const label = `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
      if (clockText.textContent !== label) clockText.textContent = label;
      if (chapterText.textContent !== chapter) chapterText.textContent = chapter;
      hand.style.transform = `rotate(${(s / 3600) * 360}deg)`;
    };

    // The top bar takes a solid backing over the sections after the story.
    const theme = (fg, bg) => gsap.to(root, { "--fg": fg, "--top-bg": bg, duration: 0.5, overwrite: "auto" });

    // ---------- Scenes ----------
    // Each scene declares:
    //   rests — scroll positions (0 → 1 through the scene) where it is meant to be seen at rest.
    //           The pacing below always settles on one of these, never between them.
    //   beats — its lines of text, each visible over a window of progress. Text switches at
    //           those points with a short timed fade, so it is never left half-faded.
    // Camera moves (tilts, push-ins, the strip, the cards) follow the scroll exactly.
    let backing = null;
    const restPoints = [];
    const scene = (sel, { rests = [0], beats = [] }, build) => {
      const el = document.querySelector(sel);
      if (!el) return;
      for (const p of rests) restPoints.push({ el, p });
      const beatEls = beats.map(([s, from, to]) => ({ node: el.querySelector(s), from, to, shown: null }));
      const showBeats = (p, instant) => {
        for (const b of beatEls) {
          const want = p >= b.from && p < b.to;
          if (want === b.shown || !b.node) continue;
          b.shown = want;
          gsap.killTweensOf(b.node);
          if (instant) gsap.set(b.node, { autoAlpha: want ? 1 : 0, y: 0 });
          else if (want) gsap.fromTo(b.node, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.7, delay: 0.1, ease: "power3.out" });
          else gsap.to(b.node, { autoAlpha: 0, y: -20, duration: 0.32, ease: "power2.in" });
        }
      };
      showBeats(0, true);
      const t0 = Number(el.dataset.t0), t1 = Number(el.dataset.t1);
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: el, start: "top top", end: "bottom bottom", scrub: 0.6, invalidateOnRefresh: true,
          onUpdate: (st) => { showBeats(st.progress, false); setClock(t0 + (t1 - t0) * st.progress, el.dataset.chapter); },
          onToggle: (st) => { if (st.isActive) { backing = null; theme("#f5f0ea", "rgba(10, 10, 10, 0)"); setClock(t0 + (t1 - t0) * st.progress, el.dataset.chapter); } },
        },
      });
      build(tl, (s) => el.querySelector(s), (s) => [...el.querySelectorAll(s)]);
      tl.to({}, { duration: 0.0001 }, 1); // every timeline spans 0 → 1
    };

    // 00:00 Walk in: the camera tilts from the lit sign down to the barber at work.
    scene(".s-sign", { rests: [0, 0.5, 0.9], beats: [[".title", 0, 0.24], [".b1", 0.28, 0.62], [".b2", 0.64, 1.01]] }, (tl, q, qa) => {
      const img = q(".cam img");
      if (small()) {
        // Phone: the photo starts at full width under the top bar, sign and all, then the
        // camera pushes in and down until the barber and the chair fill the screen.
        tl.fromTo(img, { y: 0, scale: 1 }, { y: () => window.innerHeight * 0.46 - img.offsetTop - img.offsetHeight * 1.7 * 0.76, scale: 1.7, duration: 0.56, ease: "power2.inOut" }, 0.04);
      } else {
        tl.fromTo(img, { objectPosition: "50% 0%", scale: 1.12 }, { objectPosition: "50% 100%", scale: 1, duration: 0.56, ease: "power2.inOut" }, 0.04);
      }
      tl.to(q(".dark"), { opacity: 0, duration: 0.34, ease: "power1.in" }, 0.12);
    });

    // 01:00 Cape on: the cape drops into the frame, then a slow push towards the gold logo.
    scene(".s-cape", { rests: [0.34, 0.9], beats: [[".b1", 0, 0.52], [".b2", 0.54, 1.01]] }, (tl, q) => {
      tl.fromTo(q(".frame"), { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.3, ease: "power2.inOut" }, 0)
        .fromTo(q(".frame img"), { yPercent: -14, scale: 1.16 }, { yPercent: 0, scale: 1, duration: 0.34, ease: "power2.out" }, 0)
        .to(q(".frame img"), { scale: 1.34, duration: 0.6, ease: "power1.inOut" }, 0.38)
        .fromTo(q(".glint"), { xPercent: -70, opacity: 0 }, { xPercent: 70, opacity: 1, duration: 0.34, ease: "power1.inOut" }, 0.44)
        .to(q(".glint"), { opacity: 0, duration: 0.08 }, 0.8);
    });

    // 03:00 The room: from the shirts on the wall down to the chair in its cape.
    scene(".s-room", { rests: [0, 0.48, 0.88], beats: [[".b1", 0, 0.38], [".b2", 0.4, 0.64], [".b3", 0.66, 1.01]] }, (tl, q) => {
      tl.fromTo(q(".tall img"), { scale: 1.55, transformOrigin: "74% 14%" }, { scale: 1.04, transformOrigin: "50% 88%", duration: 1, ease: "power1.inOut" }, 0);
    });

    // 06:00 The chat: a strip of the shops' own cuts slides past.
    scene(".s-chat", { rests: [0, 0.5, 0.94], beats: [[".b1", 0, 0.32], [".b2", 0.34, 0.64], [".b3", 0.66, 1.01]] }, (tl, q) => {
      const strip = q(".strip");
      tl.fromTo(strip, { x: 0 }, { x: () => -(strip.scrollWidth - window.innerWidth), duration: 1 }, 0);
    });

    // 09:00 → 30:00 The fade: the photo fills in from the neck up while the grades climb.
    scene(".s-fade", { rests: [0.04, 0.5, 0.9], beats: [[".b1", 0, 0.32], [".b2", 0.34, 0.66], [".b3", 0.68, 1.01]] }, (tl, q, qa) => {
      tl.fromTo(q(".tall"), { clipPath: "inset(64% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.78, ease: "power1.inOut" }, 0.02)
        .fromTo(q(".tall img"), { scale: 1.22 }, { scale: 1.02, duration: 1 }, 0);
      qa(".grades li").reverse().forEach((li, i) => {
        tl.to(li, { color: "#c8a875", duration: 0.04 }, 0.04 + i * 0.14);
      });
    });

    // 30:00 → 40:00 Line-up: a push towards the jaw; a gold line draws itself.
    scene(".s-beard", { rests: [0, 0.86], beats: [[".b1", 0, 0.5], [".b2", 0.52, 1.01]] }, (tl, q) => {
      tl.fromTo(q(".full img"), { scale: 1.04 }, { scale: 1.32, duration: 1, ease: "power1.inOut" }, 0)
        .fromTo(q(".rule"), { scaleX: 0 }, { scaleX: 1, duration: 0.32, ease: "power2.inOut" }, 0.06);
    });

    // 44:00 The mirror: the lights flick on, a push into the mirror, and there you are.
    scene(".s-mirror", { rests: [0, 0.44, 0.9], beats: [[".b1", 0, 0.4], [".b2", 0.42, 0.72], [".b3", 0.74, 1.01]] }, (tl, q) => {
      tl.to(q(".lights-off"), { opacity: 0, duration: 0.16, ease: "steps(3)" }, 0.08)
        .fromTo(q(".room img"), { scale: 1 }, { scale: 1.5, duration: 0.46, ease: "power2.in" }, 0.3)
        .to(q(".reveal"), { opacity: 1, duration: 0.12 }, 0.52)
        .fromTo(q(".reveal img"), { scale: 1.16 }, { scale: 1, duration: 0.46, ease: "power2.out" }, 0.52);
    });

    // 45:00 Full time: the players' cards are dealt onto the table and fanned out.
    scene(".s-pros", { rests: [0.46, 0.92], beats: [[".b1", 0, 0.5], [".b2", 0.52, 1.01]] }, (tl, q, qa) => {
      const cards = qa(".deck li");
      const mid = (cards.length - 1) / 2;
      cards.forEach((card, i) => {
        const off = i - mid;
        tl.fromTo(card,
          { x: () => off * 40, y: () => window.innerHeight, rotation: i % 2 ? 16 : -14 },
          { x: () => off * card.offsetWidth * (small() ? 0.5 : 0.84), y: () => off * off * (small() ? 8 : 14), rotation: off * (small() ? 5 : 5), duration: 0.2, ease: "power3.out" },
          0.02 + i * 0.11);
      });
    });

    // After the story: the top bar takes a backing that suits whatever is underneath it.
    const backings = [...document.querySelectorAll(".after, .foot")].map((el) => ({
      el, fg: el.classList.contains("prices") ? "#141414" : "#f5f0ea",
      bg: el.classList.contains("prices") ? "rgba(245, 240, 234, 0.96)" : "rgba(10, 10, 10, 0.94)",
    }));
    const backingUnderTop = () => {
      const hit = backings.find(({ el }) => { const r = el.getBoundingClientRect(); return r.top <= 64 && r.bottom > 64; }) || null;
      if (hit === backing) return;
      backing = hit;
      if (hit) theme(hit.fg, hit.bg);
    };
    if (lenis) lenis.on("scroll", backingUnderTop); else window.addEventListener("scroll", backingUnderTop, { passive: true });
    const firstAfter = document.querySelector(".after");
    if (firstAfter) {
      ScrollTrigger.create({ trigger: firstAfter, start: "top bottom", onEnter: () => setClock(2700, "Full time") });
      gsap.from(firstAfter.querySelectorAll(".head, .shop"), {
        autoAlpha: 0, y: 50, duration: 1.1, stagger: 0.12, ease: "power3.out",
        scrollTrigger: { trigger: firstAfter, start: "top 70%" },
      });
    }

    // ---------- Pacing ----------
    // Not a scroll hijack: wheel, trackpad, touch and keys all scroll normally, with their
    // own momentum. When the scroll comes to rest, it settles on the next rest point in the
    // direction of travel. A nudge past COMMIT (a fraction of the screen) carries on to the
    // next beat; anything smaller springs back. Below the story, scrolling is entirely free.
    if (lenis && restPoints.length) {
      const COMMIT = 0.08; // of the viewport height
      const IDLE = 140;    // ms without input before settling
      let rests = [], freeFrom = Infinity, dir = 1, timer = 0, snapping = false, touching = false;
      const measureRests = () => {
        const vh = window.innerHeight;
        rests = restPoints.map(({ el, p }) => Math.round(el.offsetTop + p * (el.offsetHeight - vh)));
        if (firstAfter) rests.push(firstAfter.offsetTop);
        rests = [...new Set(rests)].sort((x, y) => x - y);
        freeFrom = rests[rests.length - 1] + 2;
      };
      ScrollTrigger.addEventListener("refresh", measureRests);
      measureRests();

      const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
      const glideTo = (target) => {
        const dist = Math.abs(target - lenis.scroll);
        if (dist < 2) return;
        snapping = true;
        const duration = Math.min(1.6, Math.max(0.7, (dist / window.innerHeight) * 0.75));
        lenis.scrollTo(target, { duration, easing: ease, onComplete: () => { snapping = false; } });
      };
      const settle = () => {
        if (touching) return;
        const y = typeof lenis.targetScroll === "number" ? lenis.targetScroll : lenis.scroll;
        if (y >= freeFrom) return;
        const commit = window.innerHeight * COMMIT;
        let prev = rests[0], next = rests[rests.length - 1];
        for (const r of rests) { if (r <= y) prev = r; if (r > y) { next = r; break; } }
        if (Math.abs(y - prev) < 2) return glideTo(prev);
        glideTo(dir > 0 ? (y - prev > commit ? next : prev) : (next - y > commit ? prev : next));
      };
      const later = () => { clearTimeout(timer); timer = setTimeout(settle, IDLE); };

      let input = "wheel", lastY = window.scrollY;
      window.addEventListener("wheel", (e) => { input = "wheel"; snapping = false; if (e.deltaY) dir = Math.sign(e.deltaY); later(); }, { passive: true });
      window.addEventListener("touchstart", () => {
        input = "touch"; touching = true; clearTimeout(timer);
        if (snapping) { snapping = false; lenis.scrollTo(window.scrollY, { immediate: true, force: true }); }
      }, { passive: true });
      window.addEventListener("touchend", () => { touching = false; later(); }, { passive: true });
      window.addEventListener("scroll", () => {
        const y = window.scrollY;
        if (!snapping && input === "touch" && y !== lastY) dir = Math.sign(y - lastY);
        lastY = y;
        if (input === "touch" && !touching && !snapping) later();
      }, { passive: true });

      // Keys step one beat at a time in the story; normal scrolling below it.
      window.addEventListener("keydown", (e) => {
        if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
        const t = e.target;
        if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(t.tagName) || t.closest('[role="tablist"]'))) return;
        const y = lenis.scroll;
        const down = ["PageDown", "ArrowDown"].includes(e.key) || (e.key === " " && !e.shiftKey);
        const up = ["PageUp", "ArrowUp"].includes(e.key) || (e.key === " " && e.shiftKey);
        if (!down && !up) return;
        if (down && y >= freeFrom - 2) return;
        if (up && y > freeFrom + window.innerHeight * 0.5) return;
        e.preventDefault();
        input = "key"; dir = down ? 1 : -1;
        const target = down ? rests.find((r) => r > y + 4) : [...rests].reverse().find((r) => r < y - 4);
        if (target !== undefined) glideTo(target);
      });
      window.__rests = () => rests;
    }
    window.addEventListener("load", () => ScrollTrigger.refresh());
  }
}
