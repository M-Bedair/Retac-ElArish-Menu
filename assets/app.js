/* ============================================================
   RETAC El Arish — app.js (logic)
   Sections: 1) State & helpers  2) Language  3) Menu render
   4) Tabs / search / view mode  5) Item detail modal
   6) TV channel list  7) Navigation & events
   Browse-only menu: items show prices, there is no ordering.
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
var detail = null;               // {catId, idx, size}
var tvQuery = "";
var tvCat = "all";               // TV category filter ("all" = every category)

function $(id) { return document.getElementById(id); }
function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
function money(n) { return n.toFixed(2) + " " + STR[lang].currency; }
/* One shared image source for every view mode (photo / list / grid),
   the detail modal: the photos are embedded as data
   URIs in images-1..8.js (FOOD_IMAGES), so item images need no external
   request and cannot break in any browser or exported copy. */
function imgSrc(itemOrKey) {
  /* Supabase image_url (item[7]) overrides the embedded photo. */
  if (Array.isArray(itemOrKey)) {
    if (itemOrKey[7]) return itemOrKey[7];
    return FOOD_IMAGES[itemOrKey[5]] || FOOD_IMAGES._fallback;
  }
  return FOOD_IMAGES[itemOrKey] || FOOD_IMAGES._fallback;
}

/* Logo + restaurant photo are embedded in images-8.js (SITE_IMAGES);
   copy them into the static <img data-site-img="..."> tags. */
function applySiteImages() {
  if (typeof SITE_IMAGES === "undefined") return;
  /* Line-drawing panorama behind the card (styles.css body::before) */
  if (SITE_IMAGES.bg) {
    document.documentElement.style.setProperty("--bg-img", 'url("' + SITE_IMAGES.bg + '")');
  }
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
  if (detail) fillDetail();
}

/* ---------- 3) Menu render ---------- */
function sizeLabel(item, s) {
  /* Labels saved in Supabase (item[8]) win; static fallback keeps the
     original rule: pizza sizes are M/L, everything else S/L. */
  var labels = item[8];
  if (labels && labels[s] && labels[s][lang]) return labels[s][lang];
  if (s === 1) return STR[lang].large;
  return /Pizza/.test(item[0]) ? STR[lang].medium : STR[lang].small;
}
function pricePill(item) {
  var cur = STR[lang].currency;
  if (Array.isArray(item[1])) {
    return '<span class="price-pill sized"><span class="pr"><span class="sz">' + sizeLabel(item, 0) + "</span>" + item[1][0] + " " + cur + "</span>" +
           '<span class="pr"><span class="sz">' + sizeLabel(item, 1) + "</span>" + item[1][1] + " " + cur + "</span></span>";
  }
  return '<span class="price-pill">' + item[1] + " " + cur + "</span>";
}
function badgeHtml(item) {
  return "";
  return '<span class="badge ' + item[6] + '">' + STR[lang].badges[item[6]] + "</span>";
}

function cardHtml(cat, item, idx) {
  if (viewMode === "photo") {
    return '<article class="pcard" data-cat="' + cat.id + '" data-idx="' + idx + '" tabindex="0" role="button" aria-label="' + esc(itemName(item)) + '">' +
      '<div class="pc-photo"><img src="' + imgSrc(item) + '" alt="' + esc(itemName(item)) + '">' +
        (item[6] ? '<div class="badges pc-badges">' + badgeHtml(item) + "</div>" : "") +
        '<div class="pc-bar"><span class="pc-name">' + esc(itemName(item)) + "</span>" + pricePill(item) + "</div>" +
      "</div>" +
      '<div class="pc-under"><p class="pc-desc">' + esc(itemDesc(item)) + "</p></div>" +
      "</article>";
  }
  return '<article class="card" data-cat="' + cat.id + '" data-idx="' + idx + '" tabindex="0" role="button" aria-label="' + esc(itemName(item)) + '">' +
    '<div class="ph"><img src="' + imgSrc(item) + '" alt="' + esc(itemName(item)) + '"></div>' +
    '<div class="body">' +
      (item[6] ? '<div class="badges">' + badgeHtml(item) + "</div>" : "") +
      '<div class="name">' + esc(itemName(item)) + "</div>" +
      '<div class="desc">' + esc(itemDesc(item)) + "</div>" +
      '<div class="foot">' + pricePill(item) + "</div>" +
    "</div></article>";
}

function catHeadHtml(cat) {
  return '<div class="cat-head"><h3>' + esc(cat[lang]) + '</h3>' +
    '<span class="count">(' + cat.items.length + ")</span>" +
    "</div>";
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
  detail = { catId: catId, idx: idx, size: 0 };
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
  $("detailImg").src = imgSrc(item);
  $("detailImg").alt = itemName(item);
  $("detailBadges").innerHTML = badgeHtml(item);
  $("detailName").textContent = itemName(item);
  $("detailDesc").textContent = itemDesc(item);
  var sized = Array.isArray(item[1]);
  $("detailSizeWrap").hidden = !sized;
  if (sized) {
    $("detailSizes").innerHTML = [0, 1].map(function (s) {
      return '<button type="button" class="size-btn' + (detail.size === s ? " active" : "") +
        '" data-size="' + s + '"><span>' + sizeLabel(item, s) +
        '</span><span class="p">' + item[1][s] + " " + STR[lang].currency + "</span></button>";
    }).join("");
  }
  $("detailPrice").textContent = money(unitPrice(item, detail.size));
}

