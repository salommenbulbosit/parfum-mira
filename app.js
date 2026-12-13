/* =========================================================
   ILOVA KODI. Ma’lumotlar data.js da (CONFIG, CATEGORIES, BRANDS, PRODUCTS).
   window.THEME = "winter" bo‘lsa — qishki matnlar (winter.html).
   ========================================================= */
const THEME = window.THEME || "default";
const THEMES = {
  default: { icon: "✦", eyebrow: "Atirlar do‘koni",    title: "O‘z atiringizni <em>toping</em>" },
  winter:  { icon: "❄", eyebrow: "Yangi yil · 2027",   title: "Atirlar <em>do‘koni</em>" },
  ramadan: { icon: "☾", eyebrow: "Ramazon muborak",    title: "Atirlar <em>do‘koni</em>" }
};
const TEXT = THEMES[THEME] || THEMES.default;

const tg = window.Telegram && window.Telegram.WebApp;
if (tg) {
  try {
    const bg = getComputedStyle(document.documentElement).getPropertyValue("--bg").trim() || "#f7f4ef";
    tg.ready(); tg.expand(); tg.setHeaderColor(bg); tg.setBackgroundColor(bg);
  } catch(e){}
}

const store = {
  get(k, d){ try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch(e){ return d; } },
  set(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }
};

const state = {
  tab: "home", gender: "all", query: "", brand: null, sort: null, list: null, lq: "",
  favs: store.get("favs", []),
  cart: store.get("cart", []),   // {id, ml, qty}
  sheet: null, sheetMl: null
};

const $ = s => document.querySelector(s);
const P = id => PRODUCTS.find(p => p.id === id);
const brandName = id => (BRANDS.find(b => b.id === id) || {}).name || id;
const fmt = n => CONFIG.currency + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
const minPrice = p => Math.min(...p.sizes.map(s => s.price));
const haptic = t => { try { tg && tg.HapticFeedback.impactOccurred(t || "light"); } catch(e){} };
const genderName = g => ({m:"Erkaklar uchun", w:"Ayollar uchun", u:"Uniseks"})[g];

function byGender(list){
  if (state.gender === "all") return list;
  return list.filter(p => p.gender === state.gender || p.gender === "u");
}
function sorted(list){
  const l = [...list];
  if (state.sort === "cheap") l.sort((a,b) => minPrice(a) - minPrice(b));
  else if (state.sort === "exp") l.sort((a,b) => minPrice(b) - minPrice(a));
  else l.sort((a,b) => (b.tags.includes("pop")) - (a.tags.includes("pop")));
  return l;
}

/* flakon rasmi: foto yoki chizilgan SVG */
let uid = 0;
function bottle(p){
  if (p.img) return `<img class="bt" src="${p.img}" alt="${p.name}" loading="lazy">`;
  const g = "g" + (++uid);
  const shapes = [
    `<rect x="46" y="8" width="28" height="30" rx="4" fill="${p.cap}"/><rect x="53" y="37" width="14" height="10" fill="#d8cfc2"/>
     <rect x="28" y="46" width="64" height="104" rx="10" fill="url(#${g})"/>`,
    `<rect x="47" y="12" width="26" height="28" rx="13" fill="${p.cap}"/><rect x="54" y="39" width="12" height="10" fill="#d8cfc2"/>
     <ellipse cx="60" cy="102" rx="42" ry="50" fill="url(#${g})"/>`,
    `<rect x="38" y="14" width="44" height="24" rx="3" fill="${p.cap}"/><rect x="53" y="37" width="14" height="8" fill="#d8cfc2"/>
     <rect x="20" y="44" width="80" height="104" rx="24" fill="url(#${g})"/>`
  ];
  return `<svg class="bt" viewBox="0 0 120 160" xmlns="http://www.w3.org/2000/svg">
    <defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${p.color}" stop-opacity=".78"/><stop offset=".55" stop-color="${p.color}"/><stop offset="1" stop-color="${p.color}" stop-opacity=".95"/>
    </linearGradient></defs>
    ${shapes[p.shape || 0]}
    <rect x="${p.shape ? 30 : 36}" y="62" width="9" height="60" rx="4.5" fill="#fff" opacity=".28"/>
    <rect x="44" y="92" width="32" height="20" rx="2" fill="#fff" opacity=".85"/>
    <text x="60" y="105" text-anchor="middle" font-size="6.4" font-family="Arial" font-weight="700" letter-spacing=".6" fill="#222">${brandName(p.brand).toUpperCase().slice(0,9)}</text>
  </svg>`;
}

