/* KD-FREZ: kristaldisdeposu.com "Frez Bulucu" sayfası.
   Sayfada <div id="kd-frez-bulucu"></div> varsa çalışır (kd-site.js bu dosyayı o zaman yükler).
   Hekim Komet / Meisinger / Frank kodu ya da ISO şekil numarası yazar; aynı şekil, çap, sap ve kuşak
   rengindeki Frank Dental frezi gösterilir. Veri: frez/veri.json (sitedeki Frank frezlerinden üretilir).
   Katalog bilgileri (sıra numaraları, özel frezler, uzman setleri): Frank Dental Frez Kataloğu 2025.
   Fiyat ve satış izni aynı oturumdaki IdeaSoft ürün sayfasından alınır. */
(function () {
  var kok = document.getElementById("kd-frez-bulucu");
  if (!kok || kok.__kdf) return; kok.__kdf = 1;
  var AY = window.KDF_AYAR || {};
  var VERI = AY.veri || "https://app.kristaldisdeposu.com/frez/veri.json?v=20261220b";
  var URUN = AY.urun || "/urun/", RESIM = AY.resim || "/idea/";
  var WA = "https://wa.me/905340867700";

  // ---- Katalog bilgileri ----
  var GREN = { siyah: ["#2a2a2a", "Siyah", "süper kaba"], yesil: ["#2f8f4e", "Yeşil", "kaba"], mavi: ["#2f6fd0", "Mavi", "standart"], kirmizi: ["#d23b32", "Kırmızı", "ince"], sari: ["#e8c21d", "Sarı", "ekstra ince"], beyaz: ["#f1f1f1", "Beyaz", "ultra ince"] };
  var KGREN = { kirmizi: "16 bıçaklı", sari: "24 bıçaklı", beyaz: "32 bıçaklı" }; // karbid bitim frezleri
  var GKOD = { siyah: "SG", yesil: "G", mavi: "", kirmizi: "F", sari: "C", beyaz: "UF" };
  var KGKOD = { kirmizi: "", sari: "F", beyaz: "UF" };
  var SAP = { FG: "Aeratör (FG)", FGXL: "Aeratör uzun (FGXL)", FGXXL: "Aeratör çok uzun (FGXXL)", RA: "Anguldurva (RA)", RAL: "Anguldurva uzun (RAL)", RAXL: "Anguldurva çok uzun (RAXL)", HP: "Piyasemen (HP)", HPXL: "Piyasemen uzun (HPXL)" };
  var SIRA = { "368": "1–6", "369": "7", "379": "8–14", "389": "15–16", "390": "17–19", "390L": "20–23", "392": "24–25", "392L": "26", "801": "27–47", "801L": "48–54", "802": "55–59", "805": "60–67", "806": "68–74", "807": "75–80", "809": "81", "811": "82–84", "815": "85", "822": "86–90", "824A": "91", "828": "92", "830": "93–98", "830L": "99–104", "834": "105–106", "835": "107–113", "835KR": "114–117", "836": "118–123", "836KR": "124–129", "837": "130–134", "837KR": "135–139", "837L": "140–144", "838": "145–153", "839": "154", "842": "155–156", "845": "157–161", "845KR": "162–165", "846": "166–170", "846KR": "171", "847": "172–176", "847KR": "177–179", "848": "180–185", "848L": "186–188", "850": "189–195", "850L": "196–199", "851": "200–203", "852": "204–210", "855": "211–215", "856": "216–222", "856KFS": "223–224", "856L": "225–230", "858": "231–235", "859": "236–242", "859L": "243–247", "860": "248–251", "861": "252–253", "862": "254–259", "863": "260–265", "864": "266–269", "877": "270–274", "877K": "275–280", "878": "281–285", "878FS": "286–287", "878K": "288–294", "879": "295–299", "879K": "300–305", "879L": "306–308", "880": "309–311", "881": "312–316", "882": "317–320", "884": "321–322", "885": "323–325", "886": "326–330", "889": "331–332", "899": "333–334", "905": "335", "909": "336–338", "973": "339", "V850": "340", "6051": "341", "6052": "342", "6053": "343", "6055": "344–345", "Z379": "346–347", "Z801": "348", "Z850": "349–350", "Z856": "351", "Z863": "352", "Z880": "353–354", "Z881": "355–356" };
  var ROZET = {
    "811": ["Okluzal", "Okluzal yüzey şekillendirme"], "889": ["Okluzal", "Okluzal yüzey şekillendirme"], "899": ["Okluzal", "Okluzal yüzey şekillendirme"], "905": ["Okluzal", "Okluzal yüzey şekillendirme"], "909": ["Okluzal", "Okluzal yüzey şekillendirme"],
    "824A": ["Lamine", "Lamine veneer derinlik oluğu"], "834": ["Lamine", "Lamine veneer derinlik oluğu"], "828": ["Lamine", "Lamine veneer derinlik"], "V850": ["Lamine", "Lamine veneer preparasyonu"],
    "839": ["Epolman", "Epolman (omuz) bitimi"], "851": ["Güvenli uç", "Ucu kesmeyen güvenli uç; pulpa tabanına zarar vermeden giriş"],
    "856KFS": ["Pin uçlu", "Kılavuz pin uçlu; basamak derinliğini korur"], "878FS": ["Pin uçlu", "Kılavuz pin uçlu; basamak derinliğini korur"]
  };
  ["Z379", "Z801", "Z850", "Z856", "Z863", "Z880", "Z881", "Z818"].forEach(function (z) { ROZET[z] = ["Zirkon", "Zirkon ve seramik kron kesme / preparasyon"]; });
  var KATALOG_YOK = ["390L", "828", "834", "V850"]; // katalogda var, sitede henüz yok
  var SETLER = [
    ["Dr. Hakan Çolak", "Direct Kompozit Seti", "FD.4777", "dr-hakan-colak-direct-kompozit-frez-seti", ["D.889.009.F.FG", "D.845KR.018.F.FG", "D.830L.014.G.FG", "P.645W.030 (taş)", "D.851.012.F.FG", "STT250 diş eti frezi", "D.973.023.F.FG", "D.830L.016.C.FG", "D.862.012.F.FG"]],
    ["Dr. Hakan Çolak", "Onlay-Overlay Seti", "FD.4589", "dr-hakan-colak-onlay-overlay-frez-seti", ["D.801.018.G.FG", "D.801.018.F.FG", "D.846.018.G.FG", "D.845KR.021.F.FG", "D.845KR.025.G.FG", "D.839.012.F.FG", "D.368.018.F.FG", "D.878K.010.F.FG", "D.899.027.F.FG", "828 Mei"]],
    ["", "Güvenli Crown Preparation Seti", "FD.4384", "guvenli-crown-preparation-seti-elmas-frez", ["D.856KFS.016.SG.FG", "D.856KFS.016.F.FG", "D.878FS.018.SG.FG", "D.878FS.018.F.FG", "D.878K.012.G.FG", "D.878K.016.G.FG", "D.856KFS.021.SG.FG", "D.856KFS.021.F.FG", "D.878FS.020.SG.FG", "D.878FS.020.F.FG", "D.856.018.G.FG", "D.856.018.F.FG", "D.379.023.F.FG", "661W Arkansas taşı"]],
    ["", "Quick Preparation Seti", "FD.111", "quick-preparation-set-kesim-frez-seti", ["D.368.023.SG.FG", "D.859.016.SG.FG", "D.837.016.SG.FG", "D.879.016.SG.FG", "D.882.016.SG.FG", "D.850.016.SG.FG", "D.368.023.F.FG", "D.859.016.F.FG", "D.837.016.F.FG", "D.879.016.F.FG", "D.882.016.F.FG", "D.850.016.F.FG"], "Siyah kuşaklı frezler yeşil kuşaklılarla değiştirilebilir."],
    ["Prof. Dr. Aslıhan Üşümez", "Lamine Veneer Seti", "FD.5000", "prof-dr-aslihan-usumez-lamine-veneer-frez-seti", ["D.379.018.C.FG", "D.834.018.FG", "D.889.009.C.FG", "D.V850.014.F.FG"]],
    ["Dt. Caner Alp", "Porselen Laminate Veneer Preparation Seti", "FD.D.LAM1", "dt-caner-alp-porselen-laminate-veneer-preparation-frez-seti", ["D.850.012.C.FG", "D.850.012.F.FG", "D.850L.014.C.FG", "D.850L.014.F.FG", "D.379.018.C.FG", "C.379.023.UF.FG", "Comna12F cila lastiği", "Comna5F cila lastiği", "D.850L.016.C.FG", "D.850L.016.F.FG", "D.834.021.FG", "C.132.008.FG"]],
    ["", "Kompozit-Porselen Bitim ve Cila Seti", "FD.015", "elmas-frez-kompozit-porselen-bitim-ve-cila-seti", ["D.856.018.C.FG", "D.856.018.F.FG", "D.368.023.C.FG", "D.368.023.F.FG", "D.885.016.C.FG", "D.885.016.F.FG", "D.801.014.C.FG", "D.801.025.C.FG", "D.801.021.F.FG", "D.801.027.F.FG", "D.863.018.C.FG", "D.863.018.F.FG"]],
    ["", "CVS Ceramic Lamine Veneer Seti", "FD.4151", "cvs-ceramic-veneer-set-lamine-seti", ["C.133.010.UF.FG", "D.379.023.C.FG", "D.852.014.C.FG", "D.889.009.C.FG", "661 Arkansas taşı", "D.V850.014.FG", "D.834.018.FG", "D.834.021.FG"]],
    ["Dt. Hayrullah Kaya", "Endodontik Giriş Kavitesi Seti", "FD.851", "hayrullah-kaya-endodontik-giris-kavitesi-frez-seti", ["D.851.014.G.FG", "D.801.016.G.FGXL", "C.1S.010.RAL", "C.1S.014.RAL", "C.1S.016.RAL"]],
    ["Doç. Dr. İsmail D. Çapar", "Endodonti Seti", "FD.2525", "doc-dr-ismail-davut-capar-endodonti-frez-seti", ["Endo-Z 016", "D.801.012.G.FGXL", "D.802.012.G.FG", "C.1S.008.RAL", "C.1S.010.RAL", "C.1S.012.RAL"]],
    ["", "Karbid Kompozit ve Veneer Cila Seti", "FD.4159", "carpide-kompozit-ve-veneer-cila-frez-seti", ["C.133.010.UF.FG", "C.133.010.FG", "C.133.010.F.FG", "C.134.014.UF.FG", "C.134.014.FG", "C.134.014.F.FG", "C.135.014.UF.FG", "C.135.014.FG", "C.135.014.F.FG", "C.132.008.FG", "C.247.010.FG", "C.247.012.FG", "C.246.010.FG", "C.246.012.FG", "C.379.023.F.FG"]],
    ["", "Seramik-Porselen Kron Seti", "FD.4573", "seramik-porselen-kron-set-elmas-frez", ["645W Arkansas taşı", "661W Arkansas taşı", "D.379.023.G.FG", "D.379.023.F.FG", "D.856.021.G.FG", "D.856.021.F.FG", "D.856.018.F.FG", "D.856.018.G.FG", "D.856.012.G.FG", "D.837KR.012.G.FG", "D.836KR.014.G.FG"]]
  ];

  var V = [], IDX = {};
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function uniq(a) { var o = [], g = {}; a.forEach(function (x) { if (!g[x]) { g[x] = 1; o.push(x); } }); return o; }
  function anah(tip, sekil) { return tip + ":" + sekil; }
  function var_(tip, sekil) { return !!IDX[anah(tip, sekil)]; }

  var css = ""
    + "#kd-frez-bulucu{--altin:#c9a24b;--altin2:#9a7623;--komur:#2b2724;--cizgi:#e7dfd1;--sol:#6d665c;color:#22201d;max-width:1200px;margin:0 auto;padding:8px 4px 40px;font-family:inherit}"
    + "#kd-frez-bulucu *{box-sizing:border-box;min-width:0}"
    + ".kdf-bas{background:var(--komur);color:#f4efe6;border-radius:16px;padding:30px 30px 26px;display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:24px;align-items:center;margin-bottom:16px}"
    + ".kdf-bas h1{font-size:clamp(24px,3.4vw,36px);line-height:1.1;margin:0 0 10px;font-weight:800;color:#fff}.kdf-bas h1 b{color:var(--altin)}"
    + ".kdf-bas p{color:#cfc6b8;margin:0 0 16px;font-size:15px;line-height:1.5}"
    + ".kdf-ara{display:flex;gap:8px;background:#fff;border-radius:12px;padding:5px}"
    + ".kdf-ara input{flex:1;border:0;font:inherit;font-size:17px;padding:10px 12px;border-radius:8px;color:#22201d;background:#fff;outline:none}"
    + ".kdf-ara button{background:var(--altin);color:#2b2724;border:0;border-radius:8px;padding:0 22px;font:inherit;font-weight:800;min-height:46px;cursor:pointer}"
    + ".kdf-orn{display:flex;flex-wrap:wrap;gap:6px;margin-top:12px;font-size:13px;color:#cfc6b8;align-items:center}"
    + ".kdf-orn button{background:transparent;border:1px solid #5a514a;color:#f4efe6;border-radius:999px;padding:5px 11px;cursor:pointer;font:inherit;font-size:13px}"
    + ".kdf-orn button:hover{border-color:var(--altin)}"
    + ".kdf-vit{display:flex;align-items:flex-end;justify-content:center;gap:12px;height:210px}.kdf-vit svg{height:100%;width:auto}"
    + "@media(max-width:820px){.kdf-bas{grid-template-columns:1fr;padding:22px 18px}.kdf-vit{height:110px;order:-1}}"
    + ".kdf-sek{display:flex;gap:4px;border-bottom:1px solid var(--cizgi);margin-bottom:16px;overflow-x:auto}"
    + ".kdf-sek button{flex:none;background:none;border:0;border-bottom:3px solid transparent;padding:12px 14px;font:inherit;font-weight:700;color:var(--sol);cursor:pointer;white-space:nowrap}"
    + ".kdf-sek button.on{color:#22201d;border-color:var(--altin)}"
    + ".kdf-nok{width:13px;height:13px;border-radius:50%;display:inline-block;border:1px solid rgba(0,0,0,.2);vertical-align:-2px}"
    + ".kdf-bos{color:var(--sol);padding:16px 0}"
    + ".kdf-coz{background:#fff;border:1px solid var(--cizgi);border-radius:14px;padding:14px 16px;margin-bottom:18px;display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;font-size:15px}"
    + ".kdf-coz .ok{color:var(--altin2);font-weight:800}.kdf-etk{background:#f3ecdf;border-radius:8px;padding:3px 10px;font-weight:700}"
    + ".kdf-ana{display:grid;grid-template-columns:minmax(0,300px) minmax(0,1fr);gap:22px}@media(max-width:760px){.kdf-ana{grid-template-columns:1fr}}"
    + ".kdf-kart{background:#fff;border:1px solid var(--cizgi);border-radius:16px;padding:18px;display:flex;flex-direction:column;gap:10px}"
    + ".kdf-res{height:200px;display:flex;justify-content:center;align-items:center;background:#f8f5ef;border-radius:12px;padding:10px;overflow:hidden}"
    + ".kdf-res img{max-height:100%;max-width:100%;object-fit:contain}.kdf-res svg{height:100%;width:auto}"
    + ".kdf-kart h3{margin:0;font-size:16px;line-height:1.35}.kdf-kart small{color:var(--sol);font-size:12.5px}"
    + ".kdf-b{display:inline-flex;justify-content:center;align-items:center;min-height:44px;border-radius:10px;font-weight:800;text-decoration:none;padding:0 16px;background:var(--altin);color:#2b2724!important;border:0;cursor:pointer;font:inherit;font-weight:800}"
    + ".kdf-b.ik{background:#fff;border:1px solid var(--cizgi);color:#22201d!important}.kdf-b.wa{background:#1f8f4e;color:#fff!important}"
    + ".kdf-kod{display:flex;align-items:center;gap:8px;flex-wrap:wrap;background:#f8f5ef;border-radius:10px;padding:8px 10px;font-size:13.5px}"
    + ".kdf-kod code{font-family:inherit;font-weight:800;font-size:14px}.kdf-kod button{margin-left:auto;background:none;border:1px solid var(--cizgi);border-radius:8px;padding:4px 10px;cursor:pointer;font:inherit;font-size:13px}"
    + ".kdf-h2{font-size:19px;margin:0 0 10px;font-weight:800}"
    + ".kdf-roz{display:inline-block;background:#2b2724;color:#f0d79a;border-radius:6px;padding:2px 8px;font-size:12px;font-weight:800;margin-left:6px;vertical-align:2px}"
    + ".kdf-bilgi{font-size:14px;color:var(--sol);margin:0 0 12px}"
    + ".kdf-satir{display:grid;grid-template-columns:130px minmax(0,1fr);gap:10px;align-items:center;margin-bottom:8px}@media(max-width:480px){.kdf-satir{grid-template-columns:1fr;gap:4px}}"
    + ".kdf-satir b{font-size:14px;color:var(--sol);font-weight:700}"
    + ".kdf-boy{display:flex;flex-wrap:wrap;gap:6px}"
    + ".kdf-boy a{display:inline-flex;align-items:center;border:1px solid var(--cizgi);background:#fff;border-radius:9px;padding:5px 10px;text-decoration:none;color:#22201d!important;font-weight:700;font-size:14px;min-height:36px}"
    + ".kdf-boy a:hover{border-color:var(--altin)}.kdf-boy a.sec{border:2px solid var(--altin)}"
    + ".kdf-sapl{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 14px}.kdf-sapl button{border:1px solid var(--cizgi);background:#fff;border-radius:999px;padding:5px 12px;cursor:pointer;font:inherit;font-size:13px;font-weight:700}.kdf-sapl button.on{background:var(--komur);color:#fff;border-color:var(--komur)}"
    + ".kdf-ilgili{margin-top:16px;font-size:14px}.kdf-ilgili a{font-weight:700}"
    + ".kdf-set{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:14px}"
    + ".kdf-set .kdf-kart{gap:8px}.kdf-set h3{font-size:17px}.kdf-set .dr{color:var(--altin2);font-weight:800;font-size:13px}"
    + ".kdf-set ul{list-style:none;margin:0;padding:0;display:grid;gap:4px}.kdf-set li{display:flex;align-items:center;gap:8px;font-size:14px}"
    + ".kdf-set li a{color:#22201d!important;font-weight:700;text-decoration:none;border-bottom:1px dashed var(--altin)}.kdf-set li span.y{color:var(--sol)}"
    + ".kdf-set .alt{margin-top:auto;display:flex;gap:8px;flex-wrap:wrap;padding-top:8px}"
    + ".kdf-sb{display:flex;flex-wrap:wrap;gap:8px}"
    + ".kdf-sb button{display:flex;flex-direction:column;align-items:center;gap:3px;background:#f6f1e8;border:1px solid transparent;border-radius:10px;padding:7px 9px 5px;cursor:pointer;color:#22201d;font:inherit;font-weight:800;font-size:13px;min-width:60px}"
    + ".kdf-sb button:hover{border-color:var(--altin)}.kdf-sb svg{height:54px;width:auto}.kdf-sb button.yok{opacity:.55}"
    + ".kdf-aile{margin-bottom:22px}.kdf-aile h3{margin:0 0 8px;font-size:16px}"
    + ".kdf-reh{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:14px}.kdf-reh table{width:100%;border-collapse:collapse;font-size:14px}.kdf-reh td{padding:6px 4px;border-bottom:1px solid var(--cizgi)}"
    + ".kdf-alt{font-size:12.5px;color:var(--sol);margin-top:30px}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  // ---- Çizim (fotoğraf yoksa) ----
  var AILE_EL = { "847": "konik", "882": "silindir", "884": "silindir", "389": "konik", "390": "labut", "392L": "igne", "801L": "rond", "815": "ters", "6051": "silindir", "6052": "silindir", "6053": "silindir", "6055": "silindir", "6056": "silindir", "361": "rond", "832": "diger" };
  function aile(r) {
    if (r[4] === "e" && AILE_EL[r[0]]) return AILE_EL[r[0]];
    var n = (r[7] + " " + r[8]).toLocaleLowerCase("tr");
    if (/ters konik/.test(n)) return "ters"; if (/chamfer/.test(n)) return "chamfer"; if (/armut/.test(n)) return "armut"; if (/alev/.test(n)) return "alev";
    if (/iğne/.test(n)) return "igne"; if (/labut/.test(n)) return "labut"; if (/rond/.test(n)) return "rond"; if (/silindir/.test(n)) return "silindir"; if (/konik/.test(n)) return "konik"; return "diger";
  }
  var BAS = { rond: "M14 22a10 10 0 1 1 20 0a10 10 0 1 1-20 0Z", armut: "M15 34 C13 22 16 8 24 8 C32 8 35 22 33 34Z", silindir: "M16 6h16v34H16Z", konik: "M17 40 L20 6h8l3 34Z", ters: "M19 40 L15 12h18l-4 28Z", chamfer: "M17 40 L19 8 Q24 2 29 8 L31 40Z", alev: "M24 2 C30 14 31 26 29 40H19C17 26 18 14 24 2Z", igne: "M24 2 L29 40H19Z", labut: "M24 4 C32 12 32 30 24 40 C16 30 16 12 24 4Z", diger: "M17 8h14v32H17Z" };
  var sayac = 0;
  function cizim(a, renk) {
    var g = GREN[renk] ? GREN[renk][0] : "#b8b0a5", id = "kdfm" + (sayac++);
    return '<svg viewBox="0 0 48 150" aria-hidden="true"><defs><linearGradient id="' + id + '" x1="0" x2="1"><stop offset="0" stop-color="#8d8a85"/><stop offset=".45" stop-color="#e9e6e1"/><stop offset="1" stop-color="#76736e"/></linearGradient></defs>'
      + '<path d="M21 40h6v12h-6Z" fill="url(#' + id + ')"/><rect x="18" y="52" width="12" height="96" rx="2" fill="url(#' + id + ')"/>'
      + '<rect x="18" y="58" width="12" height="7" fill="' + g + '" stroke="rgba(0,0,0,.2)"/><path d="' + BAS[a] + '" fill="url(#' + id + ')" stroke="rgba(0,0,0,.15)"/><path d="' + BAS[a] + '" fill="#c9a24b" opacity=".18"/></svg>';
  }
  function nokta(r) { return GREN[r] ? '<span class="kdf-nok" style="background:' + GREN[r][0] + '"></span>' : ""; }
  function grenAd(tip, r) { if (!r) return ""; return tip === "k" ? GREN[r][1] + " · " + KGREN[r] : GREN[r][1] + " · " + GREN[r][2]; }

  // ---- Kod çözümleme ----
  // Komet: önek gren (8 kırmızı, 6 yeşil, 5 siyah), sap (314 FG, 315/316 uzun FG, 204 RA, 205 RAL, 206 RAXL, 104 HP), çap 1/10 mm.
  // Meisinger: sonek gren (F kırmızı, C yeşil, SC siyah, EF sarı, UF beyaz). Frank: D./C. ile başlar (F kırmızı, G yeşil, SG siyah, C sarı).
  // Komet karbid: H ile başlar (H1 → C.1S, H21 → C.21 …); bitim frezlerinde Q/EF → sarı (24 bıçak), UF → beyaz (32 bıçak).
  var SAPKOD = { "314": "FG", "313": "FG", "514": "FGXL", "315": "FGXL", "316": "FGXL", "204": "RA", "205": "RAL", "206": "RAXL", "104": "HP", "103": "HP" };
  var KELIME = { fg: "FG", fgl: "FGXL", fgxl: "FGXL", fgxxl: "FGXXL", ra: "RA", ral: "RAL", raxl: "RAXL", hp: "HP", hpxl: "HPXL", aerator: "FG", "aeratör": "FG", anguldurva: "RA", piyasemen: "HP",
    siyah: "siyah", yesil: "yesil", "yeşil": "yesil", mavi: "mavi", kirmizi: "kirmizi", "kırmızı": "kirmizi", sari: "sari", "sarı": "sari", beyaz: "beyaz", kaba: "yesil", standart: "mavi", ince: "kirmizi", "kuşak": "", kusak: "" };
  var MHARF = { F: "kirmizi", C: "yesil", G: "yesil", SC: "siyah", SG: "siyah", EF: "sari", UF: "beyaz", M: "mavi" };
  var FHARF = { F: "kirmizi", G: "yesil", SG: "siyah", C: "sari", UF: "beyaz", GF: "kirmizi" };
  var KHARF = { UF: "beyaz", F: "sari", Q: "sari", EF: "sari" };
  function coz(t) {
    var s = String(t).trim().toLocaleUpperCase("tr").replace(/Ø/g, " ").replace(/^DM_/, "").replace(/^FD\./, "");
    if (!s) return null;
    var o = { tip: "e", sekil: null, boy: null, renk: null, sap: null, frank: false, kaynak: "ISO" };
    if (/^D[.\s]/.test(s)) { o.frank = true; o.kaynak = "Frank"; s = s.slice(2); }
    else if (/^C[.\s]/.test(s)) { o.frank = true; o.kaynak = "Frank"; o.tip = "k"; s = s.slice(2); }
    else if (/^H\d/.test(s)) { o.tip = "k"; o.kaynak = "Komet karbid"; s = s.slice(1); }
    if (/KUŞAK|KUSAK/.test(s)) { o.frank = true; o.kaynak = "Frank"; }
    var p = s.split(/[\s.,\-\/]+/).filter(Boolean), m;
    if (p.length === 1 && /^\d{9,10}$/.test(p[0])) { m = p[0].match(/^([865])?(\d{3})(\d{3})(\d{3})$/); if (m) p = [(m[1] || "") + m[2], m[3], m[4]]; }
    for (var i = 0; i < p.length; i++) {
      var x = p[i], k = KELIME[x.toLocaleLowerCase("tr")];
      if (k !== undefined) { if (SAP[k]) o.sap = k; else if (k) o.renk = k; continue; }
      if (!o.sekil) {
        if (o.tip === "k") {
          m = x.match(/^(\d{1,3}[A-Z]{0,5}?)(UF|EF|Q)?$/);
          if (m) {
            var adaylar = [m[1], m[1] + "S", m[1].replace(/SE?M?$/, "S"), m[1].replace(/[A-Z]+$/, "")];
            for (var a = 0; a < adaylar.length; a++) if (var_("k", adaylar[a])) { o.sekil = adaylar[a]; break; }
            if (o.sekil && m[2]) o.renk = KHARF[m[2]];
            if (o.sekil) continue;
          }
        } else {
          m = x.match(/^([865])(\d{3}[A-Z]{0,3})$/);
          if (!o.frank && m && (var_("e", m[2]) || KATALOG_YOK.indexOf(m[2]) >= 0)) { o.sekil = m[2]; o.renk = o.renk || { 8: "kirmizi", 6: "yesil", 5: "siyah" }[m[1]]; o.kaynak = "Komet"; continue; }
          m = x.match(/^((?:Z|V)?\d{3,4}[A-Z]{0,3}?)(EF|UF)?$/);
          if (m && (var_("e", m[1]) || KATALOG_YOK.indexOf(m[1]) >= 0)) { o.sekil = m[1]; if (m[2]) o.renk = MHARF[m[2]]; continue; }
        }
      }
      if (SAPKOD[x] && o.sekil) { o.sap = SAPKOD[x]; continue; }
      if (SAP[x] && o.sekil) { o.sap = x; continue; }
      if (/^0?\d{2,3}$/.test(x) && o.sekil && !o.boy) { var b = ("000" + x).slice(-3); if (+b >= 5 && +b <= 70) { o.boy = b; continue; } }
      if (o.sekil) {
        var h = o.tip === "k" ? KHARF[x] : (o.frank ? FHARF[x] : MHARF[x]);
        if (h) { o.renk = h; continue; }
      }
    }
    return o.sekil ? o : { hata: 1 };
  }

  // ---- İskelet ----
  kok.innerHTML = '<div class="kdf-bas"><div><h1>Bildiğiniz frez kodunu yazın, <b>Frank Dental</b> karşılığını bulun</h1>'
    + '<p>Komet, Meisinger ya da Frank kodu, ISO şekil numarası veya “856 016 yeşil” gibi kısa bir tarif yeterli. Elmas ve karbid frezlerde aynı şekil, çap, sap ve grendeki Frank frezini gösteriyoruz.</p>'
    + '<form class="kdf-ara" autocomplete="off"><input placeholder="Örn. 6856.314.016" aria-label="Frez kodu"><button>Bul</button></form>'
    + '<div class="kdf-orn">Deneyin:</div></div><div class="kdf-vit"></div></div>'
    + '<div class="kdf-sek" role="tablist"><button data-s="kod" class="on">Kod ile bul</button><button data-s="set">Uzman setleri</button><button data-s="katalog">Tüm şekiller</button><button data-s="rehber">Kuşak ve sap rehberi</button></div>'
    + '<div class="kdf-s" data-s="kod"><p class="kdf-bos">Frez listesi yükleniyor…</p></div><div class="kdf-s" data-s="set" hidden></div><div class="kdf-s" data-s="katalog" hidden></div><div class="kdf-s" data-s="rehber" hidden></div>'
    + '<p class="kdf-alt">Şekil numaraları ISO frez standardına, sıra numaraları ve setler Frank Dental Frez Kataloğu 2025’e göredir. Eşleştirme hekime kolaylık için yapılmıştır; tedaviye uygun frez seçimi hekime aittir. Fiyatlar diş hekimi üye girişinden sonra ürün sayfasında görünür. Aradığınızı bulamazsanız <a href="' + WA + '" target="_blank" rel="noopener">WhatsApp hattımıza</a> yazabilirsiniz.</p>';
  function $(q) { return kok.querySelector(q); }
  function bolum(s) { return kok.querySelector('.kdf-s[data-s="' + s + '"]'); }
  function sekme(s) {
    kok.querySelectorAll(".kdf-sek button").forEach(function (b) { b.classList.toggle("on", b.dataset.s === s); });
    kok.querySelectorAll(".kdf-s").forEach(function (d) { d.hidden = d.dataset.s !== s; });
  }
  $(".kdf-vit").innerHTML = [["rond", "kirmizi"], ["konik", "yesil"], ["chamfer", "mavi"], ["alev", "sari"], ["silindir", "siyah"], ["labut", "kirmizi"]].map(function (a) { return cizim(a[0], a[1]); }).join("");
  var ORN = ["6856.314.016", "8379.314.023", "856 016 yeşil kuşak", "879K 016 EF", "H1.204.014", "H379UF.314.023", "D.878K.012.G.FG"];
  $(".kdf-orn").innerHTML += " " + ORN.map(function (o) { return '<button type="button">' + o + "</button>"; }).join(" ");

  function frankKod(tip, sekil, boy, renk, sap) {
    var g = tip === "k" ? KGKOD[renk] : GKOD[renk];
    return (tip === "k" ? "C." : "D.") + sekil + (boy ? "." + boy : "") + (g ? "." + g : "") + "." + sap;
  }
  function siparisMetni(tip, sekil, boy, renk, sap) {
    return sekil + (boy ? "." + boy : "") + (renk ? " " + GREN[renk][1].toLocaleLowerCase("tr") + " kuşak" : "") + " " + sap;
  }
  function waLink(metin) { return WA + "?text=" + encodeURIComponent("Merhaba, Frank Dental frez sipariş etmek istiyorum: " + metin); }
  function setlerIcin(sekil) {
    return SETLER.filter(function (st) { return st[4].some(function (k) { var m = k.match(/^[DC]\.([^.]+)\./); return m && m[1] === sekil; }); });
  }

  // ---- Arama ----
  var fiyatIstegi;
  function frezFiyati(el, kod, uygun) {
    var alan = el.querySelector(".kdf-fiyat");
    var giris = [].some.call(document.querySelectorAll("a"), function (a) {
      return /\/cikis(?:[/?#]|$)/i.test(a.getAttribute("href") || "") || /^\s*çıkış\s*$/i.test(a.textContent);
    }) || (typeof window.kdUyeEposta === "string" && window.kdUyeEposta.indexOf("@") > 0);
    if (!giris) {
      alan.innerHTML = '<a href="/uye-girisi">Fiyat için üye girişi yapın</a>';
      return;
    }
    var link = el.querySelector(".kdf-kart a.kdf-b");
    var detay = "Fiyat ve seçenekler için ürüne gidin.";
    alan.textContent = detay;
    if (!link || link.origin !== location.origin || !link.pathname.startsWith("/urun/")) return;
    var istek = fiyatIstegi = new AbortController();
    var sure = setTimeout(function () { istek.abort(); }, 8000);
    alan.textContent = "Fiyat alınıyor…";
    fetch(link.href, { credentials: "same-origin", cache: "no-store", mode: "same-origin", signal: istek.signal })
      .then(function (r) {
        if (!r.ok || r.redirected) throw new Error("Ürün doğrulanamadı");
        return r.text();
      }).then(function (html) {
        if (!alan.isConnected || istek !== fiyatIstegi) return;
        var sayfa = document.createElement("template");
        sayfa.innerHTML = html;
        var kart = sayfa.content.querySelector("#product-detail-container .product-right");
        // Marqett'te indirimsiz satış fiyatı yalnızca product-price-old içinde.
        // İndirim işareti varsa eski fiyatı satış fiyatı olarak kullanma.
        var fiyat = kart && (kart.querySelector(".product-price-new") ||
          kart.querySelector(".product-price-container:not(.has-discount) .product-price-old"));
        if (!fiyat || !fiyat.textContent.trim() || kart.querySelector(".kd-wa-price")) {
          alan.textContent = detay;
          return;
        }
        alan.textContent = fiyat.textContent.trim();
        var ekle = kart.querySelector('.add-to-cart-button[data-selector="add-to-cart"][data-context="detail"]');
        var id = ekle && ekle.getAttribute("data-product-id");
        var ayniKod = [].some.call(kart.querySelectorAll(".product-list-content"), function (satir) {
          return satir.textContent.trim().replace(/^Dm_/i, "").toUpperCase() === kod.toUpperCase();
        });
        if (!uygun || !ayniKod || !/^[1-9]\d*$/.test(id || "") || !window.IdeaApp ||
            !IdeaApp.helpers || !IdeaApp.helpers.ajaxRequest || !IdeaApp.routing || !IdeaApp.routing.generate) return;
        var buton = document.createElement("button");
        buton.type = "button";
        buton.className = "kdf-b";
        buton.textContent = "Sepete ekle";
        buton.onclick = function () {
          if (buton.disabled) return;
          buton.disabled = true;
          buton.textContent = "Ekleniyor…";
          function hata() {
            buton.remove();
            alan.textContent = "Sepeti kontrol edin veya ürün sayfasından devam edin.";
          }
          try {
            IdeaApp.helpers.ajaxRequest({ method: "POST", url: IdeaApp.routing.generate("/cart/add_item"),
              data: { anticsrf: window.anticsrf, productId: id, quantity: 1 },
              success: function (r) {
                if (!r || !r.data || !r.data.cart) return hata();
                buton.textContent = "Sepete eklendi";
                if (window.IdeaCart && IdeaCart.setData) IdeaCart.setData(r.data.cart);
              }, error: hata });
          } catch (e) { hata(); }
        };
        link.parentNode.insertBefore(buton, link);
      }).catch(function () { alan.textContent = detay; })
      .finally(function () { clearTimeout(sure); });
  }

  function bul(t, yaz) {
    if (fiyatIstegi) fiyatIstegi.abort();
    var q = typeof t === "string" ? coz(t) : t, el = bolum("kod");
    sekme("kod");
    if (!q) { el.innerHTML = '<p class="kdf-bos">Bir frez kodu yazın ya da örneklerden birini seçin.</p>'; return; }
    if (q.hata) { el.innerHTML = '<p class="kdf-bos">“' + esc(t) + '” için şekil numarası bulamadık. 856, 801, 879K gibi ISO şekil numarasını, karbid için H1, H21 gibi kodu yazın ya da “Tüm şekiller” sekmesinden seçin.</p>'; return; }
    if (yaz !== false && typeof t === "string") $(".kdf-ara input").value = t;
    var tip = q.tip, sekil = q.sekil, roz = ROZET[sekil], sira = tip === "e" ? SIRA[sekil] : null;
    var ayni = IDX[anah(tip, sekil)] || [];
    var etiket = typeof t === "string" ? t : sekil;
    if (!ayni.length) {
      var metin = siparisMetni(tip, sekil, q.boy, q.renk, q.sap || "FG");
      el.innerHTML = '<div class="kdf-coz"><span>Aradığınız:</span><span class="kdf-etk">' + esc(etiket) + '</span><span class="ok">→ Frank Dental</span><span class="kdf-etk">' + esc(sekil) + "</span>" + (roz ? '<span class="kdf-roz">' + roz[0] + "</span>" : "") + "</div>"
        + '<div class="kdf-kart" style="max-width:560px"><h3>' + esc(sekil) + " Frank kataloğunda var, sitede henüz yok</h3>"
        + (sira ? '<p class="kdf-bilgi">Katalog sıra no: ' + sira + "</p>" : "") + (roz ? '<p class="kdf-bilgi">' + roz[1] + "</p>" : "")
        + '<p class="kdf-bilgi">Sipariş için WhatsApp hattımıza yazın; temin ederek gönderelim.</p><a class="kdf-b wa" target="_blank" rel="noopener" href="' + waLink(metin) + '">WhatsApp’tan sipariş ver</a></div>';
      return;
    }
    var saplar = uniq(ayni.map(function (r) { return r[3]; }));
    var sap = q.sap && saplar.indexOf(q.sap) >= 0 ? q.sap : (q.sap && q.sap.indexOf("FG") === 0 && saplar.indexOf("FG") >= 0 ? "FG" : (q.sap && q.sap.indexOf("RA") === 0 && saplar.indexOf("RA") >= 0 ? "RA" : (saplar.indexOf("FG") >= 0 ? "FG" : saplar[0])));
    var sapYok = q.sap && q.sap !== sap;
    var aday = ayni.filter(function (r) { return r[3] === sap; });
    var boylar = uniq(aday.map(function (r) { return r[1]; }).filter(Boolean)).sort();
    var boy = q.boy && boylar.indexOf(q.boy) >= 0 ? q.boy : null, yakin = false;
    if (q.boy && !boy && boylar.length) { boy = boylar.reduce(function (a, b) { return Math.abs(b - q.boy) < Math.abs(a - q.boy) ? b : a; }); yakin = true; }
    var renkler = uniq(aday.map(function (r) { return r[2]; }));
    var renk = q.renk && renkler.indexOf(q.renk) >= 0 ? q.renk : null, renkYok = q.renk && !renk;
    if (!renk) renk = renkler.indexOf(tip === "k" ? "kirmizi" : "mavi") >= 0 ? (tip === "k" ? "kirmizi" : "mavi") : renkler[0];
    var tam = aday.filter(function (r) { return (!boy || r[1] === boy) && r[2] === renk; })[0] || aday.filter(function (r) { return !boy || r[1] === boy; })[0] || aday[0];
    var tablo = (tip === "k" && !tam[2] ? [""] : Object.keys(GREN).filter(function (g) { return renkler.indexOf(g) >= 0; })).map(function (g) {
      return '<div class="kdf-satir"><b>' + (g ? nokta(g) + " " + (tip === "k" ? KGREN[g] : GREN[g][2]) : "Çaplar") + '</b><div class="kdf-boy">' + aday.filter(function (r) { return r[2] === g; }).sort(function (x, y) { return x[1] < y[1] ? -1 : 1; }).map(function (r) {
        return '<a href="' + URUN + esc(r[5]) + '" class="' + (r === tam ? "sec" : "") + '">Ø ' + esc(r[1] || "–") + "</a>"; }).join("") + "</div></div>";
    }).join("");
    var kod = frankKod(tip, sekil, tam[1], tam[2], tam[3]), smetin = siparisMetni(tip, sekil, tam[1], tam[2], tam[3]);
    var gorsel = tam[6] ? '<img src="' + RESIM + esc(tam[6]) + '" alt="" loading="lazy">' : cizim(aile(tam), tam[2]);
    var ilgili = setlerIcin(sekil);
    el.innerHTML = '<div class="kdf-coz"><span>Aradığınız' + (q.kaynak !== "ISO" ? " (" + q.kaynak + ")" : "") + ':</span><span class="kdf-etk">' + esc(etiket) + '</span><span class="ok">→ Frank Dental</span>'
      + '<span class="kdf-etk">' + (tip === "k" ? "C." : "") + esc(sekil) + "</span>" + (tam[1] ? '<span class="kdf-etk">Ø ' + tam[1] + "</span>" : "")
      + (tam[2] ? '<span class="kdf-etk">' + nokta(tam[2]) + " " + grenAd(tip, tam[2]) + "</span>" : "") + '<span class="kdf-etk">' + SAP[sap] + "</span>" + (roz ? '<span class="kdf-roz">' + roz[0] + "</span>" : "") + "</div>"
      + (yakin ? '<p class="kdf-bos" style="padding:0 0 10px">Ø ' + esc(q.boy) + " bu şekilde yok; en yakın çap Ø " + boy + " gösteriliyor.</p>" : "")
      + (renkYok ? '<p class="kdf-bos" style="padding:0 0 10px">' + GREN[q.renk][1] + " kuşak bu şekilde sitede yok; mevcut kuşaklar aşağıda. Katalogdaki diğer seçenekler için WhatsApp’tan sorabilirsiniz.</p>" : "")
      + (sapYok ? '<p class="kdf-bos" style="padding:0 0 10px">' + SAP[q.sap] + " sap bu şekilde sitede yok; " + SAP[sap] + " gösteriliyor.</p>" : "")
      + '<div class="kdf-ana"><div class="kdf-kart"><div class="kdf-res">' + gorsel + "</div><h3>" + esc(tam[7]) + "</h3>"
      + '<div class="kdf-kod"><span>Frank kodu:</span><code>' + esc(kod) + '</code><button type="button" data-kopya="' + esc(kod) + '">Kopyala</button></div>'
      + '<strong class="kdf-fiyat" role="status"></strong><a class="kdf-b" href="' + URUN + esc(tam[5]) + '">Ürüne git</a><a class="kdf-b ik" target="_blank" rel="noopener" href="' + waLink(smetin) + '">WhatsApp’tan sor</a></div>'
      + '<div><div class="kdf-h2">' + (tip === "k" ? "C." : "") + esc(sekil) + " – tüm çap ve " + (tip === "k" ? "bıçak seçenekleri" : "grenler") + (roz ? '<span class="kdf-roz">' + roz[0] + "</span>" : "") + "</div>"
      + (roz || sira ? '<p class="kdf-bilgi">' + (roz ? roz[1] + ". " : "") + (sira ? "Katalog sıra no: " + sira + "." : "") + "</p>" : "")
      + (saplar.length > 1 ? '<div class="kdf-sapl">' + saplar.map(function (x) { return '<button type="button" data-sap="' + x + '" class="' + (x === sap ? "on" : "") + '">' + SAP[x] + "</button>"; }).join("") + "</div>" : "")
      + tablo
      + (ilgili.length ? '<p class="kdf-ilgili">Bu frez şu uzman setlerinde de var: ' + ilgili.map(function (st) { return '<a href="#" data-set="' + SETLER.indexOf(st) + '">' + esc(st[1]) + "</a>"; }).join(", ") + "</p>" : "")
      + "</div></div>";
    frezFiyati(el, kod, !yakin && !sapYok && !renkYok && (!q.renk || q.renk === tam[2]) && (!q.boy || q.boy === tam[1]));
    var im = el.querySelector(".kdf-res img"); if (im) im.onerror = function () { im.parentNode.innerHTML = cizim(aile(tam), tam[2]); };
    el.querySelectorAll("[data-sap]").forEach(function (b) { b.onclick = function () { bul({ tip: tip, sekil: sekil, boy: q.boy || tam[1], renk: q.renk || tam[2], sap: b.dataset.sap, kaynak: q.kaynak }, false); }; });
  }

  // ---- Uzman setleri ----
  function kalemBul(k) {
    var m = k.match(/^([DC])\.([^.]+)\.(\d{3})(?:\.([A-Z]+))?\.([A-Z]+)$/);
    if (!m) return null;
    var tip = m[1] === "C" ? "k" : "e", renk = m[4] ? (tip === "k" ? KHARF[m[4]] : FHARF[m[4]]) : (tip === "k" ? "kirmizi" : "mavi");
    var l = IDX[anah(tip, m[2])] || [];
    var r = l.filter(function (x) { return x[1] === m[3] && x[3] === m[5] && (x[2] || (tip === "k" ? "kirmizi" : "")) === renk; })[0]
      || l.filter(function (x) { return x[1] === m[3] && (x[2] || (tip === "k" ? "kirmizi" : "")) === renk; })[0];
    return { tip: tip, sekil: m[2], boy: m[3], renk: renk, sap: m[5], r: r };
  }
  function setler() {
    bolum("set").innerHTML = '<p class="kdf-bilgi">Frank Dental kataloğundaki hazır frez setleri. Setteki her frez ayrı ayrı da alınabilir; sitede olanlar bağlantılıdır.</p><div class="kdf-set">' + SETLER.map(function (st, i) {
      var kalemler = st[4].map(function (k) {
        var b = kalemBul(k);
        if (!b) return '<li><span class="kdf-nok" style="background:#ddd"></span><span class="y">' + esc(k) + "</span></li>";
        var ad = (b.tip === "k" ? "C." : "") + b.sekil + " · Ø " + b.boy + " · " + b.sap;
        return "<li>" + nokta(b.renk) + (b.r ? '<a href="' + URUN + esc(b.r[5]) + '">' + esc(ad) + "</a>" : '<span>' + esc(ad) + '</span>') + (b.tip === "k" ? ' <span class="y">' + (KGREN[b.renk] || "") + "</span>" : "") + "</li>";
      }).join("");
      return '<div class="kdf-kart" id="kdf-set-' + i + '">' + (st[0] ? '<span class="dr">' + esc(st[0]) + "</span>" : "") + "<h3>" + esc(st[1]) + "</h3><ul>" + kalemler + "</ul>" + (st[5] ? '<small>' + esc(st[5]) + "</small>" : "")
        + '<div class="alt">' + (st[3] ? '<a class="kdf-b" href="' + URUN + esc(st[3]) + '">Seti incele</a>' : '<a class="kdf-b wa" target="_blank" rel="noopener" href="' + waLink(st[1] + " (" + st[2] + ")") + '">Seti WhatsApp’tan iste</a>') + "</div></div>";
    }).join("") + "</div>";
  }

  // ---- Tüm şekiller ----
  function sekBtn(tip, k, yok) {
    var r = (IDX[anah(tip, k)] || [])[0];
    var a = r ? aile(r) : "diger";
    return '<button type="button" data-t="' + tip + '" data-k="' + esc(k) + '" class="' + (yok ? "yok" : "") + '" title="' + (yok ? "Sitede yok – katalogdan sipariş" : "") + '">' + cizim(a, tip === "e" ? "mavi" : "") + (tip === "k" ? "C." : "") + esc(k) + "</button>";
  }
  var AILE = { rond: "Rond", armut: "Armut", silindir: "Silindir", konik: "Konik", ters: "Ters konik", chamfer: "Chamfer", alev: "Alev", igne: "İğne", labut: "Labut", diger: "Diğer elmas" };
  function siraNo(k) { var s = SIRA[k]; return s ? parseInt(s, 10) : 999; }
  function katalog() {
    var g = {}, ozel = {};
    Object.keys(IDX).forEach(function (key) {
      var p = key.split(":"); if (p[0] !== "e") return;
      if (ROZET[p[1]]) { (ozel[ROZET[p[1]][0]] = ozel[ROZET[p[1]][0]] || []).push(p[1]); return; }
      var a = aile(IDX[key][0]); (g[a] = g[a] || []).push(p[1]);
    });
    KATALOG_YOK.forEach(function (k) { if (ROZET[k]) (ozel[ROZET[k][0]] = ozel[ROZET[k][0]] || []).push(k); });
    var sirala = function (l) { return uniq(l).sort(function (a, b) { return siraNo(a) - siraNo(b) || (a < b ? -1 : 1); }); };
    var html = '<p class="kdf-bilgi">Şekiller Frank kataloğundaki sıraya göre dizilidir. Soluk olanlar katalogda var, sitede henüz yok.</p>';
    html += Object.keys(AILE).filter(function (a) { return g[a]; }).map(function (a) { return '<div class="kdf-aile"><h3>' + AILE[a] + " · " + uniq(g[a]).length + ' şekil</h3><div class="kdf-sb">' + sirala(g[a]).map(function (k) { return sekBtn("e", k); }).join("") + "</div></div>"; }).join("");
    html += Object.keys(ozel).map(function (o) { return '<div class="kdf-aile"><h3>' + o + " frezleri</h3><div class=\"kdf-sb\">" + sirala(ozel[o]).map(function (k) { return sekBtn("e", k, !var_("e", k)); }).join("") + "</div></div>"; }).join("");
    var kg = { klinik: [], cerrahi: [], lab: [] };
    Object.keys(IDX).forEach(function (key) {
      var p = key.split(":"); if (p[0] !== "k") return;
      var r = IDX[key][0], n = (r[8] + " " + r[7]).toLocaleLowerCase("tr");
      if (r[3] === "HP" && /canavar|laboratuvar|labaratuar|akrilik|alçı/.test(n)) kg.lab.push(p[1]);
      else if (/cerrahi|kemik|lindemann|titanyum/.test(n)) kg.cerrahi.push(p[1]);
      else kg.klinik.push(p[1]);
    });
    var KAD = { klinik: "Tungsten karbid – klinik ve bitim", cerrahi: "Karbid cerrahi frezler", lab: "Laboratuvar karbid frezleri" };
    html += Object.keys(kg).filter(function (k) { return kg[k].length; }).map(function (k) { return '<div class="kdf-aile"><h3>' + KAD[k] + " · " + uniq(kg[k]).length + ' şekil</h3><div class="kdf-sb">' + uniq(kg[k]).sort(function (a, b) { return parseInt(a, 10) - parseInt(b, 10) || (a < b ? -1 : 1); }).map(function (x) { return sekBtn("k", x); }).join("") + "</div></div>"; }).join("");
    bolum("katalog").innerHTML = html;
  }

  // ---- Rehber ----
  function rehber() {
    bolum("rehber").innerHTML = '<div class="kdf-reh">'
      + '<div class="kdf-kart"><h3>Elmas frez kuşak renkleri</h3><p class="kdf-bilgi">Frezin üstündeki kuşak elmas grenini gösterir.</p><table>' + ["siyah", "yesil", "mavi", "kirmizi", "sari"].map(function (g) { return "<tr><td>" + nokta(g) + " " + GREN[g][1] + "</td><td>" + GREN[g][2] + "</td><td>Frank: " + (GKOD[g] || "—") + "</td><td>Komet: " + ({ siyah: "5…", yesil: "6…", mavi: "—", kirmizi: "8…", sari: "…EF" }[g]) + "</td></tr>"; }).join("") + "</table></div>"
      + '<div class="kdf-kart"><h3>Karbid bitim frezleri</h3><p class="kdf-bilgi">Çok bıçaklı tungsten karbid bitim frezlerinde kuşak, bıçak sayısını gösterir.</p><table>' + ["kirmizi", "sari", "beyaz"].map(function (g) { return "<tr><td>" + nokta(g) + " " + GREN[g][1] + "</td><td>" + KGREN[g] + "</td><td>Frank: " + (KGKOD[g] || "—") + "</td></tr>"; }).join("") + "</table></div>"
      + '<div class="kdf-kart"><h3>Sap tipleri</h3><table><tr><td>FG</td><td>Aeratör</td><td>19 mm</td><td>Komet 314</td></tr><tr><td>FGXL</td><td>Aeratör uzun şaft</td><td>25 mm</td><td>Komet 315/316</td></tr><tr><td>RA</td><td>Anguldurva</td><td>22 mm</td><td>Komet 204</td></tr><tr><td>HP</td><td>Piyasemen</td><td></td><td>Komet 104</td></tr></table><p class="kdf-bilgi" style="margin-top:8px">Aeratör frezini anguldurvada kullanmak için RA adaptör kullanılabilir.</p></div>'
      + '<div class="kdf-kart"><h3>Frank sipariş kodu nasıl okunur?</h3><p class="kdf-bilgi"><b>D.856.016.G.FG</b> → D: elmas, 856: şekil, 016: çap (1,6 mm), G: yeşil kuşak, FG: aeratör. Karbidde C. ile başlar (ör. C.1S.010.RAL). Kısa yazım: “856.016 yeşil kuşak”.</p></div>'
      + "</div>";
  }

  // ---- Olaylar ----
  kok.addEventListener("click", function (e) {
    var s = e.target.closest(".kdf-sek button"); if (s) { sekme(s.dataset.s); return; }
    var o = e.target.closest(".kdf-orn button"); if (o) { bul(o.textContent); return; }
    var k = e.target.closest(".kdf-sb button"); if (k) { $(".kdf-ara input").value = (k.dataset.t === "k" ? "C." : "") + k.dataset.k; bul({ tip: k.dataset.t, sekil: k.dataset.k, kaynak: "ISO" }, false); kok.scrollIntoView({ behavior: "smooth" }); return; }
    var c = e.target.closest("[data-kopya]"); if (c) { var y = c.dataset.kopya; try { navigator.clipboard.writeText(y).then(function () { c.textContent = "Kopyalandı"; }); } catch (er) { c.textContent = y; } return; }
    var se = e.target.closest("[data-set]"); if (se) { e.preventDefault(); sekme("set"); var hd = document.getElementById("kdf-set-" + se.dataset.set); if (hd) hd.scrollIntoView({ behavior: "smooth", block: "center" }); }
  });
  $(".kdf-ara").addEventListener("submit", function (e) { e.preventDefault(); bul($(".kdf-ara input").value); });

  fetch(VERI).then(function (r) { return r.json(); }).then(function (d) {
    V = d;
    V.forEach(function (r) { var key = anah(r[4], r[0]); (IDX[key] = IDX[key] || []).push(r); });
    setler(); katalog(); rehber();
    var q = (location.hash.match(/^#kod=(.+)$/) || [])[1];
    bul(q ? decodeURIComponent(q) : "6856.314.016");
  }).catch(function () { bolum("kod").innerHTML = '<p class="kdf-bos">Frez listesi yüklenemedi. Sayfayı yenileyin ya da <a href="' + WA + '">WhatsApp hattımıza</a> yazın.</p>'; });
})();
