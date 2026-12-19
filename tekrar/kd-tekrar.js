/* KD-TEKRAR: kristaldisdeposu.com "Tekrar Sipariş" sayfası (/sayfa/tekrar-siparis).
   Sayfada <div id="kd-tekrar-siparis"></div> varsa çalışır (kd-site.js yükler).
   Hekimin sipariş geçmişi kendi oturumuyla açılan /hesabim/siparisler sayfasından doğrulanır,
   ürünler Supabase "tekrar-siparis" fonksiyonundan gelir. Sepete IdeaSoft'un kendi isteğiyle eklenir. */
(function () {
  var kok = document.getElementById("kd-tekrar-siparis");
  if (!kok || kok.__kdt) return; kok.__kdt = 1;
  var FN = "https://aemknifladpzuueyztay.supabase.co/functions/v1/tekrar-siparis";
  var ANON = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFlbWtuaWZsYWRwenV1ZXl6dGF5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTMyNTk1ODQsImV4cCI6MjEwODgzNTU4NH0.61aWkcU3uTl7E5l_zVH4nvyeJVdErRysHQ_mNtuQc4M";
  var WA = "https://wa.me/905340867700";
  var email = typeof window.kdUyeEposta === "string" && window.kdUyeEposta.indexOf("@") > 0 ? window.kdUyeEposta : "";
  var girisli = !!email || !!document.querySelector('a[href="/cikis"]');

  var css = "#kd-tekrar-siparis{max-width:1000px;margin:0 auto;padding:8px 4px 40px;color:#22201d;font-family:inherit}#kd-tekrar-siparis *{box-sizing:border-box}"
    + ".kdt-bas{background:#2b2724;color:#f4efe6;border-radius:14px;padding:22px 24px;margin-bottom:16px}.kdt-bas h1{margin:0 0 6px;font-size:24px;font-weight:800;color:#fff}.kdt-bas p{margin:0;color:#cfc6b8;font-size:15px}"
    + ".kdt-sek{display:flex;gap:6px;background:#efeae1;border-radius:10px;padding:4px;margin-bottom:14px;width:max-content;max-width:100%}"
    + ".kdt-sek button{border:0;background:none;font:inherit;font-weight:700;font-size:14px;padding:8px 14px;border-radius:8px;color:#5f574d;cursor:pointer}.kdt-sek button.on{background:#fff;color:#22201d;box-shadow:0 1px 3px rgba(0,0,0,.08)}"
    + ".kdt-ust{display:flex;justify-content:space-between;align-items:center;margin:0 2px 8px;font-size:13px;color:#6b645a}.kdt-ust button{background:none;border:0;color:#9a7623;font:inherit;font-weight:700;cursor:pointer}"
    + ".kdt-sat{display:grid;grid-template-columns:22px 56px 1fr auto;gap:12px;align-items:center;background:#fff;border:1px solid #ebe6dc;border-radius:12px;padding:10px 12px;margin-bottom:8px}"
    + ".kdt-sat.kapali{opacity:.55}.kdt-sat input[type=checkbox]{width:18px;height:18px;accent-color:#b08a35}"
    + ".kdt-sat img{width:56px;height:56px;object-fit:contain;border:1px solid #eee;border-radius:9px;background:#fff}"
    + ".kdt-ad{font-weight:700;font-size:14.5px;line-height:1.3;color:#22201d!important;text-decoration:none}.kdt-bil{font-size:12.5px;color:#7a6f60;margin-top:3px}.kdt-bil b{color:#2f7d4f}"
    + ".kdt-sag{display:flex;flex-direction:column;align-items:flex-end;gap:6px}.kdt-fy{font-weight:800;font-size:14.5px;white-space:nowrap}"
    + ".kdt-adet{display:flex;align-items:center;border:1px solid #e0d9cc;border-radius:9px;overflow:hidden;background:#fff}.kdt-adet button{border:0;background:#f7f2e7;width:30px;height:30px;font-size:17px;font-weight:800;cursor:pointer;color:#5f4a1c}.kdt-adet span{min-width:32px;text-align:center;font-weight:800;font-size:14px}"
    + ".kdt-sip{background:#fff;border:1px solid #ebe6dc;border-radius:12px;padding:12px 14px;margin-bottom:10px}.kdt-sip .bs{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}.kdt-sip .bs small{color:#7a6f60;display:block;font-size:12.5px;margin-top:2px}"
    + ".kdt-sip ul{margin:10px 0 0;padding:0 0 0 18px;font-size:13.5px;color:#4a443c;line-height:1.6}"
    + ".kdt-b{border:0;border-radius:10px;font:inherit;font-weight:800;cursor:pointer;text-decoration:none;display:inline-block}.kdt-b.al{background:#c9a24b;color:#2b2724!important;padding:10px 16px;font-size:14.5px}.kdt-b.al[disabled]{opacity:.55;cursor:default}"
    + ".kdt-b.ac{background:#f7f2e7;color:#5f4a1c!important;border:1px solid #efe4cb;padding:8px 12px;font-size:13.5px}"
    + ".kdt-alt{position:sticky;bottom:8px;margin-top:14px;background:#2b2724;color:#f4efe6;border-radius:14px;padding:12px 14px;display:flex;align-items:center;justify-content:space-between;gap:12px;box-shadow:0 -4px 16px rgba(0,0,0,.12);z-index:5}"
    + ".kdt-alt small{display:block;color:#cfc6b8;font-size:12.5px}.kdt-alt b{font-size:17px}"
    + ".kdt-kutu{background:#fff;border:1px solid #ebe6dc;border-radius:12px;padding:18px;font-size:15px;line-height:1.5}.kdt-kutu a{color:#9a7623;font-weight:700}"
    + ".kdt-not{margin-top:10px;padding:10px 14px;border-radius:10px;font-size:14px}.kdt-not.ok{background:#e3f4ea;color:#1f5f3d}.kdt-not.hata{background:#fdecec;color:#8a1f1f}"
    + "@media(max-width:600px){.kdt-sat{grid-template-columns:20px 44px 1fr;row-gap:8px}.kdt-sat img{width:44px;height:44px}.kdt-sag{grid-column:2/4;flex-direction:row;justify-content:space-between;align-items:center}.kdt-ad{font-size:13.5px}.kdt-bas h1{font-size:20px}}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  function e(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function tl(n) { return n.toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " TL"; }
  var BAS = '<div class="kdt-bas"><h1>Tekrar Sipariş</h1><p>Daha önce aldıklarınız, son adetleriyle hazır. Seçin, tek tıkla sepete ekleyin.</p></div>';
  function mesaj(h) { kok.innerHTML = BAS + '<div class="kdt-kutu">' + h + "</div>"; }

  if (!girisli) { mesaj('Önceki siparişlerinizi görmek için <a href="/uye-girisi">hekim girişi yapın</a>. Üye değilseniz <a href="/uye-ol">hemen üye olun</a>.'); return; }
  mesaj("Siparişleriniz yükleniyor…");

  var epostaHazir = email ? Promise.resolve() : fetch("/", { credentials: "same-origin" }).then(function (r) { return r.text(); }).then(function (h) {
    var m = h.match(/window\.kdUyeEposta\s*=\s*"([^"]*)"/); if (m && m[1].indexOf("@") > 0) email = m[1];
  }).catch(function () {});

  var veri = null, durum = { sek: 0, s: {} };
  epostaHazir.then(function () {
    if (!email) throw new Error("giris");
    return fetch("/hesabim/siparisler", { credentials: "same-origin" }).then(function (r) {
      if (/uye-girisi/.test(r.url)) throw new Error("giris");
      return r.text();
    });
  }).then(function (html) {
    var d = new DOMParser().parseFromString(html, "text/html");
    ["script", "style", "noscript", "header", "footer", "nav"].forEach(function (t) { d.querySelectorAll(t).forEach(function (x) { x.remove(); }); });
    var alan = d.querySelector("main") || d.body;
    var metin = (alan.textContent || "").replace(/\s+/g, " ").trim();
    var hrefler = Array.prototype.map.call(alan.querySelectorAll("a[href]"), function (a) { return a.getAttribute("href"); }).join(" ");
    return fetch(FN, { method: "POST", headers: { "Content-Type": "application/json", apikey: ANON, Authorization: "Bearer " + ANON }, body: JSON.stringify({ email: email, metin: (metin + " " + hrefler).slice(0, 60000) }) })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.error || j.message || "hata"); return j; }); });
  }).then(function (j) {
    if (!j.uye) { mesaj('Bu sayfa aktif üye hekimlerimiz içindir. Üyeliğinizle ilgili bir sorun varsa <a href="' + WA + '" target="_blank" rel="noopener">WhatsApp\'tan</a> yazın.'); return; }
    if (!j.urunler.length) { mesaj('Henüz sitemizden verilmiş bir siparişiniz görünmüyor. İlk siparişinizden sonra aldığınız ürünler burada hazır bekleyecek.<br><br>Elinizde bir liste varsa <a href="/sayfa/fiyat-listemi-hazirla">Fiyat Listemi Hazırla</a> ile tek seferde sepete ekleyebilirsiniz.'); return; }
    veri = j; j.urunler.forEach(function (u) { durum.s[u.id] = { sec: !u.pasif && u.fiyat != null, adet: u.adet || 1 }; });
    ciz();
  }).catch(function (err) {
    if (String(err && err.message) === "giris") mesaj('Önceki siparişlerinizi görmek için <a href="/uye-girisi">hekim girişi yapın</a>.');
    else mesaj("Siparişleriniz şu an yüklenemedi (" + e(err && err.message) + '). Sayfayı yenileyin; sorun sürerse <a href="' + WA + '" target="_blank" rel="noopener">WhatsApp\'tan</a> yazın.');
  });

  function ciz() {
    var U = veri.urunler, h = BAS;
    h += '<div class="kdt-sek"><button data-s="0" class="' + (durum.sek == 0 ? "on" : "") + '">Sık Aldıklarım</button><button data-s="1" class="' + (durum.sek == 1 ? "on" : "") + '">Geçmiş Siparişler</button></div>';
    if (durum.sek == 0) {
      h += '<div class="kdt-ust"><span>' + U.length + ' ürün</span><button data-hepsi="1">Tümünü seç</button></div>';
      U.forEach(function (u) {
        var s = durum.s[u.id], kapali = u.pasif || u.fiyat == null;
        h += '<div class="kdt-sat' + (kapali ? " kapali" : "") + '"><input type="checkbox" data-i="' + e(u.id) + '"' + (s.sec ? " checked" : "") + (kapali ? " disabled" : "") + ">"
          + (u.img ? '<img src="' + e(u.img) + '" alt="" loading="lazy">' : "<span></span>")
          + "<div>" + (u.url ? '<a class="kdt-ad" href="' + e(u.url) + '">' + e(u.ad) + "</a>" : '<span class="kdt-ad">' + e(u.ad) + "</span>")
          + '<div class="kdt-bil">' + (kapali ? "Şu an satışta değil" : "Son alım " + e(u.son) + " · <b>" + u.kez + " kez</b> aldınız") + "</div></div>"
          + '<div class="kdt-sag">' + (kapali ? "" : '<div class="kdt-fy">' + tl(u.fiyat) + '</div><div class="kdt-adet"><button data-m="' + e(u.id) + '">−</button><span>' + s.adet + '</span><button data-p="' + e(u.id) + '">+</button></div>') + "</div></div>";
      });
    } else {
      var ad = {}; U.forEach(function (u) { ad[u.id] = u; });
      veri.siparisler.forEach(function (o, j) {
        h += '<div class="kdt-sip"><div class="bs"><div><b>' + e(o.tarih) + "</b><small>Sipariş #" + e(o.no) + " · " + o.ids.length + " ürün · " + tl(o.tutar) + '</small></div><button class="kdt-b ac" data-o="' + j + '">Bu siparişi tekrarla</button></div><ul>'
          + o.ids.map(function (id) { var u = ad[id]; return u ? "<li>" + e(u.ad) + (u.pasif || u.fiyat == null ? ' <i style="color:#a33">(satışta değil)</i>' : "") + "</li>" : ""; }).join("") + "</ul></div>";
      });
    }
    var n = 0, t = 0; U.forEach(function (u) { var s = durum.s[u.id]; if (s.sec && !u.pasif && u.fiyat != null) { n++; t += u.fiyat * s.adet; } });
    h += '<div class="kdt-alt"><div><small>' + n + ' ürün seçili · KDV hariç</small><b>' + tl(t) + '</b></div><button class="kdt-b al" data-sepet="1"' + (n ? "" : " disabled") + ">Sepete ekle</button></div><div id=\"kdt-sonuc\"></div>";
    kok.innerHTML = h;
  }

  kok.addEventListener("click", function (ev) {
    var b = ev.target.closest("button"); if (!b || !veri) return; var d = b.dataset;
    if (d.s != null) { durum.sek = +d.s; ciz(); }
    else if (d.m != null) { var s = durum.s[d.m]; if (s.adet > 1) s.adet--; ciz(); }
    else if (d.p != null) { durum.s[d.p].adet++; ciz(); }
    else if (d.hepsi) { veri.urunler.forEach(function (u) { if (!u.pasif && u.fiyat != null) durum.s[u.id].sec = true; }); ciz(); }
    else if (d.o != null) { var ids = veri.siparisler[+d.o].ids; veri.urunler.forEach(function (u) { durum.s[u.id].sec = ids.indexOf(u.id) > -1 && !u.pasif && u.fiyat != null; }); durum.sek = 0; ciz(); window.scrollTo({ top: kok.offsetTop - 80, behavior: "smooth" }); }
    else if (d.sepet) sepeteEkle(b);
  });
  kok.addEventListener("change", function (ev) { var i = ev.target.dataset && ev.target.dataset.i; if (i != null && durum.s[i]) { durum.s[i].sec = ev.target.checked; ciz(); } });

  function bir(id, adet) {
    return new Promise(function (ok) {
      var v = { anticsrf: window.anticsrf, productId: id, quantity: adet };
      if (window.IdeaApp && IdeaApp.helpers && IdeaApp.helpers.ajaxRequest) {
        IdeaApp.helpers.ajaxRequest({ method: "POST", url: IdeaApp.routing.generate("/cart/add_item"), data: v,
          success: function (r) { try { if (window.IdeaCart && r && r.data && r.data.cart) IdeaCart.setData(r.data.cart); } catch (x) {} ok(true); },
          error: function (x) { var m = ""; try { m = (x.responseJSON || JSON.parse(x.responseText)).errorMessage || ""; } catch (y) {} ok(m || false); } });
      } else {
        var fd = new URLSearchParams(); Object.keys(v).forEach(function (k) { fd.append(k, v[k]); });
        fetch("/cart/add_item", { method: "POST", body: fd, credentials: "same-origin", headers: { "X-Requested-With": "XMLHttpRequest" } })
          .then(function (r) { if (r.ok) return ok(true); r.json().then(function (j) { ok(j.errorMessage || false); }).catch(function () { ok(false); }); }).catch(function () { ok(false); });
      }
    });
  }
  async function sepeteEkle(btn) {
    var secili = veri.urunler.filter(function (u) { var s = durum.s[u.id]; return s.sec && !u.pasif && u.fiyat != null; });
    if (!secili.length) return;
    btn.disabled = true; var hata = [];
    for (var i = 0; i < secili.length; i++) {
      btn.textContent = "Ekleniyor… " + (i + 1) + "/" + secili.length;
      var r = await bir(secili[i].id, durum.s[secili[i].id].adet);
      if (r !== true) hata.push({ u: secili[i], m: typeof r === "string" ? r : "" });
    }
    btn.textContent = "Sepete ekle"; btn.disabled = false;
    var son = document.getElementById("kdt-sonuc"), h = "";
    if (secili.length > hata.length) h += '<div class="kdt-not ok">' + (secili.length - hata.length) + ' ürün sepetinize eklendi. <a href="/sepet"><b>Sepete git →</b></a></div>';
    if (hata.length) h += '<div class="kdt-not hata"><b>' + hata.length + " ürün eklenemedi:</b> " + hata.map(function (x) { return '<a href="' + e(x.u.url) + '">' + e(x.u.ad) + "</a>" + (x.m ? " (" + e(x.m) + ")" : ""); }).join(", ") + ". Seçenekli ürünlerde ürün sayfasından seçim yapmanız gerekebilir.</div>";
    son.innerHTML = h;
  }
})();
