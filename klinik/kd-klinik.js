/* KD-KLINIK: kristaldisdeposu.com "Hazır Klinik Paketi" sayfası (/sayfa/klinik-paketi).
   Sayfada <div id="kd-klinik-paketi"></div> varsa çalışır (kd-site.js yükler).
   Hekim ünit sayısını seçer (kompresör ve aspiratör buna göre önerilir), paketle başlar, cihazları sitedeki ürünlerden seçer.
   Üye girişi yapmış hekime üye fiyatlarıyla ödeme planı (%20 peşinat, kalanı 8 ay TL vade) ve proforma teklif gösterilir.
   Talep Supabase "klinik-paket" fonksiyonuna gider, yöneticiye anında bildirim düşer. */
(function () {
  var kok = document.getElementById("kd-klinik-paketi");
  if (!kok || kok.__kdk) return; kok.__kdk = 1;
  var FN = "https://aemknifladpzuueyztay.supabase.co/functions/v1/klinik-paket";
  var ANON = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFlbWtuaWZsYWRwenV1ZXl6dGF5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTMyNTk1ODQsImV4cCI6MjEwODgzNTU4NH0.61aWkcU3uTl7E5l_zVH4nvyeJVdErRysHQ_mNtuQc4M";
  var LOGO = "https://app.kristaldisdeposu.com/klinik/logo.png";
  var email = typeof window.kdUyeEposta === "string" && window.kdUyeEposta.indexOf("@") > 0 ? window.kdUyeEposta : "";
  var girisli = !!email || !!document.querySelector('a[href="/cikis"]');
  var epostaHazir = email || !girisli ? Promise.resolve() : fetch("/", { credentials: "same-origin" }).then(function (r) { return r.text(); }).then(function (h) {
    var m = h.match(/window\.kdUyeEposta\s*=\s*"([^"]*)"/); if (m && m[1].indexOf("@") > 0) email = m[1];
  }).catch(function () {});
  function cagir(g) { return epostaHazir.then(function () { g.email = email || undefined; return fetch(FN, { method: "POST", headers: { "Content-Type": "application/json", apikey: ANON, Authorization: "Bearer " + ANON }, body: JSON.stringify(g) }).then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.error || j.message || "Bir hata oluştu."); return j; }); }); }); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function tl(n) { return Number(n).toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " TL"; }

  var css = ""
    + "#kd-klinik-paketi{--alt:#c9a24b;--alt2:#9a7623;--komur:#2b2724;--cz:#e8e3d8;--sol:#6b6f76;max-width:1200px;margin:0 auto;padding:8px 4px 40px;color:#1f2328;font-family:inherit}"
    + "#kd-klinik-paketi *{box-sizing:border-box;min-width:0}"
    + ".kdk-ic{display:grid;grid-template-columns:minmax(0,1fr) 360px;gap:22px}@media(max-width:860px){.kdk-ic{grid-template-columns:1fr}}"
    + ".kdk-ic h1{margin:0 0 4px;font-size:28px;font-weight:800}.kdk-ic>div>p{margin:0 0 14px;color:var(--sol)}"
    + ".kdk-adim{margin:14px 0 6px;font-weight:800}"
    + ".kdk-sec{display:flex;gap:8px;flex-wrap:wrap}.kdk-sec button{border:1px solid var(--cz);background:#fff;border-radius:999px;padding:8px 15px;font:inherit;font-weight:700;cursor:pointer}.kdk-sec button.on{background:var(--komur);color:#fff;border-color:var(--komur)}"
    + ".kdk-sl{display:grid;gap:8px;margin-top:6px}.kdk-sat{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.3fr) auto;gap:10px;align-items:center;border:1px solid var(--cz);border-radius:12px;padding:10px 12px;background:#fff}"
    + ".kdk-sat.on{border-color:var(--alt);background:#fdf8ec}.kdk-sat label{display:flex;flex-wrap:wrap;gap:6px;align-items:center;font-size:14.5px;cursor:pointer}.kdk-sat input{accent-color:#c9a24b;width:18px;height:18px}"
    + ".kdk-sat select{width:100%;border:1px solid var(--cz);border-radius:8px;padding:8px;font:inherit;font-size:14px;background:#fff}.kdk-sat a{color:var(--alt2)!important;font-weight:800;font-size:13px;white-space:nowrap}"
    + ".kdk-sat .ad{color:var(--sol);font-weight:700}.kdk-sat .oner{width:100%;color:var(--alt2);font-size:12.5px;font-weight:700}@media(max-width:700px){.kdk-sat{grid-template-columns:1fr}}"
    + ".kdk-oz{background:var(--komur);color:#f4efe6;border-radius:14px;padding:18px;display:grid;gap:10px;align-content:start;position:sticky;top:12px}"
    + ".kdk-oz h4{margin:0;color:#fff;font-size:17px}.kdk-oz ol{margin:0;padding-left:18px;font-size:14px;color:#e9e2d6}.kdk-oz input{width:100%;border:0;border-radius:9px;padding:10px;font:inherit}"
    + ".kdk-oz button{background:var(--alt);border:0;border-radius:10px;padding:12px;font:inherit;font-weight:800;cursor:pointer}.kdk-oz button[disabled]{opacity:.6}.kdk-oz small{color:#cfc6b8}.kdk-oz a{color:#f0d79a!important}"
    + ".kdk-plan{width:100%;border-collapse:collapse;font-size:13.5px}.kdk-plan td{padding:4px 0;border-bottom:1px solid #4a423a}.kdk-plan td+td{text-align:right;font-weight:700}.kdk-plan .t td{color:#f0d79a;font-size:15px;border:0;padding-top:8px}"
    + ".kdk-hata{background:#fdecec;color:#8a1f1f;border-radius:9px;padding:8px 10px;font-size:13.5px}"
    + ".kdk-mod{position:fixed;inset:0;background:rgba(20,20,20,.6);z-index:99999;overflow:auto;padding:20px}.kdk-mod .kag{max-width:820px;margin:0 auto;background:#fff;border-radius:8px;padding:28px 30px;font-size:13px;color:#1d2230}"
    + ".kdk-mod .ust{display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #b8892d;padding-bottom:10px}.kdk-mod .ust img{height:58px;border-radius:6px}.kdk-mod h2{margin:0;font-size:22px;color:#1f2a44;text-align:right}"
    + ".kdk-mod .kut{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:12px 0}.kdk-mod .kut div{border:1px solid #d9d2c2;border-radius:6px;padding:8px 10px}.kdk-mod .kut b{color:#b8892d;font-size:11px}"
    + ".kdk-mod table{width:100%;border-collapse:collapse}.kdk-mod th{background:#1f2a44;color:#fff;font-size:11px;padding:6px;text-align:left}.kdk-mod td{border-bottom:1px solid #e5e1d8;padding:5px 6px;vertical-align:top}.kdk-mod .r{text-align:right;white-space:nowrap}.kdk-mod .c{text-align:center}"
    + ".kdk-mod .alt{display:grid;grid-template-columns:1.1fr 1fr;gap:14px;margin-top:14px}@media(max-width:640px){.kdk-mod .alt,.kdk-mod .kut{grid-template-columns:1fr}}.kdk-mod .kutu{border:1px solid #d9d2c2;border-radius:6px;padding:8px 10px}.kdk-mod ol{margin:0;padding-left:16px}"
    + ".kdk-mod .imza{display:grid;grid-template-columns:1fr 1fr;gap:30px;margin-top:24px;text-align:center}.kdk-mod .imza div{border-top:1px solid #999;padding-top:6px;height:60px}"
    + ".kdk-mod .bt{display:flex;gap:8px;justify-content:flex-end;max-width:820px;margin:0 auto 10px}.kdk-mod .bt button{border:0;border-radius:8px;padding:10px 16px;font:inherit;font-weight:800;cursor:pointer;background:#c9a24b}.kdk-mod .bt button+button{background:#fff}"
    + "@media print{body *{visibility:hidden}.kdk-mod,.kdk-mod .kag,.kdk-mod .kag *{visibility:visible}.kdk-mod{position:absolute;inset:0;background:#fff;padding:0}.kdk-mod .bt{display:none}}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  var SL = [["unit", "Dental ünit", /Woson Wozo$/, /Woson Wozo$/], ["komp", "Kompresör", null, null], ["asp", "Cerrahi aspiratör", null, null], ["pano", "Panoramik / tomografi", /Compact2D/, /Compact2D/], ["oto", "Otoklav", /Yeson/, /Lina/], ["rx", "Ağız içi röntgen", /Rundeer/, /Rundeer/], ["rvg", "RVG sensör", /Nanopix/, /Nanopix/], ["endo", "Endomotor", /Fanta/, /Motopex/], ["fizyo", "Fizyodispenser", /İmplant Air/, /Plus Led/], ["tara", "Ağız içi tarayıcı", null, /KP Smile/], ["koter", "Koter cihazı", null, null], ["beyaz", "Flash beyazlatma cihazı", null, null]];
  var BOYK = { 1: /Tornado 2 Kurutuculu/, 2: /Tornado 2 Kurutuculu/, 3: /Tornado 4 Kurutuculu/, 4: /Tornado 4 Kurutuculu/, 6: /Quattro/ };
  var BOYA = { 1: /VS ?300/, 2: /VS ?600/, 3: /VS ?1200/, 4: /VS ?1200/, 6: /VS ?1200/ };
  var NOT = { komp: { 1: "2 hekime kadar", 2: "2 hekime kadar", 3: "4 hekime kadar", 4: "4 hekime kadar", 6: "büyük klinikler için" }, asp: { 1: "1 hekim için", 2: "2 hekim, 3 odaya kadar", 3: "4 hekim, 6 odaya kadar", 4: "4 hekim, 6 odaya kadar", 6: "4 hekim, 6 odaya kadar" } };
  var C = {}, UYE = false, U = 2, P = "pre", SEC = {};
  function adet(k) { return k === "unit" ? (U === 4 ? 4 : U === 6 ? 6 : U) : 1; }
  function bul(k, re) { return re ? (C[k] || []).findIndex(function (x) { return re.test(x.ad); }) : -1; }
  function paketKur() { SEC = {}; SL.forEach(function (s) { var k = s[0], i = k === "komp" ? bul(k, BOYK[U]) : k === "asp" ? bul(k, BOYA[U]) : bul(k, P === "eko" ? s[2] : s[3]); if (P === "bos" && k !== "komp" && k !== "asp" && k !== "unit") i = -1; SEC[k] = i; }); }

  kok.innerHTML = '<div class="kdk-ic"><div><h1>Hazır Klinik Paketi</h1><p>Kliniğinizi sitedeki cihazlardan kendiniz kurun; ünit sayınıza uygun kompresör ve aspiratörü biz önerelim.</p>'
    + '<div class="kdk-adim">1. Kaç ünitlik klinik açıyorsunuz?</div><div class="kdk-sec" id="kdk-un">' + [[1, "1 ünit"], [2, "2 ünit"], [3, "3 ünit"], [4, "4–5 ünit"], [6, "6+ ünit"]].map(function (x) { return '<button type="button" data-u="' + x[0] + '">' + x[1] + "</button>"; }).join("") + "</div>"
    + '<div class="kdk-adim">2. Hazır paketle başlayın, sonra değiştirin</div><div class="kdk-sec" id="kdk-pk"><button type="button" data-p="eko">Ekonomik</button><button type="button" data-p="pre">Premium</button><button type="button" data-p="bos">Boş liste</button></div>'
    + '<div class="kdk-adim">3. Cihazlarınızı seçin</div><div class="kdk-sl" id="kdk-sl"><p style="color:#6b6f76">Cihazlar yükleniyor…</p></div></div><aside class="kdk-oz" id="kdk-oz"></aside></div>';
  var $ = function (s) { return kok.querySelector(s); };

  function ciz() {
    $("#kdk-sl").innerHTML = SL.map(function (s) {
      var k = s[0], i = SEC[k], l = C[k] || []; if (!l.length) return "";
      return '<div class="kdk-sat ' + (i >= 0 ? "on" : "") + '"><label><input type="checkbox" data-k="' + k + '" ' + (i >= 0 ? "checked" : "") + "> <b>" + s[1] + "</b>" + (k === "unit" ? ' <span class="ad">× ' + adet(k) + "</span>" : "") + (NOT[k] ? ' <span class="oner">Ünit sayınıza göre: ' + NOT[k][U] + "</span>" : "") + "</label>"
        + '<select data-k="' + k + '"><option value="-1">— Seçmedim —</option>' + l.map(function (x, j) { return '<option value="' + j + '"' + (j === i ? " selected" : "") + ">" + esc(x.ad) + "</option>"; }).join("") + "</select>"
        + (i >= 0 ? '<a href="' + esc(l[i].url) + '" target="_blank" rel="noopener">Ürünü gör</a>' : "<span></span>") + "</div>";
    }).join("");
    kok.querySelectorAll("#kdk-un button").forEach(function (b) { b.classList.toggle("on", +b.dataset.u === U); });
    kok.querySelectorAll("#kdk-pk button").forEach(function (b) { b.classList.toggle("on", b.dataset.p === P); });
    ozet();
  }
  function secili() { return SL.filter(function (s) { return SEC[s[0]] >= 0 && C[s[0]] && C[s[0]][SEC[s[0]]]; }).map(function (s) { var x = C[s[0]][SEC[s[0]]]; return { slot: s[0], baslik: s[1], id: x.id, ad: x.ad, adet: adet(s[0]), fiyat: x.fiyat, kdv: x.kdv }; }); }
  function plan(gen) { var pes = Math.round(gen * 20) / 100, ay = Math.round((gen - pes) / 8 * 100) / 100, son = Math.round((gen - pes - ay * 7) * 100) / 100; return { pes: pes, ay: ay, son: son }; }
  function ozet() {
    var s = secili(), o = $("#kdk-oz"), d = o.querySelector("[data-f]") ? { ad: o.querySelector('[data-f="ad"]').value, tel: o.querySelector('[data-f="tel"]').value, sehir: o.querySelector('[data-f="sehir"]').value } : { ad: "", tel: "", sehir: "" };
    var top = "";
    if (UYE) {
      var gen = s.reduce(function (t, k) { return t + (k.fiyat || 0) * k.adet * (1 + (k.kdv || 0) / 100); }, 0), p = plan(gen);
      top = '<table class="kdk-plan"><tr><td>Peşinat (%20)</td><td>' + tl(p.pes) + "</td></tr>" + [1, 2, 3, 4, 5, 6, 7, 8].map(function (i) { return "<tr><td>" + i + ". ay</td><td>" + tl(i === 8 ? p.son : p.ay) + "</td></tr>"; }).join("") + '<tr class="t"><td>Toplam (KDV dahil)</td><td>' + tl(gen) + "</td></tr></table>";
    } else top = '<small>Ödeme planınızı ve tutarları görmek için <a href="/uye-girisi">diş hekimi üye girişi</a> yapın.</small>';
    o.innerHTML = "<h4>Listeniz (" + s.length + " cihaz)</h4><ol>" + s.map(function (k) { return "<li>" + esc(k.ad) + (k.slot === "unit" ? " × " + k.adet : "") + "</li>"; }).join("") + "</ol>"
      + '<div style="border-top:1px solid #4a423a;padding-top:10px"><b style="color:#f0d79a">Ödeme planı</b><div style="font-size:13px;color:#cfc6b8;margin:2px 0 8px">%20 peşinat, kalanı 8 ay TL vade</div>' + top + "</div>"
      + '<input data-f="ad" placeholder="Ad soyad" value="' + esc(d.ad) + '"><input data-f="tel" placeholder="Cep telefonu" inputmode="tel" value="' + esc(d.tel) + '"><input data-f="sehir" placeholder="Şehir" value="' + esc(d.sehir) + '">'
      + '<div id="kdk-h"></div><button type="button" id="kdk-gonder">Bu listeyle teklif iste</button><small>Ekibimiz sizi arayıp listeyi ve kurulumu netleştirir.</small>';
  }
  function teklifGoster(r, f) {
    var bugun = new Date().toLocaleDateString("tr-TR"), p = plan(r.genelToplam), aylar = [];
    for (var i = 1; i <= 8; i++) { var dt = new Date(); dt.setMonth(dt.getMonth() + i); aylar.push(dt.toLocaleDateString("tr-TR", { month: "long", year: "numeric" })); }
    var m = document.createElement("div"); m.className = "kdk-mod";
    m.innerHTML = '<div class="bt"><button type="button" data-y>Yazdır / PDF</button><button type="button" data-k>Kapat</button></div><div class="kag">'
      + '<div class="ust"><img src="' + LOGO + '" alt="Kristal Diş Deposu"><div><h2>PROFORMA TEKLİF</h2><div style="text-align:right">Teklif No: ' + esc(r.teklifNo) + " · Tarih: " + bugun + "</div></div></div>"
      + '<div class="kut"><div><b>SATICI</b><br><strong>Kristal Diş Deposu – Ahmet Argunhan</strong><br>Cumhuriyet Mah. Tennuri Sok. No:13/C, Melikgazi / Kayseri<br>Tel: 0534 086 77 00 · info@kristaldisdeposu.com</div><div><b>ALICI</b><br><strong>' + esc(f.ad) + "</strong><br>" + (f.sehir ? "Şehir: " + esc(f.sehir) + "<br>" : "") + "Tel: " + esc(f.tel) + "</div></div>"
      + '<div style="font-weight:600;margin:4px 0 8px">Konu: ' + esc(f.unit) + " ünitlik klinik kurulumu – cihaz ve ekipman teklifi</div>"
      + '<table><tr><th>No</th><th>Ürün</th><th class="c">Adet</th><th class="r">Birim Fiyat (TL)</th><th class="c">KDV</th><th class="r">Tutar (TL)</th></tr>' + r.kalemler.map(function (k, i) { return '<tr><td class="c">' + (i + 1) + "</td><td><b>" + esc(k.baslik) + "</b><br>" + esc(k.ad) + '</td><td class="c">' + k.adet + '</td><td class="r">' + tl(k.fiyat).replace(" TL", "") + '</td><td class="c">%' + k.kdv + '</td><td class="r">' + tl(k.tutar).replace(" TL", "") + "</td></tr>"; }).join("") + "</table>"
      + '<table style="width:300px;margin:8px 0 0 auto"><tr><td>Ara toplam</td><td class="r">' + tl(r.araToplam) + "</td></tr>" + (r.kdv10 ? '<tr><td>KDV %10</td><td class="r">' + tl(r.kdv10) + "</td></tr>" : "") + (r.kdv20 ? '<tr><td>KDV %20</td><td class="r">' + tl(r.kdv20) + "</td></tr>" : "") + '<tr><td style="background:#1f2a44;color:#fff;font-weight:800">Genel toplam</td><td class="r" style="background:#1f2a44;color:#fff;font-weight:800">' + tl(r.genelToplam) + "</td></tr></table>"
      + '<div class="alt"><div class="kutu"><b>Ödeme planı: %20 peşinat, kalanı 8 ay TL vade</b><table><tr><td>Peşinat (%20)</td><td>Sipariş onayında</td><td class="r">' + tl(p.pes) + "</td></tr>" + aylar.map(function (a, i) { return "<tr><td>" + (i + 1) + ". taksit</td><td>" + a + '</td><td class="r">' + tl(i === 7 ? p.son : p.ay) + "</td></tr>"; }).join("") + "</table></div>"
      + '<div class="kutu"><b>TEKLİF KOŞULLARI</b><ol><li>Fiyatlar Türk lirası cinsindendir; birim fiyatlar KDV hariçtir, KDV genel toplama eklenmiştir.</li><li>Ödeme: toplam tutarın %20’si peşin, kalan %80’i 8 eşit aylık taksitle TL olarak ödenir.</li><li>Teklif geçerlilik süresi: 15 gün.</li><li>Kompresör ve aspiratör, klinikteki ünit sayısına göre seçilmiştir.</li><li>Teslimat ve kurulum yüklenici firmaya aittir.</li></ol></div></div>'
      + '<div class="imza"><div>Kristal Diş Deposu<br>Kaşe / İmza</div><div>Alıcı – ' + esc(f.ad) + "<br>Kaşe / İmza</div></div></div>";
    document.body.appendChild(m);
    m.querySelector("[data-y]").onclick = function () { try { window.print(); } catch (e) {} };
    m.querySelector("[data-k]").onclick = function () { m.remove(); };
  }

  kok.addEventListener("click", function (e) {
    var u = e.target.closest("#kdk-un button"); if (u) { U = +u.dataset.u; SEC.komp = bul("komp", BOYK[U]); SEC.asp = bul("asp", BOYA[U]); ciz(); return; }
    var p = e.target.closest("#kdk-pk button"); if (p) { P = p.dataset.p; paketKur(); ciz(); return; }
    if (e.target.id === "kdk-gonder") {
      var o = $("#kdk-oz"), b = e.target, h = $("#kdk-h"), f = { ad: o.querySelector('[data-f="ad"]').value.trim(), tel: o.querySelector('[data-f="tel"]').value.trim(), sehir: o.querySelector('[data-f="sehir"]').value.trim(), unit: U === 4 ? "4–5" : U === 6 ? "6+" : String(U) };
      var s = secili(); if (!s.length) { h.innerHTML = '<div class="kdk-hata">Listenize en az bir cihaz ekleyin.</div>'; return; }
      b.disabled = true; b.textContent = "Gönderiliyor…"; h.innerHTML = "";
      cagir({ islem: "talep", ad: f.ad, telefon: f.tel, sehir: f.sehir, unit: f.unit, paket: P, kalemler: s.map(function (k) { return { slot: k.slot, id: k.id, adet: k.adet }; }) }).then(function (r) {
        b.textContent = "Talebiniz alındı"; h.innerHTML = '<small style="color:#f0d79a">Teşekkürler. Teklif numaranız ' + esc(r.teklifNo) + "; ekibimiz en kısa sürede sizi arayacak.</small>";
        if (r.uye && r.kalemler) teklifGoster(r, f);
      }).catch(function (x) { b.disabled = false; b.textContent = "Bu listeyle teklif iste"; h.innerHTML = '<div class="kdk-hata">' + esc(x.message) + "</div>"; });
    }
  });
  kok.addEventListener("change", function (e) {
    var k = e.target.dataset && e.target.dataset.k; if (!k) return;
    if (e.target.tagName === "SELECT") SEC[k] = +e.target.value; else SEC[k] = e.target.checked ? Math.max(0, SEC[k]) : -1;
    ciz();
  });

  cagir({ islem: "liste" }).then(function (r) { C = r.slotlar || {}; UYE = !!r.uye; paketKur(); ciz(); })
    .catch(function () { $("#kdk-sl").innerHTML = '<p class="kdk-hata">Cihaz listesi yüklenemedi. Sayfayı yenileyin ya da WhatsApp hattımıza yazın: 0534 086 77 00</p>'; });
})();