const heartSvg = `<svg viewBox="0 0 24 24"><path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20z"/></svg>`;
const heartBtn = id => `<button class="heart ${state.favs.includes(id)?"on":""}" data-fav="${id}" aria-label="Sevimli">${heartSvg}</button>`;

const plusSvg = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 5v14M5 12h14"/></svg>`;
const checkSvg = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>`;
const searchSvg = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>`;
const matches = (p, q) => (p.name + " " + brandName(p.brand)).toLowerCase().includes(q.trim().toLowerCase());

function card(p, i = 0){
  const tag = p.tags.includes("new") ? `<span class="tag">Yangi</span>` : "";
  const from = p.sizes.length > 1 ? ` <small>dan</small>` : "";
  return `<div class="card" data-open="${p.id}" style="--i:${Math.min(i, 12)}">
    <div class="ph">${tag}${bottle(p)}${heartBtn(p.id)}<button class="qadd" data-quick="${p.id}" aria-label="Savatga qo‘shish">${plusSvg}</button></div>
    <div class="price">${fmt(minPrice(p))}${from}</div>
    <div class="nm">${p.name}</div><div class="br">${brandName(p.brand)}</div>
  </div>`;
}

/* ---------- sahifalar ---------- */
function viewHome(){
  const g = state.gender;
  const all = byGender(PRODUCTS);
  return `
  <header class="head">
    <div class="logo"><i>${TEXT.icon}</i>${CONFIG.storeName}</div>
    <label class="search">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
      <input id="q" type="search" placeholder="Atir yoki brend nomi" value="${state.query.replace(/"/g,"&quot;")}" autocomplete="off">
    </label>
    <div class="seg">
      <button data-gender="all" class="${g==="all"?"on":""}">Hammasi</button>
      <button data-gender="m" class="${g==="m"?"on":""}">Erkak</button>
      <button data-gender="w" class="${g==="w"?"on":""}">Ayol</button>
    </div>
  </header>
  <div id="results">${state.query ? resultsHtml() : homeSections(all)}</div>`;
}

function brandsHtml(){
  let k = 0;
  return CATEGORIES.map(c => {
    const list = BRANDS.filter(b => b.cat === c.id);
    if (!list.length) return "";
    return `<div class="catcol" style="--n:${list.length}"><div class="cat"><b>${c.name}</b><span>${c.sub}</span></div>
    <div class="row brands">${list.map(b => `
      <button class="brand" data-brand="${b.id}" style="--i:${k++}"><div class="b">${b.logo?`<img src="${b.logo}" alt="${b.name}">`:b.name}</div><span><b>${b.name}</b> · ${byGender(PRODUCTS.filter(p=>p.brand===b.id)).length} ta</span></button>`).join("")}
    </div></div>`;
  }).join("");
}

