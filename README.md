# Don Bigote

Website for Don Bigote Male Grooming: three barbershops at 66 Fulham High Street, Unit 165a Putney High Street and 160 Mile End Road, London.

Plain static HTML, CSS and one small script. No build step, no framework, no libraries.

**Live:** https://alexwilder-dev.github.io/don-bigote/

## The look

Taken from the shops themselves, not from a template:

- **Concrete grey** (`#dcd9d4`) for the polished concrete walls, **black** (`#111`) for the Fulham wall lettering, the chairs and the capes, and **barber-pole red** (`#e0261c`), used sparingly: the end of the headline, the pole on the booking buttons, the Instagram tile.
- **Big Shoulders Display**, a condensed face like the names on the football shirts on the walls, for headlines. **Geist** for reading, **Geist Mono** for small labels.
- The logo is the shop's own, traced to vector (`assets/img/logo-sprite.svg`), set in black. Every photograph is the shops' own, from their Booksy pages.

## The page

1. **Hero**: "Prepare to have the haircut of your life" (the shop's own line), a barber at work under the Darwin and Valverde shirts in Putney, and booking straight into each shop.
2. **Ticker**: fades, tapers, crops, shape-ups, beards, baldies, kids' cuts.
3. **Three shops**: address, a live "open until 8pm" line, the barbers on shift there, booking and directions.
4. **Christmas and New Year hours**: removes itself after 3 January 2027.
5. **The crew**: all nine barbers, by shop.
6. **The room**: the wall of shirts. "Not just a barbershop but a complete vibe."
7. **In the chair**: Valverde, Laporte, Morata, Fabián Ruiz and Anselmino, as captioned on the shop's Booksy page.
8. **Fresh out the chair**: recent cuts, and Instagram.
9. **Prices** for each shop; every row opens that service on Booksy.
10. **Reviews**: 5.0 at every shop.

Motion is small and quick: the headline rises in, the photo opens, sections ease up as they arrive, the ticker runs, and the little barber pole on each booking button turns on hover. All of it switches off for visitors who prefer reduced motion. Without JavaScript the page is complete; only the live open/closed line and the price tabs need the script.

## Preview and check

```sh
python3 -m http.server 8000      # then open http://localhost:8000
python3 tools/check_site.py      # every link and image exists, alt text, titles, one h1
```

## Common edits

- **Opening hours**: the `HOURS` block at the top of `assets/js/site.js` drives the live status (weekly hours plus dated `exceptions` for bank holidays). Also update the hours under "Three shops" in `index.html` and the `openingHoursSpecification` blocks in its `<head>`.
- **Christmas notice**: the bar at the top and the black panel under the shops have `data-until="2027-01-03"` and remove themselves after that date.
- **Prices**: the three lists under `#prices` in `index.html`. Each row links to Booksy with that service's `variantId`.
- **Barbers**: the crew section and the faces in each shop row. Photos are 240×240 WebP files in `assets/img/barbers/`.

## Visit ping

Like the other demo sites, the page posts to `https://ntfy.sh/YOUR-NTFY-TOPIC` the first time it's opened in a browser session, so you know when someone has looked. Replace `YOUR-NTFY-TOPIC` (near the bottom of `index.html`) with your own topic. Add `?v=name` to the link you send to see who opened it. Open the site once with `#me` on the end to stop it pinging for your own visits. Remove the snippet before the site goes live for the shop.

## Deploying

`.github/workflows/pages.yml` publishes to GitHub Pages on every push to `main`. All paths are relative, so it runs from `/don-bigote/`. For the shop's own domain, add it in Settings → Pages and update the `canonical`, `og:url`, `og:image` and JSON-LD URLs in `index.html`, plus `robots.txt` and `sitemap.xml`.

## Where everything comes from (checked 18 December 2026)

- Shops, hours, prices, durations, barbers and booking links: the Booksy pages for [Fulham](https://booksy.com/en-gb/93107_don-bigote-fulham_barber_311817_london), [Putney](https://booksy.com/en-gb/131730_don-bigote-putney_barber_311817_london) and [East London](https://booksy.com/en-gb/154966_don-bigote-east-london-barbers_barber_311817_london), all rated 5.0.
- Photographs, the footballers' names and the Christmas hours: the same pages.
- Quotes: verified client reviews on Booksy.

To confirm with the shop: a phone number (none is shown; directories disagree), permission for the photographs and footballers' names, and higher-resolution originals of the photos.

## Credits

Big Shoulders Display (The Big Shoulders Project Authors), Geist and Geist Mono (Vercel): SIL Open Font License 1.1, licence texts in `assets/fonts/`.
