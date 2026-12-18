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
  // Üye olmayan ziyaretçi (sayfada çıkış bağlantısı yok) de üyelik modunda: üyelik yardımı + sohbetten üye olma
  var KAPI_SAYFA = window.kdAsistanMod === "kapi";
  var KAPI = KAPI_SAYFA || ![].slice.call(document.querySelectorAll("a")).some(function (a) { return /\/cikis(\b|$)/i.test(a.getAttribute("href") || "") || /^\s*çıkış\s*$/i.test(a.textContent || ""); });
  var KEY = KAPI ? "kd-asistan-kapi-v1" : "kd-asistan-v1";
  var UYE_OL = "📝 Sohbetten üye ol";
  var ONERILER = KAPI ? [UYE_OL, "Nasıl üye olurum?", "Klinikte çalışıyorum, muayenehanem yok", "Öğrenciyim, üye olabilir miyim?", "Şifremi unuttum / giriş yapamıyorum"] : ["Apex bulucu entegre endomotor önerir misin?", "Biyoseramik kanal patları arasındaki farklar neler?", "Bulk fill kompozit mi, katmanlı kompozit mi?", "Sipariş ve kargo hakkında bilgi"];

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
    + ".kda-m.a a{color:#8a5f12;font-weight:600;text-decoration:underline}.kda-m.e{background:#fdecec;color:#8a1c1c}.kda-m.ok{background:#e9f7ee;border-color:#b9e2c6;color:#17632f;font-weight:700}.kda-m.ok .tik{display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;border-radius:50%;background:#1f9d4c;color:#fff;font-size:13px;margin-right:8px;vertical-align:-5px}"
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
    + '<div class="kda-ft"><form class="kda-in">' + (KAPI ? '<button type="button" class="kda-ek" title="Belge ekle (öğrenci belgesi, diploma)" aria-label="Belge ekle">' + EK + '</button>' : '') + '<textarea rows="1" maxlength="1500" placeholder="Sorunuzu yazın…" aria-label="Sorunuz"></textarea><button type="submit" aria-label="Gönder">' + SEND + "</button></form>"
    + '<div class="kda-nt"><span>Yapay zeka yanıtları hata içerebilir; klinik karar hekime aittir. Sohbetler hizmet kalitesini artırmak için kaydedilir.</span><a href="' + WA + '" target="_blank" rel="noopener">WhatsApp</a></div></div>';
  var ms = pn.querySelector(".kda-ms"), form = pn.querySelector("form"), ta = pn.querySelector("textarea"), gonder = pn.querySelector('button[type="submit"]');
  var bekliyor = false;

  function ciz() {
    var h = "";
    if (durum.karsilama) h += '<div class="kda-m a"><p>' + esc(durum.karsilama) + '</p></div>';
    if (!durum.mesajlar.length) {
      if (!durum.karsilama && KAPI) h += '<div class="kda-m a"><p>Hoş geldiniz! Ben Kristal Diş Deposu\'nun asistanıyım. Sitemiz yalnızca <b>diş hekimleri</b> ve <b>diş hekimliği öğrencilerine</b> açıktır.</p><p>Üyeliğinizi birlikte, buradan 2 dakikada açalım.</p></div>';
      else if (!durum.karsilama) h += '<div class="kda-m a"><p>Merhaba, ben Kristal Diş Deposu\'nun yapay zeka asistanıyım. Ürün bulma, karşılaştırma, malzeme ve cihaz kullanımı ya da klinik konularda sorularınızı yanıtlayabilirim.</p><p>Fiyatları üye girişi yaptıktan sonra ürün sayfalarında görebilirsiniz.</p></div>';
      if (!(KAPI && durum.sihir && durum.sihir.adim && durum.sihir.adim !== "bitti")) h += '<div class="kda-on">' + ONERILER.map(function (o) { return '<button type="button">' + esc(o) + "</button>"; }).join("") + "</div>";
    }
    durum.mesajlar.forEach(function (m, i) {
      if (m.role === "user") h += '<div class="kda-m u">' + esc(m.content) + "</div>";
      else {
        h += m.basari ? '<div class="kda-m a ok"><p><span class="tik">✓</span>' + esc(m.content) + "</p></div>"
          : '<div class="kda-m a' + (m.hata ? " e" : "") + '">' + md(m.content) + "</div>";
        var us = durum.urunler[i] || [];
        if (us.length) h += '<div class="kda-cs">' + us.map(function (u) {
          var g = guvenliUrl(u.url); if (!g) return "";
          return '<a class="kda-c" href="' + esc(g) + '"><span>' + esc(u.ad) + (u.marka ? "<small>" + esc(u.marka) + "</small>" : "") + "</span><i>›</i></a>";
        }).join("") + "</div>";
      }
    });
    var sihirAcik = durum.sihir && durum.sihir.adim && durum.sihir.adim !== "bitti";
    if (KAPI && durum.mesajlar.length && !sihirAcik && !bekliyor) h += '<div class="kda-on"><button type="button">' + esc(UYE_OL) + "</button></div>";
    if (bekliyor) h += '<div class="kda-m a kda-ld" aria-label="Yanıt hazırlanıyor"><i></i><i></i><i></i></div>';
    ms.innerHTML = h;
    if (window.__kdKart) window.__kdKart(ms);
    ms.scrollTop = ms.scrollHeight;
    gonder.disabled = bekliyor;
  }

  function sor(metin) {
    metin = String(metin || "").trim();
    if (!metin || bekliyor) return;
    durum.mesajlar.push({ role: "user", content: metin.slice(0, 1500) });
    bekliyor = true; kaydet(); ciz();
    var gecmis = durum.mesajlar.filter(function (m) { return !m.hata && !m.yerel; }).slice(-16).map(function (m) { return { role: m.role, content: m.content }; });
    fetch(FN, { method: "POST", headers: { "Content-Type": "application/json", apikey: ANON, Authorization: "Bearer " + ANON }, body: JSON.stringify(KAPI ? { messages: gecmis, sohbet: sohbetId(), mod: "kapi", sayfa: location.pathname } : { messages: gecmis, sohbet: sohbetId() }) })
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
  ms.addEventListener("click", function (e) { var b = e.target.closest(".kda-on button"); if (!b) return; if (b.textContent === UYE_OL && window.kdUyelikBaslat) { window.kdUyelikBaslat(true); return; } sor(b.textContent); });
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

  // Kapı modu: baştan sona üyelik sihirbazı (hekim: ÜTS ya da belge; öğrenci: belge) -> bilgiler + şifre -> üyelik açılır -> otomatik giriş.
  // Şifre yalnızca bu sayfanın belleğinde durur; sohbete, sessionStorage'a ya da asistana gitmez. Üyeliği uye-kayit açar (IdeaSoft API).
  if (KAPI) (function () {
    var DOGRULA = FN.replace("site-asistan", "uye-dogrula"), KAYIT = FN.replace("site-asistan", "uye-kayit");
    var SITE = "https://www.kristaldisdeposu.com";
    var H = { "Content-Type": "application/json", apikey: ANON, Authorization: "Bearer " + ANON };
    var taslak = {}, sifre = { a: "", b: "" }, dosyaSec = null, mesgul = false;
    function sh() { return durum.sihir || null; }
    function adim(a, ek) { durum.sihir = durum.sihir || {}; durum.sihir.adim = a; if (ek) for (var k in ek) durum.sihir[k] = ek[k]; kaydet(); ciz(); }
    function yerel(rol, metin, basari) { var m = { role: rol, content: metin, yerel: true }; if (basari) m.basari = true; durum.mesajlar.push(m); kaydet(); }
    function post(url, govde) {
      return fetch(url, { method: "POST", headers: H, body: JSON.stringify(govde) })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j.__ok = r.ok; return j; }); });
    }
    function hata(j, yedek) { return (j && (j.error || j.mesaj)) || yedek || "Bir sorun oldu. Tekrar deneyin ya da WhatsApp'tan yazın."; }
    var EPOSTA = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

    var css2 = ".kds{border:1px solid #e3d3a8;background:#fffdf8;border-radius:14px;padding:12px;margin:2px 0 12px;font-size:13.5px}"
      + ".kds h4{margin:0 0 8px;font-size:14px;color:#2b2825}.kds p{margin:0 0 8px;color:#5b554c;line-height:1.45}"
      + ".kds label{display:block;margin:8px 0 3px;font-weight:700;color:#3a352f}.kds input[type=text],.kds input[type=email],.kds input[type=tel],.kds input[type=password]{width:100%;box-sizing:border-box;height:40px;border:1px solid #cfc6b6;border-radius:9px;padding:0 11px;font:inherit;font-size:15px;background:#fff}"
      + ".kds input:focus{outline:none;border-color:#b8892e;box-shadow:0 0 0 3px rgba(184,137,46,.15)}"
      + ".kds .iki{display:flex;gap:8px}.kds .iki>div{flex:1;min-width:0}"
      + ".kds .sec{display:flex;flex-direction:column;gap:7px}.kds .sec button{text-align:left;border:1px solid #e3d3a8;background:#fff;border-radius:11px;padding:11px 12px;font:inherit;font-weight:700;color:#3a2d12;cursor:pointer}.kds .sec button small{display:block;font-weight:400;color:#7a7166;margin-top:2px}.kds .sec button:hover{background:#fff6e0;border-color:#c9a24f}"
      + ".kds .ana{width:100%;height:42px;margin-top:12px;border:0;border-radius:10px;background:linear-gradient(135deg,#c9a24a,#9c7424);color:#fff;font:inherit;font-weight:800;font-size:15px;cursor:pointer}.kds .ana:disabled{opacity:.55;cursor:default}"
      + ".kds .alt{display:block;margin-top:9px;background:none;border:0;padding:0;color:#8a6a22;font:inherit;font-size:13px;font-weight:700;text-decoration:underline;cursor:pointer;text-align:left}"
      + ".kds .onay{display:flex;gap:8px;align-items:flex-start;margin-top:10px;font-weight:400;color:#4a443c;line-height:1.4}.kds .onay input{margin-top:2px;width:17px;height:17px;flex:none;accent-color:#b8892e}"
      + ".kds .onay a{color:#8a6a22;font-weight:700;text-decoration:underline;cursor:pointer}"
      + ".kds .uy{color:#a3261b;font-size:12.5px;margin-top:6px;min-height:0}.kds .dosya{display:flex;align-items:center;gap:8px;border:1.5px dashed #d4c29a;border-radius:10px;padding:10px;cursor:pointer;color:#6b5a33;background:#fff}"
      + ".kds .ipucu{font-size:12px;color:#8a8278;margin-top:4px}.kds .kdk{border-left:3px solid #e3d3a8;padding:0 0 2px 10px;margin:4px 0 2px}"
      + ".kdm{position:absolute;inset:0;background:rgba(0,0,0,.45);display:flex;z-index:5}.kdm>div{margin:auto;background:#fff;border-radius:14px;width:92%;max-height:86%;display:flex;flex-direction:column}"
      + ".kdm .i{overflow:auto;padding:14px 16px;font-size:13px;line-height:1.5}.kdm .k{border:0;border-top:1px solid #eee;background:#faf7f1;height:44px;font:inherit;font-weight:800;color:#8a6a22;cursor:pointer;border-radius:0 0 14px 14px}";
    var st2 = document.createElement("style"); st2.textContent = css2; document.head.appendChild(st2);

    function g(k) { return esc(taslak[k] || ""); }
    function alan(k, etiket, tip, ek) {
      return '<label>' + etiket + '</label><input data-k="' + k + '" type="' + tip + '" value="' + (tip === "password" ? "" : g(k)) + '"' + (ek || "") + ">";
    }
    function kartHtml(s) {
      switch (s.adim) {
        case "secim":
          return '<div class="kds"><h4>Nasıl devam edelim?</h4><div class="sec">'
            + '<button type="button" data-s="hekim">🦷 Diş hekimiyim<small>ÜTS kaydınızla ya da diplomanızla 2 dakikada üye olun</small></button>'
            + '<button type="button" data-s="ogrenci">🎓 Diş hekimliği öğrencisiyim<small>Öğrenci belgenizle üye olun</small></button>'
            + '<button type="button" data-s="giris">🔑 Zaten üyeyim<small>Giriş sayfasına git</small></button>'
            + '<button type="button" data-s="soru">💬 Bir sorum var<small>Aşağıya yazın, yanıtlayayım</small></button></div></div>';
        case "uts":
          return '<div class="kds"><h4>1/2 · Mesleki doğrulama</h4>'
            + '<p>Kendi <b>TC kimlik numaranızı</b> (muayenehane sahibiyseniz) ya da çalıştığınız <b>kliniğin vergi numarasını</b> yazın. ÜTS (Ürün Takip Sistemi) kaydından anında kontrol ediyoruz. Numaranız mevzuat gereği ÜTS satış bildirimleri için üyelik kaydınıza işlenir.</p>'
            + alan("email", "E-posta adresiniz", "email", ' autocomplete="email" maxlength="120"')
            + alan("no", "TC kimlik no / Vergi no", "text", ' inputmode="numeric" maxlength="11" autocomplete="off"')
            + '<div class="uy"></div><button type="button" class="ana" data-e="uts">Doğrula</button>'
            + '<button type="button" class="alt" data-e="belgeye">Numarayı bilmiyorum / ÜTS kaydım yok → diploma ile devam et</button></div>';
        case "belge":
          var og = s.tur === "ogrenci";
          return '<div class="kds"><h4>1/2 · ' + (og ? "Öğrenci belgesi" : "Diploma ya da mezun belgesi") + '</h4>'
            + '<p>' + (og ? "e-Devlet'ten alacağınız <b>öğrenci belgesini</b> (PDF) ya da öğrenci kartınızın fotoğrafını ekleyin."
                          : "<b>Diploma</b>, e-Devlet <b>YÖK mezun belgesi</b> ya da <b>diş hekimleri odası</b> belgenizi ekleyin (PDF ya da fotoğraf).") + ' Belge yalnızca üyelik kontrolü için kullanılır.</p>'
            + alan("adsoyad", "Ad soyad (belgedeki gibi)", "text", ' autocomplete="name" maxlength="80"')
            + alan("email", "E-posta adresiniz", "email", ' autocomplete="email" maxlength="120"')
            + '<label>Belge</label><div class="dosya" data-e="dosya">📎 <span>' + (dosyaSec ? esc(dosyaSec.name).slice(0, 50) : "Dosya seçin (en fazla 5 MB)") + '</span></div>'
            + '<div class="uy"></div><button type="button" class="ana" data-e="belge">Belgeyi gönder</button>'
            + (og ? "" : '<button type="button" class="alt" data-e="utsye">← TC / vergi numarasıyla doğrulamaya dön</button>') + '</div>';
        case "bilgi":
          return '<div class="kds"><h4>2/2 · Üyelik bilgileri</h4>'
            + '<p>E-posta: <b>' + esc(s.email) + '</b></p>'
            + '<div class="iki"><div>' + alan("ad", "Adınız", "text", ' autocomplete="given-name" maxlength="60"') + '</div><div>' + alan("soyad", "Soyadınız", "text", ' autocomplete="family-name" maxlength="60"') + '</div></div>'
            + alan("cep", "Cep telefonu", "tel", ' autocomplete="tel" placeholder="05xx xxx xx xx" maxlength="16"')
            + '<label>Şifre belirleyin</label><input data-p="a" type="password" autocomplete="new-password" maxlength="40">'
            + '<label>Şifre (tekrar)</label><input data-p="b" type="password" autocomplete="new-password" maxlength="40">'
            + '<div class="ipucu">En az 6 karakter. Şifreniz bu sohbete yazılmaz, doğrudan üyeliğinize kaydedilir.</div>'
            + '<label class="onay"><input type="checkbox" data-c="kurumsal"' + (taslak.kurumsal ? " checked" : "") + '><span>Faturamı kurum / klinik adına istiyorum</span></label>'
            + (taslak.kurumsal ? '<div class="kdk">' + alan("kunvan", "Firma / klinik unvanı", "text", ' maxlength="200" autocomplete="organization"')
              + '<div class="iki"><div>' + alan("kvd", "Vergi dairesi", "text", ' maxlength="60"') + '</div><div>' + alan("kvkn", "Vergi no", "text", ' inputmode="numeric" maxlength="11"') + '</div></div>'
              + '<div class="ipucu">Şahıs firmasında vergi no yerine 11 haneli TC kimlik no yazılabilir.</div></div>' : '')
            + '<label class="onay"><input type="checkbox" data-c="sozlesme"' + (taslak.sozlesme ? " checked" : "") + '><span><a data-m="user-agreement-wrapper">Üyelik sözleşmesini</a> kabul ediyorum, <a data-m="personal-data-agreement-wrapper">Aydınlatma Metnini</a> okudum.</span></label>'
            + '<label class="onay"><input type="checkbox" data-c="ileti"' + (taslak.ileti ? " checked" : "") + '><span>Kampanya ve yeniliklerden e-posta / SMS ile haberdar olmak istiyorum (isteğe bağlı).</span></label>'
            + '<div class="uy"></div><button type="button" class="ana" data-e="kayit">Üyeliğimi oluştur</button></div>';
        case "aktif":
          return '<div class="kds"><h4>✓ Üyeliğiniz açıldı</h4><p>Giriş yapılıyor, anasayfaya geçiyorsunuz…</p><button type="button" class="ana" data-e="giris">Anasayfaya geç</button></div>';
        case "bekliyor":
          return '<div class="kds"><h4>Başvurunuz alındı</h4><p>Belgeniz ekibimizce kontrol edildikten sonra üyeliğiniz açılacak. Ardından <b>' + esc(s.email) + '</b> ve belirlediğiniz şifreyle giriş yapabilirsiniz.</p><p>Acil bir siparişiniz varsa <a href="' + WA + '" target="_blank" rel="noopener">WhatsApp\'tan yazın</a>.</p></div>';
        case "zaten":
          return '<div class="kds"><h4>Bu e-postayla üyeliğiniz var</h4><p><b>' + esc(s.email) + '</b> adresiyle daha önce üye olmuşsunuz.</p><div class="sec">'
            + '<button type="button" data-git="/uye-girisi">🔑 Giriş yap</button><button type="button" data-git="/sifremi-unuttum">🔁 Şifremi unuttum</button></div></div>';
      }
      return "";
    }
    window.__kdKart = function (kap) {
      var s = sh(); if (!s || !s.adim || s.adim === "bitti") return;
      var d = document.createElement("div"); d.innerHTML = kartHtml(s);
      var k = d.firstChild; if (!k) return;
      kap.appendChild(k);
      [].forEach.call(k.querySelectorAll('input[data-p]'), function (i) { i.value = sifre[i.dataset.p] || ""; });
      if (s.adim === "aktif" && !s.girisDenendi) { s.girisDenendi = 1; kaydet(); setTimeout(girisYap, 1800); }
    };
    function uyari(t) { var u = ms.querySelector(".kds .uy"); if (u) { u.textContent = t; u.scrollIntoView({ block: "nearest" }); } }
    function kilitle(b) { mesgul = b; var a = ms.querySelector(".kds .ana"); if (a) { a.disabled = b; if (b) a.dataset.y = a.textContent, a.textContent = "Lütfen bekleyin…"; else if (a.dataset.y) a.textContent = a.dataset.y; } }

    function basla(tur) {
      if (tur === "hekim") { yerel("user", "Diş hekimiyim"); yerel("assistant", "Harika! Önce mesleğinizi doğrulayalım, ardından üyeliğinizi hemen açalım."); adim("uts", { tur: "uts" }); }
      else if (tur === "ogrenci") { yerel("user", "Diş hekimliği öğrencisiyim"); yerel("assistant", "Hoş geldiniz! Öğrenci belgenizle üyeliğinizi açabiliriz."); adim("belge", { tur: "ogrenci" }); }
      else if (tur === "giris") { durum.sihir = { adim: "bitti" }; durum.acik = false; kaydet(); location.href = "/uye-girisi"; }
      else { yerel("user", "Bir sorum var"); yerel("assistant", "Tabii, sorunuzu aşağıya yazın. Üye olmaya hazır olduğunuzda yeniden başlatmak için yukarıdaki ↺ düğmesine basabilirsiniz."); adim("bitti"); setTimeout(function () { ta.focus(); }, 50); }
    }

    function utsDogrula() {
      var e = (taslak.email || "").trim().toLowerCase(), no = (taslak.no || "").replace(/\D/g, "");
      if (!EPOSTA.test(e)) return uyari("Geçerli bir e-posta adresi yazın.");
      if (no.length !== 10 && no.length !== 11) return uyari("11 haneli TC kimlik no ya da 10 haneli vergi no yazın.");
      kilitle(true);
      post(DOGRULA, { islem: "uts", email: e, no: no }).then(function (j) {
        kilitle(false);
        if (j.ok && j.kod) {
          taslak.utsNo = no; taslak.no = "";
          if (no.length === 10) { taslak.kurumsal = true; taslak.kvkn = no; if (j.kurum && !taslak.kunvan) taslak.kunvan = j.kurum; }
          yerel("assistant", "Kaydınız başarıyla doğrulandı", true);
          adim("bilgi", { email: e, kod: j.kod, dogrulandi: true });
        } else if (j.sonuc) {
          // ÜTS'de bulunamadı / uygun değil: belge adımına geç (e-posta taşınır)
          taslak.no = "";
          yerel("assistant", "Kaydınız doğrulanamadı. Belge ile devam edelim.");
          adim("belge", { tur: "hekim_belge" });
        } else uyari(hata(j));
      }).catch(function () { kilitle(false); uyari("Bağlantı kurulamadı. Biraz sonra tekrar deneyin."); });
    }

    function belgeGonder() {
      var s = sh(), e = (taslak.email || "").trim().toLowerCase(), a = (taslak.adsoyad || "").trim();
      if (a.length < 4) return uyari("Adınızı ve soyadınızı belgedeki gibi yazın.");
      if (!EPOSTA.test(e)) return uyari("Geçerli bir e-posta adresi yazın.");
      if (!dosyaSec) return uyari("Belgenizi seçin.");
      if (dosyaSec.size > 5 * 1024 * 1024) return uyari("Belge en fazla 5 MB olabilir.");
      var tur = s.tur === "ogrenci" ? "ogrenci" : "hekim_belge", f = dosyaSec;
      var tip = f.type || (/\.pdf$/i.test(f.name) ? "application/pdf" : "image/jpeg");
      kilitle(true);
      var r = new FileReader();
      r.onload = function () {
        post(DOGRULA, { islem: tur, email: e, ad: a, dosya: r.result, tip: tip }).then(function (j) {
          kilitle(false);
          if (!j.ok || !j.kod) return uyari(hata(j));
          dosyaSec = null;
          var p = a.split(/\s+/); if (!taslak.ad) taslak.ad = p.slice(0, -1).join(" ") || p[0]; if (!taslak.soyad && p.length > 1) taslak.soyad = p[p.length - 1];
          yerel("user", "📎 " + f.name);
          yerel("assistant", j.dogrulandi ? "✓ Belgeniz kontrol edildi ve uygun bulundu. Son adım: üyelik bilgileriniz."
            : "Belgeniz alındı; ekibimiz kısa süre içinde kontrol edecek. Bu arada üyelik bilgilerinizi tamamlayın, kontrol bitince üyeliğiniz açılır.");
          adim("bilgi", { email: e, kod: j.kod, dogrulandi: !!j.dogrulandi });
        }).catch(function () { kilitle(false); uyari("Bağlantı kurulamadı. Biraz sonra tekrar deneyin."); });
      };
      r.onerror = function () { kilitle(false); uyari("Dosya okunamadı, başka bir dosya deneyin."); };
      r.readAsDataURL(f);
    }

    function kayitOl() {
      var s = sh();
      if ((taslak.ad || "").trim().length < 2 || (taslak.soyad || "").trim().length < 2) return uyari("Adınızı ve soyadınızı yazın.");
      if (!/^0?5\d{9}$/.test((taslak.cep || "").replace(/\D/g, "").replace(/^90/, ""))) return uyari("Cep telefonunuzu 05xx xxx xx xx şeklinde yazın.");
      if (sifre.a.length < 6) return uyari("Şifreniz en az 6 karakter olmalı.");
      if (sifre.a !== sifre.b) return uyari("İki şifre aynı değil.");
      var kurumsal = null;
      if (taslak.kurumsal) {
        var kn = (taslak.kvkn || "").replace(/\D/g, "");
        if ((taslak.kunvan || "").trim().length < 3 || (taslak.kvd || "").trim().length < 2 || (kn.length !== 10 && kn.length !== 11)) return uyari("Kurumsal fatura için unvan, vergi dairesi ve vergi numarasını yazın (ya da kutunun işaretini kaldırın).");
        kurumsal = { unvan: taslak.kunvan.trim(), vd: taslak.kvd.trim(), vkn: kn };
      }
      if (!taslak.sozlesme) return uyari("Devam etmek için üyelik sözleşmesini ve aydınlatma metnini onaylayın.");
      kilitle(true);
      post(KAYIT, { kod: s.kod, email: s.email, ad: taslak.ad, soyad: taslak.soyad, cep: taslak.cep, sifre: sifre.a, sozlesme: true, ileti: !!taslak.ileti, no: taslak.utsNo || "", kurumsal: kurumsal })
        .then(function (j) {
          kilitle(false);
          if (j.durum === "aktif") { yerel("assistant", "🎉 Hoş geldiniz " + taslak.ad + " Hocam! Üyeliğiniz açıldı, sizi anasayfaya alıyorum."); adim("aktif"); }
          else if (j.durum === "onay_bekliyor") { sifre = { a: "", b: "" }; yerel("assistant", "Teşekkürler! Başvurunuz alındı."); adim("bekliyor"); }
          else if (j.durum === "zaten_uye") { sifre = { a: "", b: "" }; adim("zaten"); }
          else uyari(hata(j));
        }).catch(function () { kilitle(false); uyari("Bağlantı kurulamadı. Biraz sonra tekrar deneyin."); });
    }

    // Sitenin kendi giriş formuna gönderir (aynı alan adı): oturum açılır, sayfa yenilenir.
    function girisYap() {
      var s = sh(); if (!s) return;
      if (!sifre.a) { location.href = "/uye-girisi?rUrl=anasayfa"; return; }
      var f = document.createElement("form"); f.method = "POST"; f.action = "/uye-girisi?rUrl=anasayfa"; // giriş sonrası anasayfa f.style.display = "none";
      [["email", s.email], ["pass", sifre.a], ["remember", "1"]].forEach(function (x) { var i = document.createElement("input"); i.type = "hidden"; i.name = x[0]; i.value = x[1]; f.appendChild(i); });
      document.body.appendChild(f); sifre = { a: "", b: "" };
      durum.sihir = { adim: "bitti" }; durum.acik = false; kaydet();
      f.submit();
    }

    // Sözleşme metinleri: Üye Ol sayfasındaki metinler sohbet içinde gösterilir
    var metinler = null;
    function metinGoster(id) {
      var m = document.createElement("div"); m.className = "kdm";
      m.innerHTML = '<div><div class="i">Yükleniyor…</div><button type="button" class="k">Kapat</button></div>';
      pn.appendChild(m);
      m.querySelector(".k").addEventListener("click", function () { m.remove(); });
      (metinler ? Promise.resolve(metinler) : fetch("/uye-ol", { credentials: "omit" }).then(function (r) { return r.text(); }).then(function (h) { metinler = new DOMParser().parseFromString(h, "text/html"); return metinler; }))
        .then(function (d) { var x = d.getElementById(id); m.querySelector(".i").innerHTML = x ? x.innerHTML.replace(/<script[\s\S]*?<\/script>/gi, "") : "Metin yüklenemedi. <a href=\"/uye-ol\">Üye Ol</a> sayfasından okuyabilirsiniz."; })
        .catch(function () { m.querySelector(".i").textContent = "Metin yüklenemedi."; });
    }

    var gizliDosya = document.createElement("input"); gizliDosya.type = "file"; gizliDosya.accept = "application/pdf,image/*"; gizliDosya.hidden = true; pn.appendChild(gizliDosya);
    gizliDosya.addEventListener("change", function () { var f = gizliDosya.files && gizliDosya.files[0]; gizliDosya.value = ""; if (f) { dosyaSec = f; var sp = ms.querySelector(".kds .dosya span"); if (sp) sp.textContent = f.name.slice(0, 50); } });

    ms.addEventListener("input", function (e) {
      var t = e.target; if (!t.closest || !t.closest(".kds")) return;
      if (t.dataset.k) taslak[t.dataset.k] = t.value;
      if (t.dataset.p) sifre[t.dataset.p] = t.value;
    });
    ms.addEventListener("change", function (e) { var t = e.target; if (t.dataset && t.dataset.c) { taslak[t.dataset.c] = t.checked; if (t.dataset.c === "kurumsal") { ciz(); if (t.checked) { var u = ms.querySelector('.kds input[data-k="kunvan"]'); if (u) u.focus(); } } } });
    ms.addEventListener("click", function (e) {
      var t = e.target.closest && e.target.closest(".kds [data-s],.kds [data-e],.kds [data-git],.kds [data-m]"); if (!t || mesgul) return;
      if (t.dataset.m) { e.preventDefault(); metinGoster(t.dataset.m); return; }
      if (t.dataset.git) { location.href = t.dataset.git; return; }
      if (t.dataset.s) return basla(t.dataset.s);
      var ey = t.dataset.e;
      if (ey === "uts") utsDogrula();
      else if (ey === "belgeye") { yerel("user", "ÜTS numaramı bilmiyorum"); yerel("assistant", "Sorun değil, diploma, YÖK mezun belgesi ya da oda belgenizle devam edelim."); adim("belge", { tur: "hekim_belge" }); }
      else if (ey === "utsye") adim("uts", { tur: "uts" });
      else if (ey === "dosya") gizliDosya.click();
      else if (ey === "belge") belgeGonder();
      else if (ey === "kayit") kayitOl();
      else if (ey === "giris") girisYap();
    });
    // Enter ile ana düğme
    ms.addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target.closest && e.target.closest(".kds") && e.target.tagName === "INPUT" && e.target.type !== "checkbox") { e.preventDefault(); var a = ms.querySelector(".kds .ana"); if (a && !a.disabled) a.click(); } });

    // Ataç: sihirbazın belge adımına götürür
    var ekBtn = pn.querySelector(".kda-ek");
    if (ekBtn) ekBtn.addEventListener("click", function () {
      if (bekliyor || mesgul) return;
      var s = sh();
      if (!s || ["secim", "bitti", "uts"].indexOf(s.adim) >= 0 || !s.adim) adim("belge", { tur: s && s.tur === "ogrenci" ? "ogrenci" : "hekim_belge" });
      if (sh().adim === "belge") gizliDosya.click();
    });

    function sihirbaziBaslat(dugmeden) {
      var s = sh();
      if (!s || !s.adim || s.adim === "bitti") { durum.sihir = { adim: "secim" }; if (dugmeden === true) yerel("user", UYE_OL.replace(/^\S+\s/, "")); kaydet(); }
      ac(); ciz();
    }
    window.kdUyelikBaslat = sihirbaziBaslat;
    // ↺ yeni sohbet: sihirbaz baştan
    pn.querySelector(".kda-yeni").addEventListener("click", function () { if (bekliyor || mesgul) return; taslak = {}; sifre = { a: "", b: "" }; dosyaSec = null; durum.sihir = { adim: "secim" }; kaydet(); ciz(); });
    // Kapıdaki "Üye Ol" düğmeleri sihirbazı açar (bağlantı yedek olarak kalır)
    if (KAPI_SAYFA) document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest('a[href="/uye-ol"],a[href$="kristaldisdeposu.com/uye-ol"]');
      if (!a || pn.contains(a) || e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault(); sihirbaziBaslat();
    }, true);
    // İlk ziyarette kendiliğinden açıl (kapatırsa bir daha kendiliğinden açılmaz)
    var ILK = "kd-kapi-ilk-v1";
    try {
      if (!localStorage.getItem(ILK) && !localStorage.getItem("kd-uye-gorundu") && !/^\/(uye-ol|uye-girisi|sifremi-unuttum)/.test(location.pathname)) { localStorage.setItem(ILK, String(Date.now())); setTimeout(sihirbaziBaslat, 1200); }
      else if (durum.acik && !sh()) { durum.sihir = { adim: "secim" }; kaydet(); }
    } catch (e) { }
    if (durum.acik) ciz(); // sayfa yenilendiyse yarım kalan adımın kutusunu yeniden göster
  })();

  // Giriş yapan hekimi karşıla: oturumda bir kez, sağ altta asistan açılır (dar ekranda konuşma balonu).
  // Ad, IdeaSoft takip kodundaki {email} (window.kdUyeEposta) ile site-uye-ad fonksiyonundan alınır; bulunamazsa adsız karşılar.
  (function karsila() {
    if (KAPI) return;
    var uye = [].slice.call(document.querySelectorAll("a")).some(function (a) { return /\/cikis(\b|$)|çıkış/i.test((a.getAttribute("href") || "") + " " + (a.textContent || "")); });
    var BAYRAK = "kd-asistan-karsilandi";
    if (!uye) { try { sessionStorage.removeItem(BAYRAK); } catch (e) {} return; }
    try { localStorage.setItem("kd-uye-gorundu", "1"); } catch (e) {}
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