/* bosh sahifadagi banner: matn + avtomatik almashadigan flakonlar (slayder) */
const SLIDE_MS = 3500;                       // har necha ms da almashadi
let slide = 0, swiped = false;
function featured(){
  const ids = Array.isArray(CONFIG.featured) ? CONFIG.featured : [];
  const list = ids.map(P).filter(Boolean);
  return list.length ? list : PRODUCTS.filter(p => p.tags.includes("pop"));
}
function heroHtml(all){
  const feat = featured();
  if (slide >= feat.length) slide = 0;
  const f = feat[slide];
  return `<section class="hc">
    <div class="hc-t">
      <div class="eb">${TEXT.eyebrow}</div>
      <h1>${TEXT.title}</h1>
      <p>${all.length} ta atir · ${BRANDS.length} ta brend</p>
      <button class="hc-btn" data-list="all">Katalog <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>
    </div>
    ${f ? `<div class="hc-ph" id="hcs">
      ${feat.map((p,i) => `<button class="hs${i===slide?" on":""}" data-open="${p.id}" aria-label="${p.name}">${bottle(p)}</button>`).join("")}
      <div class="hc-cap"><b id="hsName">${f.name}</b><i id="hsPrice">${brandName(f.brand)} · ${fmt(minPrice(f))}</i></div>
      ${feat.length > 1 ? `<div class="hdots">${feat.map((_,i) => `<button data-slide="${i}" class="${i===slide?"on":""}" aria-label="${i+1}-slayd"></button>`).join("")}</div>` : ""}
    </div>` : ""}
  </section>`;
}
function goSlide(n){
  const box = $("#hcs"); if (!box) return;
  const slides = box.querySelectorAll(".hs"), feat = featured();
  if (slides.length < 2) return;
  const prev = slide;
  slide = (n + slides.length) % slides.length;
  if (slide === prev) return;
  slides.forEach((s,i) => { s.classList.toggle("on", i === slide); s.classList.toggle("out", i === prev); });
  box.querySelectorAll("[data-slide]").forEach((d,i) => d.classList.toggle("on", i === slide));
  const p = feat[slide], cap = box.querySelector(".hc-cap");
  cap.classList.remove("swap"); void cap.offsetWidth; cap.classList.add("swap");
  $("#hsName").textContent = p.name;
  $("#hsPrice").textContent = `${brandName(p.brand)} · ${fmt(minPrice(p))}`;
}
/* avtomatik almashish: sichqoncha ustida bo‘lsa yoki sahifa yashirin bo‘lsa — kutadi */
setInterval(() => {
  if (document.hidden || state.sheet || document.querySelector("#hcs:hover")) return;
  goSlide(slide + 1);
}, SLIDE_MS);
/* telefonda barmoq bilan surish */
let sx = null;
document.addEventListener("touchstart", e => { sx = e.target.closest("#hcs") ? e.touches[0].clientX : null; }, { passive: true });
document.addEventListener("touchend", e => {
  if (sx === null) return;
  const dx = e.changedTouches[0].clientX - sx; sx = null;
  if (Math.abs(dx) > 40){ swiped = true; setTimeout(() => swiped = false, 350); goSlide(slide + (dx < 0 ? 1 : -1)); }
});

function homeSections(all){
  const pop = all.filter(p => p.tags.includes("pop"));
  const fresh = all.filter(p => p.tags.includes("new"));
  return `
  ${heroHtml(all)}
  <div class="sec"><h2>Brendlar</h2><button data-list="all">Barchasi</button></div>
  <div class="cats">${brandsHtml()}</div>
  ${pop.length ? `<div class="sec"><h2>Ommabop</h2><button data-list="pop">Barchasi</button></div>
  <div class="row">${pop.map(card).join("")}</div>` : ""}
  ${fresh.length ? `<div class="sec"><h2>Yangi kelganlar</h2><button data-list="new">Barchasi</button></div>
  <div class="row">${fresh.map(card).join("")}</div>` : ""}
  <div class="sec"><h2>Barcha atirlar</h2><button data-list="all">${all.length} ta</button></div>
  <div class="grid">${sorted(all).map(card).join("")}</div>`;
}

function resultsHtml(){
  const q = state.query.trim().toLowerCase();
  const found = byGender(PRODUCTS).filter(p => matches(p, q));
  if (!found.length) return `<div class="empty"><div class="ic">🔍</div><h3>Hech narsa topilmadi</h3><p>Boshqa nom bilan qidirib ko‘ring</p></div>`;
  return `<div class="sec"><h2>Natijalar</h2><button>${found.length} ta</button></div><div class="grid">${found.map(card).join("")}</div>`;
}

