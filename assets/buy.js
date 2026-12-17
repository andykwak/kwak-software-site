// Buy buttons: open Paddle's checkout over the page.
//
// A page marks its button with data-buy="<app>" and its "sales open soon" note with
// data-buy-soon. The button stays hidden (and the note shown) until the mode below and that
// app's price are filled in, so a half-set-up checkout can't be opened.
//
// Paddle's script is loaded only when someone presses Buy, so just visiting the site never
// contacts Paddle.
//
// Testing on the real site before going live: add ?paddle=sandbox to the page's address. That
// uses the sandbox token and prices whatever MODE says (pay with card 4242 4242 4242 4242).
// Client-side tokens and price ids are meant to be public; no secret goes in this file.
(function () {
  // "off": no buttons. "sandbox": Paddle's test checkout. "live": real sales.
  var MODE = "live";

  var PADDLE = {
    sandbox: {
      // Paddle sandbox > Developer tools > Authentication > Client-side tokens (starts test_).
      token: "",
      // Paddle sandbox > Catalog > Products > the app > its price (starts pri_).
      prices: {
        pecan: "pri_01m8845v9371nkx45w365ef5fh",
        rekarver: "pri_01m8846y7cm7pceg1yr10tgrzt",
      },
    },
    live: {
      token: "live_ad638f67d7c654e0eab141ca6de", // "kwaksoftware.ca site", made 2026-12-04
      prices: {
        pecan: "pri_01m90pz8mx8cc0rqhd8339f2bm",
        rekarver: "pri_01m90q082vwjjpk2d7g535psrn",
        // Purrsor's live CA$4.99 price (product pro_01m90px9kfdyvryd7067q99d6y). Empty until it's
        // added in Paddle, so its Buy button stays hidden and the page says sales open soon.
        purrsor: "",
      },
    },
  };

  // Where Paddle sends the buyer after paying, per app and language.
  var THANKS = {
    pecan: { en: "/pecan/thanks/", fr: "/fr/pecan/merci/" },
    rekarver: { en: "/rekarver/thanks/", fr: "/fr/rekarver/merci/" },
    purrsor: { en: "/purrsor/thanks/", fr: "/fr/purrsor/merci/" },
  };

  var forced = /[?&]paddle=sandbox(&|$)/.test(location.search);
  var env = forced ? "sandbox" : MODE;
  var config = PADDLE[env];
  var lang = (document.documentElement.lang || "en").slice(0, 2) === "fr" ? "fr" : "en";
  var loading = null;

  function ready(app) {
    return !!(config && config.token && config.prices[app]);
  }

  function loadPaddle() {
    if (loading) return loading;
    loading = new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = "https://cdn.paddle.com/paddle/v2/paddle.js";
      s.onload = function () {
        if (env === "sandbox") window.Paddle.Environment.set("sandbox");
        window.Paddle.Initialize({ token: config.token });
        resolve(window.Paddle);
      };
      s.onerror = function () {
        loading = null;
        reject(new Error("Paddle's checkout could not be loaded."));
      };
      document.head.appendChild(s);
    });
    return loading;
  }

  function open(app, button) {
    button.disabled = true;
    loadPaddle()
      .then(function (Paddle) {
        Paddle.Checkout.open({
          items: [{ priceId: config.prices[app], quantity: 1 }],
          settings: {
            displayMode: "overlay",
            locale: lang,
            successUrl: location.origin + THANKS[app][lang] + (forced ? "?paddle=sandbox" : ""),
          },
        });
      })
      .catch(function () {
        alert(
          lang === "fr"
            ? "Le paiement n'a pas pu s'ouvrir. Vérifiez votre connexion Internet ou désactivez le bloqueur de contenu pour ce site, puis réessayez."
            : "The checkout couldn't open. Check your internet connection or turn off content blocking for this site, then try again."
        );
      })
      .then(function () {
        button.disabled = false;
      });
  }

  document.querySelectorAll("[data-buy]").forEach(function (button) {
    var app = button.getAttribute("data-buy");
    if (!ready(app)) return;
    button.hidden = false;
    button.addEventListener("click", function () {
      open(app, button);
    });
    document.querySelectorAll("[data-buy-soon]").forEach(function (note) {
      note.hidden = true;
    });
    document.querySelectorAll("[data-buy-show]").forEach(function (el) {
      el.hidden = false;
    });
  });
})();
