/* KD-LISTE: kristaldisdeposu.com "Fiyat Listemi Hazırla" sayfası.
   Sayfada <div id="kd-liste-fiyatla"></div> varsa çalışır (tema bu dosyayı o zaman yükler).
   Liste Supabase "site-liste-fiyatla" fonksiyonuna gider; ürünler sitedeki katalogla eşleştirilir.
   Fiyatlar yalnızca giriş yapmış üyeye gösterilir. Liste ve dosya saklanmaz. */
(function () {
  var kok = document.getElementById("kd-liste-fiyatla");
  if (!kok || kok.__kdl) return; kok.__kdl = 1;
  var FN = "https://aemknifladpzuueyztay.supabase.co/functions/v1/site-liste-fiyatla";
  var ANON = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFlbWtuaWZsYWRwenV1ZXl6dGF5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTMyNTk1ODQsImV4cCI6MjEwODgzNTU4NH0.61aWkcU3uTl7E5l_zVH4nvyeJVdErRysHQ_mNtuQc4M";
  var WA = "https://wa.me/905340867700";
  var XLSX_CDN = "https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js";
  var email = typeof window.kdUyeEposta === "string" && window.kdUyeEposta.indexOf("@") > 0 ? window.kdUyeEposta : "";
  var girisli = !!email || !!document.querySelector('a[href="/cikis"]');
  // İçerik sayfalarında temanın takip kodu yok: üye e-postasını anasayfanın takip kodundan al
  var epostaHazir = email || !girisli ? Promise.resolve() : fetch("/", { credentials: "same-origin" }).then(function (r) { return r.text(); }).then(function (h) {
    var m = h.match(/window\.kdUyeEposta\s*=\s*"([^"]*)"/); if (m && m[1].indexOf("@") > 0) email = m[1];
  }).catch(function () {});

  var css = ""
    + "#kd-liste-fiyatla{--kd:#123a4a;--kd2:#0d2c38;--alt:#b8892b;--yes:#1f7a4d;--sinir:#dfe5e8;font-family:inherit;color:#1d2a30;max-width:1200px;margin:0 auto;padding:8px 4px 40px}"
    + "#kd-liste-fiyatla *{box-sizing:border-box}"
    + ".kdl-bas{background:linear-gradient(135deg,var(--kd),var(--kd2));color:#fff;border-radius:14px;padding:26px 28px;margin-bottom:18px}"
    + ".kdl-bas h1{margin:0 0 6px;font-size:26px;font-weight:700;color:#fff}.kdl-bas p{margin:0;opacity:.9;font-size:15px;line-height:1.5}"
    + ".kdl-adim{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px}.kdl-adim span{background:rgba(255,255,255,.12);border-radius:20px;padding:5px 12px;font-size:13px}"
    + ".kdl-adim b{color:#f0c46a;margin-right:4px}"
    + ".kdl-kutu{background:#fff;border:1px solid var(--sinir);border-radius:14px;padding:18px;margin-bottom:16px}"
    + ".kdl-giris{display:grid;grid-template-columns:minmax(220px,1fr) 2fr;gap:14px}@media(max-width:760px){.kdl-giris{grid-template-columns:1fr}}"
    + ".kdl-drop{border:2px dashed #9fb3bb;border-radius:12px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:18px;cursor:pointer;min-height:150px;background:#f6f9fa;transition:.15s}"
    + ".kdl-drop:hover,.kdl-drop.on{border-color:var(--alt);background:#fbf6ea}.kdl-drop strong{font-size:16px;color:var(--kd)}.kdl-drop small{color:#5b6b72;margin-top:4px}"
    + ".kdl-drop .kdl-dosya{margin-top:8px;font-size:13px;color:var(--yes);font-weight:600;word-break:break-all}"
    + ".kdl-ta{width:100%;min-height:150px;border:1px solid #c9d4d8;border-radius:12px;padding:12px;font:inherit;font-size:14px;resize:vertical}"
    + ".kdl-btns{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;align-items:center}"
    + ".kdl-b{border:0;border-radius:10px;padding:11px 20px;font:inherit;font-weight:700;font-size:15px;cursor:pointer;background:var(--alt);color:#fff;text-decoration:none;display:inline-flex;align-items:center;gap:6px}"
    + ".kdl-b:hover{filter:brightness(.95)}.kdl-b[disabled]{opacity:.55;cursor:default}"
    + ".kdl-b.ik{background:#fff;color:var(--kd);border:1px solid #c9d4d8}.kdl-b.ye{background:var(--yes)}"
    + ".kdl-not{font-size:12.5px;color:#66767d;margin-left:auto}"
    + ".kdl-uyari{background:#fff7e6;border:1px solid #f0d9a8;border-radius:10px;padding:10px 14px;font-size:14px;margin-bottom:12px}"
    + ".kdl-hata{background:#fdecec;border:1px solid #f3c1c1;color:#8a1f1f;border-radius:10px;padding:10px 14px;font-size:14px;margin-top:12px}"
    + ".kdl-yuk{display:flex;align-items:center;gap:10px;color:var(--kd);font-weight:600;margin-top:14px}"
    + ".kdl-yuk i{width:18px;height:18px;border:3px solid #c9d4d8;border-top-color:var(--alt);border-radius:50%;animation:kdlr 1s linear infinite;display:inline-block}@keyframes kdlr{to{transform:rotate(360deg)}}"
    + ".kdl-ozet{display:flex;gap:16px;flex-wrap:wrap;font-size:14px;margin-bottom:12px}.kdl-ozet b{font-size:16px}"
    + ".kdl-tab{width:100%;border-collapse:collapse;font-size:14px}"
    + ".kdl-tab th{background:#eef3f5;color:var(--kd);text-align:left;padding:9px 8px;font-size:13px;white-space:nowrap}"
    + ".kdl-tab td{border-top:1px solid #e8edef;padding:9px 8px;vertical-align:middle}"
    + ".kdl-tab tr.kapali td{opacity:.45}"
    + ".kdl-aday{display:block;max-width:100%;width:100%;text-align:left;white-space:normal;overflow-wrap:anywhere;margin:6px 0;padding:10px 12px;border:1px solid #c9d4d8;border-radius:8px;background:#fff;color:var(--kd);font:inherit;cursor:pointer}.kdl-aday:hover,.kdl-aday:focus-visible{border-color:var(--kd);background:#eef3f5}"
    + ".kdl-ist{color:#46565d;max-width:220px}.kdl-ur{display:flex;gap:10px;align-items:center;min-width:240px}"
    + ".kdl-ur img{width:48px;height:48px;object-fit:contain;border:1px solid #e8edef;border-radius:8px;background:#fff;flex:none}"
    + ".kdl-ur a{color:var(--kd);font-weight:600;text-decoration:none}.kdl-ur a:hover{text-decoration:underline}"
    + ".kdl-ur small{display:block;color:#6b7b82;font-size:12px}"
    + ".kdl-g{display:inline-block;font-size:11px;font-weight:700;border-radius:10px;padding:2px 8px;margin-top:3px}"
    + ".kdl-g.y{background:#e3f4ea;color:#1f7a4d}.kdl-g.o{background:#fff2d6;color:#8a5a00}.kdl-g.d{background:#fde4e4;color:#a12a2a}"
    + ".kdl-adet{width:64px;border:1px solid #c9d4d8;border-radius:8px;padding:6px;font:inherit;text-align:center}"
    + ".kdl-fy{white-space:nowrap;text-align:right}.kdl-kucuk{font-size:12px;color:#6b7b82}"
    + ".kdl-lnk{background:none;border:0;color:var(--kd);font:inherit;font-size:13px;text-decoration:underline;cursor:pointer;padding:0}"
    + ".kdl-yok{color:#8a5a00;font-size:13px}"
    + ".kdl-sec{margin-top:8px;background:#f6f9fa;border:1px solid #e1e8eb;border-radius:10px;padding:8px}"
    + ".kdl-sec input{width:100%;border:1px solid #c9d4d8;border-radius:8px;padding:7px 10px;font:inherit;font-size:13px}"
    + ".kdl-sec ul{list-style:none;margin:6px 0 0;padding:0;max-height:260px;overflow:auto}"
    + ".kdl-sec li{display:flex;gap:8px;align-items:center;padding:6px;border-radius:8px;cursor:pointer;font-size:13px}.kdl-sec li:hover{background:#fff}"
    + ".kdl-sec li img{width:34px;height:34px;object-fit:contain;flex:none}"
    + ".kdl-alt{position:sticky;bottom:0;background:#fff;border-top:1px solid var(--sinir);padding:12px 0 2px;margin-top:10px;display:flex;gap:10px;flex-wrap:wrap;align-items:center}"
    + "@media(min-width:900px){.kdl-alt{padding-right:220px}}"
    + ".kdl-top{font-size:18px;font-weight:700;color:var(--kd);margin-right:auto}"
    + "@media(max-width:760px){.kdl-tab thead{display:none}.kdl-tab tr{display:block;border-top:1px solid #e8edef;padding:8px 0}.kdl-tab td{display:block;border:0;padding:4px 2px}.kdl-ist{max-width:none}.kdl-fy{text-align:left}}"
    + "@media print{body *{visibility:hidden}#kd-liste-fiyatla,#kd-liste-fiyatla *{visibility:visible}#kd-liste-fiyatla{position:absolute;left:0;top:0;width:100%}.kdl-giris-kutu,.kdl-alt,.kdl-lnk,.kdl-sec,.kdl-bas .kdl-adim{display:none!important}.kdl-adet{border:0}}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  function e(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function tl(n) { return n.toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " TL"; }

  kok.innerHTML = ""
    + '<div class="kdl-bas"><h1>Fiyat Listemi Hazırla</h1>'
    + "<p>Sipariş listenizi tek tek aramayın. Listenizi yükleyin ya da yapıştırın; her kalemi Kristal Diş Deposu'ndaki karşılığıyla eşleştirelim. Kontrol edin, gerekirse değiştirin, tek tıkla sepete ekleyin.</p>"
    + '<div class="kdl-adim"><span><b>1</b>Listeyi yükleyin</span><span><b>2</b>Eşleşmeleri kontrol edin</span><span><b>3</b>Sepete ekleyin ya da indirin</span></div></div>'
    + '<div class="kdl-kutu kdl-giris-kutu">'
    + (girisli ? "" : '<div class="kdl-uyari">Fiyatlar yalnızca üye diş hekimlerine gösterilir. Eşleştirmeyi şimdi yapabilirsiniz; fiyatları görmek ve sepete eklemek için <a href="/uye-girisi">üye girişi yapın</a>.</div>')
    + '<div class="kdl-giris"><label class="kdl-drop"><input type="file" hidden accept=".xlsx,.xls,.csv,.pdf,.txt,image/*"><strong>Dosya seçin ya da buraya bırakın</strong><small>Excel · PDF · TXT · fotoğraf (en fazla 8 MB)</small><span class="kdl-dosya"></span></label>'
    + '<textarea class="kdl-ta" placeholder="Ya da listenizi buraya yapıştırın. Örnek:&#10;Filtek Z250 A2 – 3 adet&#10;Frank 801 rond frez 5 li&#10;Rulo pamuk 2 paket"></textarea></div>'
    + '<div class="kdl-btns"><button class="kdl-b kdl-git" type="button">Fiyat Listemi Hazırla</button><button class="kdl-b ik kdl-sil" type="button">Temizle</button>'
    + '<span class="kdl-not">Listeniz ve dosyanız saklanmaz; yalnızca eşleştirme için okunur.</span></div>'
    + '<div class="kdl-durum"></div></div>'
    + '<div class="kdl-sonuc"></div>';

  var drop = kok.querySelector(".kdl-drop"), inp = drop.querySelector("input"), ta = kok.querySelector(".kdl-ta");
  var git = kok.querySelector(".kdl-git"), durum = kok.querySelector(".kdl-durum"), sonuc = kok.querySelector(".kdl-sonuc");
  var dosya = null; // { data, media_type } ya da { text }
  var satirlar = [], uye = false;

  function dosyaAdi(t) { drop.querySelector(".kdl-dosya").textContent = t || ""; }
  function hata(m) { durum.innerHTML = '<div class="kdl-hata">' + e(m) + "</div>"; }
  function yukleniyor(m) { durum.innerHTML = '<div class="kdl-yuk"><i></i>' + e(m) + "</div>"; }

  function scriptYukle(src) {
    return new Promise(function (ok, no) {
      if (window.XLSX) return ok();
      var s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = function () { no(new Error("Excel okuyucu yüklenemedi.")); }; document.head.appendChild(s);
    });
  }
  function oku(f, tur) {
    return new Promise(function (ok, no) {
      var r = new FileReader(); r.onerror = function () { no(new Error("Dosya okunamadı.")); };
      r.onload = function () { ok(r.result); };
      if (tur === "text") r.readAsText(f); else if (tur === "buf") r.readAsArrayBuffer(f); else r.readAsDataURL(f);
    });
  }
  // Büyük fotoğrafları küçült (en uzun kenar 2000 px, JPEG)
  function gorselKucult(dataUrl) {
    return new Promise(function (ok) {
      var im = new Image();
      im.onload = function () {
        var k = Math.min(1, 2000 / Math.max(im.width, im.height));
        var c = document.createElement("canvas"); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
        c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
        ok(c.toDataURL("image/jpeg", 0.85));
      };
      im.onerror = function () { ok(dataUrl); };
      im.src = dataUrl;
    });
  }
  async function dosyaAl(f) {
    durum.innerHTML = ""; dosya = null; dosyaAdi("");
    if (!f) return;
    if (f.size > 8 * 1024 * 1024) return hata("Dosya 8 MB'tan büyük. Daha küçük bir dosya ya da fotoğraf deneyin.");
    var ad = f.name.toLowerCase();
    try {
      if (/\.(xlsx|xls|csv)$/.test(ad)) {
        if (/\.csv$/.test(ad)) { dosya = { text: await oku(f, "text") }; }
        else {
          await scriptYukle(XLSX_CDN);
          var wb = window.XLSX.read(await oku(f, "buf"), { type: "array" });
          var metin = wb.SheetNames.map(function (n) { return window.XLSX.utils.sheet_to_csv(wb.Sheets[n], { FS: " | ", blankrows: false }); }).join("\n");
          dosya = { text: metin };
        }
      } else if (/\.txt$/.test(ad) || f.type === "text/plain") {
        dosya = { text: await oku(f, "text") };
      } else if (/\.pdf$/.test(ad) || f.type === "application/pdf") {
        dosya = { data: String(await oku(f, "url")).split(",")[1], media_type: "application/pdf" };
      } else if (/^image\//.test(f.type)) {
        var u = await oku(f, "url");
        if (!/^image\/(jpeg|png|webp|gif)$/.test(f.type) || f.size > 1.5 * 1024 * 1024) u = await gorselKucult(u);
        dosya = { data: String(u).split(",")[1], media_type: String(u).slice(5, String(u).indexOf(";")) };
      } else {
        return hata("Bu dosya türü okunamıyor. Excel, PDF, TXT ya da fotoğraf yükleyin.");
      }
      dosyaAdi("✓ " + f.name);
    } catch (er) { hata(er.message || "Dosya okunamadı."); }
  }
  inp.addEventListener("change", function () { dosyaAl(inp.files[0]); });
  ["dragenter", "dragover"].forEach(function (t) { drop.addEventListener(t, function (ev) { ev.preventDefault(); drop.classList.add("on"); }); });
  ["dragleave", "drop"].forEach(function (t) { drop.addEventListener(t, function (ev) { ev.preventDefault(); drop.classList.remove("on"); }); });
  drop.addEventListener("drop", function (ev) { var f = ev.dataTransfer && ev.dataTransfer.files[0]; if (f) dosyaAl(f); });
  kok.querySelector(".kdl-sil").addEventListener("click", function () { dosya = null; inp.value = ""; ta.value = ""; dosyaAdi(""); durum.innerHTML = ""; sonuc.innerHTML = ""; satirlar = []; });

  function istek(govde) {
    return epostaHazir.then(function () { govde.email = email || undefined; return fetch(FN, { method: "POST", headers: { "Content-Type": "application/json", apikey: ANON, Authorization: "Bearer " + ANON }, body: JSON.stringify(govde) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) throw new Error(j.error || "Bir sorun oluştu, tekrar deneyin."); return j; }); }); });
  }

  git.addEventListener("click", function () {
    var metin = ta.value.trim();
    var govde = {};
    if (dosya && dosya.text != null) govde.text = (dosya.text + "\n" + metin).trim();
    else { if (dosya) govde.file = dosya; if (metin) govde.text = metin; }
    if (!govde.text && !govde.file) return hata("Önce bir dosya yükleyin ya da listenizi yapıştırın.");
    git.disabled = true; sonuc.innerHTML = "";
    yukleniyor("Listeniz okunuyor ve ürünler eşleştiriliyor… (uzun listelerde 30–60 saniye sürebilir)");
    istek(govde).then(function (j) {
      uye = !!j.uye;
      satirlar = (j.kalemler || []).map(function (k) { return { k: k, urun: k.urun, adet: k.adet || 1, acik: !!k.urun, alt: k.alternatifler || [] }; });
      durum.innerHTML = satirlar.length ? "" : '<div class="kdl-hata">Listede ürün kalemi bulamadık. Listeyi metin olarak yapıştırmayı deneyin.</div>';
      ciz();
      if (satirlar.length) sonuc.scrollIntoView({ behavior: "smooth", block: "start" });
    }).catch(function (er) { hata(er.message); }).finally(function () { git.disabled = false; });
  });

  function guvenRozet(g) {
    if (g === "yüksek") return '<span class="kdl-g y">Birebir eşleşme</span>';
    if (g === "orta") return '<span class="kdl-g o">Kontrol edin</span>';
    return '<span class="kdl-g d">Benzer ürün – kontrol edin</span>';
  }
  function urunHtml(u) {
    return '<div class="kdl-ur"><img src="' + e(u.gorsel || "") + '" alt="" loading="lazy"><div><a href="' + e(u.url) + '" target="_blank" rel="noopener">' + e(u.ad) + "</a><small>" + e([u.marka, u.sku].filter(Boolean).join(" · ")) + "</small></div></div>";
  }
  function fiyatHtml(u, adet) {
    if (!u) return "";
    if (!uye) return '<span class="kdl-kucuk"><a href="/uye-girisi">Giriş yapın</a></span>';
    if (u.fiyat == null) return '<span class="kdl-kucuk">Fiyat için sorun</span>';
    return tl(u.fiyat * adet) + '<div class="kdl-kucuk">' + tl(u.fiyat) + " / " + e(u.birim || "adet") + "</div>";
  }

  function ciz() {
    if (!satirlar.length) { sonuc.innerHTML = ""; return; }
    var esl = satirlar.filter(function (s) { return s.urun; }).length;
    var bekleyen = satirlar.filter(function (s) { return !s.urun && s.alt.length; }).length;
    var eksik = satirlar.length - esl - bekleyen;
    var h = '<div class="kdl-kutu"><div class="kdl-ozet"><span><b>' + satirlar.length + "</b> kalem</span><span><b>" + esl + "</b> eşleşti</span>"
      + (bekleyen ? "<span><b>" + bekleyen + "</b> seçim bekliyor</span>" : "")
      + (eksik ? "<span><b>" + eksik + "</b> eşleşmedi</span>" : "") + "</div>"
      + '<table class="kdl-tab"><thead><tr><th></th><th>Listenizdeki</th><th>Kristal Diş Deposu\'ndaki ürün</th><th>Adet</th><th style="text-align:right">Tutar (KDV dahil)</th></tr></thead><tbody>';
    satirlar.forEach(function (s, i) {
      h += '<tr data-i="' + i + '" class="' + (s.acik || !s.urun ? "" : "kapali") + '">'
        + '<td><input type="checkbox" class="kdl-cb" ' + (s.acik ? "checked" : "") + (s.urun ? "" : " disabled") + ' aria-label="Sepete eklensin"></td>'
        + '<td class="kdl-ist">' + e(s.k.istenen) + (s.k.adet ? '<div class="kdl-kucuk">' + e(s.k.adet + " " + (s.k.birim || "")) + "</div>" : "") + "</td>"
        + "<td>" + (s.urun ? urunHtml(s.urun) + (s.secildi ? '<span class="kdl-g y">Sizin seçiminiz</span>' : guvenRozet(s.k.guven)) : s.alt.length
          ? '<b>Ölçü ve ambalajı kontrol edip ürün seçin</b>'
            + s.alt.map(function (u, j) {
              return '<button type="button" class="kdl-aday" value="' + j + '">' + e([u.ad, u.sku, uye && u.fiyat != null ? tl(u.fiyat) : ""].filter(Boolean).join(" · ")) + '</button>';
            }).join("")
          : '<span class="kdl-yok">Otomatik eşleşme yok.</span> <a class="kdl-kucuk" href="' + WA + "?text=" + encodeURIComponent("Merhaba, şu ürünü temin edebilir misiniz: " + s.k.istenen) + '" target="_blank" rel="noopener">WhatsApp\'tan sorun</a>')
        + ' <div><button type="button" class="kdl-lnk kdl-degis">' + (s.urun ? "Değiştir" : "Ürün ara") + "</button></div>"
        + '<div class="kdl-sec" hidden><input type="search" placeholder="Ürün adı, marka ya da stok kodu yazın"><ul></ul></div></td>'
        + '<td><input type="number" min="1" step="1" class="kdl-adet" value="' + s.adet + '"' + (s.urun ? "" : " disabled") + "></td>"
        + '<td class="kdl-fy">' + (s.acik ? fiyatHtml(s.urun, s.adet) : "") + "</td></tr>";
    });
    h += "</tbody></table>";
    var top = 0, eksikFiyat = 0, secili = 0;
    satirlar.forEach(function (s) { if (s.acik && s.urun) { secili++; if (s.urun.fiyat != null) top += s.urun.fiyat * s.adet; else eksikFiyat++; } });
    h += '<div class="kdl-alt"><span class="kdl-top">' + (uye ? "Toplam: " + tl(top) + (eksikFiyat ? ' <span class="kdl-kucuk">(' + eksikFiyat + " kalemin fiyatı hariç)</span>" : "") : secili + " ürün seçili") + "</span>"
      + (girisli ? '<button type="button" class="kdl-b ye kdl-sepet"' + (secili ? "" : " disabled") + ">Seçilenleri Sepete Ekle</button>" : '<a class="kdl-b ye" href="/uye-girisi">Giriş yapıp sepete ekleyin</a>')
      + '<button type="button" class="kdl-b ik kdl-excel">Excel indir</button><button type="button" class="kdl-b ik kdl-yazdir">Yazdır / PDF</button></div>'
      + '<div class="kdl-kucuk" style="margin-top:8px">Eşleşmeler otomatik yapılır; sepete eklemeden önce ürünleri kontrol edin. "Kontrol edin" işaretli satırlarda marka, ölçü ya da ambalaj farklı olabilir.</div></div>';
    sonuc.innerHTML = h;
  }

  sonuc.addEventListener("change", function (ev) {
    var tr = ev.target.closest("tr[data-i]"); if (!tr) return;
    var s = satirlar[+tr.getAttribute("data-i")];
    if (ev.target.classList.contains("kdl-cb")) { s.acik = ev.target.checked; ciz(); }
    if (ev.target.classList.contains("kdl-adet")) { s.adet = Math.max(1, Math.round(+ev.target.value || 1)); ciz(); }
  });

  var araZaman = null;
  function secenekleriGoster(ul, liste) {
    ul.innerHTML = liste.length ? liste.map(function (u, j) {
      return '<li data-j="' + j + '"><img src="' + e(u.gorsel || "") + '" alt=""><div><b>' + e(u.ad) + '</b><div class="kdl-kucuk">' + e([u.marka, u.sku].filter(Boolean).join(" · ")) + (uye && u.fiyat != null ? " · " + tl(u.fiyat) : "") + "</div></div></li>";
    }).join("") : '<li class="kdl-kucuk">Sonuç yok. Farklı bir kelime deneyin.</li>';
    ul.__liste = liste;
  }
  sonuc.addEventListener("click", function (ev) {
    var t = ev.target;
    if (t.classList.contains("kdl-sepet")) return sepeteEkle(t);
    if (t.classList.contains("kdl-excel")) return excel();
    if (t.classList.contains("kdl-yazdir")) return window.print();
    var tr = t.closest("tr[data-i]"); if (!tr) return;
    var s = satirlar[+tr.getAttribute("data-i")];
    if (t.classList.contains("kdl-aday") && s.alt[+t.value]) {
      s.urun = s.alt[+t.value]; s.secildi = true; s.acik = true; ciz(); return;
    }
    if (t.classList.contains("kdl-degis")) {
      var kutu = tr.querySelector(".kdl-sec"); kutu.hidden = !kutu.hidden;
      if (!kutu.hidden) {
        secenekleriGoster(kutu.querySelector("ul"), s.alt);
        var ara = kutu.querySelector("input"); ara.value = ""; ara.focus();
        ara.oninput = function () {
          clearTimeout(araZaman);
          var q = ara.value.trim(); if (q.length < 2) return secenekleriGoster(kutu.querySelector("ul"), s.alt);
          araZaman = setTimeout(function () {
            istek({ ara: q }).then(function (j) { secenekleriGoster(kutu.querySelector("ul"), j.urunler || []); }).catch(function () {});
          }, 400);
        };
      }
      return;
    }
    var li = t.closest(".kdl-sec li[data-j]");
    if (li) {
      var ul = li.parentNode, u = ul.__liste[+li.getAttribute("data-j")];
      if (s.urun && s.alt.every(function (a) { return a.id !== s.urun.id; })) s.alt.unshift(s.urun);
      s.urun = u; s.secildi = true; s.acik = true; ciz();
    }
  });

  // Sepete ekle: IdeaSoft'un kendi sepet isteği (sırayla)
  function bir(u, adet) {
    return new Promise(function (ok) {
      var veri = { anticsrf: window.anticsrf, productId: u.id, quantity: adet };
      if (window.IdeaApp && IdeaApp.helpers && IdeaApp.helpers.ajaxRequest) {
        IdeaApp.helpers.ajaxRequest({ method: "POST", url: IdeaApp.routing.generate("/cart/add_item"), data: veri,
          success: function (r) { try { if (window.IdeaCart && r && r.data && r.data.cart) IdeaCart.setData(r.data.cart); } catch (x) {} ok(true); },
          error: function (x) { var m = ""; try { m = (x.responseJSON || JSON.parse(x.responseText)).errorMessage || ""; } catch (y) {} ok(m || false); } });
      } else {
        var fd = new URLSearchParams(); Object.keys(veri).forEach(function (k) { fd.append(k, veri[k]); });
        fetch("/cart/add_item", { method: "POST", body: fd, credentials: "same-origin", headers: { "X-Requested-With": "XMLHttpRequest" } })
          .then(function (r) { if (r.ok) return ok(true); r.json().then(function (j) { ok(j.errorMessage || false); }).catch(function () { ok(false); }); }).catch(function () { ok(false); });
      }
    });
  }
  async function sepeteEkle(btn) {
    var secili = satirlar.filter(function (s) { return s.acik && s.urun; });
    if (!secili.length) return;
    btn.disabled = true; var eski = btn.textContent, basarisiz = [];
    for (var i = 0; i < secili.length; i++) {
      btn.textContent = "Ekleniyor… " + (i + 1) + "/" + secili.length;
      var r = await bir(secili[i].urun, secili[i].adet);
      if (r !== true) basarisiz.push({ ad: secili[i].urun.ad, url: secili[i].urun.url, m: typeof r === "string" ? r : "" });
    }
    btn.textContent = eski; btn.disabled = false;
    var eskiH = sonuc.querySelectorAll(".kdl-sepet-not"); for (var z = 0; z < eskiH.length; z++) eskiH[z].remove();
    if (basarisiz.length) {
      var hb = document.createElement("div"); hb.className = "kdl-hata kdl-sepet-not";
      hb.innerHTML = "<b>" + basarisiz.length + " ürün sepete eklenemedi:</b><ul style=\"margin:6px 0 0 18px;padding:0\">" + basarisiz.map(function (b) {
        return '<li><a href="' + e(b.url) + '" target="_blank" rel="noopener">' + e(b.ad) + "</a>" + (b.m ? " – " + e(b.m) : "") + "</li>";
      }).join("") + '</ul><div style="margin-top:6px">Bu ürünler için ürün sayfasından seçenek seçebilir ya da <a href="' + WA + '" target="_blank" rel="noopener">WhatsApp\'tan</a> bize sorabilirsiniz.</div>';
      sonuc.querySelector(".kdl-kutu").appendChild(hb);
    }
    if (basarisiz.length < secili.length) {
      var git2 = document.createElement("div"); git2.className = "kdl-uyari kdl-sepet-not"; git2.style.marginTop = "10px";
      git2.innerHTML = (secili.length - basarisiz.length) + ' ürün sepetinize eklendi. <a href="/sepet"><b>Sepete git →</b></a>';
      sonuc.querySelector(".kdl-kutu").appendChild(git2);
    }
  }

  function excel() {
    var basliklar = ["Listenizdeki", "Ürün", "Marka", "Stok kodu", "Adet"].concat(uye ? ["Birim fiyat (KDV dahil)", "Tutar (KDV dahil)"] : []).concat(["Bağlantı"]);
    var satir = satirlar.filter(function (s) { return s.acik || !s.urun; }).map(function (s) {
      var u = s.urun || {};
      var r = [s.k.istenen, u.ad || (s.alt.length ? "Seçim bekliyor" : "Otomatik eşleşme yok"), u.marka || "", u.sku || "", s.adet];
      if (uye) r.push(u.fiyat != null ? u.fiyat : "", u.fiyat != null ? +(u.fiyat * s.adet).toFixed(2) : "");
      r.push(u.url || ""); return r;
    });
    var ad = "kristal-fiyat-listesi-" + new Date().toISOString().slice(0, 10);
    function csvIndir() {
      var csv = "\ufeff" + [basliklar].concat(satir).map(function (r) { return r.map(function (c) { var v = String(c).replace(/"/g, '""'); return /[;"\n]/.test(v) ? '"' + v + '"' : v; }).join(";"); }).join("\n");
      var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" })); a.download = ad + ".csv"; a.click();
    }
    scriptYukle(XLSX_CDN).then(function () {
      var ws = window.XLSX.utils.aoa_to_sheet([basliklar].concat(satir));
      ws["!cols"] = basliklar.map(function (b, i) { return { wch: [30, 45, 16, 16, 6, 16, 16, 50][i] || 16 }; });
      var wb = window.XLSX.utils.book_new(); window.XLSX.utils.book_append_sheet(wb, ws, "Liste");
      window.XLSX.writeFile(wb, ad + ".xlsx");
    }).catch(csvIndir);
  }
})();
