# Don Bigote

A new website for Don Bigote Male Grooming, the barbershops at 66 Fulham High Street, Unit 165a Putney High Street and 160 Mile End Road, London.

Plain static HTML and CSS, with one script. No build step and no framework, so it runs on any static host.

**Live:** https://alexwilder-dev.github.io/don-bigote/

## The site

The home page is one story, **the haircut of your life**, told as you scroll. It is one appointment, from walking in to the mirror. Each chapter holds the screen while its own scene plays, and a stopwatch in the top bar runs from 00:00 to 45:00. An adult cut is booked for about 45 minutes, the length of a half; the shops have footballers' shirts on the walls.

1. **00:00 Walk in.** The gold sign switches on, then the camera tilts down to a barber at work under the Darwin and Valverde shirts. *Prepare to have the haircut of your life.*
2. **01:00 Cape on.** The black cape drops into frame, then a slow push towards the gold logo while a glint runs across it.
3. **03:00 The room.** A camera move down the wall of shirts (Valverde, Porro, Darwin, Cucurella) to a chair in its cape. "Not just a barbershop but a complete vibe."
4. **06:00 The chat.** *So, what are we doing?* A strip of the shops' own cuts slides past.
5. **09:00 to 30:00 The fade.** The photograph fills in from the neck up while the clipper grades climb from skin to 3.
6. **30:00 Line-up.** A push towards the jaw; a gold line draws itself. Haircut and beard, £39.
7. **44:00 The mirror.** The lights flick on, the camera pushes into the mirror, and there you are. *Told you.*
8. **45:00 Full time.** Cards of the footballers who have sat in the chair (Valverde, Laporte, Morata, Fabián Ruiz, Anselmino) are dealt onto the table.

After the story the page scrolls freely: **Pick your chair** (the three shops, a live "open now" line, the barbers at each and a Book button), this year's **Christmas and New Year hours**, **Prices** for each shop (every row opens that service on Booksy), and what clients say.

How it's built: plain HTML and CSS, with GSAP and ScrollTrigger (scroll-linked animation) and Lenis (smooth scrolling) in `assets/vendor/`, driven by `assets/js/story.js`. Every picture is Don Bigote's own, from the shops' Booksy pages. Movement is camera work on those photographs (tilts, push-ins, frames opening, the lights coming on), not illustration. Every word is in the HTML: without JavaScript, or with reduced motion switched on, each scene simply shows its finished state.

## Preview it

```sh
python3 -m http.server 8000
# then open http://localhost:8000
```

## Check it

```sh
python3 tools/check_site.py
```

Checks that every local link, image and anchor exists, every image has alt text, and every page has a title, a description and one `<h1>`.

## Pacing

The story never comes to rest between two states. Each scene lists its **rest points** (where it is meant to be seen) in `assets/js/story.js`, as `rests: [...]` from 0 (scene start) to 1 (scene end).

- When scrolling stops, the page settles on the next rest in the direction of travel. A nudge past 8% of the screen (about one mouse-wheel click) carries on to the next beat; anything smaller springs back. Tune with `COMMIT` and `IDLE` in the pacing block.
- Text lines are given windows (`beats`) and switch with a short timed fade at those points, so a line is never left half-faded. Camera moves follow the scroll exactly.
- Wheel, trackpad, touch and keyboard all scroll natively; it is not a scroll hijack. On phones, snapping waits for momentum to finish, and touching the screen cancels a settle. Space, Page Up/Down and the arrow keys step one beat at a time.
- From "Pick your chair" down, scrolling is entirely free.

## Common edits

- **Opening hours** are the `HOURS` block at the top of `assets/js/story.js` (weekly hours, plus dated `exceptions` such as bank holidays). It drives the "Open now, until 8pm" line on each shop. Also change the visible hours under "Pick your chair" and the `openingHoursSpecification` blocks in the `<head>` of `index.html`, which search engines read.
- **Christmas notice**: the bar at the top and the "Christmas and New Year" panel remove themselves after `data-until` (3 January 2027). Reuse them for next year, or delete them.
- **Prices**: the three lists under `#prices` in `index.html`. Each row links to Booksy with that service's `variantId`; if a service is changed on Booksy, take the new id from the Booksy page's structured data.
- **Barbers**: the `faces` list in each shop card. Photos are 240×240 WebP files in `assets/img/barbers/`.
- **Story text** is ordinary HTML in `index.html`, one `<section class="scene">` per chapter. Timings live in `assets/js/story.js`, one block per scene. A scene's `data-t0` and `data-t1` (seconds) set what the stopwatch shows.

## Deploying

`.github/workflows/pages.yml` publishes the repository to GitHub Pages on every push to `main` (Settings → Pages → Source: GitHub Actions). All paths are relative, so it works from the `/don-bigote/` sub-folder.

To move it to the shop's own domain, add the domain in Settings → Pages, point DNS at GitHub Pages, and update the `canonical`, `og:url`, `og:image` and JSON-LD URLs in `index.html`, plus `robots.txt` and `sitemap.xml`. `404.html` works from the sub-folder or a domain root.

## Where everything comes from

Checked on 18 December 2026.

- **Shops, hours, prices, durations, barbers and booking links**: the three Booksy pages ([Fulham](https://booksy.com/en-gb/93107_don-bigote-fulham_barber_311817_london), [Putney](https://booksy.com/en-gb/131730_don-bigote-putney_barber_311817_london), [East London](https://booksy.com/en-gb/154966_don-bigote-east-london-barbers_barber_311817_london)). All three are rated 5.0 (640+, 470+ and 260+ reviews).
- **Photographs**: the same pages, including the shopfronts, interiors, cuts and the barbers' own profile photos. They are Booksy-sized; the shop's original files would sharpen the full-screen scenes.
- **Logo**: traced to vector from the shop's logo (`assets/img/logo-sprite.svg` holds the DON BIGOTE wordmark and the full lockup). Type is Josefin Sans, the closest open-licence match to the logo lettering, with Poppins, which the shop uses in its own graphics.
- **Footballers**: named in the shop's own Booksy captions.
- **Christmas hours**: the shop's festive hours graphic, posted on all three pages.
- **Quotes**: verified client reviews on Booksy.

## To confirm with the shop

- **Phone number**: none is shown. Booksy lists none, and directories give three different numbers.
- **Photographs and the footballers' names**: they're public on the shop's Booksy pages, but get the shop's OK before launch.
- **Facebook**: the link (`facebook.com/donbigoteuk`) comes from the shop's own posts.

## Credits

Fonts: Josefin Sans (The Josefin Sans Project Authors) and Poppins (Indian Type Foundry), SIL Open Font License 1.1; licence texts are in `assets/fonts/`. GSAP (standard no-charge licence) and Lenis (MIT): see `assets/vendor/README.txt`.
