/* ============================================================
   RETAC El Arish — app.js (logic)
   Sections: 1) State & helpers  2) Language  3) Menu render
   4) Tabs / search / view mode  5) Item detail modal
   6) Cart  7) WhatsApp order  8) Navigation & events
   Data lives in data.js (STR, MENU, TV_CHANNELS) + images-1..8.js
   (FOOD_IMAGES, SITE_IMAGES). Design in styles.css.
   ============================================================ */

/* ---------- 1) State & helpers ---------- */
var lang = "en";
var query = "";
var viewMode = "grid";           // "photo" (large cards) | "list" | "grid"
var menuMode = "cat";            // "cat" (one category only) | "search"
var currentCat = MENU[0].id;     // category shown (tabs filter in place)
var beforeSearch = { mode: "cat", catId: MENU[0].id };
var cart = {};                   // key "catId|itemIndex|sizeIndex" -> qty
var detail = null;               // {catId, idx, size, qty}
var tvQuery = "";
var tvCat = "all";               // TV category filter ("all" = every category)
var WA_NUMBER = "201006004810";

function $(id) { return document.getElementById(id); }
function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
function money(n) { return n.toFixed(2) + " " + STR[lang].currency; }
/* One shared image source for every view mode (photo / list / grid),
   the detail modal and the cart: the photos are embedded as data
   URIs in images-1..8.js (FOOD_IMAGES), so item images need no external
   request and cannot break in any browser or exported copy. */
function imgSrc(key) { return FOOD_IMAGES[key] || FOOD_IMAGES._fallback; }

/* Logo + restaurant photo are embedded in images-8.js (SITE_IMAGES);
   copy them into the static <img data-site-img="..."> tags. */
function applySiteImages() {
  if (typeof SITE_IMAGES === "undefined") return;
  document.querySelectorAll("[data-site-img]").forEach(function (img) {
    var src = SITE_IMAGES[img.getAttribute("data-site-img")];
    if (src) img.src = src;
  });
}

function findCat(catId) {
  for (var i = 0; i < MENU.length; i++) if (MENU[i].id === catId) return MENU[i];
  return null;
}
function unitPrice(item, size) {
  return parseFloat(Array.isArray(item[1]) ? item[1][size || 0] : item[1]);
}
function itemName(item) { return lang === "ar" ? item[2] : item[0]; }
function itemAlt(item)  { return lang === "ar" ? item[0] : item[2]; }
function itemDesc(item) { return lang === "ar" ? item[4] : item[3]; }

function cartKey(catId, idx, size) { return catId + "|" + idx + "|" + (size || 0); }
function cartCount() {
  var n = 0; for (var k in cart) n += cart[k]; return n;
}
function cartTotal() {
  var t = 0;
  for (var k in cart) {
    var p = k.split("|"), item = findCat(p[0]).items[+p[1]];
    t += unitPrice(item, +p[2]) * cart[k];
  }
  return t;
}
function itemInCart(catId, idx) {
  var n = 0;
  for (var k in cart) {
    var p = k.split("|");
    if (p[0] === catId && +p[1] === idx) n += cart[k];
  }
  return n;
}

