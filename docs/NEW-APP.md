# Adding a new app to Kwak Software

The steps to take a new Windows app from "it works" to "people can buy it", the way Pecan Photo
Organizer and ReKarver were done. Follow them in order. Each step says what to do and where the
details are; it doesn't repeat them.

No secrets belong in this file or in any repository. Private keys, API keys and webhook secrets
live only in the owner's password manager and in the Cloudflare Worker's secrets.

**House rules for every app**

- Licence checks are **fully offline**. The app never goes online to check a key or a trial, and
  never needs the internet to keep working.
- Honest wording: a "free" download never turns into a charge, the trial says how long it lasts,
  and nothing pretends to be available before it is (say "coming soon").
- Canadian English (colour, favourite, licence as a noun, license as a verb) and Canadian French
  for every piece of text the app, installer, site and Store listing show.
- No marketing email and no sign-up for it, anywhere.

**Where the pieces are**

| What | Where |
| --- | --- |
| Licence key format (the spec, test vectors, key ids) | pecan `docs/LICENCE-KEYS.md` |
| Reference C# verifier | pecan `src/Pecan.Core/Licensing/LicenseKey.cs` |
| Signing tool (`kwak-license new-keys / sign / check`) | pecan `tools/KwakLicense` |
| Licence signer (Paddle webhook → key → email) | this repo, `signer/` and `signer/README.md` |
| Buy buttons | this repo, `assets/buy.js` |
| Services, secret names, rotating and redeploying | this repo, `docs/OPERATIONS.md` (PR #18 until it is merged) |
| Code signing script, MSI (EN+FR), MSIX | pecan `packaging/` (`signing.ps1`, `make-msi.ps1`, `msi-languages.ps1`, `make-msix.ps1`) |
| CI release job (signs with Azure, no stored secret) | pecan `.github/workflows/ci.yml`, job `release` |
| Store steps, worked example | pecan `docs/STORE.md` |

The app repositories are private. If you can't reach one, ask the owner to add it to the chat.

## 1. Name the app and choose its id

- **Product name**: the name on the Store, the installer, the window title, About and the site.
  Check the Microsoft Store first: plain names are often taken (that's why Pecan is "Pecan Photo
  Organizer"). Reserve it in Partner Center as soon as it's chosen.
- **App id**: short, lowercase, never changes, goes into every key (`"app": "…"`). Taken:
  `pecan`, `rekarver`, `purrsor`, `phono`, `mailmove`. Add the new one to the `app` row in the
  key format spec.
- **Price**: CAD. Most apps are $9.99; small ones $4.99. The Store has no $9.99 CAD tier, so the
  Store price is the nearest one ($9.89); the site says which price is the Store's.
- **What the free version does**: pick one pattern and write it down in the app's CLAUDE.md:

| Pattern | Example |
| --- | --- |
| 14-day trial counted on the PC, then a limited mode | Pecan: after 14 days only the timeline and viewer work |
| 14-day trial, then a key | PhonoOut |
| Free preview with a limit, then a key | MailMove: first 500 messages, up to 50 per folder |
| Paid only, key asked on first run | Purrsor |
| Paid only, pay then download, no trial | ReKarver |

## 2. Build the licence check into the app

1. **Copy the verifier.** For .NET, copy `LicenseKey.cs` from pecan as is. For Rust or anything
   else, port it from the spec. The checks, in order: `KWAK1.` prefix and three parts; ECDSA P-256
   signature (IEEE P1363) against a built-in public key; `v` is 1, `app` is this app, `major` ≥ the
   app's major (0 counts as 1); order not withdrawn; key id not blocked. Strip all whitespace first.
2. **Built-in lists**, as in Pecan's `KeyLicensing`:
   - `PublicKeys`: the production public key, copied from `KWAK_PUBLIC_KEY` in
     `signer/wrangler.toml`. The same key pair signs every app; never make a new pair for one app.
   - `WithdrawnOrders` (refunds, chargebacks) and `BlockedKeys` (key ids of keys posted online),
     both empty to start and updated with releases.
3. **Where the licence lives**: one small JSON file in the app's own data folder,
   `%LOCALAPPDATA%\<App>\licence.json`, holding the trial start and the key. If the file can't be
   read or written, don't lock the person out.
4. **Trial**: count from the first run on this PC. A start date in the future (a wrong clock)
   restarts it from now. No online check.
5. **Entering a key**: Help → Enter licence key…, accepting pasted text or the `.kwaklicense`
   file from the email. About shows "Licensed to …". **Buy** opens the app's page on the site
   (`https://kwaksoftware.ca/<app>/#buy`, French `https://kwaksoftware.ca/fr/<app>/#acheter`).
6. **Tests**, from the spec's test vectors: own vector valid; another app's refused; one payload
   character changed refused; spaces and line breaks inside still valid; key id matches; refused
   when that id is blocked. Tests use the published test key pair, never the production one.

## 3. Store build and direct build

Decide at **build time**, never by guessing at run time.

- **Direct build** (website download): a build switch, e.g. `-p:<App>Edition=Direct`, defines
  `<APP>_DIRECT`. It has the trial, the key box and Buy → website.
- **Store build**: no key box, no website Buy (the Store doesn't allow other payment paths).
  Either the Store's licence decides (Pecan's `StoreLicensing`, through Windows.Services.Store),
  or, for paid-only apps, there's no check at all.
- Store trials in Partner Center are only 1, 7, 15 or 30 days, and an expired one stops the app
  from opening. For a trial with a limited mode afterwards, list the Store trial as **Trial never
  expires** and let the app count its own days (Pecan's `StoreTrial`, see pecan `docs/STORE.md`).
- A packaging script that would sign a build without the direct switch should refuse (as
  `make-msi.ps1` does), so a key-less build never goes out on the site.

## 4. Installers

- **Direct download: one MSI** (WiX 5, pinned at 5.0.2), per-machine, Program Files, with both
  languages in one file: WiX builds English and French, then `msi-languages.ps1` embeds French as a
  language transform (1036), and Windows shows French pages on French Windows. Pages: welcome,
  licence agreement (EN and FR text), install folder, finish with "Start <App>" ticked. Copy
  pecan's `make-msi.ps1`, `msi-languages.ps1` and `packaging/installer/`.
- **Microsoft Store: MSIX**, Store build only, **not** signed by us (the Store signs it). Version is
  `<major>.<minor>.<patch>.0` (the Store wants the last part 0), so bump the version for each Store
  upload. The manifest's identity (Name, Publisher `CN=…`) and DisplayName must match what Partner
  Center reserved; keep them in `packaging/identity.json`.

## 5. Code signing (Azure Artifact Signing)

One Artifact Signing account and one Public Trust certificate profile sign every app. The values
for `packaging/signing.json` are not secret: copy the file from pecan (endpoint East US, account
`kwaksoftware`, profile `kwak-public`). The publisher shown is "Andrew Kwak" (individual
validation).

For each new repository, in this order:

1. In Azure, on the app registration used for release signing: **Certificates & secrets →
   Federated credentials → Add**, GitHub Actions, this repository, entity **Environment**, name
   `release`.
2. In the repository: **Settings → Environments → New environment** `release`, and **Settings →
   Secrets and variables → Actions → Variables**: `AZURE_TENANT_ID` and `AZURE_CLIENT_ID` (copy the
   values from pecan's variables).
3. Copy pecan's `release` job: it runs on a version tag or a push to `release/<app>-*`, signs only
   our own binaries and the .msi (each signature counts against the monthly allowance), uploads
   the signed installer as an artifact and drafts a release.
4. The app needs a self-hosted Windows runner (the owner's PC) if it has none yet.

Signing on the owner's PC also works: `az login`, then the same script.

## 6. Paddle: product and price

Do it in the **sandbox** first (sandbox-vendors.paddle.com), then in **live** (vendors.paddle.com).

1. **Catalog → Products → New product**: the product name, tax category **Standard digital
   goods**. Add a price: one-time, CAD, name "Licence key", **maximum quantity 1**.
2. Copy the product id (`pro_…`) and price id (`pri_…`). Both are public; neither is a secret.
3. A product with no price can't be bought. To have a product ready but not on sale, leave the
   price off (Purrsor, PhonoOut and MailMove are like that in live today).
4. Account-wide checkout settings are already done in both environments (recovery emails off,
   marketing opt-in off, descriptor KWAKSOFT, default payment link `https://kwaksoftware.ca/`,
   `kwaksoftware.ca` approved). In **live**, these settings are under **My account → Settings**,
   not where the sandbox shows them.

## 7. The licence signer: add the product and redeploy

The signer maps each Paddle product id to an app id. There are two Workers: `kwak-licence-signer`
(sandbox) and `kwak-licence-signer-live` (live, `[env.live]`). Both must know the new app.

1. In `signer/wrangler.toml`, add the sandbox product id to `[vars] PRODUCTS` and the live one to
   `[env.live.vars] PRODUCTS`:
   `"pro_…": { "app": "<appid>", "download": "https://kwaksoftware.ca/<app>/download/" }`.
2. Add the app id to `APPS` in `signer/src/licence.js`, and its title and "where to enter the key"
   line (English and French) to `signer/src/email.js`. Run `npm test` in `signer/`.
3. Merge, then on the owner's PC, from `C:\code\kwak-software-site\signer`:
   ```
   npx wrangler@4 deploy
   npx wrangler@4 deploy --env live
   ```
   The secrets stay as they are. No new secret is needed for a new app.

**Lesson (4 Dec 2026): "Bad signature".** Each Paddle environment's notification destination has
its own secret key, and the live Worker needs the **live** one. The first live purchase failed
with 401 "Bad signature" because a different value had been pasted into
`secret put PADDLE_WEBHOOK_SECRET --env live`. If Paddle's notification log shows 401, copy the
secret again from live **Developer tools → Notifications → Licence signer**, `secret put` it again,
and press **Retry** on the failed notification in Paddle.

## 8. The website (English and French)

Copy Pecan's pages and change the names. Every page has a French copy under `fr/`.

| Page | English | French |
| --- | --- | --- |
| Product page (prices, Buying, system requirements) | `<app>/` | `fr/<app>/` |
| Download (also the trial download, if there's a trial) | `<app>/download/` | `fr/<app>/telecharger/` |
| Thank you (after paying) | `<app>/thanks/` | `fr/<app>/merci/` |
| App privacy notes | `<app>/privacy/` | `fr/<app>/confidentialite/` |

Then:

- **Buy button**: `data-buy="<appid>"` on the button. In `assets/buy.js` add the sandbox and live
  price ids under `prices`, and the app's two thank-you pages under `THANKS`. A button stays
  hidden until its price is filled in. Try it first with `?paddle=sandbox` on the real page
  (card 4242 4242 4242 4242).
- Home cards (both languages), `sitemap.xml`, terms (`terms/`, `fr/conditions/`) if the app needs
  a line there. Keep the price the same on the card, the product page and the terms.
- **SmartScreen note** on the download and thank-you pages (copy Pecan's): a new installer, even
  signed, gets "Windows protected your PC" until enough people have run it; tell people it's
  signed by Andrew Kwak and to choose More info → Run anyway. It fades on its own.
- **Download links point at this repository's releases**, because the app repositories are
  private and buyers can't download from them. See step 9.

## 9. Publish a release

1. Tag the app repository (`<app>-v1.0.0` or `v1.0.0`, whichever its release job expects) and
   let CI draft the release with the signed MSI. Install it on a clean PC and check it.
2. **Copy the MSI to a public release here**, named `<app>-v<version>`:
   ```
   gh release download <tag> --repo andykwak/<app-repo> --pattern "*.msi"
   gh release create <app>-v1.0.0 --repo andykwak/kwak-software-site <App>-1.0.0.msi --title "<Product name> 1.0.0"
   ```
   Forgetting this step leaves the download buttons on the site pointing at nothing.
3. Update the download and thank-you pages (both languages) to the new file name.

## 10. Microsoft Store

Worked example in pecan `docs/STORE.md`; the short version:

1. Reserve the name; copy the identity (Name, Publisher CN, Store ID) into `packaging/identity.json`.
2. Pricing: nearest CAD tier, and the trial setting from step 3.
3. Listings in en-us and fr-ca (description, features, screenshots at least 1366 px wide).
4. IARC age rating questionnaire (an app, not a game).
5. Submission options: explain `runFullTrust` ("a packaged desktop app; it's what every desktop
   app needs") and give the testers notes (no account; what to try).
6. Upload the MSIX from CI, submit. Until certification passes, the site says "Coming soon to the
   Microsoft Store"; afterwards, swap in the "Get it from Microsoft" badge.

## 11. Go live and test it end to end

1. Sandbox: buy the app with the test card. The key email arrives within a minute, in French for a
   French checkout, and the key unlocks the **direct** build.
2. Live: add the live price, the live price id in `buy.js`, the live product id in the signer, and
   redeploy (`deploy --env live`).
3. Make **one real purchase** with your own card. Check the email, the key, the download link.
4. **Refund it** in Paddle (**Transactions → the order → Refund**), and add the order to the app's
   `WithdrawnOrders` for the next release.
5. Check Paddle's notification log shows 200 "Sent <appid>" for the live purchase.

## After launch

- A buyer lost their key: find the order in Paddle, then
  `kwak-license sign --app <appid> --name "…" --order txn_…`.
- A key turns up online: `kwak-license check` gives its key id; add it to `BlockedKeys`, release,
  and send the buyer a replacement with `--reissue 1`.
- The live Paddle API key the signer uses **expires on 3 December 2027**. Replace it before then
  (see `signer/README.md`), or buyers are charged and get no key.
