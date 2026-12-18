/* KD-ASISTAN: kristaldisdeposu.com yapay zeka asistanı (sağ altta sohbet kutusu).
   Sorular Supabase "site-asistan" fonksiyonuna gider; ürünler sitedeki katalogdan aranır.
   Fiyat ve stok gösterilmez. Sohbet yalnızca bu sekmede (sessionStorage) tutulur.
   Temaya eklemek: <script src=".../kd-asistan.js" defer></script>  (henüz temaya eklenmedi) */
(function () {
  function sohbetId() {
    try { var k = sessionStorage.getItem("kd-asistan-sohbet"); if (!k) { k = Date.now().toString(36) + Math.random().toString(36).slice(2, 8); sessionStorage.setItem("kd-asistan-sohbet", k); } return k; }
    catch (e) { return null; }
  }
  if (window.__kdAsistan) return; window.__kdAsistan = 1;
  var FN = "https://aemknifladpzuueyztay.supabase.co/functions/v1/site-asistan";
  var ANON = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFlbWtuaWZsYWRwenV1ZXl6dGF5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTMyNTk1ODQsImV4cCI6MjEwODgzNTU4NH0.61aWkcU3uTl7E5l_zVH4nvyeJVdErRysHQ_mNtuQc4M";
  var WA = "https://wa.me/905340867700";
  // Kapı modu: giriş yapmamış ziyaretçi (kapı sayfası window.kdAsistanMod = "kapi" yapar). Yalnızca üyelik yardımı.
  var KAPI = window.kdAsistanMod === "kapi";
  var KEY = KAPI ? "kd-asistan-kapi-v1" : "kd-asistan-v1";
  var ONERILER = KAPI ? ["Nasıl üye olurum?", "Klinikte çalışıyorum, muayenehanem yok", "Öğrenciyim, üye olabilir miyim?", "Şifremi unuttum / giriş yapamıyorum"] : ["Apex bulucu entegre endomotor önerir misin?", "Biyoseramik kanal patları arasındaki farklar neler?", "Bulk fill kompozit mi, katmanlı kompozit mi?", "Sipariş ve kargo hakkında bilgi"];

  var css = ".kda-in .kda-ek{background:#f1ece2;color:#8a6a22}.kda-bf{border:1px solid #e3dccf;background:#faf7f1;border-radius:12px;padding:12px;margin:8px 0;font-size:13.5px}.kda-bf label{display:block;margin:6px 0 2px;font-weight:600}.kda-bf input,.kda-bf select{width:100%;box-sizing:border-box;height:36px;border:1px solid #cfc6b6;border-radius:8px;padding:0 10px;font:inherit;background:#fff}.kda-bf .b{display:flex;gap:8px;margin-top:10px}.kda-bf .b button{flex:1;height:36px;border:0;border-radius:8px;font-weight:700;cursor:pointer}.kda-bf .b .g{background:#b8892e;color:#fff}.kda-bf .b .v{background:#e9e4da;color:#5b554c}"
    + ""
    + ".kda-fab{position:fixed;right:20px;bottom:20px;z-index:2147482000;display:flex;align-items:center;gap:8px;background:#1c1d22;color:#fff;border:0;border-radius:999px;padding:12px 18px 12px 14px;font:600 15px/1 inherit;font-family:inherit;cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,.25)}"
    + ".kda-fab:hover{background:#2a2b31}.kda-fab svg{color:#e2b85c}"
    + ".kda-pn{position:fixed;right:20px;bottom:20px;z-index:2147482001;width:390px;max-width:calc(100vw - 24px);height:600px;max-height:calc(100vh - 40px);background:#fff;border-radius:18px;box-shadow:0 20px 60px rgba(0,0,0,.28);display:flex;flex-direction:column;overflow:hidden;font-family:inherit;color:#222}"
    + "@media (max-width:520px){.kda-pn{right:0;bottom:0;width:100vw;max-width:100vw;height:100%;max-height:100%;border-radius:0}}"
    + ".kda-hd{display:flex;align-items:center;gap:10px;padding:14px 16px;background:#1c1d22;color:#fff}"
    + ".kda-hd .t{flex:1}.kda-hd b{display:block;font-size:16px}.kda-hd small{color:#c9c9cf;font-size:12px}"
    + ".kda-hd button{background:none;border:0;color:#fff;font-size:24px;line-height:1;cursor:pointer;padding:4px 6px;border-radius:8px}.kda-hd button:hover{background:rgba(255,255,255,.1)}"
    + ".kda-ms{flex:1;overflow-y:auto;padding:14px 14px 6px;background:#faf8f3}"
    + ".kda-m{max-width:88%;margin:0 0 10px;padding:10px 12px;border-radius:14px;font-size:14px;line-height:1.5;word-wrap:break-word}"
    + ".kda-m.u{margin-left:auto;background:#b8892e;color:#fff;border-bottom-right-radius:4px;white-space:pre-wrap}"
    + ".kda-m.a{background:#fff;border:1px solid #eee5cf;border-bottom-left-radius:4px}"
    + ".kda-m.a p{margin:0 0 8px}.kda-m.a p:last-child{margin:0}.kda-m.a ul,.kda-m.a ol{margin:4px 0 8px;padding-left:20px}.kda-m.a li{margin:2px 0}"
    + ".kda-m.a a{color:#8a5f12;font-weight:600;text-decoration:underline}.kda-m.e{background:#fdecec;color:#8a1c1c}"
    + ".kda-cs{display:flex;flex-direction:column;gap:6px;margin:-2px 0 10px}"
    + ".kda-c{display:flex;align-items:center;gap:8px;border:1px solid #e4d3a4;background:#fffdf7;border-radius:10px;padding:8px 10px;text-decoration:none;color:#222;font-size:13px}"
    + ".kda-c:hover{background:#fff6e0}.kda-c span{flex:1}.kda-c small{color:#8a6a24;display:block}.kda-c i{font-style:normal;color:#b8892e;font-weight:700}"
    + ".kda-on{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 8px}.kda-on button{border:1px solid #e4d3a4;background:#fff;color:#5a4110;border-radius:999px;padding:7px 11px;font-size:13px;cursor:pointer;font-family:inherit;text-align:left}.kda-on button:hover{background:#fff6e0}"
    + ".kda-ld{display:inline-flex;gap:4px;padding:12px 14px}.kda-ld i{width:7px;height:7px;border-radius:50%;background:#c9a24f;animation:kdab 1s infinite ease-in-out}.kda-ld i:nth-child(2){animation-delay:.15s}.kda-ld i:nth-child(3){animation-delay:.3s}"
    + "@keyframes kdab{0%,80%,100%{opacity:.3;transform:translateY(0)}40%{opacity:1;transform:translateY(-3px)}}"
    + ".kda-ft{border-top:1px solid #eee;padding:10px 12px 8px;background:#fff}"
    + ".kda-in{display:flex;gap:8px;align-items:flex-end}.kda-in textarea{flex:1;resize:none;border:1px solid #ddd;border-radius:12px;padding:10px 12px;font:14px/1.4 inherit;font-family:inherit;max-height:120px;min-height:42px;outline:none}"
    + ".kda-in textarea:focus{border-color:#b8892e}.kda-in button{background:#b8892e;color:#fff;border:0;border-radius:12px;width:44px;height:42px;cursor:pointer;display:flex;align-items:center;justify-content:center}.kda-in button:disabled{opacity:.5;cursor:default}"
    + ".kda-nt{display:flex;justify-content:space-between;gap:8px;align-items:center;margin-top:6px;font-size:11px;color:#888;line-height:1.3}.kda-nt a{color:#1d9b50;font-weight:700;text-decoration:none;white-space:nowrap}";

  var BOT = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M8 9h8M8 13h5"/></svg>';
  var EK = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21.4 11.1-9.2 9.2a6 6 0 0 1-8.5-8.5l9.2-9.2a4 4 0 0 1 5.7 5.7l-9.2 9.2a2 2 0 0 1-2.8-2.8l8.5-8.5"/></svg>';
  var SEND = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4z"/></svg>';

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function guvenliUrl(u) {
    if (/^\/[^\/]/.test(u)) return u;
    try { var x = new URL(u); return /(^|\.)kristaldisdeposu\.com$/.test(x.hostname) || x.hostname === "wa.me" ? x.href : ""; } catch (e) { return ""; }
  }
  function satir(s) {
    s = esc(s);
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (m, t, u) {
      var g = guvenliUrl(u.replace(/&amp;/g, "&"));
      return g ? '<a href="' + esc(g) + '" target="' + (/wa\.me/.test(g) ? "_blank" : "_self") + '" rel="noopener">' + t + "</a>" : t;
    });
    return s.replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>");
  }
  function md(t) {
    var out = [], liste = null;
    String(t).split(/\n/).forEach(function (l) {
      var m = l.match(/^\s*(?:[-*•]|(\d+)[.)])\s+(.*)$/);
      if (m) {
        var tur = m[1] ? "ol" : "ul";
        if (liste !== tur) { if (liste) out.push("</" + liste + ">"); out.push("<" + tur + ">"); liste = tur; }
        out.push("<li>" + satir(m[2]) + "</li>");
      } else {
        if (liste) { out.push("</" + liste + ">"); liste = null; }
        var h = l.replace(/^#+\s*/, "");
        if (h.trim()) out.push("<p>" + satir(h) + "</p>");
      }
    });
    if (liste) out.push("</" + liste + ">");
    return out.join("");
  }

  var durum = { acik: false, mesajlar: [], urunler: {} };
  try { var k = JSON.parse(sessionStorage.getItem(KEY) || "null"); if (k && k.mesajlar) durum = k; } catch (e) {}
  function kaydet() { try { sessionStorage.setItem(KEY, JSON.stringify(durum)); } catch (e) {} }

  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  var fab = document.createElement("button"); fab.className = "kda-fab"; fab.type = "button";
  fab.innerHTML = BOT + "<span>" + (KAPI ? "Üyelik yardımı" : "Asistana sor") + "</span>"; fab.setAttribute("aria-label", "Yapay zeka asistanını aç");
  var pn = document.createElement("div"); pn.className = "kda-pn"; pn.setAttribute("role", "dialog"); pn.setAttribute("aria-label", "Kristal asistan");
  pn.innerHTML = '<div class="kda-hd">' + BOT + '<div class="t"><b>Kristal Asistan</b><small>' + (KAPI ? "Üyelik ve giriş sorularınız için" : "Ürün, malzeme ve klinik sorularınız için") + '</small></div>'
    + '<button type="button" class="kda-yeni" title="Yeni sohbet" aria-label="Yeni sohbet">↺</button><button type="button" class="kda-x" aria-label="Kapat">×</button></div>'
    + '<div class="kda-ms" aria-live="polite"></div>'
    + '<div class="kda-ft"><form class="kda-in">' + (KAPI ? '<button type="button" class="kda-ek" title="Belge ekle (öğrenci belgesi, diploma)" aria-label="Belge ekle">' + EK + '</button><input type="file" class="kda-dosya" accept="application/pdf,image/*" hidden>' : '') + '<textarea rows="1" maxlength="1500" placeholder="Sorunuzu yazın…" aria-label="Sorunuz"></textarea><button type="submit" aria-label="Gönder">' + SEND + "</button></form>"
    + '<div class="kda-nt"><span>Yapay zeka yanıtları hata içerebilir; klinik karar hekime aittir. Sohbetler hizmet kalitesini artırmak için kaydedilir.</span><a href="' + WA + '" target="_blank" rel="noopener">WhatsApp</a></div></div>';
  var ms = pn.querySelector(".kda-ms"), form = pn.querySelector("form"), ta = pn.querySelector("textarea"), gonder = pn.querySelector('button[type="submit"]');
  var bekliyor = false;

  function ciz() {
    var h = "";
    if (durum.karsilama) h += '<div class="kda-m a"><p>' + esc(durum.karsilama) + '</p></div>';
    if (!durum.mesajlar.length) {
      if (!durum.karsilama && KAPI) h += '<div class="kda-m a"><p>Merhaba, ben Kristal Diş Deposu\'nun üyelik asistanıyım. Sitemiz diş hekimleri, klinikler ve diş hekimliği öğrencilerine açıktır.</p><p>Üyelik, kayıt doğrulaması ya da giriş konusunda sorularınızı yanıtlayabilirim.</p></div>';
      else if (!durum.karsilama) h += '<div class="kda-m a"><p>Merhaba, ben Kristal Diş Deposu\'nun yapay zeka asistanıyım. Ürün bulma, karşılaştırma, malzeme ve cihaz kullanımı ya da klinik konularda sorularınızı yanıtlayabilirim.</p><p>Fiyatları üye girişi yaptıktan sonra ürün sayfalarında görebilirsiniz.</p></div>';
      h += '<div class="kda-on">' + ONERILER.map(function (o) { return '<button type="button">' + esc(o) + "</button>"; }).join("") + "</div>";
    }
    durum.mesajlar.forEach(function (m, i) {
      if (m.role === "user") h += '<div class="kda-m u">' + esc(m.content) + "</div>";
      else {
        h += '<div class="kda-m a' + (m.hata ? " e" : "") + '">' + md(m.content) + "</div>";
        var us = durum.urunler[i] || [];
        if (us.length) h += '<div class="kda-cs">' + us.map(function (u) {
          var g = guvenliUrl(u.url); if (!g) return "";
          return '<a class="kda-c" href="' + esc(g) + '"><span>' + esc(u.ad) + (u.marka ? "<small>" + esc(u.marka) + "</small>" : "") + "</span><i>›</i></a>";
        }).join("") + "</div>";
      }
    });
    if (bekliyor) h += '<div class="kda-m a kda-ld" aria-label="Yanıt hazırlanıyor"><i></i><i></i><i></i></div>';
    ms.innerHTML = h;
    ms.scrollTop = ms.scrollHeight;
    gonder.disabled = bekliyor;
  }

  function sor(metin) {
    metin = String(metin || "").trim();
    if (!metin || bekliyor) return;
    durum.mesajlar.push({ role: "user", content: metin.slice(0, 1500) });
    bekliyor = true; kaydet(); ciz();
    var gecmis = durum.mesajlar.filter(function (m) { return !m.hata && !m.yerel; }).slice(-16).map(function (m) { return { role: m.role, content: m.content }; });
    fetch(FN, { method: "POST", headers: { "Content-Type": "application/json", apikey: ANON, Authorization: "Bearer " + ANON }, body: JSON.stringify(KAPI ? { messages: gecmis, sohbet: sohbetId(), mod: "kapi" } : { messages: gecmis, sohbet: sohbetId() }) })
      .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (x) {
        if (!x.ok || !x.j.cevap) throw new Error((x.j && x.j.error) || "Yanıt alınamadı.");
        durum.mesajlar.push({ role: "assistant", content: x.j.cevap });
        durum.urunler[durum.mesajlar.length - 1] = x.j.urunler || [];
      })
      .catch(function (e) {
        var msg = e && e.message && !/fetch|network/i.test(e.message) ? e.message : "Bağlantı kurulamadı. Biraz sonra tekrar deneyin ya da [WhatsApp'tan yazın](" + WA + ").";
        durum.mesajlar.push({ role: "assistant", content: msg, hata: true });
      })
      .then(function () { bekliyor = false; kaydet(); ciz(); });
  }

  function ac() { durum.acik = true; kaydet(); fab.style.display = "none"; pn.style.display = "flex"; ciz(); setTimeout(function () { ta.focus(); }, 50); }
  function kapat() { durum.acik = false; kaydet(); pn.style.display = "none"; fab.style.display = "flex"; }
  fab.addEventListener("click", ac);
  pn.querySelector(".kda-x").addEventListener("click", kapat);
  pn.querySelector(".kda-yeni").addEventListener("click", function () { if (bekliyor) return; durum.mesajlar = []; durum.urunler = {}; kaydet(); ciz(); });
  ms.addEventListener("click", function (e) { var b = e.target.closest(".kda-on button"); if (b) sor(b.textContent); });
  form.addEventListener("submit", function (e) { e.preventDefault(); var v = ta.value; ta.value = ""; ta.style.height = ""; sor(v); });
  ta.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event("submit")); } });
  ta.addEventListener("input", function () { ta.style.height = "auto"; ta.style.height = Math.min(ta.scrollHeight, 120) + "px"; });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && durum.acik) kapat(); });

  pn.style.display = "none";
  document.body.appendChild(fab); document.body.appendChild(pn);

  // Sitedeki sabit WhatsApp düğmesiyle üst üste binmesin: asistan düğmesini onun hemen üstüne yerleştir
  function waDugme() {
    var adaylar = [].slice.call(document.querySelectorAll('a[href*="wa.me"], a[href*="whatsapp"], [class*="whatsapp" i], [id*="whatsapp" i]'));
    for (var i = 0; i < adaylar.length; i++) {
      var el = adaylar[i], r = el.getBoundingClientRect();
      if (!r.width || !r.height || pn.contains(el)) continue;
      var x = el, sabit = false;
      while (x && x !== document.body) { if (getComputedStyle(x).position === "fixed") { sabit = true; break; } x = x.parentElement; }
      if (sabit && r.right > window.innerWidth * 0.6 && r.bottom > window.innerHeight * 0.6) return r;
    }
    return null;
  }
  function konumla() {
    var r = waDugme();
    var alt = r ? Math.max(20, Math.round(window.innerHeight - r.top + 10)) : 20;
    fab.style.bottom = alt + "px";
  }
  konumla(); window.addEventListener("resize", konumla);
  [500, 1500, 3000, 6000].forEach(function (ms) { setTimeout(konumla, ms); });
  if (durum.acik) ac();
  window.kdAsistanAc = ac;

  // Kapı modu: belge ekle (öğrenci belgesi / diploma / mezun belgesi). Asistan okur; doğrulama Üye Ol sayfasına taşınır.
  if (KAPI) (function () {
    var DOGRULA = FN.replace("site-asistan", "uye-dogrula");
    var ekBtn = pn.querySelector(".kda-ek"), dosya = pn.querySelector(".kda-dosya");
    function yerel(rol, metin) { durum.mesajlar.push({ role: rol, content: metin, yerel: true }); kaydet(); ciz(); }
    ekBtn.addEventListener("click", function () { if (!bekliyor) dosya.click(); });
    dosya.addEventListener("change", function () {
      var f = dosya.files && dosya.files[0]; dosya.value = "";
      if (!f) return;
      if (f.size > 5 * 1024 * 1024) { yerel("assistant", "Belge en fazla 5 MB olabilir. Daha küçük bir dosya ya da fotoğraf deneyin."); return; }
      var eski = pn.querySelector(".kda-bf"); if (eski) eski.remove();
      var k = document.createElement("div"); k.className = "kda-bf";
      k.innerHTML = '<b>' + esc(f.name).slice(0, 60) + '</b>'
        + '<label>Bu belge</label><select><option value="ogrenci">Öğrenci belgem (diş hekimliği öğrencisiyim)</option><option value="hekim_belge">Diploma / mezun belgem (diş hekimiyim)</option></select>'
        + '<label>Ad soyad</label><input type="text" autocomplete="name" maxlength="80">'
        + '<label>Üye olurken kullanacağınız e-posta</label><input type="email" autocomplete="email" maxlength="120">'
        + '<div class="b"><button type="button" class="v">Vazgeç</button><button type="button" class="g">Gönder</button></div>';
      ms.appendChild(k); k.scrollIntoView({ block: "end" });
      var sec = k.querySelector("select"), ad = k.querySelectorAll("input")[0], ep = k.querySelectorAll("input")[1];
      k.querySelector(".v").addEventListener("click", function () { k.remove(); });
      k.querySelector(".g").addEventListener("click", function () {
        var e = ep.value.trim(), a = ad.value.trim();
        if (a.length < 3) { ad.focus(); return; }
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) { ep.focus(); return; }
        var tur = sec.value; k.remove();
        var tip = f.type || (/\.pdf$/i.test(f.name) ? "application/pdf" : "image/jpeg");
        var r = new FileReader();
        r.onload = function () {
          yerel("user", "📎 " + f.name + " (" + (tur === "ogrenci" ? "öğrenci belgesi" : "diploma / mezun belgesi") + ")");
          bekliyor = true; ciz();
          fetch(DOGRULA, { method: "POST", headers: { "Content-Type": "application/json", apikey: ANON, Authorization: "Bearer " + ANON },
            body: JSON.stringify({ islem: tur, email: e, ad: a, dosya: r.result, tip: tip }) })
            .then(function (x) { return x.json().catch(function () { return {}; }); })
            .then(function (j) {
              if (j && j.ok) {
                try { localStorage.setItem("kd-dogrulama", JSON.stringify({ kod: j.kod, email: e.toLowerCase(), tur: tur, ad: a, t: Date.now() })); } catch (er) {}
                yerel("assistant", (j.dogrulandi ? "✓ Belgeniz kontrol edildi ve uygun bulundu." : "Belgeniz alındı; ekibimiz kontrol ettikten sonra üyeliğiniz açılacak.")
                  + "\n\nŞimdi [Üye Ol](" + "https://www.kristaldisdeposu.com/uye-ol" + ") sayfasında **aynı e-posta** (" + e + ") ile formu doldurup Kaydet'e basın. Doğrulama adımı tamamlanmış görünecek.");
              } else {
                yerel("assistant", ((j && (j.mesaj || j.error)) || "Belge gönderilemedi.") + " Sorun devam ederse [WhatsApp ile yazın](" + WA + ").");
              }
            })
            .catch(function () { yerel("assistant", "Bağlantı kurulamadı. Biraz sonra tekrar deneyin ya da [WhatsApp ile yazın](" + WA + ")."); })
            .then(function () { bekliyor = false; kaydet(); ciz(); });
        };
        r.readAsDataURL(f);
      });
    });
  })();

  // Giriş yapan hekimi karşıla: oturumda bir kez, sağ altta asistan açılır (dar ekranda konuşma balonu).
  // Ad, IdeaSoft takip kodundaki {email} (window.kdUyeEposta) ile site-uye-ad fonksiyonundan alınır; bulunamazsa adsız karşılar.
  (function karsila() {
    if (KAPI) return;
    var uye = [].slice.call(document.querySelectorAll("a")).some(function (a) { return /\/cikis(\b|$)|çıkış/i.test((a.getAttribute("href") || "") + " " + (a.textContent || "")); });
    var BAYRAK = "kd-asistan-karsilandi";
    if (!uye) { try { sessionStorage.removeItem(BAYRAK); } catch (e) {} return; }
    try { if (sessionStorage.getItem(BAYRAK)) return; sessionStorage.setItem(BAYRAK, "1"); } catch (e) { return; }
    function goster(ad) {
      durum.karsilama = "Hoş geldiniz " + (ad ? ad + " " : "") + "Hocam! Ben Kristal asistanınız. Alışverişiniz boyunca size yardımcı olmak için buradayım.";
      kaydet();
      // Geniş ekranda asistan açılır; telefonda açılmaz, karşılama asistan açıldığında görünür
      if (window.innerWidth >= 768) ac();
    }
    var n = 0;
    (function bekle() {
      var em = window.kdUyeEposta;
      if ((!em || /^\{/.test(em)) && ++n < 12) { setTimeout(bekle, 250); return; }
      if (!em || /^\{/.test(em)) { goster(""); return; }
      fetch(FN.replace("site-asistan", "site-uye-ad"), { method: "POST", headers: { "Content-Type": "application/json", apikey: ANON, Authorization: "Bearer " + ANON }, body: JSON.stringify({ email: em }) })
        .then(function (r) { return r.json(); }).then(function (j) { goster(j && j.ad ? j.ad : ""); }).catch(function () { goster(""); });
    })();
  })();
})();