/* brend / ro‘yxat sahifasi: ichida qidiruv + narx bo‘yicha saralash */
function listBase(){
  if (state.brand) return { list: PRODUCTS.filter(p => p.brand === state.brand), title: brandName(state.brand) };
  if (state.list === "pop") return { list: PRODUCTS.filter(p => p.tags.includes("pop")), title: "Ommabop" };
  if (state.list === "new") return { list: PRODUCTS.filter(p => p.tags.includes("new")), title: "Yangi kelganlar" };
  return { list: PRODUCTS, title: "Barcha atirlar" };
}
function listResults(){
  const list = sorted(byGender(listBase().list)).filter(p => matches(p, state.lq));
  if (!list.length) return state.lq
    ? `<div class="empty"><div class="ic">🔍</div><h3>Topilmadi</h3><p>«${state.lq.replace(/</g,"&lt;")}» bo‘yicha hech narsa yo‘q</p></div>`
    : `<div class="empty"><div class="ic">🫙</div><h3>Hozircha yo‘q</h3><p>Bu bo‘limda mahsulot yo‘q</p></div>`;
  return `<div class="cnt">${list.length} ta atir</div><div class="grid">${list.map(card).join("")}</div>`;
}
function viewList(){
  const { list, title } = listBase();
  const b = state.brand && BRANDS.find(x => x.id === state.brand);
  const cat = b && CATEGORIES.find(c => c.id === b.cat);
  const s = state.sort;
  return `
  <div class="bar"><button class="circle" data-back aria-label="Orqaga"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="m15 5-7 7 7 7"/></svg></button><h1>${title}</h1><span style="width:40px"></span></div>
  ${b ? `<div class="bhead">
    <div class="b">${b.logo ? `<img src="${b.logo}" alt="${b.name}">` : b.name}</div>
    <div class="bt-t">${cat ? `<div class="eb">${cat.name}</div>` : ""}<h2>${b.name}</h2><p>${byGender(list).length} ta atir</p></div>
  </div>` : ""}
  <div class="tools">
    <label class="search">${searchSvg}<input id="lq" type="search" placeholder="${b ? b.name + " ichida qidirish" : "Shu bo‘limda qidirish"}" value="${state.lq.replace(/"/g,"&quot;")}" autocomplete="off"></label>
    <div class="sort" role="group" aria-label="Narx bo‘yicha saralash">
      <button data-sort="cheap" class="${s==="cheap"?"on":""}">Arzonroq</button>
      <button data-sort="exp" class="${s==="exp"?"on":""}">Qimmatroq</button>
    </div>
  </div>
  <div id="lres">${listResults()}</div>`;
}

function viewFavs(){
  const list = state.favs.map(P).filter(Boolean);
  return `<div class="pagetitle"><h1>Sevimlilar</h1><span>${list.length} ta</span></div>
  ${list.length ? `<div class="grid" style="margin-top:14px">${list.map(card).join("")}</div>` :
  `<div class="empty"><div class="ic">${heartSvg.replace("<svg","<svg width='30' height='30' fill='none' stroke='currentColor' stroke-width='2'")}</div><h3>Hozircha bo‘sh</h3><p>Yoqqan atirni yurakcha bilan saqlang —<br>keyin shu yerdan topasiz</p><button class="btn" data-tab="home">Katalogga o‘tish</button></div>`}`;
}

function cartTotal(){ return state.cart.reduce((s,c) => { const p=P(c.id); const sz=p&&p.sizes.find(x=>x.ml===c.ml); return s + (sz ? sz.price*c.qty : 0); }, 0); }
function cartCount(){ return state.cart.reduce((s,c) => s + (P(c.id) ? c.qty : 0), 0); }

function viewCart(){
  const items = state.cart.filter(c => P(c.id));
  if (!items.length) return `<div class="pagetitle"><h1>Savat</h1></div>
    <div class="empty"><div class="ic">🛍️</div><h3>Savat bo‘sh</h3><p>Katalogdan atir tanlang</p><button class="btn" data-tab="home">Katalogga o‘tish</button></div>`;
  return `<div class="pagetitle"><h1>Savat</h1><span>${cartCount()} ta</span></div><div style="height:12px"></div>
  ${state.cart.map((c,i) => { const p=P(c.id); if (!p) return ""; const sz=p.sizes.find(x=>x.ml===c.ml) || p.sizes[0];
    return `<div class="ci"><div class="mini" data-open="${p.id}">${bottle(p)}</div>
      <div class="info"><b>${p.name}</b><span>${brandName(p.brand)} · ${c.ml} ml</span><div class="p">${fmt(sz.price*c.qty)}</div></div>
      <div class="qty"><button data-qty="${i}" data-d="-1" aria-label="Kamaytirish">−</button><b>${c.qty}</b><button data-qty="${i}" data-d="1" aria-label="Ko‘paytirish">+</button></div></div>`; }).join("")}
  <div class="total">
    <div class="l"><span>Mahsulotlar</span><span>${cartCount()} ta</span></div>
    <div class="l"><span>Yetkazib berish</span><span>Sotuvchi bilan kelishiladi</span></div>
    <div class="l big"><span>Jami</span><span>${fmt(cartTotal())}</span></div>
    <button class="btn full" data-order>Buyurtma berish</button>
    <p class="note">Tugmani bossangiz, buyurtma matni sotuvchiga Telegram orqali yuboriladi.<br>U siz bilan bog‘lanib, to‘lov va yetkazishni kelishadi.</p>
  </div>`;
}