var toastTimer = null;
function toast(msg) {
  var t = $("toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { t.classList.remove("show"); }, 1900);
}

/* ---------- 2) Language ---------- */
function setLang(l) {
  lang = l;
  document.documentElement.lang = l;
  document.documentElement.dir = l === "ar" ? "rtl" : "ltr";
  document.querySelectorAll("[data-lang]").forEach(function (b) {
    var on = b.getAttribute("data-lang") === l;
    b.classList.toggle("active", on);
    b.setAttribute("aria-pressed", on);
  });
  $("langSwitchLabel").textContent = l === "ar" ? "English" : "العربية";
  $("langSwitchTvLabel").textContent = l === "ar" ? "English" : "العربية";
  document.querySelectorAll("[data-i18n]").forEach(function (el) {
    var v = STR[l][el.getAttribute("data-i18n")];
    if (v) el.textContent = v;
  });
  document.querySelectorAll("[data-i18n-ph]").forEach(function (el) {
    el.placeholder = STR[l][el.getAttribute("data-i18n-ph")];
  });
  document.title = l === "ar"
    ? "ريتاك العريش | RETAC El Arish Resort"
    : "RETAC El Arish Resort | ريتاك العريش";
  renderTabs();
  renderMenu();
  renderTvTabs();
  renderTv();
  renderCart();
  if (detail) fillDetail();
}

/* ---------- 3) Menu render ---------- */
function pricePill(item) {
  var cur = STR[lang].currency;
  if (Array.isArray(item[1])) {
    return '<span class="price-pill"><span class="sz">' + STR[lang].small + "</span>" + item[1][0] +
           ' <span class="sz">' + STR[lang].large + "</span>" + item[1][1] + " " + cur + "</span>";
  }
  return '<span class="price-pill">' + item[1] + " " + cur + "</span>";
}
function badgeHtml(item) {
  if (!item[6]) return "";
  return '<span class="badge ' + item[6] + '">' + STR[lang].badges[item[6]] + "</span>";
}

function addBtnHtml(cat, idx) {
  var inCart = itemInCart(cat.id, idx);
  return '<button type="button" class="add-btn" data-add data-cat="' + cat.id + '" data-idx="' + idx + '" aria-label="' + STR[lang].add + '">' +
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>' +
    (inCart ? '<span class="in-cart">' + inCart + "</span>" : "") +
    "</button>";
}
function cardHtml(cat, item, idx) {
  if (viewMode === "photo") {
    return '<article class="pcard" data-cat="' + cat.id + '" data-idx="' + idx + '" tabindex="0" role="button" aria-label="' + esc(itemName(item)) + '">' +
      '<div class="pc-photo"><img src="' + imgSrc(item[5]) + '" alt="' + esc(itemName(item)) + '">' +
        (item[6] ? '<div class="badges pc-badges">' + badgeHtml(item) + "</div>" : "") +
        '<div class="pc-bar"><span class="pc-name">' + esc(itemName(item)) + "</span>" + pricePill(item) + "</div>" +
      "</div>" +
      '<div class="pc-under"><p class="pc-desc">' + esc(itemDesc(item)) + "</p>" + addBtnHtml(cat, idx) + "</div>" +
      "</article>";
  }
  var inCart = itemInCart(cat.id, idx);
  return '<article class="card" data-cat="' + cat.id + '" data-idx="' + idx + '" tabindex="0" role="button" aria-label="' + esc(itemName(item)) + '">' +
    '<div class="ph"><img src="' + imgSrc(item[5]) + '" alt="' + esc(itemName(item)) + '"></div>' +
    '<div class="body">' +
      (item[6] ? '<div class="badges">' + badgeHtml(item) + "</div>" : "") +
      '<div class="name">' + esc(itemName(item)) + "</div>" +
      '<div class="alt">' + esc(itemAlt(item)) + "</div>" +
      '<div class="desc">' + esc(itemDesc(item)) + "</div>" +
      '<div class="foot">' + pricePill(item) +
        '<button type="button" class="add-btn" data-add data-cat="' + cat.id + '" data-idx="' + idx + '" aria-label="' + STR[lang].add + '">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>' +
          (inCart ? '<span class="in-cart">' + inCart + "</span>" : "") +
        "</button>" +
      "</div>" +
    "</div></article>";
}

function catHeadHtml(cat) {
  return '<div class="cat-head"><h3>' + esc(cat[lang]) + '</h3>' +
    '<span class="count">(' + cat.items.length + ")</span>" +
    '<span class="other">' + esc(lang === "ar" ? cat.en : cat.ar) + "</span></div>";
}
function cardsHtml(cat, filter) {
  var cards = "", shown = 0;
  cat.items.forEach(function (item, idx) {
    if (filter && !filter(item)) return;
    cards += cardHtml(cat, item, idx);
    shown++;
  });
  return { html: cards, shown: shown };
}

/* Category view: ONLY this category's items, same card display */
function renderCatPage() {
  var cat = findCat(currentCat) || MENU[0];
  currentCat = cat.id;
  var note = lang === "ar" ? cat.noteAr : cat.noteEn;
  var res = cardsHtml(cat, null);
  $("menuList").innerHTML =
    '<div class="page-in"><section class="cat cat-page" data-cat-section="' + cat.id + '">' +
    catHeadHtml(cat) +
    '<div class="cards' + (viewMode !== "list" ? " " + viewMode : "") + '">' + res.html + "</div>" +
    (note ? '<p class="cat-note">' + esc(note) + "</p>" : "") +
    "</section></div>";
  $("emptyState").hidden = res.shown > 0;
}

/* Search: matches across ALL categories */
function renderSearch() {
  var q = query.trim().toLowerCase(), html = "", shown = 0;
  MENU.forEach(function (cat) {
    var res = cardsHtml(cat, function (item) {
      return (item[0] + " " + item[2]).toLowerCase().indexOf(q) !== -1;
    });
    if (!res.shown) return;
    shown += res.shown;
    html += '<section class="cat" data-cat-section="' + cat.id + '">' + catHeadHtml(cat) +
      '<div class="cards' + (viewMode !== "list" ? " " + viewMode : "") + '">' + res.html + "</div></section>";
  });
  $("menuList").innerHTML =
    '<div class="page-in"><div class="cats-head search-head"><h3>' + STR[lang].searchResults + "</h3>" +
    "<p>(" + shown + ")</p></div>" + html + "</div>";
  $("emptyState").hidden = shown > 0;
}

function renderMenu() {
  $("toolbar").classList.toggle("search-mode", menuMode === "search");
  $("clearSearch").hidden = !query;
  if (menuMode === "search") renderSearch();
  else renderCatPage();
  setActiveTab(menuMode === "cat" ? currentCat : null, menuMode === "cat");
}

function scrollToToolbar() {
  window.scrollTo(0, $("toolbar").offsetTop);
}
function openCat(catId) {
  if (!findCat(catId)) return;
  menuMode = "cat";
  currentCat = catId;
  query = ""; $("searchInput").value = "";
  renderMenu();
  scrollToToolbar();
  history.replaceState(null, "", "#menu/" + catId);
}

/* ---------- 4) Tabs / search / view mode ---------- */
function renderTabs() {
  $("tabs").innerHTML = MENU.map(function (cat) {
    return '<button type="button" class="tab' + (cat.id === currentCat ? " active" : "") + '" data-tab="' + cat.id + '">' +
      esc(cat[lang]) + ' <span class="n">(' + cat.items.length + ")</span></button>";
  }).join("");
}
function setActiveTab(catId, scrollTab) {
  document.querySelectorAll(".tab").forEach(function (t) {
    var on = t.getAttribute("data-tab") === catId;
    t.classList.toggle("active", on);
    if (on && scrollTab) {
      var bar = $("tabs");
      bar.scrollTo({ left: t.offsetLeft - (bar.clientWidth - t.clientWidth) / 2, behavior: "smooth" });
    }
  });
}
function setViewMode(mode) {
  viewMode = mode;
  document.querySelectorAll("[data-view]").forEach(function (b) {
    var on = b.getAttribute("data-view") === mode;
    b.classList.toggle("active", on);
    b.setAttribute("aria-pressed", on);
  });
  renderMenu();
}

/* ---------- 5) Item detail modal ---------- */
function openDetail(catId, idx) {
  detail = { catId: catId, idx: idx, size: 0, qty: 1 };
  fillDetail();
  $("detailOverlay").classList.add("open");
  document.body.style.overflow = "hidden";
}
function closeDetail() {
  $("detailOverlay").classList.remove("open");
  document.body.style.overflow = "";
  detail = null;
}
function fillDetail() {
  var item = findCat(detail.catId).items[detail.idx];
  $("detailImg").src = imgSrc(item[5]);
  $("detailImg").alt = itemName(item);
  $("detailBadges").innerHTML = badgeHtml(item);
  $("detailName").textContent = itemName(item);
  $("detailAlt").textContent = itemAlt(item);
  $("detailDesc").textContent = itemDesc(item);
  var sized = Array.isArray(item[1]);
  $("detailSizeWrap").hidden = !sized;
  if (sized) {
    $("detailSizes").innerHTML = [0, 1].map(function (s) {
      return '<button type="button" class="size-btn' + (detail.size === s ? " active" : "") +
        '" data-size="' + s + '"><span>' + (s === 0 ? STR[lang].small : STR[lang].large) +
        '</span><span class="p">' + item[1][s] + " " + STR[lang].currency + "</span></button>";
    }).join("");
  }
  $("qtyVal").textContent = detail.qty;
  $("detailTotal").textContent = money(unitPrice(item, detail.size) * detail.qty);
}

/* ---------- 6) Bill (الشيك) ---------- */
function addToCart(catId, idx, size, qty) {
  var k = cartKey(catId, idx, size);
  cart[k] = (cart[k] || 0) + qty;
  renderCart();
  renderMenu();
  toast(STR[lang].added);
}
function setCartQty(key, qty) {
  if (qty <= 0) delete cart[key]; else cart[key] = qty;
  renderCart();
  renderMenu();
}
function renderCart() {
  var n = cartCount(), total = cartTotal();
  document.querySelectorAll("[data-cart-count]").forEach(function (el) {
    el.textContent = n;
    el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop");
  });
  var fab = $("fabTotal");
  fab.hidden = n === 0;
  fab.textContent = money(total);

  var keys = Object.keys(cart);
  if (!keys.length) {
    $("cartItems").innerHTML = '<div class="cart-empty">' + STR[lang].cartEmpty + "</div>";
  } else {
    $("cartItems").innerHTML = keys.map(function (k) {
      var p = k.split("|"), cat = findCat(p[0]), item = cat.items[+p[1]], size = +p[2];
      var sizeLabel = Array.isArray(item[1])
        ? (size === 0 ? STR[lang].small : STR[lang].large) : "";
      return '<div class="cart-line bill-line">' +
        '<div class="info"><div class="nm">' + esc(itemName(item)) +
        (sizeLabel ? ' <span class="sz">(' + sizeLabel + ")</span>" : "") + "</div>" +
        '<div class="unit">' + cart[k] + " \u00d7 " +
        money(unitPrice(item, size)) + "</div></div>" +
        '<div class="side"><div class="sub">' + money(unitPrice(item, size) * cart[k]) + "</div>" +
        '<div class="stepper sm">' +
          '<button type="button" data-dec="' + k + '" aria-label="-">−</button>' +
          '<span class="q">' + cart[k] + "</span>" +
          '<button type="button" data-inc="' + k + '" aria-label="+">+</button>' +
        "</div></div></div>";
    }).join("");
  }
  $("cartTotal").textContent = money(total);
  $("billCount").textContent = n;
  updateSendLink();
}
function openCart() {
  $("cartOverlay").classList.add("open");
  document.body.style.overflow = "hidden";
}
function closeCart() {
  $("cartOverlay").classList.remove("open");
  document.body.style.overflow = "";
}

/* ---------- 7) WhatsApp bill ---------- */
function orderMessage() {
  var lines = ["الشيك — طلب من منيو ريتاك العريش", ""];
  Object.keys(cart).forEach(function (k) {
    var p = k.split("|"), item = findCat(p[0]).items[+p[1]], size = +p[2];
    var sizeLabel = Array.isArray(item[1])
      ? " (" + (size === 0 ? STR.ar.small : STR.ar.large) + ")" : "";
    lines.push("• " + item[2] + sizeLabel + " — " +
      unitPrice(item, size).toFixed(2) + " ج.م × " + cart[k] +
      " = " + (unitPrice(item, size) * cart[k]).toFixed(2) + " ج.م");
  });
  lines.push("", "إجمالي الشيك: " + cartTotal().toFixed(2) + " ج.م");
  var name = $("guestName").value.trim(), room = $("roomNo").value.trim();
  if (name) lines.push("الاسم: " + name);
  if (room) lines.push("رقم الغرفة: " + room);
  return lines.join("\n");
}
function updateSendLink() {
  var btn = $("sendOrder"), has = cartCount() > 0;
  btn.classList.toggle("disabled", !has);
  btn.href = has
    ? "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(orderMessage())
    : "https://wa.me/" + WA_NUMBER;
}

/* ---------- 7b) TV channel list ---------- */
function renderTvTabs() {
  var all = '<button type="button" class="tab' + (tvCat === "all" ? " active" : "") +
    '" data-tv-tab="all">' + STR[lang].tvAll + "</button>";
  $("tvTabs").innerHTML = all + TV_CHANNELS.map(function (cat) {
    return '<button type="button" class="tab' + (cat.id === tvCat ? " active" : "") +
      '" data-tv-tab="' + cat.id + '">' + esc(cat[lang]) +
      ' <span class="n">(' + cat.items.length + ")</span></button>";
  }).join("");
}
function renderTv() {
  var q = tvQuery.trim().toLowerCase(), html = "", shown = 0;
  TV_CHANNELS.forEach(function (cat) {
    if (!q && tvCat !== "all" && cat.id !== tvCat) return;
    var rows = "";
    cat.items.forEach(function (ch) {
      var match = !q ||
        String(ch[0]) === q ||
        (ch[1] + " " + ch[2]).toLowerCase().indexOf(q) !== -1;
      if (!match) return;
      shown++;
      rows += '<div class="tv-row"><span class="tv-num">' + ch[0] + "</span>" +
        '<span class="tv-names"><span class="tv-name">' + esc(lang === "ar" ? ch[2] : ch[1]) + "</span>" +
        '<span class="tv-alt">' + esc(lang === "ar" ? ch[1] : ch[2]) + "</span></span></div>";
    });
    if (!rows) return;
    html += '<section class="tv-cat"><div class="cat-head"><h3>' + esc(cat[lang]) + "</h3>" +
      '<span class="count">(' + cat.items.length + ")</span>" +
      '<span class="other">' + esc(lang === "ar" ? cat.en : cat.ar) + "</span></div>" +
      '<div class="tv-rows">' + rows + "</div></section>";
  });
  $("tvList").innerHTML = '<div class="page-in">' + html + "</div>";
  $("tvEmpty").hidden = shown > 0;
  $("clearTvSearch").hidden = !tvQuery;
}
function showTv() {
  $("homeView").hidden = true;
  $("menuView").hidden = true;
  $("tvView").hidden = false;
  renderTvTabs();
  renderTv();
  window.scrollTo(0, 0);
  history.replaceState(null, "", "#tv");
}

/* ---------- 8) Navigation & events ---------- */
function showMenu(catId) {
  $("homeView").hidden = true;
  $("tvView").hidden = true;
  $("menuView").hidden = false;
  menuMode = "cat";
  currentCat = (catId && findCat(catId)) ? catId : (currentCat || MENU[0].id);
  query = ""; $("searchInput").value = "";
  renderMenu();
  window.scrollTo(0, 0);
  history.replaceState(null, "", "#menu/" + currentCat);
}
function showHome() {
  $("menuView").hidden = true;
  $("tvView").hidden = true;
  $("homeView").hidden = false;
  window.scrollTo(0, 0);
  history.replaceState(null, "", "#");
}

document.querySelectorAll("[data-lang]").forEach(function (b) {
  b.addEventListener("click", function () { setLang(b.getAttribute("data-lang")); });
});
$("langSwitch").addEventListener("click", function () {
  setLang(lang === "ar" ? "en" : "ar");
});
$("openMenu").addEventListener("click", function () { showMenu(); });
$("backHome").addEventListener("click", showHome);
$("openTv").addEventListener("click", showTv);
$("backHomeTv").addEventListener("click", showHome);
$("langSwitchTv").addEventListener("click", function () {
  setLang(lang === "ar" ? "en" : "ar");
});
$("tvSearchInput").addEventListener("input", function (e) {
  tvQuery = e.target.value;
  renderTv();
});
$("clearTvSearch").addEventListener("click", function () {
  tvQuery = ""; $("tvSearchInput").value = "";
  renderTv();
  $("tvSearchInput").focus();
});
$("tvTabs").addEventListener("click", function (e) {
  var t = e.target.closest("[data-tv-tab]");
  if (!t) return;
  tvCat = t.getAttribute("data-tv-tab");
  tvQuery = ""; $("tvSearchInput").value = "";
  renderTvTabs();
  renderTv();
});
$("searchInput").addEventListener("input", function (e) {
  var was = query;
  query = e.target.value;
  if (query.trim()) {
    if (!was.trim() && menuMode !== "search") {
      beforeSearch = { mode: menuMode, catId: currentCat };
    }
    menuMode = "search";
  } else if (menuMode === "search") {
    menuMode = beforeSearch.mode;
    currentCat = beforeSearch.catId;
  }
  renderMenu();
});
$("clearSearch").addEventListener("click", function () {
  query = ""; $("searchInput").value = "";
  if (menuMode === "search") {
    menuMode = beforeSearch.mode;
    currentCat = beforeSearch.catId;
  }
  renderMenu();
  $("searchInput").focus();
});
$("tabs").addEventListener("click", function (e) {
  var t = e.target.closest(".tab");
  if (t) openCat(t.getAttribute("data-tab"));
});
document.querySelectorAll("[data-view]").forEach(function (b) {
  b.addEventListener("click", function () { setViewMode(b.getAttribute("data-view")); });
});

/* Card tap -> detail; "+" button -> quick add (sized items open detail) */
$("menuList").addEventListener("click", function (e) {
  var addBtn = e.target.closest("[data-add]");
  if (addBtn) {
    e.stopPropagation();
    var catId = addBtn.getAttribute("data-cat"), idx = +addBtn.getAttribute("data-idx");
    var item = findCat(catId).items[idx];
    if (Array.isArray(item[1])) openDetail(catId, idx);
    else addToCart(catId, idx, 0, 1);
    return;
  }
  var card = e.target.closest(".card, .pcard");
  if (card) openDetail(card.getAttribute("data-cat"), +card.getAttribute("data-idx"));
});
$("menuList").addEventListener("keydown", function (e) {
  if (e.key !== "Enter" && e.key !== " ") return;
  var card = e.target.closest(".card, .pcard");
  if (card && e.target === card) {
    e.preventDefault();
    openDetail(card.getAttribute("data-cat"), +card.getAttribute("data-idx"));
  }
});

/* Detail modal events */
$("detailClose").addEventListener("click", closeDetail);
$("detailOverlay").addEventListener("click", function (e) {
  if (e.target === this) closeDetail();
});
$("detailSizes").addEventListener("click", function (e) {
  var b = e.target.closest("[data-size]");
  if (!b || !detail) return;
  detail.size = +b.getAttribute("data-size");
  fillDetail();
});
$("qtyMinus").addEventListener("click", function () {
  if (detail && detail.qty > 1) { detail.qty--; fillDetail(); }
});
$("qtyPlus").addEventListener("click", function () {
  if (detail && detail.qty < 99) { detail.qty++; fillDetail(); }
});
$("detailAdd").addEventListener("click", function () {
  if (!detail) return;
  var d = detail;
  closeDetail();
  addToCart(d.catId, d.idx, d.size, d.qty);
});

/* Bill events */
$("cartFab").addEventListener("click", openCart);
$("coverCart").addEventListener("click", openCart);
$("cartClose").addEventListener("click", closeCart);
$("cartOverlay").addEventListener("click", function (e) {
  if (e.target === this) closeCart();
});
$("cartItems").addEventListener("click", function (e) {
  var inc = e.target.closest("[data-inc]"), dec = e.target.closest("[data-dec]");
  if (inc) setCartQty(inc.getAttribute("data-inc"), cart[inc.getAttribute("data-inc")] + 1);
  if (dec) setCartQty(dec.getAttribute("data-dec"), cart[dec.getAttribute("data-dec")] - 1);
});
$("clearCart").addEventListener("click", function () {
  cart = {};
  renderCart();
  renderMenu();
});
$("guestName").addEventListener("input", updateSendLink);
$("roomNo").addEventListener("input", updateSendLink);
document.addEventListener("keydown", function (e) {
  if (e.key === "Escape") { closeDetail(); closeCart(); }
});

/* Image fallback: if a photo fails to load, swap in the restaurant photo */
document.addEventListener("error", function (e) {
  var t = e.target;
  if (t && t.tagName === "IMG" && !t.getAttribute("data-fbk")) {
    t.setAttribute("data-fbk", "1");
    t.src = FOOD_IMAGES._fallback;
  }
}, true);

/* Init */
applySiteImages();
setLang("en");
if (location.hash.indexOf("#menu") === 0) {
  showMenu(location.hash.split("/")[1] || null);
} else if (location.hash === "#tv") {
  showTv();
}

/* ---------- Starfield background (Sinai sky at night) ----------
   110 twinkling, slowly drifting stars on a fixed canvas behind the
   card, with gentle mouse parallax. Reduced-motion: one static frame. */
(function () {
  var cv = document.querySelector("[data-stars]");
  if (!cv || !cv.getContext) return;
  var ctx = cv.getContext("2d");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var stars = [], mouse = { x: 0, y: 0 }, w = 0, h = 0, raf = 0;

  function size() {
    var r = cv.parentElement.getBoundingClientRect();
    w = cv.width = Math.max(50, Math.round(r.width));
    h = cv.height = Math.max(50, Math.round(r.height));
  }
  function seed() {
    stars = [];
    for (var i = 0; i < 110; i++) {
      stars.push({
        x: Math.random() * w, y: Math.random() * h,
        z: 0.25 + Math.random() * 0.95, ph: Math.random() * 7
      });
    }
  }
  function draw(t) {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#fff";
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i];
      if (!reduceMotion) {
        s.x -= s.z * 0.22;
        if (s.x < -4) { s.x = w + 4; s.y = Math.random() * h; }
        if (s.y > h) s.y = Math.random() * h;
      }
      var tw = reduceMotion ? 0.8
        : 0.4 + 0.6 * Math.abs(Math.sin((t || 0) * 0.0016 + s.ph));
      ctx.globalAlpha = tw;
      ctx.beginPath();
      ctx.arc(s.x + mouse.x * s.z * 16, s.y + mouse.y * s.z * 11, s.z * 1.9, 0, 7);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (!reduceMotion) raf = requestAnimationFrame(draw);
  }

  size();
  seed();
  if (window.ResizeObserver) {
    new ResizeObserver(function () { size(); if (reduceMotion) draw(0); })
      .observe(cv.parentElement);
  } else {
    window.addEventListener("resize", function () { size(); if (reduceMotion) draw(0); });
  }
  window.addEventListener("pointermove", function (e) {
    mouse.x = e.clientX / Math.max(1, window.innerWidth) - 0.5;
    mouse.y = e.clientY / Math.max(1, window.innerHeight) - 0.5;
  }, { passive: true });
  document.addEventListener("pointerleave", function () { mouse.x = 0; mouse.y = 0; });
  draw(0);
})();
