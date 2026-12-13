/* =========================================================
   MA’LUMOTLAR — do‘kon, brendlar, atirlar.
   Yangi atir qo‘shish uchun faqat shu faylni o‘zgartiring.
   ========================================================= */
const CONFIG = {
  storeName: "PARFUM MIRA",           // do‘kon nomi (logo)
  sellerUsername: "Xaydarova_bonu",   // sotuvchining Telegram username (@ belgisisiz)
  currency: "$",
  // Google Jadval (CSV) havolasi — narxlarni sotuvchi o‘zi o‘zgartiradi.
  // Bo‘sh bo‘lsa — narxlar shu fayldan olinadi. Qanday ulash: HOSTING.md
  priceSheet: "",
  // Ma’lumot sahifasida 3 ta dizaynni almashtirish tugmalari (demo uchun)
  themeSwitcher: true,
  // Bosh sahifa bannerida avtomatik almashadigan atirlar (id lar). Bo‘sh bo‘lsa — "Ommabop"lar.
  featured: ["lemale-elixir", "creed-aventus", "rayhaan-azul", "swy-intensely", "creed-smw", "lemale-blue"]
};

// Brend kategoriyalari (Brendlar bo‘limida shu tartibda chiqadi)
const CATEGORIES = [
  { id: "lux",   name: "Lux",   sub: "Mashhur moda uylari" },
  { id: "niche", name: "Niche", sub: "Selektiv parfyumeriya" },
  { id: "arab",  name: "Arab",  sub: "Sharq atirlari" }
];

// cat: lux | niche | arab
const BRANDS = [
  { id: "jpg",     name: "Jean Paul Gaultier", cat: "lux",   logo: "images/brands/jpg.png" },
  { id: "armani",  name: "Emporio Armani",     cat: "lux",   logo: "images/brands/armani.png" },
  { id: "creed",   name: "Creed",              cat: "niche", logo: "images/brands/creed.png" },
  { id: "rayhaan", name: "Rayhaan",            cat: "arab",  logo: "images/brands/rayhaan.png" }
];

// gender: m = erkaklar, w = ayollar, u = uniseks
// tags: "pop" = Ommabop, "new" = Yangi
// img: rasm fayli (images/ papkada). Rasm bo‘lmasa — chizilgan flakon chiqadi (color, cap, shape)
// notes: bo‘sh qoldirsa ham bo‘ladi
const PRODUCTS = [
  { id:"creed-aventus", brand:"creed", name:"Aventus", type:"EDP", gender:"m", img:"images/creed-aventus.jpg", color:"#111", cap:"#111", tags:["pop"],
    notes:["Ananas","Bergamot","Qayin","Mushk"], sizes:[{ml:100,price:320}] },
  { id:"creed-smw", brand:"creed", name:"Silver Mountain Water", type:"EDP", gender:"u", img:"images/creed-smw.jpg", color:"#eee", cap:"#ccc", tags:["pop"],
    notes:["Bergamot","Yashil choy","Qora smorodina","Mushk"], sizes:[{ml:100,price:270}] },
  { id:"creed-delphinus", brand:"creed", name:"Delphinus", type:"EDP", gender:"u", img:"images/creed-delphinus.jpg", color:"#e8742c", cap:"#d9b55a", tags:["new"],
    notes:[], sizes:[{ml:100,price:250}] },
  { id:"creed-wild-vetiver", brand:"creed", name:"Wild Vetiver", type:"EDP", gender:"u", img:"images/creed-wild-vetiver.jpg", color:"#5aa83a", cap:"#d9b55a", tags:["new"],
    notes:[], sizes:[{ml:100,price:370}] },
  { id:"lemale-parfum", brand:"jpg", name:"Le Male Le Parfum", type:"EDP", gender:"m", img:"images/lemale-parfum.jpg", color:"#151515", cap:"#c9a35b", tags:["pop"],
    notes:["Kardamon","Iris","Lavanda","Vanil"], sizes:[{ml:125,price:105}] },
  { id:"lemale-elixir", brand:"jpg", name:"Le Male Elixir", type:"Parfum", gender:"m", img:"images/lemale-elixir.jpg", color:"#b8862b", cap:"#c9a35b", tags:["pop","new"],
    notes:["Lavanda","Yalpiz","Asal","Tamaki","Tonka"], sizes:[{ml:125,price:115}] },
  { id:"lemale-blue", brand:"jpg", name:"Le Male In Blue", type:"EDP", gender:"m", img:"images/lemale-blue.jpg", color:"#1c4f86", cap:"#cfcfcf", tags:["new"],
    notes:[], sizes:[{ml:125,price:115}] },
  { id:"swy-intensely", brand:"armani", name:"Stronger With You Intensely", type:"EDP", gender:"m", img:"images/swy-intensely.jpg", color:"#3a2418", cap:"#1a1a1a", shape:2, tags:["pop"],
    notes:["Pushti qalampir","Toffee","Doljin","Vanil","Amber"], sizes:[{ml:100,price:85}] },
  { id:"rayhaan-azul", brand:"rayhaan", name:"Azul", type:"EDP", gender:"m", img:"images/rayhaan-azul.jpg", color:"#3b8fc0", cap:"#eeeeee", tags:["new"],
    notes:["Limon","Bergamot","Greypfrut guli","Dengiz notalari","Sandal"], sizes:[{ml:100,price:25}] },
  { id:"rayhaan-aquatica", brand:"rayhaan", name:"Aquatica", type:"EDP", gender:"m", img:"images/rayhaan-aquatica.jpg", color:"#8ea3c8", cap:"#9a9a9a", tags:["new"],
    notes:["Laym","Kokos suti","Bergamot","Shakarqamish","Yasmin","Mushk","Tonka"], sizes:[{ml:100,price:25}] }
];