function viewInfo(){
  return `<div class="pagetitle"><h1>Ma’lumot</h1></div><div style="height:14px"></div>
  <div class="box"><h3>Qanday buyurtma beriladi?</h3><ol class="steps">
    <li>Katalogdan atirni tanlang, hajmini belgilang.</li>
    <li>«Savatga qo‘shish» tugmasini bosing.</li>
    <li>Savatda «Buyurtma berish»ni bosing — buyurtma sotuvchiga boradi.</li>
    <li>Sotuvchi sizga yozib, to‘lov va yetkazishni kelishadi.</li>
  </ol></div>
  <div class="box">
    <a class="lnk" href="https://t.me/${CONFIG.sellerUsername}" data-tg>Sotuvchiga yozish <span>@${CONFIG.sellerUsername}</span></a>
  </div>
  ${CONFIG.themeSwitcher ? `<div class="box"><h3>Dizayn</h3><div class="themes">
    ${[["default","Oddiy","index.html"],["winter","❄ Yangi yil","winter.html"],["ramadan","☾ Ramazon","ramadan.html"]]
      .map(([id,n,href]) => `<a href="${href}" class="${THEME===id?"on":""}">${n}</a>`).join("")}
  </div></div>` : ""}
  <p class="foot">${CONFIG.storeName} · beta versiya</p>`;
}

/* ---------- mahsulot oynasi ---------- */
function openSheet(id){
  const p = P(id); if (!p) return;
  state.sheet = id; state.sheetMl = p.sizes[0].ml;
  renderSheet(); $("#sheet").classList.add("open"); document.body.classList.add("lock"); haptic(); syncBack();
}
function closeSheet(){ $("#sheet").classList.remove("open"); document.body.classList.remove("lock"); state.sheet = null; syncBack(); }
function renderSheet(){
  const p = P(state.sheet); const sz = p.sizes.find(s => s.ml === state.sheetMl) || p.sizes[0];
  state.sheetMl = sz.ml;
  $("#sheetIn").innerHTML = `<div class="grab"></div>
  <button class="x" data-close aria-label="Yopish"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
  <div class="hero">${bottle(p)}${heartBtn(p.id)}</div>
  <div class="pd">
    <div class="br">${brandName(p.brand)}</div><h2>${p.name}</h2>
    <div class="lbl">${genderName(p.gender)}${p.type?" · "+p.type:""}${p.notes.length?" · Notalar":""}</div>
    <div class="chips">${p.notes.map(n => `<span>${n}</span>`).join("")}</div>
    <div class="lbl">Hajm</div>
    <div class="sizes">${p.sizes.map(s => `<button data-size="${s.ml}" class="${s.ml===state.sheetMl?"on":""}"><b>${s.ml} ml</b><span>${s.ml<=10?"Raspiv":"Original flakon"}</span></button>`).join("")}</div>
    <div class="buy"><div class="pr"><small>Narxi</small><b>${fmt(sz.price)}</b></div>
      <button class="btn" data-add>Savatga qo‘shish</button></div>
  </div>`;
}

/* ---------- render ---------- */
function render(){
  let html;
  if (state.tab === "home") html = (state.brand || state.list) ? viewList() : viewHome();
  else if (state.tab === "favs") html = viewFavs();
  else if (state.tab === "cart") html = viewCart();
  else html = viewInfo();
  const view = $("#view");
  view.innerHTML = html;
  view.classList.remove("enter"); void view.offsetWidth; view.classList.add("enter");
  document.querySelectorAll(".tabbar [data-tab]").forEach(b => b.classList.toggle("on", b.dataset.tab === state.tab));
  updateBadges(); syncBack();
}
function updateBadges(){
  const f = $("#bFav"), c = $("#bCart");
  f.textContent = state.favs.length; f.classList.toggle("show", state.favs.length > 0);
  c.textContent = cartCount(); c.classList.toggle("show", cartCount() > 0);
}
function toast(t){ const el = $("#toast"); el.textContent = t; el.classList.add("show"); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove("show"), 1800); }

/* Telegram "Orqaga" tugmasi */
function goBack(){
  if (state.sheet) return closeSheet();
  if (state.brand || state.list){ openList(null, null); }
}
/* ro‘yxatga kirish/chiqish — qidiruv va saralash har safar tozalanadi */
function openList(brand, list){
  state.brand = brand; state.list = list; state.lq = ""; state.sort = null;
  render(); window.scrollTo(0,0);
}
function syncBack(){
  if (!tg || !tg.BackButton) return;
  try { (state.sheet || state.brand || state.list) ? tg.BackButton.show() : tg.BackButton.hide(); } catch(e){}
}
if (tg && tg.BackButton) tg.BackButton.onClick(goBack);

