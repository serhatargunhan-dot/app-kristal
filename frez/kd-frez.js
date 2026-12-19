/* KD-FREZ: kristaldisdeposu.com "Frez Bulucu" sayfası.
   Sayfada <div id="kd-frez-bulucu"></div> varsa çalışır (kd-site.js bu dosyayı o zaman yükler).
   Hekim Komet / Meisinger kodu ya da ISO şekil numarası yazar; aynı şekil, çap ve kuşak rengindeki
   Frank Dental frezi gösterilir. Veri: frez/veri.json (sitedeki Frank elmas frezlerden üretilir).
   Fiyat gösterilmez; ürün sayfasında üye girişinden sonra görünür. */
(function () {
  var kok = document.getElementById("kd-frez-bulucu");
  if (!kok || kok.__kdf) return; kok.__kdf = 1;
  var VERI = "https://app.kristaldisdeposu.com/frez/veri.json?v=20261220";
  var URUN = "/urun/", RESIM = "/idea/";
  var GREN = { siyah: ["#2a2a2a", "Siyah", "süper kaba"], yesil: ["#2f8f4e", "Yeşil", "kaba"], mavi: ["#2f6fd0", "Mavi", "standart"], kirmizi: ["#d23b32", "Kırmızı", "ince"], sari: ["#e8c21d", "Sarı", "ekstra ince"], beyaz: ["#f4f4f4", "Beyaz", "ultra ince"] };
  var SAP = { FG: "Aeratör (FG)", RA: "Anguldurva (RA)", HP: "Piyasemen (HP)" };
  var V = [], SEKIL = {};
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function uniq(a) { var o = [], g = {}; a.forEach(function (x) { if (!g[x]) { g[x] = 1; o.push(x); } }); return o; }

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
    + ".kdf-sek button{background:none;border:0;border-bottom:3px solid transparent;padding:12px 14px;font:inherit;font-weight:700;color:var(--sol);cursor:pointer;white-space:nowrap}"
    + ".kdf-sek button.on{color:#22201d;border-color:var(--altin)}"
    + ".kdf-gren{display:flex;flex-wrap:wrap;gap:8px 16px;font-size:13px;color:var(--sol);margin-bottom:16px}.kdf-gren span{display:inline-flex;align-items:center;gap:6px}"
    + ".kdf-nok{width:13px;height:13px;border-radius:50%;display:inline-block;border:1px solid rgba(0,0,0,.15);vertical-align:-2px}"
    + ".kdf-bos{color:var(--sol);padding:20px 0}"
    + ".kdf-coz{background:#fff;border:1px solid var(--cizgi);border-radius:14px;padding:14px 16px;margin-bottom:18px;display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;font-size:15px}"
    + ".kdf-coz .ok{color:var(--altin2);font-weight:800}.kdf-etk{background:#f3ecdf;border-radius:8px;padding:3px 10px;font-weight:700}"
    + ".kdf-ana{display:grid;grid-template-columns:minmax(0,300px) minmax(0,1fr);gap:22px}@media(max-width:760px){.kdf-ana{grid-template-columns:1fr}}"
    + ".kdf-kart{background:#fff;border:1px solid var(--cizgi);border-radius:16px;padding:18px;display:flex;flex-direction:column;gap:10px}"
    + ".kdf-res{height:200px;display:flex;justify-content:center;align-items:center;background:#f8f5ef;border-radius:12px;padding:10px;overflow:hidden}"
    + ".kdf-res img{max-height:100%;max-width:100%;object-fit:contain}.kdf-res svg{height:100%;width:auto}"
    + ".kdf-kart h3{margin:0;font-size:16px;line-height:1.35}.kdf-kart small{color:var(--sol);font-size:12.5px}"
    + ".kdf-b{display:inline-flex;justify-content:center;align-items:center;min-height:44px;border-radius:10px;font-weight:800;text-decoration:none;padding:0 16px;background:var(--altin);color:#2b2724!important}"
    + ".kdf-h2{font-size:19px;margin:0 0 10px;font-weight:800}"
    + ".kdf-satir{display:grid;grid-template-columns:120px minmax(0,1fr);gap:10px;align-items:center;margin-bottom:8px}@media(max-width:480px){.kdf-satir{grid-template-columns:1fr;gap:4px}}"
    + ".kdf-satir b{font-size:14px;color:var(--sol);font-weight:700}"
    + ".kdf-boy{display:flex;flex-wrap:wrap;gap:6px}"
    + ".kdf-boy a{display:inline-flex;align-items:center;border:1px solid var(--cizgi);background:#fff;border-radius:9px;padding:5px 10px;text-decoration:none;color:#22201d!important;font-weight:700;font-size:14px;min-height:36px}"
    + ".kdf-boy a:hover{border-color:var(--altin)}.kdf-boy a.sec{border:2px solid var(--altin)}"
    + ".kdf-ted{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:14px}.kdf-ted p{margin:0;color:var(--sol);font-size:14px}"
    + ".kdf-sb{display:flex;flex-wrap:wrap;gap:8px}"
    + ".kdf-sb button{display:flex;flex-direction:column;align-items:center;gap:3px;background:#f6f1e8;border:1px solid transparent;border-radius:10px;padding:7px 9px 5px;cursor:pointer;color:#22201d;font:inherit;font-weight:800;font-size:13px;min-width:60px}"
    + ".kdf-sb button:hover{border-color:var(--altin)}.kdf-sb svg{height:54px;width:auto}"
    + ".kdf-aile{margin-bottom:22px}.kdf-aile h3{margin:0 0 8px;font-size:16px}"
    + ".kdf-alt{font-size:12.5px;color:var(--sol);margin-top:30px}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  // Şekil ailesi ve çizimi (fotoğraf yoksa)
  function aile(r) {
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

  // Kod çözümleme: Komet önek greni (8 kırmızı, 6 yeşil, 5 siyah), sap kodu (314 FG, 204 RA, 104 HP), çap (1/10 mm)
  var SAPKOD = { "514": "FG", "313": "FG", "314": "FG", "315": "FG", "316": "FG", "204": "RA", "205": "RA", "104": "HP" };
  var KELIME = { fg: "FG", fgl: "FG", fgxl: "FG", ra: "RA", ral: "RA", raxl: "RA", hp: "HP", aerator: "FG", "aeratör": "FG", anguldurva: "RA", piyasemen: "HP", siyah: "siyah", kaba: "yesil", yesil: "yesil", "yeşil": "yesil", mavi: "mavi", standart: "mavi", kirmizi: "kirmizi", "kırmızı": "kirmizi", ince: "kirmizi", sari: "sari", "sarı": "sari", beyaz: "beyaz" };
  var HARF = { F: "kirmizi", C: "yesil", G: "yesil", SC: "siyah", SG: "siyah", EF: "sari", UF: "beyaz", M: "mavi" };
  function coz(t) {
    var s = String(t).trim().toLocaleUpperCase("tr").replace(/Ø/g, " ");
    if (!s) return null;
    var o = { sekil: null, boy: null, renk: null, sap: null };
    var p = s.split(/[\s.,\-\/]+/).filter(Boolean), m;
    if (p.length === 1 && /^\d{9,10}$/.test(p[0])) { m = p[0].match(/^([865])?(\d{3})(\d{3})(\d{3})$/); if (m) p = [(m[1] || "") + m[2], m[3], m[4]]; }
    for (var i = 0; i < p.length; i++) {
      var x = p[i], k = KELIME[x.toLocaleLowerCase("tr")];
      if (k) { if (SAP[k]) o.sap = k; else o.renk = k; continue; }
      if (!o.sekil) {
        m = x.match(/^([865])(\d{3}[A-Z]{0,3})$/);
        if (m && SEKIL[m[2]]) { o.sekil = m[2]; o.renk = o.renk || { 8: "kirmizi", 6: "yesil", 5: "siyah" }[m[1]]; continue; }
        m = x.match(/^(Z?\d{3}[A-Z]{0,3}?)(EF|UF)?$/);
        if (m && SEKIL[m[1]]) { o.sekil = m[1]; if (m[2]) o.renk = HARF[m[2]]; continue; }
      }
      if (SAPKOD[x] && o.sekil) { o.sap = SAPKOD[x]; continue; }
      if (/^0?\d{2,3}$/.test(x) && o.sekil && !o.boy) { var b = ("000" + x).slice(-3); if (+b >= 5 && +b <= 70) { o.boy = b; continue; } }
      if (HARF[x] && o.sekil) { o.renk = HARF[x]; continue; }
    }
    return o.sekil ? o : { hata: 1 };
  }

  kok.innerHTML = '<div class="kdf-bas"><div><h1>Bildiğiniz frez kodunu yazın, <b>Frank Dental</b> karşılığını bulun</h1>'
    + '<p>Komet ya da Meisinger kodu, ISO şekil numarası veya “856 016 yeşil” gibi kısa bir tarif yeterli. Aynı şekil, çap ve grendeki Frank frezini gösteriyoruz.</p>'
    + '<form class="kdf-ara" autocomplete="off"><input placeholder="Örn. 6856.314.016" aria-label="Frez kodu"><button>Bul</button></form>'
    + '<div class="kdf-orn">Deneyin:</div></div><div class="kdf-vit"></div></div>'
    + '<div class="kdf-sek" role="tablist"><button data-s="kod" class="on">Kod ile bul</button><button data-s="tedavi">Tedaviye göre</button><button data-s="katalog">Tüm şekiller</button></div>'
    + '<div class="kdf-gren"></div><div class="kdf-s" data-s="kod"><p class="kdf-bos">Frez listesi yükleniyor…</p></div><div class="kdf-s" data-s="tedavi" hidden></div><div class="kdf-s" data-s="katalog" hidden></div>'
    + '<p class="kdf-alt">Şekil numaraları ISO frez standardına göredir. Eşleştirme hekime kolaylık için yapılmıştır; tedaviye uygun frez seçimi hekime aittir. Fiyatlar diş hekimi üye girişinden sonra ürün sayfasında görünür. Aradığınızı bulamazsanız <a href="https://wa.me/905340867700" target="_blank" rel="noopener">WhatsApp hattımıza</a> yazabilirsiniz.</p>';
  function $(q) { return kok.querySelector(q); }
  function bolum(s) { return kok.querySelector('.kdf-s[data-s="' + s + '"]'); }
  function sekme(s) {
    kok.querySelectorAll(".kdf-sek button").forEach(function (b) { b.classList.toggle("on", b.dataset.s === s); });
    kok.querySelectorAll(".kdf-s").forEach(function (d) { d.hidden = d.dataset.s !== s; });
  }
  $(".kdf-gren").innerHTML = "Kuşak rengi elmas grenini gösterir: " + ["siyah", "yesil", "mavi", "kirmizi", "sari"].map(function (g) { return "<span>" + nokta(g) + GREN[g][1] + " · " + GREN[g][2] + "</span>"; }).join("");
  $(".kdf-vit").innerHTML = [["rond", "kirmizi"], ["konik", "yesil"], ["chamfer", "mavi"], ["alev", "sari"], ["silindir", "siyah"], ["labut", "kirmizi"]].map(function (a) { return cizim(a[0], a[1]); }).join("");
  var ORN = ["6856.314.016", "8379.314.023", "801-010", "879K 016 EF", "5837 012", "836 RA"];
  $(".kdf-orn").innerHTML += " " + ORN.map(function (o) { return '<button type="button">' + o + "</button>"; }).join(" ");

  function bul(t, yaz) {
    var q = typeof t === "string" ? coz(t) : t, el = bolum("kod");
    sekme("kod");
    if (!q) { el.innerHTML = '<p class="kdf-bos">Bir frez kodu yazın ya da örneklerden birini seçin.</p>'; return; }
    if (q.hata) { el.innerHTML = '<p class="kdf-bos">“' + esc(t) + '” için şekil numarası bulamadık. 856, 801, 879K gibi ISO şekil numarasını içeren kodu yazın ya da “Tüm şekiller” sekmesinden seçin.</p>'; return; }
    if (yaz !== false && typeof t === "string") $(".kdf-ara input").value = t;
    var ayni = V.filter(function (r) { return r[0] === q.sekil; });
    var sap = q.sap && ayni.some(function (r) { return r[3] === q.sap; }) ? q.sap : (ayni.some(function (r) { return r[3] === "FG"; }) ? "FG" : ayni[0][3]);
    var aday = ayni.filter(function (r) { return r[3] === sap; });
    var boylar = uniq(aday.map(function (r) { return r[1]; }).filter(Boolean)).sort();
    var boy = q.boy && boylar.indexOf(q.boy) >= 0 ? q.boy : null, yakin = false;
    if (q.boy && !boy && boylar.length) { boy = boylar.reduce(function (a, b) { return Math.abs(b - q.boy) < Math.abs(a - q.boy) ? b : a; }); yakin = true; }
    var renkler = uniq(aday.map(function (r) { return r[2]; }));
    var renk = q.renk && renkler.indexOf(q.renk) >= 0 ? q.renk : null, renkYok = q.renk && !renk;
    if (!renk) renk = renkler.indexOf("mavi") >= 0 ? "mavi" : renkler[0];
    var tam = aday.filter(function (r) { return (!boy || r[1] === boy) && r[2] === renk; })[0] || aday.filter(function (r) { return !boy || r[1] === boy; })[0] || aday[0];
    var tablo = Object.keys(GREN).filter(function (g) { return renkler.indexOf(g) >= 0; }).map(function (g) {
      return '<div class="kdf-satir"><b>' + nokta(g) + " " + GREN[g][2] + '</b><div class="kdf-boy">' + aday.filter(function (r) { return r[2] === g; }).sort(function (x, y) { return x[1] < y[1] ? -1 : 1; }).map(function (r) {
        return '<a href="' + URUN + esc(r[5]) + '" class="' + (r === tam ? "sec" : "") + '">Ø ' + esc(r[1] || "–") + "</a>"; }).join("") + "</div></div>";
    }).join("");
    var sapDiger = uniq(ayni.map(function (r) { return r[3]; })).filter(function (x) { return x !== sap; });
    var gorsel = tam[6] ? '<img src="' + RESIM + esc(tam[6]) + '" alt="" loading="lazy">' : cizim(aile(tam), tam[2]);
    el.innerHTML = '<div class="kdf-coz"><span>Aradığınız:</span><span class="kdf-etk">' + esc(typeof t === "string" ? t : q.sekil) + '</span><span class="ok">→ Frank Dental</span>'
      + '<span class="kdf-etk">' + esc(q.sekil) + "</span>" + (boy ? '<span class="kdf-etk">Ø ' + boy + "</span>" : "")
      + '<span class="kdf-etk">' + nokta(renk) + " " + (GREN[renk] ? GREN[renk][1] : "") + '</span><span class="kdf-etk">' + SAP[sap] + "</span></div>"
      + (yakin ? '<p class="kdf-bos" style="padding:0 0 12px">Ø ' + esc(q.boy) + " bu şekilde yok; en yakın çap Ø " + boy + " gösteriliyor.</p>" : "")
      + (renkYok ? '<p class="kdf-bos" style="padding:0 0 12px">' + GREN[q.renk][1] + " gren bu şekilde yok; mevcut grenler aşağıda.</p>" : "")
      + '<div class="kdf-ana"><div class="kdf-kart"><div class="kdf-res">' + gorsel + "</div><h3>" + esc(tam[7]) + '</h3><a class="kdf-b" href="' + URUN + esc(tam[5]) + '">Ürüne git</a><small>Fiyatı görmek için üye girişi yapın.</small></div>'
      + '<div><div class="kdf-h2">' + esc(q.sekil) + " – tüm çap ve grenler</div>" + tablo
      + (sapDiger.length ? '<p style="margin-top:14px">Bu şekil ayrıca ' + sapDiger.map(function (x) { return '<a href="#" data-sap="' + x + '">' + SAP[x] + "</a>"; }).join(" ve ") + " için de var.</p>" : "") + "</div></div>";
    var im = el.querySelector(".kdf-res img"); if (im) im.onerror = function () { im.parentNode.innerHTML = cizim(aile(tam), tam[2]); };
    el.querySelectorAll("[data-sap]").forEach(function (b) { b.onclick = function (e) { e.preventDefault(); bul({ sekil: q.sekil, boy: q.boy, renk: q.renk, sap: b.dataset.sap }, false); }; });
  }

  var TEDAVI = [
    ["Kavite açma", "Mine ve dentinde giriş, kavite hazırlığı.", ["801", "830", "835", "836"]],
    ["Endodontik giriş kavitesi", "Pulpa odasına giriş ve kavite duvarlarını düzleştirme.", ["801L", "882", "856"]],
    ["Kron preparasyonu – chamfer basamak", "Kuron ve köprü için oluklu (chamfer) basamak.", ["856", "877K", "878K", "879K"]],
    ["Kron preparasyonu – omuz basamak", "Seramik kronlar için düz omuz basamak.", ["835", "836", "837", "842"]],
    ["Okluzal ve palatinal aşındırma", "Ön dişlerde palatinal, arka dişlerde okluzal redüksiyon.", ["368", "379"]],
    ["Arayüz açma ve separasyon", "Komşu dişe zarar vermeden interproksimal geçiş.", ["858", "859", "859L"]],
    ["Kompozit bitim ve şekillendirme", "Restorasyon yüzeyini düzeltme ve konturlama (ince grenler).", ["862", "863", "379"]]
  ];
  function sekBtn(k) { var r = SEKIL[k]; return r ? '<button type="button" data-k="' + esc(k) + '">' + cizim(aile(r), "mavi") + esc(k) + "</button>" : ""; }
  var AILE = { rond: "Rond", armut: "Armut", silindir: "Silindir", konik: "Konik", ters: "Ters konik", chamfer: "Chamfer", alev: "Alev", igne: "İğne", labut: "Labut", diger: "Diğer" };

  kok.addEventListener("click", function (e) {
    var s = e.target.closest(".kdf-sek button"); if (s) { sekme(s.dataset.s); return; }
    var o = e.target.closest(".kdf-orn button"); if (o) { bul(o.textContent); return; }
    var k = e.target.closest(".kdf-sb button"); if (k) { $(".kdf-ara input").value = k.dataset.k; bul({ sekil: k.dataset.k }, false); kok.scrollIntoView({ behavior: "smooth" }); }
  });
  $(".kdf-ara").addEventListener("submit", function (e) { e.preventDefault(); bul($(".kdf-ara input").value); });

  fetch(VERI).then(function (r) { return r.json(); }).then(function (d) {
    V = d.filter(function (r) { return r[4] === "e"; });
    V.forEach(function (r) { if (!SEKIL[r[0]]) SEKIL[r[0]] = r; });
    bolum("tedavi").innerHTML = '<div class="kdf-ted">' + TEDAVI.map(function (t) { return '<div class="kdf-kart"><h3>' + t[0] + "</h3><p>" + t[1] + '</p><div class="kdf-sb">' + t[2].map(sekBtn).join("") + "</div></div>"; }).join("") + "</div>";
    var g = {}; Object.keys(SEKIL).forEach(function (k) { var a = aile(SEKIL[k]); (g[a] = g[a] || []).push(k); });
    bolum("katalog").innerHTML = Object.keys(AILE).filter(function (a) { return g[a]; }).map(function (a) { return '<div class="kdf-aile"><h3>' + AILE[a] + " · " + g[a].length + ' şekil</h3><div class="kdf-sb">' + g[a].sort().map(sekBtn).join("") + "</div></div>"; }).join("");
    var q = (location.hash.match(/^#kod=(.+)$/) || [])[1];
    bul(q ? decodeURIComponent(q) : "6856.314.016");
  }).catch(function () { bolum("kod").innerHTML = '<p class="kdf-bos">Frez listesi yüklenemedi. Sayfayı yenileyin ya da <a href="https://wa.me/905340867700">WhatsApp hattımıza</a> yazın.</p>'; });
})();
