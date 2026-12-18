# Don Bigote Barbers

The website for Don Bigote Barbers: a fast, single-page static site with no framework, no build step and no dependencies. Open it in a browser or put the folder on any static host.

## Preview locally

```sh
python3 -m http.server 8000
# then open http://localhost:8000
```

## Before launch: replace the sample details

The business details below are **sample content** and must be replaced with the real ones. Each sample block in `index.html` is marked with a `SAMPLE` comment.

| What | Where |
| --- | --- |
| Address (`18 High Street, Anytown AB1 2CD`) | `index.html`: Find us section, footer, JSON-LD, "Get directions" link |
| Phone (`020 7946 0321`, an Ofcom drama number) | `index.html`: every `tel:` link, JSON-LD, mobile booking bar |
| Opening hours | `index.html`: the `data-hours` list in Find us (this drives the live status), the footer summary, JSON-LD |
| Prices, services and times | `index.html`: Services & prices section |
| Booking link (`https://booking.example.com/don-bigote`) | `index.html`: "Book online" button in the booking band |
| Instagram (`@donbigotebarbers`) | `index.html`: Find us, footer, JSON-LD `sameAs` |
| Domain (`https://donbigote.example`) | `index.html` head (canonical, Open Graph, JSON-LD), `robots.txt`, `sitemap.xml` |
| Shop policies | FAQ answers (walk-ins, 24-hour cancellation, payment methods, kids' cuts), "last walk-in 30 minutes before closing", "fresh blade for every shave" |

Prices are in pounds and the live status uses the `Europe/London` time zone (`data-tz` on the hours list). Change both if the shop is elsewhere.

## How the opening hours work

The hours list in the Find us section is the single source for the live features:

```html
<li data-day="2" data-open="09:00" data-close="19:00"><span>Tuesday</span><span>9am – 7pm</span></li>
```

`data-day` is 0 for Sunday to 6 for Saturday, and times use 24-hour format. A day without `data-open` is closed. From this list, `assets/js/main.js`:

- highlights today's row,
- shows "Open now until 7pm" or "Closed now, opens tomorrow at 9am" in the hero and above the hours list,
- flips the sign on the illustrated shop door between *Abierto* and *Cerrado*.

It does this in the shop's own time zone, so visitors abroad see the right answer. Without JavaScript the hours list still shows in full and the status line stays hidden.

## Structure

```
index.html              The page, including the inline shopfront illustration
404.html                Not-found page (uses root-relative paths: serve the site from the domain root)
assets/css/styles.css   All styles
assets/js/main.js       Menu, header, live opening status, mobile booking bar
assets/fonts/           Fraunces and Archivo, subset to Latin and Spanish characters (SIL Open Font License)
assets/img/og-image.jpg Link-preview image, 1200×630
favicon.ico, icon.svg, apple-touch-icon.png, icon-*.png, site.webmanifest
robots.txt, sitemap.xml
_headers                Caching and security headers for Netlify or Cloudflare Pages
```

## Deploy

Any static host works. The simplest options:

- **Netlify or Cloudflare Pages**: connect this repository with no build command and the publish directory set to the repository root. `_headers` is picked up automatically.
- **GitHub Pages**: Settings → Pages → deploy from the `main` branch, root folder. Add the custom domain there.

After the domain is live, update the sample domain (see the table above) so link previews and search results point at it.

## Design notes

- **Palette**: azulejo cobalt (`#1b3591`, `#2448c4`), barber-pole red (`#d42a2f`), night navy (`#08113a`), warm lamplight (`#ffcf7a`) and off-white paper (`#f6f5f0`). Tokens are at the top of `styles.css`.
- **Type**: Fraunces for headings, prices and signage; Archivo for body text.
- **Illustrations** are hand-built inline SVG: the shopfront (its pole spins and its hanging sign sways; both stop for visitors who prefer reduced motion), the moustache diagram, the step icons and the tiled street plaque.
- **Quality checks**: no axe-core violations (WCAG 2.2 AA), valid HTML, Lighthouse 100 for accessibility, best practices and SEO, and 97–100 for performance. Works from 320px phones to wide desktops.