/* ---------- buyurtma ---------- */
function sendOrder(){
  const items = state.cart.filter(c => P(c.id));
  if (!items.length) return;
  const lines = items.map((c,i) => { const p=P(c.id); const sz=p.sizes.find(x=>x.ml===c.ml) || p.sizes[0];
    return `${i+1}) ${brandName(p.brand)} ${p.name} — ${c.ml} ml × ${c.qty} = ${fmt(sz.price*c.qty)}`; });
  const msg = `Assalomu alaykum! Buyurtma bermoqchiman:\n\n${lines.join("\n")}\n\nJami: ${fmt(cartTotal())}`;
  try { navigator.clipboard && navigator.clipboard.writeText(msg); } catch(e){}
  const url = `https://t.me/${CONFIG.sellerUsername}?text=${encodeURIComponent(msg)}`;
  haptic("medium");
  if (tg && tg.openTelegramLink) tg.openTelegramLink(url); else window.open(url, "_blank");
  toast("Buyurtma matni tayyor ✓");
}

/* ---------- hodisalar ---------- */
document.addEventListener("click", e => {
  const t = e.target;
  const fav = t.closest("[data-fav]");
  if (fav){
    e.stopPropagation();
    const id = fav.dataset.fav, i = state.favs.indexOf(id);
    i >= 0 ? state.favs.splice(i,1) : state.favs.push(id);
    store.set("favs", state.favs); haptic();
    document.querySelectorAll(`[data-fav="${id}"]`).forEach(b => b.classList.toggle("on", state.favs.includes(id)));
    updateBadges();
    if (state.tab === "favs" && !state.sheet) render();
    return;
  }
  const dot = t.closest("[data-slide]");
  if (dot){ goSlide(+dot.dataset.slide); return; }
  if (swiped && t.closest("#hcs")) return;     // surish bosish deb hisoblanmasin
  const quick = t.closest("[data-quick]");
  if (quick){
    e.stopPropagation();
    const p = P(quick.dataset.quick), ml = p.sizes[0].ml;
    const ex = state.cart.find(c => c.id === p.id && c.ml === ml);
    ex ? ex.qty++ : state.cart.push({ id: p.id, ml, qty: 1 });
    store.set("cart", state.cart); haptic("medium"); updateBadges(); toast(`${p.name} savatda ✓`);
    quick.classList.add("done"); quick.innerHTML = checkSvg;
    setTimeout(() => { quick.classList.remove("done"); quick.innerHTML = plusSvg; }, 1400);
    return;
  }
  if (t.closest("[data-close]")) return closeSheet();
  const tab = t.closest("[data-tab]");
  if (tab){ state.tab = tab.dataset.tab; closeSheet(); openList(null, null); return; }
  const gen = t.closest("[data-gender]");
  if (gen){ state.gender = gen.dataset.gender; haptic(); render(); return; }
  const br = t.closest("[data-brand]");
  if (br) return openList(br.dataset.brand, null);
  const ls = t.closest("[data-list]");
  if (ls) return openList(null, ls.dataset.list);
  const so = t.closest("[data-sort]");
  if (so){
    state.sort = state.sort === so.dataset.sort ? null : so.dataset.sort;   // qayta bossa — o‘chadi
    document.querySelectorAll("[data-sort]").forEach(b => b.classList.toggle("on", b.dataset.sort === state.sort));
    haptic(); $("#lres").innerHTML = listResults(); return;
  }
  if (t.closest("[data-back]")) return goBack();
  const op = t.closest("[data-open]");
  if (op) return openSheet(op.dataset.open);
  const sz = t.closest("[data-size]");
  if (sz){ state.sheetMl = +sz.dataset.size; haptic(); renderSheet(); return; }
  if (t.closest("[data-add]")){
    const ex = state.cart.find(c => c.id === state.sheet && c.ml === state.sheetMl);
    ex ? ex.qty++ : state.cart.push({ id: state.sheet, ml: state.sheetMl, qty: 1 });
    store.set("cart", state.cart); haptic("medium"); updateBadges(); toast("Savatga qo‘shildi ✓"); closeSheet();
    if (state.tab === "cart") render();
    return;
  }
  const q = t.closest("[data-qty]");
  if (q){
    const i = +q.dataset.qty; state.cart[i].qty += +q.dataset.d;
    if (state.cart[i].qty <= 0) state.cart.splice(i,1);
    store.set("cart", state.cart); haptic(); render(); return;
  }
  if (t.closest("[data-order]")) return sendOrder();
  const lnk = t.closest("[data-tg]");
  if (lnk && tg && tg.openTelegramLink){ e.preventDefault(); tg.openTelegramLink(lnk.href); }
});

