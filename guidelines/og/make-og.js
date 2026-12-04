// Makes the link-preview pictures (Open Graph, 1200 x 630) in assets/og/ from the
// site's own fonts, icons and screenshots. Run from the site root:
//   node guidelines/og/make-og.js            (every card)
//   node guidelines/og/make-og.js mailmove   (only cards whose name starts with "mailmove")
// Needs Playwright with Chromium.
const { chromium } = require("playwright");
const path = require("path");

const root = path.resolve(__dirname, "..", "..");
const url = (p) => "file://" + path.join(root, p);

const cards = [
  { out: "pecan", banner: "#9A2018", strip: "#6A140F", icon: "assets/apps/pecan-banner.svg",
    name: "Pecan Photo Organizer", line: "A fast photo organizer that keeps your photos on your own computer.",
    meta: "Windows · Free 14-day trial · $9.99&nbsp;CAD&nbsp;once", shot: "assets/screens/pecan-timeline.webp" },
  { out: "pecan-fr", banner: "#9A2018", strip: "#6A140F", icon: "assets/apps/pecan-banner.svg",
    name: "Pecan Photo Organizer", line: "Un organiseur de photos rapide qui garde vos photos sur votre ordinateur.",
    meta: "Windows · Essai gratuit de 14 jours · 9,99&nbsp;$&nbsp;CA", shot: "assets/screens/pecan-timeline-fr.webp" },
  { out: "rekarver", banner: "#0E7490", strip: "#164E63", icon: "assets/apps/rekarver-128.png",
    name: "ReKarver", line: "Get photos back from a memory card, USB stick or hard drive.",
    meta: "Windows · Only reads the drive · $9.99&nbsp;CAD&nbsp;once", shot: "assets/screens/rekarver-results.webp" },
  { out: "rekarver-fr", banner: "#0E7490", strip: "#164E63", icon: "assets/apps/rekarver-128.png",
    name: "ReKarver", line: "Récupérez vos photos sur une carte mémoire, une clé USB ou un disque dur.",
    meta: "Windows · Lit le disque sans y écrire · 9,99&nbsp;$&nbsp;CA", shot: "assets/screens/rekarver-results-fr.webp" },
  { out: "mailmove", banner: "#1D4ED8", strip: "#1E3A8A", icon: "assets/apps/mailmove-banner.svg",
    name: "MailMove: MBOX&nbsp;to&nbsp;PST", line: "Move your Gmail into Outlook, privately, on your own computer.",
    meta: "Windows · Free preview · $24.99&nbsp;CAD&nbsp;once", shot: "assets/screens/mailmove-viewer.webp" },
  { out: "mailmove-fr", banner: "#1D4ED8", strip: "#1E3A8A", icon: "assets/apps/mailmove-banner.svg",
    name: "MailMove&nbsp;: MBOX vers&nbsp;PST", line: "Transférez votre Gmail dans Outlook, en toute confidentialité, sur votre ordinateur.",
    meta: "Windows · Aperçu gratuit · 24,99&nbsp;$&nbsp;CA", shot: "assets/screens/mailmove-viewer.webp" },
  { out: "kwak", banner: "#c4261a", strip: "#8f1c13", icon: null,
    name: "Kwak Software", line: "Desktop apps that run on your own computer and leave your personal data alone.",
    meta: "Made in Ottawa", shot: "assets/screens/pecan-timeline.webp" },
  { out: "kwak-fr", banner: "#c4261a", strip: "#8f1c13", icon: null,
    name: "Kwak Software", line: "Des applications de bureau qui fonctionnent sur votre ordinateur et laissent vos données tranquilles.",
    meta: "Fait à Ottawa", shot: "assets/screens/pecan-timeline-fr.webp" },
];

const page = (c) => `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="${url("assets/fonts/fonts.css")}">
<style>
* { margin: 0; box-sizing: border-box; }
body { width: 1200px; height: 630px; overflow: hidden; background: ${c.banner}; color: #fff;
  font-family: "IBM Plex Sans", sans-serif; position: relative; }
.text { position: absolute; left: 64px; top: 70px; width: 560px; display: grid; gap: 26px; }
.icon { width: 112px; height: 112px; box-shadow: 0 0 0 2px rgba(255,255,255,.25); }
h1 { font-family: "Public Sans", sans-serif; font-weight: 600; font-size: ${c.name.length > 12 ? 56 : 72}px; line-height: 1.05; letter-spacing: -0.01em; }
p { font-size: 30px; line-height: 1.3; color: rgba(255,255,255,.92); }
.meta { font-family: "IBM Plex Mono", monospace; font-size: 19px; color: rgba(255,255,255,.85); }
.shot { position: absolute; left: 670px; top: 70px; width: 900px; border-radius: 10px;
  box-shadow: 0 20px 60px rgba(0,0,0,.35); }
.strip { position: absolute; left: 0; right: 0; bottom: 0; height: 64px; background: ${c.strip};
  display: flex; align-items: center; justify-content: flex-end; padding-right: 48px; }
.strip img { height: 36px; }
</style></head><body>
<div class="text">
  ${c.icon ? `<img class="icon" src="${url(c.icon)}">` : ""}
  <h1>${c.name}</h1><p>${c.line}</p><div class="meta">${c.meta}</div>
</div>
<img class="shot" src="${url(c.shot)}">
<div class="strip"><img src="${url("assets/kwak-logo-all-white.svg")}"></div>
</body></html>`;

(async () => {
  const browser = await chromium.launch();
  const tab = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  const only = process.argv[2];
  for (const c of cards.filter((c) => !only || c.out.startsWith(only))) {
    const tmp = path.join(require("os").tmpdir(), "og-card.html");
    require("fs").writeFileSync(tmp, page(c));
    await tab.goto("file://" + tmp, { waitUntil: "load" });
    await tab.evaluate(() => document.fonts.ready);
    await tab.screenshot({ path: path.join(root, "assets", "og", c.out + ".png") });
  }
  await browser.close();
})();
