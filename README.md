# Kwak Software website

A static page (`index.html`, French in `fr/`) with the apps and a contact form, plus the privacy
policy at `privacy/` (French at `fr/confidentialite/`).
No build step: edit the HTML and push.

## Product pages

Each app has its own page: `rekarver/`, `rekarver-documents/`, `pecan/`, `purrsor/` and `phonoout/`, with French copies under
`fr/` at the same paths. They share `assets/product.css`. The home pages keep a short card for each app
that links to its page. Each page opens with a banner in the app's icon colours, after ReKarver's splash screen; the colours, icon and line drawing for each app are in one place in the page generator's `LOOK` table (copied into each page). App icons live in `assets/apps/`. Screenshots live in `assets/screens/` as WebP (full size 1282 px wide and an 800 px copy, `-fr` for the French page); Pecan's and ReKarver's are their Microsoft Store screenshots without the padding at the sides, so update both together; PhonoOut's are its Store screenshots (Phono repo, `packaging/store/screenshots/`) at half size, the same on both pages since the app is in English. Names and branding for the apps still in development aren't final: if a name
changes, rename its folders and update the links on both home pages.

## Selling

ReKarver, Pecan and PhonoOut show their prices (CAD) and a "Buying" section with system requirements.

**Buy buttons.** `assets/buy.js` opens Paddle's checkout over the page. A button marked
`data-buy="<app>"` stays hidden, and the "Sales open soon" note (`data-buy-soon`) stays shown, until
`MODE` and that app's client-side token and price id are filled in at the top of the file. Paddle's
script loads only when someone presses Buy. To test on the real site before going live, add
`?paddle=sandbox` to the page address: it uses the sandbox token and prices whatever `MODE` says.
The price ids for Pecan and ReKarver (sandbox and live) are already in; only the tokens and `MODE` are
missing. After paying, Paddle sends the buyer to the app's thank-you page (`rekarver/thanks/`,
`fr/rekarver/merci/`, `pecan/thanks/`, `fr/pecan/merci/`). Pecan's and PhonoOut's pages show "Download the free trial"
(`data-buy-show`) next to their Buy buttons, so the trial download appears together with sales.
In Paddle, under Checkout settings, approve `kwaksoftware.ca` and set the default payment link to
`https://kwaksoftware.ca/rekarver/`, or live checkouts won't open.

**Downloads.** The signed installers are attached to this repository's GitHub releases,
`rekarver-v<version>`, `pecan-v<version>` and `phonoout-v<version>` (the app repositories are private, so their releases can't
be downloaded by buyers). The download pages (`rekarver/download/`, `fr/rekarver/telecharger/`,
`pecan/download/`, `fr/pecan/telecharger/`) and the thank-you pages link to
`releases/download/rekarver-v1.1.0/ReKarver-1.1.0.msi` and `releases/download/pecan-v1.0.0/Pecan-1.0.0.msi`;
change those links for each new version. PhonoOut's (`phonoout/download/`, `fr/phonoout/telecharger/`, `phonoout/thanks/`,
`fr/phonoout/merci/`) link to `releases/download/phonoout-v1.0.0/PhonoOut-1.0.0.msi`; its app id in `buy.js` and the signer is `phono`,
and its live price id is still to be filled in there. Pecan's download page is also its free-trial download, and ReKarver's is its free download (free to scan and preview; the key, bought here, saves). The key
email links to the app's download page (`PRODUCTS` in `signer/wrangler.toml`).