document.addEventListener("keydown", e => { if (e.key === "Escape" && state.sheet) closeSheet(); });

document.addEventListener("input", e => {
  if (e.target.id === "q"){ state.query = e.target.value; $("#results").innerHTML = state.query ? resultsHtml() : homeSections(byGender(PRODUCTS)); }
  if (e.target.id === "lq"){ state.lq = e.target.value; $("#lres").innerHTML = listResults(); }
});

/* ---------- Google Jadvaldan narxlar ----------
   Jadval ustunlari: id | brend | nomi | hajm_ml | narx | bor
   - bir atirning bir nechta hajmi bo‘lsa — har biri alohida qator (masalan 100 ml va 10 ml raspiv)
   - bor = "yo‘q" bo‘lsa — shu hajm ko‘rinmaydi; atirning hamma hajmi yo‘q bo‘lsa — atir yashiriladi
   - jadvalda yo‘q atirlar data.js dagi narx bilan qoladi */
function parseCSV(text){
  const rows = []; let row = [], cur = "", q = false;
  for (let i = 0; i < text.length; i++){
    const ch = text[i];
    if (q){ if (ch === '"'){ if (text[i+1] === '"'){ cur += '"'; i++; } else q = false; } else cur += ch; }
    else if (ch === '"') q = true;
    else if (ch === ","){ row.push(cur); cur = ""; }
    else if (ch === "\n"){ row.push(cur); rows.push(row); row = []; cur = ""; }
    else if (ch !== "\r") cur += ch;
  }
  if (cur || row.length){ row.push(cur); rows.push(row); }
  return rows;
}
const num = s => { const n = parseFloat(String(s || "").replace(/[^\d.,]/g, "").replace(",", ".")); return isFinite(n) ? n : null; };

function applySheet(text){
  const rows = parseCSV(text).filter(r => r.some(c => c.trim()));
  if (rows.length < 2) return 0;
  const h = rows[0].map(x => x.trim().toLowerCase());
  const col = name => h.findIndex(x => x.startsWith(name));
  const iId = col("id"), iMl = col("hajm"), iPr = col("narx"), iOk = col("bor");
  if (iId < 0 || iPr < 0) return 0;
  const by = {};
  for (const r of rows.slice(1)){
    const id = (r[iId] || "").trim(); if (!id) continue;
    const off = iOk >= 0 && /^(yo|no|нет)/i.test((r[iOk] || "").trim());
    (by[id] = by[id] || []).push({ ml: iMl >= 0 ? num(r[iMl]) : null, price: num(r[iPr]), off });
  }
  let n = 0;
  for (const p of PRODUCTS){
    const list = by[p.id]; if (!list) continue;
    const base = p.sizes[0] ? p.sizes[0].ml : 100;
    p.sizes = list.filter(x => !x.off && x.price !== null).map(x => ({ ml: x.ml || base, price: x.price }));
    n++;
  }
  for (let i = PRODUCTS.length - 1; i >= 0; i--) if (!PRODUCTS[i].sizes.length) PRODUCTS.splice(i, 1);
  return n;
}

async function loadSheet(){
  if (!CONFIG.priceSheet) return;
  try {
    const url = CONFIG.priceSheet + (CONFIG.priceSheet.includes("?") ? "&" : "?") + "t=" + Date.now();
    const r = await fetch(url, { cache: "no-store" });
    if (!r.ok) throw new Error(r.status);
    if (applySheet(await r.text())){
      if (document.activeElement && document.activeElement.id === "q") $("#results").innerHTML = state.query ? resultsHtml() : homeSections(byGender(PRODUCTS));
      else render();
      if (state.sheet) P(state.sheet) ? renderSheet() : closeSheet();
    }
  } catch(e){ console.warn("Narxlar jadvali yuklanmadi — data.js narxlari ishlatiladi", e); }
}

render();
loadSheet();
