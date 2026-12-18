# Don Bigote Male Grooming

Website for Don Bigote Male Grooming, a London barbershop with three branches: Fulham, Putney and East London (Mile End Road). It is a single static page with no framework or build step.

## Where the content comes from

Everything on the page comes from the shop's own public listings and photos. Nothing is invented. Sources were checked on 18 December 2026.

| Content | Source |
| --- | --- |
| Logo | The shop's Booksy logo, traced to SVG (`assets/img/logo.svg` and the `#wordmark` symbol in `index.html`) |
| Colours | Logo gold `#c8a875` on black, cream `#f5f0ea` from the shop's social graphics |
| Type | Josefin Sans (closest open-licence match to the logo lettering) and Poppins (used in the shop's social graphics) |
| Addresses, opening hours, prices, durations, barbers | The three Booksy pages: [Fulham](https://booksy.com/en-gb/93107_don-bigote-fulham_barber_311817_london), [Putney](https://booksy.com/en-gb/131730_don-bigote-putney_barber_311817_london), [East London](https://booksy.com/en-gb/154966_don-bigote-east-london-barbers_barber_311817_london) |
| Christmas and New Year hours | The shop's 2026 festive hours graphic, posted on all three Booksy pages |
| Photos | Shop, portfolio and staff photos from the same Booksy pages |
| Footballers | The shop's own Booksy portfolio captions (Valverde, Laporte, Morata, Fabián Ruiz, Anselmino) |
| Review quotes and ratings | Verified client reviews on Booksy |
| Instagram, Facebook | Linked from the Booksy pages (`@donbigoteuk`) |

## To confirm with the shop before launch

- **Phone number.** None is shown. Booksy lists no phone, and other directories give three different numbers. Add one only if the shop confirms it.
- **Photos and footballer names.** They come from the shop's public Booksy pages. Get the shop's OK, and ideally the original high-resolution files.
- **Facebook page.** The link (`facebook.com/donbigoteuk`) comes from the shop's own posts. Check that it's the page they want to promote.

## Keeping it up to date

All content lives in `index.html`.

- **Prices.** Each shop has its own list in the Prices section. Every "Book" link opens that exact service on Booksy (`?do=open-widget&variantId=…`). If a service changes on Booksy, update its `variantId` too. You can find it in the Booksy page's structured data.
- **Barbers.** Edit the "Meet the barbers" lists. Photos are 360×360 WebP files in `assets/img/barbers/`.
- **Opening hours.** The JSON block `#hours-data` in the `<head>` drives the live "Open now" status on each shop card. `weekly` uses 0 for Sunday to 6 for Saturday. `exceptions` holds dated changes such as bank holidays. Also update the visible hours in the shop cards, the footer and the JSON-LD.
- **Christmas notice.** The top bar and the "Christmas & New Year hours" panel show until the `noticeUntil` date (4 January 2027), then hide automatically. Reuse them for next year's dates, or for any other closure.
- **Ratings.** Review counts are rounded down ("640+") so they stay true as more reviews come in.

## Deploying

`.github/workflows/pages.yml` publishes the repository to GitHub Pages on every push to `main`. In **Settings → Pages**, set the source to **GitHub Actions**. The site will be at `https://alexwilder-dev.github.io/don-bigote/`. All paths are relative, so it works from that sub-folder.

If you add a custom domain, update the domain in the `<head>` of `index.html` (canonical, Open Graph and JSON-LD), and in `robots.txt` and `sitemap.xml`.

## Preview locally

```sh
python3 -m http.server 8000
# open http://localhost:8000
```

## Structure

```
index.html                 The page
404.html                   Not-found page (self-contained)
assets/css/styles.css      Styles
assets/js/main.js          Menu, live opening status, Christmas notice, price tabs, mobile booking bar
assets/fonts/              Josefin Sans and Poppins (SIL Open Font License)
assets/img/                Logo, photos (WebP) and the link-preview image
favicon.ico, icon.svg, apple-touch-icon.png, icon-*.png, site.webmanifest
robots.txt, sitemap.xml, .nojekyll
.github/workflows/pages.yml
```

## Checks

The page has no axe-core accessibility violations (WCAG 2.2 AA) and valid HTML. Lighthouse scores 100 for accessibility, best practices and SEO, with performance 99 on mobile and 100 on desktop. It was tested from 320px phones to wide desktops.