**Microsoft Store.** Pecan is live in the Store (ID 9MSP59CP607P, $9.89 CAD there, since the Store has no
$9.99 tier): its banner's `store-line` shows Microsoft's badge linking to `https://apps.microsoft.com/detail/<ID>`
(French pages add `?hl=fr-CA`), and its Buying list says it's also in the Store. ReKarver is in the Store as a
free MSI product (ID XP9J6G8QTRJRM3; the old MSIX product 9NR99SW304FX was dropped), with the same badge; its key is still
bought here through Paddle, so its Store lines say "free download" and give no Store price. The badge files are Microsoft's
own (`en-us dark.svg` and `fr dark.svg` from get.microsoft.com/images; there is no fr-ca one), saved unaltered
in `assets/store/` so visitors' browsers don't contact Microsoft. The terms of sale and refunds
are at `terms/` (French at `fr/conditions/`), and every page's header and footer link to them and to the privacy policy.
The terms name the seller's legal name (Andrew Kwak, operating as Kwak Software), which Paddle's review asks for;
keep it the same as the name on the Paddle account. Paddle only handles software, so the site doesn't offer contract work.
The privacy policy's "Buying on this website" section names Paddle, Cloudflare (makes the licence key)
and Resend (emails it); each app's privacy page links to it. Keep prices the same on the home cards,
the product pages and the terms.

## Store artwork

`guidelines/store-art.md` sets out how each app's Microsoft Store poster and box art are laid out,
with Pecan's as the reference. It isn't published with the site.

## Fonts

Public Sans and IBM Plex are served from `assets/fonts/` (latin and latin-ext subsets, SIL OFL),
not Google Fonts, so visitors' browsers never contact Google. The privacy policy says so; keep it that way.

## Contact form

The form posts to FormSubmit (https://formsubmit.co), which emails each message to
support@kwaksoftware.ca. The very first message sends a one-time "confirm your email"
link to that inbox; click it and every message after that is delivered.

## Hosting on GitHub Pages (free)

1. Push this repo to GitHub.
2. Settings > General: make the repository **public** (GitHub Pages is free only for public repos).
3. Settings > Pages > Source: **Deploy from a branch**, branch `main`, folder `/ (root)`.
4. The site appears at `https://<user>.github.io/<repo>/`.

### Custom domain (optional)

1. Buy the domain (Cloudflare Registrar sells at cost, about $10/yr for `.com`).
2. Settings > Pages > Custom domain: enter it, e.g. `kwaksoftware.com`. GitHub adds a `CNAME` file.
3. At the registrar's DNS, add `A` records for `@` pointing to 185.199.108.153, 185.199.109.153,
   185.199.110.153 and 185.199.111.153, and a `CNAME` for `www` pointing to `<user>.github.io`.
4. Once the certificate is issued, tick **Enforce HTTPS**. Paddle's review requires HTTPS, and without this tick plain
   `http://` addresses load without redirecting.

`sitemap.xml` lists every page and `robots.txt` points to it. Add a page's URL to the sitemap when you add a page, with a `lastmod` date, and update a page's `lastmod` when its content changes.

Each app page and home page has, in its `<head>`: a title that says what the app does in the words people search
for (the app's name first), a description of about 150 to 160 characters, link-preview tags (Open Graph and
`twitter:card`) and product data for search engines (`SoftwareApplication` JSON-LD on app pages, `Organization`
on home pages). Keep English and French in step, and keep the price and trial in that data the same as the page.
The preview pictures (1200 × 630) are in `assets/og/`, made by `node guidelines/og/make-og.js` from the
screenshots and icons; run it again when a screenshot changes. Pages that are on sale show their live state in
the HTML itself; `data-buy-soon` notes are only for apps not yet on sale.

The site-wide privacy policy is at https://kwaksoftware.ca/privacy/ (French: /fr/confidentialite/). It
covers the website, contact, the Microsoft Store and your rights, and links to each app's own privacy
page: `<app>/privacy/` (French: `fr/<app>/confidentialite/`), which says what that app does with
information, from its code. All privacy pages share `assets/privacy.css`. ReKarver's app links to
https://kwaksoftware.ca/privacy, so that URL must keep working; an app's Store listing can point at its
own page. Keep both languages, the app pages and the home pages' short privacy summary in sync with what
the apps actually do, and change the effective date when a page's substance changes.

## Licence signer

`signer/` is a Cloudflare Worker, deployed separately, that Paddle calls after each sale: it signs
the buyer's licence key and emails it. It isn't part of the website (`_config.yml` keeps it off
GitHub Pages). Setup and running it: [signer/README.md](signer/README.md).