/* ---------- 6) TV channel list ---------- */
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
        '<span class="tv-names"><span class="tv-name">' + esc(lang === "ar" ? ch[2] : ch[1]) + "</span>" + '</span></div>';
    });
    if (!rows) return;
    html += '<section class="tv-cat"><div class="cat-head"><h3>' + esc(cat[lang]) + "</h3>" +
      '<span class="count">(' + cat.items.length + ")</span>" +
      "</div>" +
      '<div class="tv-rows">' + rows + "</div></section>";
  });
  $("tvList").innerHTML = '<div class="page-in">' + html + "</div>";
  $("tvEmpty").hidden = shown > 0;
  $("clearTvSearch").hidden = !tvQuery;
}
function showTv() {
  document.body.classList.remove("view-home");
  $("homeView").hidden = true;
  $("menuView").hidden = true;
  $("tvView").hidden = false;
  renderTvTabs();
  renderTv();
  window.scrollTo(0, 0);
  history.replaceState(null, "", "#tv");
}

/* ---------- 7) Navigation & events ---------- */
function showMenu(catId) {
  document.body.classList.remove("view-home");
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
  document.body.classList.add("view-home");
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

/* Card tap -> item detail (browse only, no ordering) */
$("menuList").addEventListener("click", function (e) {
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

document.addEventListener("keydown", function (e) {
  if (e.key === "Escape") closeDetail();
});

/* Image fallback: if a photo fails to load, swap in the restaurant photo */
document.addEventListener("error", function (e) {
  var t = e.target;
  if (t && t.tagName === "IMG" && !t.getAttribute("data-fbk")) {
    t.setAttribute("data-fbk", "1");
    t.src = FOOD_IMAGES._fallback;
  }
}, true);


/* ---------- 8) Supabase menu data (with static fallback) ----------
   The static MENU in data.js renders immediately. If Supabase is
   configured and returns categories + items, it replaces MENU and
   re-renders in place. Any failure/empty result keeps the static
   menu, so guests always see a working menu. */
function supabaseMenuReady() {
  var c = window.SUPABASE_CONFIG;
  return !!(c && c.url && c.anonKey && c.url.indexOf("__") !== 0 && c.anonKey.indexOf("__") !== 0);
}
function fmtPrice(v) { return Number(v).toFixed(2); }
function toMenuItem(row) {
  var price = (row.price_size1 != null && row.price_size2 != null)
    ? [fmtPrice(row.price_size1), fmtPrice(row.price_size2)]
    : fmtPrice(row.price_single != null ? row.price_single : row.price_size1);
  var labels = [
    { en: row.size1_label_en || "", ar: row.size1_label_ar || "" },
    { en: row.size2_label_en || "", ar: row.size2_label_ar || "" }
  ];
  return [row.name_en || "", price, row.name_ar || "", row.desc_en || "",
          row.desc_ar || "", row.image_key || "", row.badge || undefined,
          row.image_url || "", labels];
}
function loadSupabaseMenu() {
  if (!supabaseMenuReady() || typeof fetch !== "function") return;
  var c = window.SUPABASE_CONFIG;
  var headers = { apikey: c.anonKey, Authorization: "Bearer " + c.anonKey };
  var ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
  var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 5000) : null;
  var opts = { headers: headers };
  if (ctrl) opts.signal = ctrl.signal;
  var catUrl = c.url + "/rest/v1/menu_categories?select=*&is_visible=eq.true&order=sort_order.asc";
  var itemUrl = c.url + "/rest/v1/menu_items?select=*&is_visible=eq.true&order=sort_order.asc";
  Promise.all([
    fetch(catUrl, opts).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }),
    fetch(itemUrl, opts).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
  ]).then(function (res) {
    var cats = res[0], items = res[1];
    if (!Array.isArray(cats) || !Array.isArray(items) || !cats.length || !items.length) return;
    var byCat = {};
    items.forEach(function (row) {
      (byCat[row.category_id] = byCat[row.category_id] || []).push(toMenuItem(row));
    });
    var next = cats.filter(function (cat) { return byCat[cat.id] && byCat[cat.id].length; })
      .map(function (cat) {
        return { id: cat.id, ar: cat.name_ar, en: cat.name_en,
                 noteAr: cat.note_ar || undefined, noteEn: cat.note_en || undefined,
                 items: byCat[cat.id] };
      });
    if (!next.length) return;
    MENU = next;
    if (!findCat(currentCat)) currentCat = MENU[0].id;
    if (!findCat(beforeSearch.catId)) beforeSearch.catId = MENU[0].id;
    renderTabs();
    renderMenu();
  }).catch(function () { /* static MENU stays — fallback */ })
    .then(function () { if (timer) clearTimeout(timer); });
}

/* Init */
applySiteImages();
setLang("en");
loadSupabaseMenu();
if (location.hash.indexOf("#menu") === 0) {
  showMenu(location.hash.split("/")[1] || null);
} else if (location.hash === "#tv") {
  showTv();
}

