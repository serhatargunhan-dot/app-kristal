/* kd-site.js — kd-kayit.js + kd-asistan.js + kd-frez-yukle.js + kd-araclar.js (kristal-app/site'tan derlenir) */
/* KD-KAYIT: /uye-ol sayfasında mesleki doğrulama adımı.
   Meslek "Diş Hekimiyim" -> TC kimlik no (muayenehane) ya da klinik vergi no ÜTS'den doğrulanır.
   ya da diploma / mezun belgesi yüklenir. Meslek "Öğrencisiyim" -> öğrenci belgesi yüklenir. Belgeleri yapay zeka okur.
   Depo / hekim değil      -> üyelik formu gönderilemez.
   Doğrulanmadan "Kaydet" düğmesi çalışmaz; doğrulama kodu "Diploma No / Öğrenci No" alanına eklenir (yönetici panelde görür). */
(function () {
  if (window.__kdKayit) return; window.__kdKayit = 1;
  var FN = "https://aemknifladpzuueyztay.supabase.co/functions/v1/uye-dogrula";
  var ANON = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFlbWtuaWZsYWRwenV1ZXl6dGF5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTMyNTk1ODQsImV4cCI6MjEwODgzNTU4NH0.61aWkcU3uTl7E5l_zVH4nvyeJVdErRysHQ_mNtuQc4M";
  var WA = "https://wa.me/905340867700";

  // Anlık onay: doğrulanmış hekim "Kaydet"e bastıktan sonra (hangi sayfaya yönlenirse yönlensin) üyeliği hemen aktif ettir
  function onayKontrol() {
    var d; try { d = JSON.parse(localStorage.getItem("kd-onay-bekle") || "null"); } catch (e) { d = null; }
    if (!d || !d.email || !d.kod) return;
    if (Date.now() - d.t > 2 * 3600 * 1000) { try { localStorage.removeItem("kd-onay-bekle"); } catch (e) {} return; }
    if (document.getElementById("signup-form") && !d.gonderildi) return; // form henüz gönderilmedi
    var n = 0;
    function serit(html, renk) {
      var el = document.createElement("div");
      el.setAttribute("role", "status");
      el.style.cssText = "position:fixed;left:50%;top:16px;transform:translateX(-50%);z-index:99999;max-width:92vw;padding:14px 20px;border-radius:12px;box-shadow:0 8px 30px rgba(0,0,0,.18);font:600 15px/1.45 Arial,sans-serif;color:#fff;background:" + renk;
      el.innerHTML = html; document.body.appendChild(el);
      setTimeout(function () { el.remove(); }, 20000);
    }
    (function sor() {
      n++;
      fetch(FN.replace("uye-dogrula", "uye-onay-hemen"), { method: "POST", headers: { "Content-Type": "application/json", apikey: ANON, Authorization: "Bearer " + ANON }, body: JSON.stringify({ email: d.email, kod: d.kod }) })
        .then(function (r) { return r.json().catch(function () { return {}; }); })
        .then(function (j) {
          if (j && j.durum === "onaylandi") {
            try { localStorage.removeItem("kd-onay-bekle"); } catch (e) {}
            serit('✓ Üyeliğiniz onaylandı! <a href="/uye-girisi" style="color:#fff;text-decoration:underline;margin-left:6px">Giriş yapın</a> ve alışverişe başlayın.', "#2f7a3e");
          } else if (j && j.durum === "kontrolde") {
            try { localStorage.removeItem("kd-onay-bekle"); } catch (e) {}
            serit("Başvurunuz alındı. Belgeniz ekibimizce kontrol edildikten sonra üyeliğiniz açılacak.", "#8a6a22");
          } else if (n < 4) setTimeout(sor, 8000);
        })
        .catch(function () { if (n < 4) setTimeout(sor, 8000); });
    })();
  }
  onayKontrol();

  // Ürün sayfası: üye olmayan ziyaretçiye mevzuat uyarısı ve üyelik bağlantısı (fiyat kutusunun altında)
  function urunUyari() {
    if (document.getElementById("kd-urun-uyari")) return true;
    var sag = document.querySelector(".product-right"); if (!sag) return !/\/urun\//.test(location.pathname);
    var uye = [].slice.call(document.querySelectorAll("a")).some(function (a) { return /\/cikis(\b|$)/i.test(a.getAttribute("href") || "") || /^\s*çıkış\s*$/i.test(a.textContent || ""); });
    if (uye) return true;
    var st = document.createElement("style");
    st.textContent = "#kd-urun-uyari{margin:14px 0;border:1px solid #f0d3cf;background:#fff6f4;border-radius:12px;padding:13px 15px;font-size:13.5px;line-height:1.55;color:#5a2a24}"
      + "#kd-urun-uyari b{display:block;color:#8a2a1f;margin-bottom:4px;font-size:14px}#kd-urun-uyari ul{margin:0;padding-left:18px}#kd-urun-uyari li{margin:2px 0}"
      + "#kd-urun-uyari .d{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}#kd-urun-uyari .d a{padding:8px 14px;border-radius:9px;font-weight:800;font-size:13px;text-decoration:none}"
      + "#kd-urun-uyari .d a.u{background:linear-gradient(135deg,#c9a24a,#9c7424);color:#fff}#kd-urun-uyari .d a.g{border:1.5px solid #b8892e;color:#8a6a22;background:#fff}";
    document.head.appendChild(st);
    var k = document.createElement("div"); k.id = "kd-urun-uyari";
    k.innerHTML = "<b>⚠ Profesyonel kullanım içindir</b><ul>"
      + "<li>Sitemizdeki tıbbi cihazlar yalnızca diş hekimlerinin ve sağlık kuruluşlarının profesyonel kullanımına yöneliktir.</li>"
      + "<li>Fiyatları görmek ve satın almak için doğrulanmış hekim üyeliği gerekir.</li>"
      + "<li>Sağlık Bakanlığı mevzuatı gereği bu ürünler profesyonel olmayan kişilere satılmaz; ürün bilgileri bilgilendirme amaçlıdır.</li></ul>"
      + '<div class="d"><a class="u" href="/uye-ol">Ücretsiz hekim üyeliği</a><a class="g" href="/uye-girisi">Giriş yap</a></div>';
    var fiyat = sag.querySelector(".kd-wa-price");
    if (fiyat && fiyat.parentNode) fiyat.parentNode.insertBefore(k, fiyat.nextSibling);
    else { var bas = sag.querySelector(".product-title"); (bas && bas.parentNode ? bas.parentNode : sag).insertBefore(k, bas ? bas.nextSibling : sag.firstChild); }
    return true;
  }
  if (!urunUyari()) { var un = 0; var ut = setInterval(function () { if (urunUyari() || ++un > 20) clearInterval(ut); }, 300); }

  function bas() {
    var fm = document.getElementById("signup-form");
    var sel = fm && fm.querySelector('[name="custom_form_field_6"]');
    var dip = fm && fm.querySelector('[name="custom_form_field_7"]');
    var em = fm && fm.querySelector('[name="email"]');
    if (!fm || !sel || !em) return false;

    var css = ".kdk{margin:14px 0 18px;border:1px solid #e3dccf;border-radius:10px;background:#faf7f1;padding:16px 18px;font-size:14px;color:#2b2825;line-height:1.5}"
      + ".kdk h4{margin:0 0 6px;font-size:15px;font-weight:700;color:#2b2825}.kdk p{margin:0 0 10px;color:#5b554c}"
      + ".kdk .r{display:flex;gap:8px;flex-wrap:wrap}.kdk input[type=text]{flex:1 1 220px;min-width:0;height:42px;border:1px solid #cfc6b6;border-radius:8px;padding:0 12px;font-size:15px;letter-spacing:.5px;background:#fff}"
      + ".kdk input[type=file]{flex:1 1 220px;font-size:13px}"
      + ".kdk button{height:42px;padding:0 18px;border:0;border-radius:8px;background:#b08d57;color:#fff;font-weight:700;font-size:14px;cursor:pointer}.kdk button:disabled{opacity:.6;cursor:wait}"
      + ".kdk .m{margin-top:10px;padding:10px 12px;border-radius:8px;font-size:13.5px}.kdk .m.ok{background:#e8f3ea;color:#1f5e2c}.kdk .m.no{background:#fbeaea;color:#8a2323}.kdk .m.bilgi{background:#f1ece2;color:#5b554c}"
      + ".kdk small{display:block;margin-top:8px;color:#8a8275;font-size:12px}.kdk a{color:#8a6a35;font-weight:600}"
      + ".kdk-uyari{margin:10px 0;padding:10px 12px;border-radius:8px;background:#fbeaea;color:#8a2323;font-size:13.5px}";
    var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

    var kutu = document.createElement("div"); kutu.className = "kdk"; kutu.style.display = "none";
    var satir = sel.closest(".form-group") || sel.parentElement;
    satir.parentNode.insertBefore(kutu, satir.nextSibling);

    var durum = { tamam: false, kod: "", email: "" };
    function msj(tur, html) { var m = kutu.querySelector(".m"); if (!m) { m = document.createElement("div"); kutu.appendChild(m); } m.className = "m " + tur; m.innerHTML = html; }
    function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
    function sifirla() {
      durum = { tamam: false, kod: "", email: "" };
      em.readOnly = false;
      if (dip) dip.value = dip.value.replace(/\s*\|?\s*KD\d+ (ÜTS doğrulandı|belge yüklendi)/, "");
    }
    function tamamla(kod, ek, bag) {
      durum = { tamam: true, kod: kod, email: bag ? "" : em.value.trim().toLowerCase(), bag: bag || "" };
      if (!bag) em.readOnly = true; // doğrulama bu e-postaya bağlı (e-postasız ÜTS doğrulamasında Kaydet'te bağlanır)
      if (dip) { var v = dip.value.replace(/\s*\|?\s*KD\d+ (ÜTS doğrulandı|belge yüklendi)/, "").trim(); dip.value = (v ? v + " | " : "") + kod + " " + ek; }
    }
    function cagir(govde, dugme) {
      var e = em.value.trim();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) { msj("no", "Önce yukarıdaki e-posta adresinizi yazın."); em.focus(); return null; }
      govde.email = e; dugme.disabled = true; msj("bilgi", "Kontrol ediliyor…");
      return fetch(FN, { method: "POST", headers: { "Content-Type": "application/json", apikey: ANON, Authorization: "Bearer " + ANON }, body: JSON.stringify(govde) })
        .then(function (r) { return r.json().catch(function () { return {}; }); })
        .catch(function () { return { error: "Bağlantı kurulamadı, tekrar deneyin." }; })
        .then(function (j) { dugme.disabled = false; return j; });
    }

    function hekim() {
      kutu.innerHTML = '<h4>Mesleki doğrulama</h4><p>Muayenehanenizin <b>TC kimlik numarasını</b> ya da çalıştığınız klinik/hastanenin <b>vergi numarasını</b> girin. Numara Sağlık Bakanlığı ÜTS sisteminden kontrol edilir.</p>'
        + '<div class="r"><input type="text" inputmode="numeric" maxlength="11" autocomplete="off" placeholder="TC kimlik no veya vergi no" aria-label="TC kimlik no veya vergi no"><button type="button">Doğrula</button></div>'
        + '<small>Numaranız yalnızca ÜTS kontrolü için kullanılır ve açık olarak saklanmaz.</small>';
      var inp = kutu.querySelector("input"), btn = kutu.querySelector("button");
      kutu.appendChild(belgeKutusu("hekim_belge", "Numarayı bilmiyor musunuz?",
        "Klinikte ya da kamuda çalışıyorsanız e-Devlet'ten alacağınız <b>YÖK mezun belgesini</b>, diplomanızın fotoğrafını ya da Diş Hekimleri Odası belgenizi yükleyin. Belgeniz asistanımız tarafından hemen kontrol edilir."));
      inp.addEventListener("input", function () { inp.value = inp.value.replace(/\D/g, "").slice(0, 11); });
      inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); btn.click(); } });
      btn.addEventListener("click", function () {
        var no = inp.value;
        if (no.length !== 10 && no.length !== 11) { msj("no", "11 haneli TC kimlik no veya 10 haneli vergi no girin."); return; }
        var p = cagir({ islem: "uts", no: no }, btn); if (!p) return;
        p.then(function (j) {
          if (j && j.ok) {
            tamamla(j.kod, "ÜTS doğrulandı");
            inp.readOnly = true; btn.style.display = "none";
            msj("ok", "✓ " + esc(j.mesaj) + (j.kurum ? "<br><small>" + esc(j.kurum) + "</small>" : ""));
          } else {
            msj("no", esc((j && (j.mesaj || j.error)) || "Doğrulanamadı.") + ' <a href="' + WA + '" target="_blank" rel="noopener">WhatsApp</a>');
          }
        });
      });
    }

    function belgeKutusu(islem, baslik, aciklama) {
      var d = document.createElement("div");
      d.innerHTML = '<h4 style="margin-top:14px">' + baslik + '</h4><p>' + aciklama + '</p>'
        + '<div class="r"><input type="file" accept="application/pdf,image/*" aria-label="Belge"><button type="button">Belgeyi gönder</button></div>';
      var inp = d.querySelector("input"), btn = d.querySelector("button");
      btn.addEventListener("click", function () {
        var f = inp.files && inp.files[0];
        if (!f) { msj("no", "Önce belgeyi seçin."); return; }
        if (f.size > 5 * 1024 * 1024) { msj("no", "Belge en fazla 5 MB olabilir."); return; }
        var tip = f.type || (/\.pdf$/i.test(f.name) ? "application/pdf" : "image/jpeg");
        var okuyucu = new FileReader();
        okuyucu.onload = function () {
          var ad = ((fm.querySelector('[name="firstname"]') || {}).value || "") + " " + ((fm.querySelector('[name="surname"]') || {}).value || "");
          if (ad.trim().length < 3) { msj("no", "Önce formdaki adınızı ve soyadınızı yazın; belgedeki adla karşılaştırılacak."); return; }
          var p = cagir({ islem: islem, dosya: okuyucu.result, tip: tip, ad: ad.trim() }, btn); if (!p) return;
          msj("bilgi", "Belgeniz okunuyor, birkaç saniye sürebilir…");
          p.then(function (j) {
            if (j && j.ok) { tamamla(j.kod, "belge yüklendi"); inp.disabled = true; btn.style.display = "none"; msj("ok", "✓ " + esc(j.mesaj)); }
            else msj("no", esc((j && (j.mesaj || j.error)) || "Belge gönderilemedi.") + ' <a href="' + WA + '" target="_blank" rel="noopener">WhatsApp</a>');
          });
        };
        okuyucu.readAsDataURL(f);
      });
      return d;
    }

    function ogrenci() {
      kutu.innerHTML = "";
      kutu.appendChild(belgeKutusu("ogrenci", "Öğrenci belgesi",
        "e-Devlet'ten aldığınız <b>öğrenci belgesini</b> ya da öğrenci kimliğinizin fotoğrafını yükleyin (PDF, JPG veya PNG, en fazla 5 MB). Belgeniz asistanımız tarafından hemen kontrol edilir."));
      kutu.firstChild.querySelector("h4").style.marginTop = "0";
    }

    function uygunDegil() {
      kutu.innerHTML = '<h4>Üyelik koşulu</h4><p>Sağlık Bakanlığı mevzuatı gereği sitemiz yalnızca <b>diş hekimleri, diş klinikleri ve diş hekimliği öğrencilerine</b> açıktır.</p><p>Sorularınız için <a href="' + WA + '" target="_blank" rel="noopener">WhatsApp</a> hattımıza yazabilirsiniz.</p>';
    }

    // Asistan sohbetinde belge ile doğrulanmışsa (son 2 gün, aynı tarayıcı) adımı tamamlanmış say
    function sohbettenGelen(tur) {
      try {
        var d = JSON.parse(localStorage.getItem("kd-dogrulama") || "null");
        if (!d || d.tur !== tur || Date.now() - d.t > 2 * 864e5) return false;
        if (!em.value.trim()) em.value = d.email;
        if (em.value.trim().toLowerCase() !== d.email) return false;
        tamamla(d.kod, "belge yüklendi");
        msj("ok", "✓ Belgeniz asistan üzerinden alındı (" + esc(d.kod) + "). Formu tamamlayıp Kaydet'e basabilirsiniz.");
        return true;
      } catch (e) { return false; }
    }

    function secim() {
      sifirla();
      var t = (sel.options[sel.selectedIndex] || {}).text || "";
      kutu.style.display = "";
      if (/Hekimiyim/i.test(t)) { hekim(); sohbettenGelen("hekim_belge"); }
      else if (/Öğrenci/i.test(t)) { ogrenci(); sohbettenGelen("ogrenci"); }
      else if (/Deposu|Değilim/i.test(t)) uygunDegil();
      else kutu.style.display = "none";
    }
    sel.addEventListener("change", secim);
    if (sel.selectedIndex > 0) secim();

    // Doğrulanmadan formun gönderilmesini engelle ("Kaydet" düğmesi)
    fm.addEventListener("click", function (e) {
      var b = e.target.closest("button, input[type=submit]");
      if (!b || kutu.contains(b) || !(/kaydet|üye ol|kayıt ol|kaydol/i.test(b.textContent || b.value || "") || b.type === "submit")) return;
      var ev = em.value.trim().toLowerCase();
      if (durum.tamam && durum.bag && durum.email !== ev) {
        e.preventDefault(); e.stopImmediatePropagation();
        var uy = fm.querySelector(".kdk-uyari"); if (!uy) { uy = document.createElement("div"); uy.className = "kdk-uyari"; b.parentNode.insertBefore(uy, b); }
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(ev)) { uy.textContent = "E-posta adresinizi yazın."; em.focus(); return; }
        if (durum.baglaniyor) return; durum.baglaniyor = true; uy.textContent = "";
        fetch(FN, { method: "POST", headers: { "Content-Type": "application/json", apikey: ANON, Authorization: "Bearer " + ANON }, body: JSON.stringify({ islem: "eposta_bagla", kod: durum.kod, bag: durum.bag, email: ev }) })
          .then(function (r) { return r.json().catch(function () { return {}; }); })
          .catch(function () { return { error: "Bağlantı kurulamadı, tekrar deneyin." }; })
          .then(function (j) {
            durum.baglaniyor = false;
            if (j && j.ok) { durum.email = ev; uy.remove(); b.click(); }
            else uy.textContent = (j && (j.mesaj || j.error)) || "Bir sorun oluştu, tekrar deneyin.";
          });
        return;
      }
      if (durum.tamam && durum.email === ev) {
        try { localStorage.setItem("kd-onay-bekle", JSON.stringify({ email: durum.email, kod: durum.kod, t: Date.now(), gonderildi: 1 })); } catch (er) {}
        setTimeout(onayKontrol, 4000); // form sayfada kalırsa (ajax ile gönderilirse) burada başlat
        return;
      }
      e.preventDefault(); e.stopImmediatePropagation();
      var u = fm.querySelector(".kdk-uyari"); if (!u) { u = document.createElement("div"); u.className = "kdk-uyari"; b.parentNode.insertBefore(u, b); }
      var t = (sel.options[sel.selectedIndex] || {}).text || "";
      u.textContent = /Deposu|Değilim/i.test(t) ? "Sitemiz yalnızca diş hekimleri, klinikler ve diş hekimliği öğrencilerine açıktır."
        : sel.selectedIndex > 0 ? "Üyeliği tamamlamak için önce mesleki doğrulama adımını tamamlayın." : "Önce mesleğinizi seçin.";
      (kutu.style.display === "none" ? sel : kutu).scrollIntoView({ behavior: "smooth", block: "center" });
    }, true);
    fm.addEventListener("submit", function (e) {
      if (durum.tamam && durum.email === em.value.trim().toLowerCase()) return;
      e.preventDefault(); e.stopImmediatePropagation();
    }, true);
    ustPanel({ fm: fm, sel: sel, em: em, kutu: kutu, secim: secim, tamamla: tamamla, msj: msj, esc: esc });
    return true;
  }

  // ===== Üye Ol sayfasının üst bölümü: adımlar + doğrulama kartı; doğrulanınca IdeaSoft formu dolu açılır. Altta markalar. =====
  function ustPanel(x) {
    var fm = x.fm, sel = x.sel, em = x.em;
    var kap = fm.closest(".col-12") || fm.parentElement; // formun kutusu
    if (document.getElementById("kdu")) return;
    // Formun üstündeki mevzuat kutusu: aynı bilgi üst bölümde ve sitenin her yerinde var, burada gizlenir
    var eskiUyari = document.getElementById("kd-uye-uyari"); if (eskiUyari) eskiUyari.style.display = "none";
    var css = "#kdu{--a:#b8892e;--a2:#d9b25f;--k:#2b2825;--g:#6d665e;margin:6px 0 26px;font-family:inherit;color:var(--k)}"
      + "#kdu *{box-sizing:border-box}#kdu .ust{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.05fr);gap:28px;align-items:start}"
      + "@media(max-width:900px){#kdu .ust{grid-template-columns:1fr}}"
      + "#kdu .rozet{display:inline-flex;gap:8px;align-items:center;background:#fff;border:1px solid #e7d6ae;color:#8a6a22;border-radius:999px;padding:6px 13px;font-weight:800;font-size:12.5px}"
      + "#kdu h2{font-size:30px;line-height:1.15;margin:14px 0 8px;font-weight:900}#kdu h2 em{font-style:normal;color:var(--a)}"
      + "#kdu .gir{color:var(--g);font-size:15px;line-height:1.6;margin:0 0 18px}"
      + "#kdu .adim{display:flex;gap:14px;background:#fff;border:1px solid #efe6d3;border-radius:14px;padding:14px 16px;margin-bottom:10px}"
      + "#kdu .adim .no{flex:none;width:32px;height:32px;border-radius:50%;background:#f7ecd2;color:#8a6a22;font-weight:900;display:flex;align-items:center;justify-content:center}"
      + "#kdu .adim b{display:block;font-size:15px;margin-bottom:2px}#kdu .adim span{font-size:13.5px;color:var(--g);line-height:1.5}"
      + "#kdu .not{margin-top:8px;background:#fff8e6;border:1px solid #f0dca8;border-radius:10px;padding:8px 10px;font-size:12.5px;color:#7a5d1d}"
      + "#kdu .kart{background:#fff;border:1px solid #efe6d3;border-radius:18px;box-shadow:0 14px 40px rgba(60,45,20,.10);overflow:hidden}"
      + "#kdu .kb{background:var(--k);color:#f3dfae;padding:14px 20px;font-weight:800;font-size:14px}"
      + "#kdu .ki{padding:18px 20px 20px}#kdu .sek{display:flex;background:#f4efe4;border-radius:10px;padding:4px;margin-bottom:14px}"
      + "#kdu .sek button{flex:1;border:0;background:none;border-radius:8px;padding:9px 6px;font:inherit;font-weight:800;font-size:13.5px;color:#7a7166;cursor:pointer}#kdu .sek button.on{background:#fff;color:var(--k);box-shadow:0 1px 4px rgba(0,0,0,.08)}"
      + "#kdu label{display:block;font-weight:800;font-size:12px;letter-spacing:.3px;color:#4a443c;margin:10px 0 4px;text-transform:uppercase}"
      + "#kdu .iki{display:grid;grid-template-columns:1fr 1fr;gap:10px}@media(max-width:480px){#kdu .iki{grid-template-columns:1fr}}"
      + "#kdu input[type=text],#kdu input[type=email],#kdu input[type=tel]{width:100%;height:44px;border:1px solid #d6cdbd;border-radius:10px;padding:0 12px;font:inherit;font-size:15px;background:#fff}"
      + "#kdu input:focus{outline:none;border-color:var(--a);box-shadow:0 0 0 3px rgba(184,137,46,.15)}"
      + "#kdu .dosya{display:flex;align-items:center;gap:8px;border:1.5px dashed #d4c29a;border-radius:10px;padding:11px 12px;cursor:pointer;color:#6b5a33;background:#fffdf8;font-size:14px}"
      + "#kdu .ana{width:100%;height:48px;margin-top:16px;border:0;border-radius:11px;background:linear-gradient(135deg,#c9a24a,#9c7424);color:#fff;font:inherit;font-weight:900;font-size:16px;cursor:pointer;box-shadow:0 4px 14px rgba(156,116,36,.28)}.kdu-x{}"
      + "#kdu .ana:disabled{opacity:.6;cursor:wait}#kdu .alt{display:block;margin-top:10px;background:none;border:0;padding:0;font:inherit;font-size:13px;font-weight:800;color:#8a6a22;text-decoration:underline;cursor:pointer;text-align:left}"
      + "#kdu .asis{display:flex;align-items:center;justify-content:center;gap:6px;width:100%;margin-top:14px;padding:10px;border:1px solid #e7d6ae;border-radius:10px;background:#fffaf0;font:inherit;font-size:14px;font-weight:700;color:#6b5a33;cursor:pointer}#kdu .asis:hover{background:#fff3d9}#kdu .asis u{color:#8a6a22}"
      + "#kdu .ipucu{font-size:12.5px;color:#8a8278;margin-top:10px;line-height:1.5}#kdu .ipucu a{color:#8a6a22;font-weight:700}"
      + "#kdu .m{margin-top:12px;padding:11px 13px;border-radius:10px;font-size:14px;line-height:1.45}#kdu .m.no{background:#fdecec;color:#8a1c1c}#kdu .m.bilgi{background:#f4efe4;color:#5b554c}"
      + "#kdu .m.red{background:#fdecec;border:1.5px solid #f1a9a9;color:#a3261b;font-weight:800;display:flex;gap:10px;align-items:center;animation:kduIn .35s ease-out,kduSalla .5s .35s ease-in-out}"
      + "#kdu .m.red .ik{flex:none;width:24px;height:24px;border-radius:50%;background:#d93b30;color:#fff;display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:900}"
      + "@keyframes kduIn{from{opacity:0;transform:translateY(-8px) scale(.97)}to{opacity:1;transform:none}}"
      + "@keyframes kduSalla{0%,100%{transform:translateX(0)}20%{transform:translateX(-6px)}40%{transform:translateX(6px)}60%{transform:translateX(-4px)}80%{transform:translateX(4px)}}"
      + "@media (prefers-reduced-motion:reduce){#kdu .m.red{animation:none}}"
      + "#kdu .kur{border:1.5px solid #9fd8b4;background:#ecfaf2;border-radius:14px;padding:13px 14px;margin-top:12px;display:flex;gap:11px;align-items:flex-start}#kdu .kur .tik{margin-top:1px}"
      + "#kdu .kur b{display:block;font-size:14.5px;line-height:1.35;color:#14532d}#kdu .kur small{display:block;color:#1f7a45;font-weight:700;margin-top:3px;font-size:12.5px}"
      + "#kdu .kur .rz{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}#kdu .kur .rz span{border-radius:999px;padding:3px 10px;font-size:11.5px;font-weight:800}#kdu .kur .rz .u{border:1.5px solid #1f9d4c;color:#17632f;background:#fff}#kdu .kur .rz .t{background:#ece7ff;color:#5b3fc4}"
      + "#kdu .kur .dg{margin-left:auto;background:none;border:0;font:inherit;font-size:12.5px;font-weight:800;color:#17632f;text-decoration:underline;cursor:pointer;white-space:nowrap}"
      + "#kdu .ks{margin-top:12px}#kdu .ks p{font-weight:800;margin:0 0 8px;font-size:14px}#kdu .ks button{display:block;width:100%;text-align:left;border:1px solid #e3dccf;background:#fff;border-radius:12px;padding:11px 13px;margin-bottom:8px;font:inherit;cursor:pointer}#kdu .ks button:hover{border-color:#1f9d4c;background:#f6fdf9}#kdu .ks b{display:block;font-size:14px}#kdu .ks small{color:#7a7166;font-size:12px}"
      + "#kdu .yol{background:#f7fbf8;border:1px solid #cfe9d8;border-radius:12px;padding:12px 13px;margin-top:12px}#kdu .yol>b{display:block;font-size:14.5px}#kdu .yol>span{display:block;font-size:13px;color:var(--g);margin:2px 0 8px}"
      + "#kdu .ara{display:flex;gap:8px}#kdu .ara input{flex:1;min-width:0;height:44px;border:1px solid #d6cdbd;border-radius:10px;padding:0 12px;font:inherit;font-size:15px;background:#fff}#kdu .ara button{flex:none;border:0;border-radius:10px;background:#1f9d4c;color:#fff;font:inherit;font-weight:900;padding:0 18px;cursor:pointer}#kdu .ara button:disabled{opacity:.6}"
      + "#kdu .yol .ks{margin-top:10px}#kdu .yol .m{margin-top:8px}"
      + "#kdu .ya{display:flex;align-items:center;gap:10px;margin:16px 0 2px;color:#8a8278;font-size:12.5px;font-weight:800;text-transform:uppercase;letter-spacing:.3px}#kdu .ya:before,#kdu .ya:after{content:'';flex:1;height:1px;background:#e7dfd0}"
      + "#kdu .kam{display:block;width:100%;margin-top:8px;padding:10px;border:1px solid #d4c29a;border-radius:10px;background:#fff;font:inherit;font-size:14px;font-weight:800;color:#6b5a33;cursor:pointer}@media(min-width:900px) and (hover:hover){#kdu .kam{display:none}}"
      + "#kdu .edv{margin-top:8px;font-size:12.5px;color:#6d665e;line-height:1.5}#kdu .edv a{color:#8a6a22;font-weight:800}"
      + "#kdu .wa{display:flex;align-items:center;justify-content:center;gap:6px;margin-top:12px;padding:10px;border-radius:10px;background:#e9f9ef;border:1px solid #b6e6c7;color:#146c34;font-weight:800;font-size:14px;text-decoration:none}"
      + "#kdu .m.ok{background:#e9f7ee;border:1px solid #b9e2c6;color:#17632f;font-weight:800;display:flex;gap:10px;align-items:center}#kdu .tik{flex:none;width:24px;height:24px;border-radius:50%;background:#1f9d4c;color:#fff;display:flex;align-items:center;justify-content:center;font-size:14px}"
      + "#kdu,#kdm,#kdu-bekle{flex:0 0 100%;max-width:100%;width:100%}"
      + "#kdu-bekle{background:#fff;border:1px dashed #e3d3a8;border-radius:14px;padding:16px 18px;color:var(--g);font-size:14px;text-align:center;margin:0 0 20px}"
      + "#kdu-form-bas{display:flex;gap:10px;align-items:center;margin:0 0 12px;font-weight:900;font-size:18px}#kdu-form-bas .no{flex:none;width:30px;height:30px;border-radius:50%;background:#f7ecd2;color:#8a6a22;display:flex;align-items:center;justify-content:center;font-size:14px}"
      + "#kdm{margin:34px 0 10px;font-family:inherit;color:#2b2825}#kdm .bas{text-align:center;margin-bottom:20px}#kdm .bas small{color:#b8892e;font-weight:900;letter-spacing:.6px;font-size:12px;text-transform:uppercase}"
      + "#kdm h3{font-size:26px;margin:6px 0 6px;font-weight:900}#kdm .bas p{color:#6d665e;margin:0;font-size:14.5px}"
      + "#kdm .izgara{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}@media(max-width:900px){#kdm .izgara{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:560px){#kdm .izgara{grid-template-columns:1fr}}"
      + "#kdm .mk{background:#fff;border:1px solid #efe6d3;border-radius:16px;overflow:hidden;display:flex;flex-direction:column}"
      + "#kdm .mk .g{height:150px;background:#faf7f1 center/contain no-repeat;border-bottom:1px solid #f1eadb}"
      + "#kdm .mk .i{padding:14px 16px 16px;display:flex;flex-direction:column;gap:6px;flex:1}#kdm .mk b{font-size:17px}#kdm .mk .k{font-size:12px;color:#8a6a22;font-weight:800}"
      + "#kdm .mk p{margin:0;font-size:13.5px;line-height:1.5;color:#5b554c}#kdm .et{display:flex;flex-wrap:wrap;gap:6px;margin-top:4px}#kdm .et span{background:#f7f2e7;border:1px solid #ebdfc3;border-radius:999px;padding:4px 9px;font-size:11.5px;font-weight:700;color:#6b5a33}"
      + "#kdm .mk a{margin-top:auto;padding-top:8px;font-weight:800;font-size:13.5px;color:#8a6a22;text-decoration:none}";
    var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

    var p = document.createElement("section"); p.id = "kdu";
    p.innerHTML = '<div class="ust"><div>'
      + '<span class="rozet">🛡 Yalnızca diş hekimleri ve diş hekimliği öğrencileri</span>'
      + '<h2>Hekimlere özel <em>ücretsiz üyelik</em></h2>'
      + '<p class="gir">Mesleğinizi doğrulayın, üyeliğiniz hemen açılsın; tüm ürünlerin fiyatlarını görün ve sipariş verin.</p>'
      + '<div class="adim"><span class="no">1</span><div><b>Numaranızı yazın</b><span>TC kimlik ya da vergi numaranız yeterli; bilgileriniz ÜTS kaydından üyelik formuna otomatik gelir.</span></div></div>'
      + '<div class="adim"><span class="no">2</span><div><b>Mesleğinizi doğrulayın</b><span>TC kimlik ya da vergi numaranız Sağlık Bakanlığı ÜTS kaydından anında kontrol edilir.</span>'
      + '<div class="not">Muayenehaneniz varsa kendi TC numaranızı, bir klinikte çalışıyorsanız kliniğin vergi numarasını yazın. Numaranız yoksa diploma ya da mezun belgenizle de doğrulayabilirsiniz.</div></div></div>'
      + '<div class="adim"><span class="no">3</span><div><b>Şifrenizi belirleyin</b><span>Doğrulamadan sonra üyelik formu bilgilerinizle dolu açılır; şifrenizi yazıp kaydedin.</span></div></div>'
      + '<div class="adim"><span class="no">4</span><div><b>Alışverişe başlayın</b><span>Doğrulanan üyelik anında açılır; fiyatları görüp sipariş verebilirsiniz.</span></div></div>'
      + '</div><div class="kart"><div class="kb">◆ Üyelik doğrulaması</div><div class="ki"></div></div></div>';
    kap.parentNode.insertBefore(p, kap);
    var ki = p.querySelector(".ki");

    // IdeaSoft formu doğrulamaya kadar gizli
    var bekle = document.createElement("div"); bekle.id = "kdu-bekle";
    bekle.innerHTML = "Üyelik formu, mesleki doğrulamadan sonra bilgilerinizle dolu olarak burada açılır.";
    kap.parentNode.insertBefore(bekle, kap);
    var formBas = document.createElement("div"); formBas.id = "kdu-form-bas"; formBas.innerHTML = '<span class="no">3</span>Üyelik formunu tamamlayın';
    formBas.style.display = "none"; kap.insertBefore(formBas, kap.firstChild);
    var kapGizli = [].slice.call(kap.children).filter(function (c) { return c !== formBas; });
    kapGizli.forEach(function (c) { c.dataset.kduGizli = "1"; c.style.display = "none"; });

    var t = { mod: "hekim", belge: false, dosya: null };
    var degerler = {};
    function g(k) { return x.esc(degerler[k] || ""); }
    function alan(k, et, tip, ek) { return '<label>' + et + '</label><input data-k="' + k + '" type="' + tip + '" value="' + g(k) + '"' + (ek || "") + ">"; }
    var EDEVLET = "https://www.turkiye.gov.tr/yuksekogretim-mezun-belgesi-sorgulama";
    var WA_YARDIM = WA + "?text=" + encodeURIComponent("Merhaba, kristaldisdeposu.com'a hekim olarak üye olmak istiyorum ama ÜTS doğrulamasında kaydım çıkmadı. Yardımcı olur musunuz?");
    function ciz(msjHtml) {
      var og = t.mod === "ogrenci", hb = !og && t.belge; // hb: hekim, belge / klinik yolu
      var dosyaAlani = '<div class="dosya" data-e="dosya">📎 <span>' + (t.dosya ? x.esc(t.dosya.name).slice(0, 50) : "Dosya seçin (PDF ya da fotoğraf, en fazla 5 MB)") + '</span></div>'
        + '<button type="button" class="kam" data-e="kamera">📷 Fotoğrafını çek</button>';
      ki.innerHTML = '<div class="sek"><button type="button" data-m="hekim" class="' + (og ? "" : "on") + '">Diş hekimiyim</button><button type="button" data-m="ogrenci" class="' + (og ? "on" : "") + '">Öğrenciyim</button></div>'
        + (!og && !t.belge
          ? alan("no", "TC kimlik no / Vergi no", "text", ' inputmode="numeric" maxlength="11" autocomplete="off" placeholder="11 haneli TC ya da 10 haneli vergi no"')
            + '<button type="button" class="ana" data-e="uts">Kaydımı Doğrula →</button>'
            + '<button type="button" class="alt" data-e="belge">Numaram yok / ÜTS kaydım çıkmıyor → başka yolla doğrula</button>'
            + (msjHtml || "")
          : og
          ? alan("adsoyad", "Ad soyad", "text", ' autocomplete="name" maxlength="80" placeholder="Adınız ve soyadınız"')
            + alan("email", "E-posta", "email", ' autocomplete="email" maxlength="120" placeholder="ornek@mail.com"')
            + '<label>Öğrenci belgesi</label>' + dosyaAlani
            + '<button type="button" class="ana" data-e="gonder">Belgemi Gönder →</button>'
            + (msjHtml || "")
          // Hekim, ÜTS'de bulunamadı: 1) klinik adıyla ara 2) belgeyle doğrula 3) belgesiz kayıt 4) WhatsApp
          : (msjHtml || "")
            + '<div class="yol"><b>🏥 Bir klinikte mi çalışıyorsunuz?</b><span>Çalıştığınız kliniğin vergi numarasıyla doğrulayın. Numara kliniğin kaşesinde ve faturalarında yazar; bilmiyorsanız klinikten öğrenebilirsiniz.</span>'
            + '<div class="ara"><input data-k="klinik" type="text" inputmode="numeric" maxlength="10" autocomplete="off" placeholder="Kliniğin 10 haneli vergi numarası" value="' + g("klinik") + '"><button type="button" data-e="klinik">Doğrula</button></div>'
            + (t.klinikHtml || "") + '</div>'
            + '<div class="ya"><span>ya da belgenizle doğrulayın</span></div>'
            + alan("adsoyad", "Ad soyad", "text", ' autocomplete="name" maxlength="80" placeholder="Adınız ve soyadınız"')
            + alan("email", "E-posta", "email", ' autocomplete="email" maxlength="120" placeholder="ornek@mail.com"')
            + '<label>Diploma, YÖK mezun belgesi, not dökümü ya da oda belgesi</label>' + dosyaAlani
            + '<div class="edv">Belgeniz yanınızda değil mi? <a href="' + EDEVLET + '" target="_blank" rel="noopener">e-Devlet\'ten YÖK Mezun Belgesi\'ni</a> 1 dakikada PDF olarak indirebilirsiniz.</div>'
            + '<button type="button" class="ana" data-e="gonder">Belgemle Doğrula →</button>'
            + '<button type="button" class="alt" data-e="belgesiz">Belgem şu an yok → kaydımı oluşturun, ekibiniz doğrulasın</button>'
            + '<a class="wa" href="' + WA_YARDIM + '" target="_blank" rel="noopener">🟢 WhatsApp\'tan yazın, üyeliğinizi birlikte açalım</a>'
            + '<button type="button" class="alt" data-e="numara">← TC / vergi numarasıyla doğrula</button>')
        + '<button type="button" class="asis" data-e="asistan">💬 <u>Asistanla üye ol</u></button>'
        + '<div class="ipucu">🔒 Bilgileriniz yalnızca mesleki doğrulama ve mevzuat gereği ÜTS bildirimleri için kullanılır. <a href="/sayfa/kisisel-veriler-politikasi" target="_blank">Kişisel Verilerin Korunması</a></div>';
    }
    var gizliDosya = document.createElement("input"); gizliDosya.type = "file"; gizliDosya.accept = "application/pdf,image/*"; gizliDosya.hidden = true; p.appendChild(gizliDosya);
    var kamera = document.createElement("input"); kamera.type = "file"; kamera.accept = "image/*"; kamera.setAttribute("capture", "environment"); kamera.hidden = true; p.appendChild(kamera);
    [gizliDosya, kamera].forEach(function (inp) {
      inp.addEventListener("change", function () { var f = inp.files && inp.files[0]; inp.value = ""; if (f) { t.dosya = f; var sp = ki.querySelector(".dosya span"); if (sp) sp.textContent = (inp === kamera ? "📷 Fotoğraf çekildi" : f.name).slice(0, 50); } });
    });
    ki.addEventListener("input", function (e) { var k = e.target.dataset && e.target.dataset.k; if (!k) return; if (k === "klinik") e.target.value = e.target.value.replace(/\D/g, "").slice(0, 10); if (k === "no") e.target.value = e.target.value.replace(/\D/g, "").slice(0, 11); degerler[k] = e.target.value; });
    ki.addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target.tagName === "INPUT") { e.preventDefault(); var a = e.target.dataset.k === "klinik" ? ki.querySelector('[data-e="klinik"]') : ki.querySelector(".ana"); if (a) a.click(); } });
    function uyar(tur, html) { var m = ki.querySelector(".m"); if (!m) { m = document.createElement("div"); var a = ki.querySelector(".ipucu"); ki.insertBefore(m, a); } m.className = "m " + tur; m.innerHTML = html; }
    function temel(adGerekli) {
      var a = (degerler.adsoyad || "").trim(), c = (degerler.cep || "").replace(/\D/g, "").replace(/^90/, "").replace(/^0/, ""), e = (degerler.email || "").trim().toLowerCase();
      if (adGerekli && a.split(/\s+/).length < 2) { uyar("no", "Adınızı ve soyadınızı yazın."); return null; }
      if (adGerekli && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) { uyar("no", "Geçerli bir e-posta adresi yazın."); return null; }
      return { ad: a, cep: c, email: e };
    }
    function istek(govde, btn) {
      btn.disabled = true; var y = btn.textContent; btn.textContent = "Kontrol ediliyor…";
      return fetch(FN, { method: "POST", headers: { "Content-Type": "application/json", apikey: ANON, Authorization: "Bearer " + ANON }, body: JSON.stringify(govde) })
        .then(function (r) { return r.json().catch(function () { return {}; }); })
        .catch(function () { return { error: "Bağlantı kurulamadı, tekrar deneyin." }; })
        .then(function (j) { btn.disabled = false; btn.textContent = y; return j; });
    }
    // Doğrulandı: formu aç ve doldur
    function utsAdi(kurum) {
      var a = String(kurum || "").replace(/[.,()]/g, " ").replace(/\s+/g, " ").trim();
      if (!/muayenehane/i.test(a)) return "";
      // Baştaki unvanlar atlanır; ilk kurum kelimesinde (ÖZEL, AĞIZ, DİŞ, MUAYENEHANESİ…) isim biter
      var unvan = ["uzm", "uzman", "dr", "dt", "prof", "doç", "doc", "diş", "dis", "hekimi"];
      var son = ["muayenehanesi", "muayenehane", "özel", "ozel", "ağız", "agiz", "ve", "diş", "dis", "sağlığı", "sagligi", "hekimliği", "hekimligi", "polikliniği", "poliklinigi", "kliniği", "klinigi", "merkezi"];
      var w = a.split(" "), i = 0, p = [];
      while (i < w.length && unvan.indexOf(w[i].toLocaleLowerCase("tr-TR")) >= 0) i++;
      for (; i < w.length && son.indexOf(w[i].toLocaleLowerCase("tr-TR")) < 0; i++) p.push(w[i]);
      if (p.length < 2 || p.length > 5) return "";
      return p.map(function (w) { return w.charAt(0).toLocaleUpperCase("tr-TR") + w.slice(1).toLocaleLowerCase("tr-TR"); }).join(" ");
    }
    function formuAc(b, kod, ek, tur) {
      var hedef = tur === "ogrenci" ? /Öğrenci/i : /Hekimiyim/i;
      for (var i = 0; i < sel.options.length; i++) if (hedef.test(sel.options[i].text)) { sel.selectedIndex = i; break; }
      var pr = (b.ad || "").split(/\s+/).filter(Boolean), ad = fm.querySelector('[name="firstname"]'), soy = fm.querySelector('[name="surname"]'), cell = fm.querySelector('[name="cell"]');
      if (pr.length > 1) { if (ad) ad.value = pr.slice(0, -1).join(" "); if (soy) soy.value = pr[pr.length - 1]; } else if (pr.length === 1 && ad) ad.value = pr[0];
      if (b.email) em.value = b.email;
      if (cell && b.cep) cell.value = "+90 (" + b.cep.slice(0, 3) + ") " + b.cep.slice(3, 6) + " " + b.cep.slice(6, 8) + " " + b.cep.slice(8);
      [ad, soy, em, cell].forEach(function (el) { if (el) el.dispatchEvent(new Event("input", { bubbles: true })); });
      x.secim(); var ic = x.kutu || fm.querySelector(".kdk"); if (ic) ic.innerHTML = ""; x.tamamla(kod, ek, b.bag);
      var dog = /doğrulandı/.test(ek || "");
      x.msj(dog ? "ok" : "bilgi", (dog ? "✓ Kaydınız başarıyla doğrulandı (" : "Kaydınız alındı (") + x.esc(kod) + "). " + (b.email ? "Şifrenizi belirleyip" : "Eksik bilgilerinizi (e-posta, cep telefonu, şifre) yazıp") + " Kaydet'e basın." + (dog ? "" : " Ekibimiz kontrol ettikten sonra üyeliğiniz açılır."));
      kapGizli.forEach(function (c) { c.style.display = ""; }); formBas.style.display = ""; bekle.style.display = "none";
      var sf = ["firstname", "surname", "email", "cell", "s_pass"].map(function (n) { return fm.querySelector('[name="' + n + '"]'); }).filter(function (el) { return el && !el.value; })[0] || fm.querySelector('[name="s_pass"]');
      setTimeout(function () { kap.scrollIntoView({ behavior: "smooth", block: "start" }); if (sf) sf.focus({ preventScroll: true }); }, 400);
    }
    // ÜTS doğrulandı (numarayla ya da klinik adıyla): kurum kartı, gerekirse kurum seçimi, sonra form
    function basari(j, bb) {
      var ks = (j.kurumlar && j.kurumlar.length) ? j.kurumlar : (j.kurum ? [{ krn: j.krn || "", ad: j.kurum }] : []);
      var rozet = j.rozet || (j.tipi === "vkn" ? "Kurumsal" : "Muayenehane");
      var kurumKart = function (k, degistir) {
        return '<div class="kur"><span class="tik">✓</span><div><b>' + x.esc(k.ad) + '</b>' + (k.krn ? '<small>ÜTS No: ' + x.esc(k.krn) + '</small>' : '')
          + '<div class="rz"><span class="u">ÜTS Doğrulandı 🔒</span><span class="t">' + rozet + '</span></div></div>' + (degistir ? '<button type="button" class="dg" data-e="kdeg">değiştir</button>' : '') + '</div>';
      };
      var kilit = function () { ki.querySelectorAll("input,button:not(.asis):not(.dg):not([data-krn])").forEach(function (el) { el.disabled = true; if (el.classList.contains("alt") || el.classList.contains("ana")) el.style.display = "none"; }); var sk = ki.querySelector(".sek"); if (sk) sk.style.display = "none"; };
      var bitir = function (k) {
        ciz('<div class="m ok"><span class="tik">✓</span>Kaydınız başarıyla doğrulandı</div>' + (k ? kurumKart(k, ks.length > 1) : "")); kilit();
        if (j.rozet === "Klinik") { var ni = ki.querySelector('[data-k="no"]'); if (ni) { ni.style.display = "none"; if (ni.previousElementSibling) ni.previousElementSibling.style.display = "none"; } }
        var ua = k ? utsAdi(k.ad) : ""; if (ua) bb.ad = ua; bb.bag = j.bag || "";
        if (!t.formAcik) { t.formAcik = true; formuAc(bb, j.kod, "ÜTS doğrulandı" + (k ? " – " + k.ad + (k.krn ? " (ÜTS No " + k.krn + ")" : "") : ""), "hekim"); }
        else { if (ua) { var pr2 = ua.split(" "), f1 = fm.querySelector('[name="firstname"]'), f2 = fm.querySelector('[name="surname"]'); if (f1) f1.value = pr2.slice(0, -1).join(" "); if (f2) f2.value = pr2[pr2.length - 1]; } var dp = fm.querySelector('[name="custom_form_field_7"]'); if (dp && k) dp.value = j.kod + " ÜTS doğrulandı – " + k.ad + (k.krn ? " (ÜTS No " + k.krn + ")" : ""); }
      };
      var secim = function () {
        ciz('<div class="m ok"><span class="tik">✓</span>Kaydınız başarıyla doğrulandı</div><div class="ks"><p>Bu numaraya bağlı birden fazla ÜTS kaydı bulundu — kurumunuzu seçin</p>'
          + ks.map(function (k) { return '<button type="button" data-krn="' + x.esc(k.krn) + '"><b>' + x.esc(k.ad) + '</b><small>ÜTS No: ' + x.esc(k.krn) + '</small></button>'; }).join("") + '</div>'); kilit();
      };
      t.kurumSec = function (krn) {
        var k = ks.filter(function (z) { return z.krn === krn; })[0]; if (!k) return;
        fetch(FN, { method: "POST", headers: { "Content-Type": "application/json", apikey: ANON, Authorization: "Bearer " + ANON }, body: JSON.stringify({ islem: "kurum_onay", kod: j.kod, krn: krn, bag: j.bag || "" }) }).catch(function () {});
        bitir(k);
      };
      t.kurumDegistir = secim;
      if (ks.length > 1) secim(); else bitir(ks[0] || null);
    }
    ki.addEventListener("click", function (e) {
      var b = e.target.closest("button,[data-e]"); if (!b) return;
      if (b.dataset.m) { t.mod = b.dataset.m; t.belge = t.mod === "ogrenci"; t.dosya = null; ciz(); return; }
      var ey = b.dataset.e;
      if (ey === "belge") { t.belge = true; ciz(); return; }
      if (ey === "numara") { t.belge = false; t.dosya = null; ciz(); return; }
      if (b.dataset.krn && t.kurumSec) { t.kurumSec(b.dataset.krn); return; }
      if (ey === "kdeg" && t.kurumDegistir) { t.kurumDegistir(); return; }
      if (ey === "dosya") { gizliDosya.click(); return; }
      if (ey === "kamera") { kamera.click(); return; }
      if (ey === "klinik") {
        var kv = (degerler.klinik || "").replace(/\D/g, "");
        if (kv.length !== 10) { t.klinikHtml = '<div class="m no">Kliniğin 10 haneli vergi numarasını yazın.</div>'; ciz(); return; }
        istek({ islem: "uts", no: kv }, b).then(function (j) {
          if (j && j.ok && j.kod) { t.belge = false; t.klinikHtml = ""; degerler.no = kv; basari(j, { ad: "", cep: "", email: "" }); return; }
          t.klinikHtml = '<div class="m no">' + (j && j.firma ? "Bu numara bir firma / depo kaydı; kliniğin vergi numarasını yazın."
            : j && j.sonuc ? "Bu vergi numarasıyla ÜTS'de aktif bir klinik bulunamadı. Numarayı kontrol edin ya da aşağıdan belgenizle devam edin."
            : x.esc((j && (j.mesaj || j.error)) || "Doğrulanamadı.")) + '</div>';
          ciz(); var yo = ki.querySelector(".yol"); if (yo) yo.scrollIntoView({ behavior: "smooth", block: "nearest" });
        });
        return;
      }
      var bb = temel(ey !== "uts"); if (!bb) return;
      if (ey === "uts") {
        var no = (degerler.no || "").replace(/\D/g, "");
        if (no.length !== 10 && no.length !== 11) { uyar("no", "11 haneli TC kimlik no ya da 10 haneli vergi no yazın."); return; }
        istek({ islem: "uts", no: no }, b).then(function (j) {
          if (j && j.ok && j.kod) basari(j, bb); else if (j && j.firma) { ciz('<div class="m red" role="alert"><span class="ik">!</span>Bu numara ÜTS\'de bir firma / depo kaydı olarak görünüyor. Üyelik yalnızca diş hekimleri ve diş hekimliği öğrencileri içindir.</div>'); }
          else if (j && j.sonuc) { t.belge = true; ciz('<div class="m red" role="alert"><span class="ik">!</span>Kaydınız ÜTS\'de bulunamadı. Aşağıdaki yollardan biriyle devam edin.</div>'); }
          // ÜTS'nin kendisi kapalıysa hekim numara ekranında kalmasın: belge yolu kendiliğinden açılır
          else if (j && /^ÜTS şu an/.test(j.error || "")) { t.belge = true; ciz('<div class="m bilgi" role="alert">Sağlık Bakanlığı ÜTS sistemi şu an yanıt vermiyor. Beklemeden aşağıdan belgenizle üye olabilir ya da biraz sonra numaranızla tekrar deneyebilirsiniz.</div>'); }
          else uyar("no", x.esc((j && (j.mesaj || j.error)) || "Doğrulanamadı.") + ' <a href="' + WA + '" target="_blank" rel="noopener">WhatsApp</a>');
        });
        return;
      }
      if (ey === "belgesiz") {
        istek({ islem: "belgesiz", email: bb.email, ad: bb.ad }, b).then(function (j) {
          if (j && j.ok && j.kod) {
            ciz('<div class="m bilgi">Kaydınız alındı. Formu tamamlayıp Kaydet\'e basın; ekibimiz sizi doğruladıktan sonra üyeliğiniz açılır. Belgenizi sonradan <a href="' + WA_YARDIM + '" target="_blank" rel="noopener">WhatsApp\'tan</a> da gönderebilirsiniz.</div>');
            ki.querySelectorAll("input,button:not(.asis)").forEach(function (el) { el.disabled = true; if (el.classList.contains("alt") || el.classList.contains("ana") || el.classList.contains("kam")) el.style.display = "none"; });
            ki.querySelectorAll(".sek,.yol,.ya,label,input,.dosya,.kam,.edv").forEach(function (el) { el.style.display = "none"; });
            formuAc(bb, j.kod, "belgesiz kayıt (ekip doğrulayacak)", "hekim");
          } else uyar("no", x.esc((j && (j.mesaj || j.error)) || "Kayıt oluşturulamadı.") + ' <a href="' + WA + '" target="_blank" rel="noopener">WhatsApp</a>');
        });
        return;
      }
      if (ey === "gonder") {
        var f = t.dosya; if (!f) { uyar("no", "Önce belgenizi seçin."); return; }
        if (f.size > 5 * 1024 * 1024) { uyar("no", "Belge en fazla 5 MB olabilir."); return; }
        var tur = t.mod === "ogrenci" ? "ogrenci" : "hekim_belge", tip = f.type || (/\.pdf$/i.test(f.name) ? "application/pdf" : "image/jpeg");
        var r = new FileReader();
        r.onload = function () {
          uyar("bilgi", "Belgeniz okunuyor, birkaç saniye sürebilir…");
          istek({ islem: tur, email: bb.email, ad: bb.ad, dosya: r.result, tip: tip }, b).then(function (j) {
            if (j && j.ok && j.kod) {
              ciz(j.dogrulandi ? '<div class="m ok"><span class="tik">✓</span>Belgeniz kontrol edildi, kaydınız doğrulandı</div>'
                : '<div class="m bilgi">Belgeniz alındı. Formu tamamlayın; belgeniz ekibimizce kontrol edildikten sonra üyeliğiniz açılır.</div>');
              ki.querySelectorAll("input,button:not(.asis)").forEach(function (el) { el.disabled = true; if (el.classList.contains("alt") || el.parentNode.classList.contains("sek")) el.style.display = "none"; }); var sk = ki.querySelector(".sek"); if (sk) sk.style.display = "none";
              formuAc(bb, j.kod, j.dogrulandi ? "belge doğrulandı" : "belge yüklendi", tur);
            } else uyar("no", x.esc((j && (j.mesaj || j.error)) || "Belge gönderilemedi.") + ' <a href="' + WA + '" target="_blank" rel="noopener">WhatsApp</a>');
          });
        };
        r.readAsDataURL(f);
      }
    });
    ciz();

    // Asistan sohbetinde doğrulanmış (aynı tarayıcı, 2 gün): formu doğrudan aç
    try {
      var d = JSON.parse(localStorage.getItem("kd-dogrulama") || "null");
      if (d && Date.now() - d.t < 2 * 864e5 && d.kod && d.email) {
        degerler.email = d.email; degerler.adsoyad = d.ad || "";
        ciz('<div class="m ok"><span class="tik">✓</span>Belgeniz asistan üzerinden alındı</div>');
        if ((d.ad || "").split(/\s+/).length >= 2) formuAc({ ad: d.ad, cep: "", email: d.email }, d.kod, "belge yüklendi", d.tur === "ogrenci" ? "ogrenci" : "hekim");
      }
    } catch (e2) { }

    // Markalarımız
    var M = [
      ["Frank Dental", "Almanya · Türkiye distribütörü", "Gmund am Tegernsee'de üretilen elmas ve tungsten karbür frezler; klinik ve laboratuvar için geniş seçenek.", ["Elmas frezler", "Tungsten karbür", "Cerrahi frezler", "Bitim ve cila", "Laboratuvar frezleri"], "/idea/hy/90/myassets/products/000/carpide-canavar-tip-hard-frez-251ksg.png"],
      ["Otto Leibinger", "Almanya · Türkiye ithalatçısı", "Alman paslanmaz çeliğinden diş hekimliği el aletleri.", ["Çekim aletleri", "Cerrahi el aletleri", "Perio aletleri", "Muayene aletleri"], "/idea/hy/90/myassets/products/108/336-11-22-ed-set.jpg"],
      ["DRM", "Kristal ithalatı", "Klinikte günlük kullanım için döner aletler.", ["Aeratör", "Anguldurva", "Piyasemen", "Mikromotor"], "/idea/hy/90/myassets/products/011/icten-sulu-piyasemen-drm.jpg"],
      ["Woodpecker", "Cihazlar", "Endodonti ve klinik cihazları; KP Smile 2 ağız içi tarayıcı.", ["Endomotor", "Apeks bulucu", "Ağız içi tarayıcı", "Mikromotor"], "/idea/hy/90/myassets/products/108/ai-motor-black-2.jpg"],
      ["Ghimas", "İtalya", "Periodontal ve rejeneratif tedaviler için biyomateryaller.", ["Biyomateryaller", "Rejeneratif tedavi"], "/idea/hy/90/myassets/products/523/kampanya-1-1796296820410.jpeg"],
      ["NOGAG", "Hasta konforu", "Ölçü ve muayene sırasında öğürme refleksini azaltmaya yardımcı ürün.", ["Öğürme refleksi", "Ölçü alımı"], "/idea/hy/90/myassets/products/459/kusma-ogurme-refleksi-onleyici.jpeg"]
    ];
    var mk = document.createElement("section"); mk.id = "kdm";
    mk.innerHTML = '<div class="bas"><small>Markalarımız</small><h3>Hangi markada neler var?</h3><p>Distribütörü ve ithalatçısı olduğumuz markalar. Fiyatları görmek ve sipariş vermek için üyeliğinizi doğrulayın.</p></div><div class="izgara">'
      + M.map(function (m) {
        return '<div class="mk"><div class="g" style="background-image:url(\'' + m[4] + '\')"></div><div class="i"><span class="k">' + x.esc(m[1]) + '</span><b>' + x.esc(m[0]) + '</b><p>' + x.esc(m[2]) + '</p><div class="et">'
          + m[3].map(function (e) { return "<span>" + x.esc(e) + "</span>"; }).join("") + '</div><a href="/arama?q=' + encodeURIComponent(m[0]) + '">Ürünleri incele →</a></div></div>';
      }).join("") + "</div>";
    kap.parentNode.insertBefore(mk, kap.nextSibling);
  }
  if (!bas()) { var n = 0; var t = setInterval(function () { if (bas() || ++n > 20) clearInterval(t); }, 300); }
})();

/* KD-ASISTAN: kristaldisdeposu.com yapay zeka asistanı (sağ altta sohbet kutusu).
   Sorular Supabase "site-asistan" fonksiyonuna gider; ürünler sitedeki katalogdan aranır.
   Fiyat ve stok gösterilmez. Sohbet yalnızca bu sekmede (sessionStorage) tutulur.
   Temaya eklemek: <script src=".../kd-asistan.js" defer></script>  (henüz temaya eklenmedi) */
(function () {
  function sohbetId() {
    try { var k = sessionStorage.getItem("kd-asistan-sohbet"); if (!k) { k = Date.now().toString(36) + Math.random().toString(36).slice(2, 8); sessionStorage.setItem("kd-asistan-sohbet", k); } return k; }
    catch (e) { return null; }
  }
  // Temadaki eski asistan bloğu window.__kdAsistan ile kapatılır (yükleyici ayarlar); bu sürüm kendi bayrağını kullanır
  if (window.__kdAsistan2) return; window.__kdAsistan2 = 1;
  var FN = "https://aemknifladpzuueyztay.supabase.co/functions/v1/site-asistan";
  var ANON = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFlbWtuaWZsYWRwenV1ZXl6dGF5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTMyNTk1ODQsImV4cCI6MjEwODgzNTU4NH0.61aWkcU3uTl7E5l_zVH4nvyeJVdErRysHQ_mNtuQc4M";
  var WA = "https://wa.me/905340867700";
  // Kapı modu: giriş yapmamış ziyaretçi (kapı sayfası window.kdAsistanMod = "kapi" yapar). Yalnızca üyelik yardımı.
  // Üye olmayan ziyaretçi (sayfada çıkış bağlantısı yok) de üyelik modunda: üyelik yardımı + sohbetten üye olma
  var KAPI_SAYFA = window.kdAsistanMod === "kapi";
  var KAPI = KAPI_SAYFA || ![].slice.call(document.querySelectorAll("a")).some(function (a) { return /\/cikis(\b|$)/i.test(a.getAttribute("href") || "") || /^\s*çıkış\s*$/i.test(a.textContent || ""); });
  var KEY = KAPI ? "kd-asistan-kapi-v1" : "kd-asistan-v1";
  // Üye hekime fiyat verebilmek için e-posta (temanın takip kodu; içerik sayfalarında anasayfadan okunur)
  var _eposta = typeof window.kdUyeEposta === "string" && window.kdUyeEposta.indexOf("@") > 0 ? window.kdUyeEposta : "";
  if (!_eposta && !KAPI) fetch("/", { credentials: "same-origin" }).then(function (r) { return r.text(); }).then(function (h) { var m = h.match(/window\.kdUyeEposta\s*=\s*"([^"]*)"/); if (m && m[1].indexOf("@") > 0) _eposta = m[1]; }).catch(function () {});
  function uyeEposta() { return _eposta || (typeof window.kdUyeEposta === "string" ? window.kdUyeEposta : ""); }
  var UYE_OL = "📝 Sohbetten üye ol";
  var ONERILER = KAPI ? [UYE_OL, "Nasıl üye olurum?", "Klinikte çalışıyorum, muayenehanem yok", "Öğrenciyim, üye olabilir miyim?", "Şifremi unuttum / giriş yapamıyorum"] : ["Listemi fiyatlandır", "Kron preparasyonu için hangi frezler?", "Bulantı refleksi olan hastaya ne kullanılır?", "Sipariş ve kargo hakkında bilgi"];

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
    if (!KAPI && window.kdChatCards) window.kdChatCards(ms);
    ms.scrollTop = ms.scrollHeight;
    gonder.disabled = bekliyor;
  }

  function sor(metin) {
    metin = String(metin || "").trim();
    if (!metin || bekliyor) return;
    // KD-CHAT-BRIDGE START
    // Fiyat yalnızca bu yanıtta gösterilir. Ürün ve seçenek bilgisi sonraki soruya taşınır.
    var onceki = durum.mesajlar[durum.mesajlar.length-1];
    var yanit = null;
    if (!KAPI && typeof window.kdChatMatch === "function") {
      try { yanit = window.kdChatMatch(metin, onceki && onceki.secim); }
      catch (err) { yanit = Promise.reject(err); }
    }
    if (yanit) {
      var soru={role:"user",content:metin.slice(0,1500),yerel:true};
      durum.mesajlar.push(soru);
      bekliyor=true; kaydet(); ciz();
      var bekleme;
      Promise.race([yanit,new Promise(function(_,reject) {
        bekleme=setTimeout(function(){reject(Error("timeout"));},8000);
      })]).catch(function(){ return null; }).then(function(j){
        clearTimeout(bekleme);
        var kart=j ? (j.cards && j.cards.length ? j.cards : j.card ? [j.card] : []) : [];
        // Ürün bulunamadıysa (kart da, açık seçenek sorusu da yok) soru yapay zekâ asistanına gider
        if (!j || (!kart.length && !j.state)) { delete soru.yerel; sunucuyaSor(); return; }
        var cevap={role:"assistant",content:j.text,yerel:true,secim:j.state||null};
        durum.mesajlar.push(cevap);
        if (kart.length) durum.urunler[durum.mesajlar.length-1]=kart;
        bekliyor=false; kaydet();
        if (j.price && !window.kdChatCards) cevap.content+=" Güncel fiyat "+j.price+".";
        ciz();
        cevap.content=j.text;
        yerelKaydet(metin, j.text+(kart.length?" ["+kart.map(function(u){return u.ad;}).join(" | ")+"]":""));
      });
      return;
    }
    // KD-CHAT-BRIDGE END
    durum.mesajlar.push({ role: "user", content: metin.slice(0, 1500) });
    bekliyor = true; kaydet(); ciz();
    sunucuyaSor();
  }

  // Sitede cevaplanan ürün sorusu da sohbet kaydına düşsün (fiyat gönderilmez; hata sohbeti etkilemez)
  function yerelKaydet(soru, cevap) {
    try { fetch(FN, { method: "POST", keepalive: true, headers: { "Content-Type": "application/json", apikey: ANON, Authorization: "Bearer " + ANON }, body: JSON.stringify({ kayit: { soru: soru.slice(0, 500), cevap: cevap.slice(0, 800) }, sohbet: sohbetId() }) }).catch(function () { }); } catch (e) { }
  }

  function sunucuyaSor() {
    var gecmis = durum.mesajlar.filter(function (m) { return !m.hata && !m.yerel; }).slice(-16).map(function (m) { return { role: m.role, content: m.content }; });
    fetch(FN, { method: "POST", headers: { "Content-Type": "application/json", apikey: ANON, Authorization: "Bearer " + ANON }, body: JSON.stringify(KAPI ? { messages: gecmis, sohbet: sohbetId(), mod: "kapi", sayfa: location.pathname } : { messages: gecmis, sohbet: sohbetId(), email: uyeEposta() }) })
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
  // Sohbet geçmişi korunur. Yeni sayfada odağı kullanıcıdan almayalım.
  durum.acik = false;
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
      + ".kds .kkur{display:flex;gap:9px;align-items:flex-start;border:1.5px solid #9fd8b4;background:#ecfaf2;border-radius:12px;padding:10px 11px;margin-bottom:12px}.kds .kkur>span{flex:none;width:22px;height:22px;border-radius:50%;background:#1f9d4c;color:#fff;display:flex;align-items:center;justify-content:center;font-size:12px}"
      + ".kds .kkur b{display:block;font-size:13.5px;line-height:1.35;color:#14532d}.kds .kkur small{display:block;color:#1f7a45;font-weight:700;font-size:12px;margin:2px 0 6px}.kds .kkur em{display:inline-block;font-style:normal;border:1.5px solid #1f9d4c;color:#17632f;background:#fff;border-radius:999px;padding:2px 8px;font-size:11px;font-weight:800;margin-right:5px}.kds .kkur em.t{border:0;background:#ece7ff;color:#5b3fc4}"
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
          if (s.klinik) return '<div class="kds"><h4>1/2 · Kliniğin vergi numarası</h4>'
            + '<p>Çalıştığınız <b>kliniğin 10 haneli vergi numarasını</b> yazın; ÜTS kaydından anında kontrol edelim. Numara kliniğin kaşesinde ve faturalarında yazar, bilmiyorsanız klinikten öğrenebilirsiniz.</p>'
            + alan("email", "E-posta adresiniz", "email", ' autocomplete="email" maxlength="120"')
            + alan("no", "Kliniğin vergi numarası", "text", ' inputmode="numeric" maxlength="10" autocomplete="off"')
            + '<div class="uy"></div><button type="button" class="ana" data-e="uts">Doğrula</button>'
            + '<button type="button" class="alt" data-e="belgeye">Klinikte çalışmıyorum / numarayı bilmiyorum → diploma ile devam et</button></div>';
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
        case "kurum":
          return '<div class="kds"><h4>Kurumunuzu seçin</h4><p>Bu numaraya bağlı birden fazla ÜTS kaydı bulundu.</p><div class="sec">'
            + s.kurumlar.map(function (k) { return '<button type="button" data-krn="' + esc(k.krn) + '">' + esc(k.ad) + '<small>ÜTS No: ' + esc(k.krn) + '</small></button>'; }).join("") + '</div></div>';
        case "bilgi":
          return '<div class="kds">' + (s.kurum ? '<div class="kkur"><span>✓</span><div><b>' + esc(s.kurum.ad) + '</b>' + (s.kurum.krn ? '<small>ÜTS No: ' + esc(s.kurum.krn) + '</small>' : '') + '<em>ÜTS Doğrulandı 🔒</em><em class="t">' + esc(s.rozet || "") + '</em></div></div>' : '') + '<h4>2/2 · Üyelik bilgileri</h4>'
            + '<p>E-posta: <b>' + esc(s.email) + '</b></p>'
            + '<div class="iki"><div>' + alan("ad", "Adınız", "text", ' autocomplete="given-name" maxlength="60"') + '</div><div>' + alan("soyad", "Soyadınız", "text", ' autocomplete="family-name" maxlength="60"') + '</div></div>'
            + alan("cep", "Cep telefonu", "tel", ' autocomplete="tel" placeholder="05xx xxx xx xx" maxlength="16"')
            + '<label>Şifre belirleyin</label><input data-p="a" type="password" autocomplete="new-password" maxlength="40">'
            + '<label>Şifre (tekrar)</label><input data-p="b" type="password" autocomplete="new-password" maxlength="40">'
            + '<div class="ipucu">6-16 karakter, en az bir harf ve bir rakam. Şifreniz bu sohbete yazılmaz, doğrudan üyeliğinize kaydedilir.</div>'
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
      else { yerel("user", "Bir sorum var"); yerel("assistant", "Tabii, sorunuzu aşağıya yazın. Üye olmaya hazır olduğunuzda **Sohbetten üye ol** düğmesine basmanız yeterli."); adim("bitti"); setTimeout(function () { ta.focus(); }, 50); }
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
          if (no.length === 10 && !sh().klinik) { taslak.kurumsal = true; taslak.kvkn = no; if (j.kurum && !taslak.kunvan) taslak.kunvan = j.kurum; }
          yerel("assistant", "Kaydınız başarıyla doğrulandı", true);
          var ks = (j.kurumlar && j.kurumlar.length) ? j.kurumlar : (j.kurum ? [{ krn: j.krn || "", ad: j.kurum }] : []);
          var rz = j.tipi === "vkn" ? "Kurumsal" : "Muayenehane";
          if (ks.length > 1) adim("kurum", { email: e, kod: j.kod, dogrulandi: true, kurumlar: ks, rozet: rz });
          else adim("bilgi", { email: e, kod: j.kod, dogrulandi: true, kurum: ks[0] || null, rozet: rz });
        } else if (j.firma) {
          uyari("Bu numara ÜTS'de bir firma / depo kaydı olarak görünüyor. Üyelik yalnızca diş hekimleri ve diş hekimliği öğrencileri içindir.");
        } else if (j.sonuc && no.length === 11 && !sh().klinik) {
          // TC ile bulunamadı: önce çalıştığı kliniğin vergi numarasını soralım
          taslak.no = "";
          yerel("assistant", "TC numaranızla ÜTS'de kayıt bulunamadı. Bir klinikte çalışıyorsanız kliniğin vergi numarasıyla doğrulayalım.");
          adim("uts", { klinik: true });
        } else if (j.sonuc) {
          // ÜTS'de bulunamadı / uygun değil: belge adımına geç (e-posta taşınır)
          taslak.no = "";
          yerel("assistant", "Kaydınız doğrulanamadı. Belge ile devam edelim.");
          adim("belge", { tur: "hekim_belge" });
        } else if (j && /^ÜTS şu an/.test(j.error || "")) {
          taslak.no = "";
          yerel("assistant", "Sağlık Bakanlığı ÜTS sistemi şu an yanıt vermiyor. Beklemeden belgenizle devam edelim.");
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
      if (sifre.a.length < 6 || sifre.a.length > 16 || !/[a-z]/i.test(sifre.a) || !/\d/.test(sifre.a)) return uyari("Şifreniz 6-16 karakter olmalı, en az bir harf ve bir rakam içermeli.");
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
      var t = e.target.closest && e.target.closest(".kds [data-s],.kds [data-e],.kds [data-git],.kds [data-m],.kds [data-krn]"); if (!t || mesgul) return;
      if (t.dataset.krn) {
        var s0 = sh(), k = (s0.kurumlar || []).filter(function (z) { return z.krn === t.dataset.krn; })[0]; if (!k) return;
        post(DOGRULA, { islem: "kurum_onay", email: s0.email, kod: s0.kod, krn: k.krn }).catch(function () {});
        yerel("user", k.ad); adim("bilgi", { kurum: k }); return;
      }
      if (t.dataset.m) { e.preventDefault(); metinGoster(t.dataset.m); return; }
      if (t.dataset.git) { location.href = t.dataset.git; return; }
      if (t.dataset.s) return basla(t.dataset.s);
      var ey = t.dataset.e;
      if (ey === "uts") utsDogrula();
      else if (ey === "belgeye") { yerel("user", "ÜTS numaramı bilmiyorum"); yerel("assistant", "Sorun değil, diploma, YÖK mezun belgesi ya da oda belgenizle devam edelim."); adim("belge", { tur: "hekim_belge" }); }
      else if (ey === "utsye") adim("uts", { tur: "uts", klinik: false });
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
    pn.querySelector(".kda-yeni").addEventListener("click", function () { if (bekliyor || mesgul) return; taslak = {}; sifre = { a: "", b: "" }; dosyaSec = null; durum.sihir = null; kaydet(); ciz(); });
    // Kapıdaki "Üye Ol" düğmeleri sihirbazı açar (bağlantı yedek olarak kalır)
    if (KAPI_SAYFA) document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest('a[href="/uye-ol"],a[href$="kristaldisdeposu.com/uye-ol"]');
      if (!a || pn.contains(a) || e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault(); sihirbaziBaslat();
    }, true);
    // Üyelik yardımı balonuna basılınca seçenekleri veya yarım kalan adımı göster.
    fab.removeEventListener("click", ac);
    fab.addEventListener("click", function () { sihirbaziBaslat(); });
  })();

  // Karşılama metni yalnızca kullanıcı sohbeti açtığında görünür.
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
      if (durum.acik) ciz();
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

/* KD-FREZ-YUKLE: "Frez Bulucu" sayfası (/sayfa/frez-bulucu) için yükleyici ve menü bağlantısı.
   Sayfada <div id="kd-frez-bulucu"> varsa app.kristaldisdeposu.com/frez/kd-frez.js yüklenir.
   Üst menüye (Fiyat Listemi Hazırla'nın yanına) ve mobil menüye "Frez Bulucu" bağlantısı eklenir. */
(function () {
  var SAYFA = "/sayfa/frez-bulucu", ETIKET = "Frez Bulucu";
  function yukle() {
    if (!document.getElementById("kd-frez-bulucu") || window.__kdFrezYuk) return;
    window.__kdFrezYuk = 1;
    var s = document.createElement("script");
    s.src = "https://app.kristaldisdeposu.com/frez/kd-frez.js?v=" + Math.floor(Date.now() / 36e5);
    s.defer = true; document.head.appendChild(s);
  }
  function menu() {
    if (document.getElementById("kd-frez-ust")) return;
    var st = document.createElement("style");
    st.textContent = "#kd-frez-ust a{color:#b8892d!important;font-weight:800}"
      + "#kd-frez-mob{padding:0 12px 12px}#kd-frez-mob a{display:flex;justify-content:center;align-items:center;height:44px;border-radius:8px;border:2px solid #c9a24a;color:#9c7424!important;font-weight:800;font-size:14px;text-decoration:none;background:#fff}";
    document.head.appendChild(st);
    var ust = document.querySelector(".menu-items");
    if (ust) {
      var li = document.createElement("li"); li.id = "kd-frez-ust";
      li.innerHTML = '<a href="' + SAYFA + '">' + ETIKET + "</a>";
      var fl = ust.querySelector(".kd-fl-ust"); if (fl) ust.insertBefore(li, fl); else ust.appendChild(li);
    }
    var deneme = 0;
    (function mobil() {
      var fm = document.getElementById("kd-fl-mob");
      if (fm && !document.getElementById("kd-frez-mob")) {
        var d = document.createElement("div"); d.id = "kd-frez-mob";
        d.innerHTML = '<a href="' + SAYFA + '">' + ETIKET.toLocaleUpperCase("tr") + "</a>";
        fm.parentNode.insertBefore(d, fm.nextSibling);
      }
      if (!document.getElementById("kd-frez-mob") && ++deneme < 20) setTimeout(mobil, 500);
    })();
    document.addEventListener("click", function (e) { if (e.target.closest && e.target.closest(".toggle-bar")) setTimeout(function () { if (!document.getElementById("kd-frez-mob")) { var fm = document.getElementById("kd-fl-mob"); if (fm) { var d = document.createElement("div"); d.id = "kd-frez-mob"; d.innerHTML = '<a href="' + SAYFA + '">' + ETIKET.toLocaleUpperCase("tr") + "</a>"; fm.parentNode.insertBefore(d, fm.nextSibling); } } }, 300); }, true);
  }
  function basla() { try { yukle(); } catch (e) {} } /* menü bağlantıları 20.12.2026 kaldırıldı: araçlar anasayfa şeridinde (Serhat) */
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", basla); else basla();
})();

/* KD-ARACLAR: hekim araçlarını sitede doğru yerlere gömer (20.12.2026, Serhat onayladı).
   1) Anasayfa: kampanya bandının altına "Hekim Araçları" bandı (Frez Bulucu, Fiyat Listemi Hazırla, Hazır Klinik Paketi)
   2) Frez kategori sayfaları: ürünlerin üstünde "Bildiğiniz frez kodunu yazın" kutusu
   3) Frank Dental elmas frez ürün sayfaları: Frank kodu, Komet karşılığı, katalog sıra no, içinde olduğu setler
   4) Sepet: "Fiyat Listemi Hazırla" kutusu
   5) /sayfa/klinik-paketi: app.kristaldisdeposu.com/klinik/kd-klinik.js yüklenir */
(function () {
  if (window.__kdAraclar) return; window.__kdAraclar = 1;
  var Y = location.pathname, APP = "https://app.kristaldisdeposu.com";
  var SIRA = { "368": "1–6", "369": "7", "379": "8–14", "389": "15–16", "390": "17–19", "390L": "20–23", "392": "24–25", "392L": "26", "801": "27–47", "801L": "48–54", "802": "55–59", "805": "60–67", "806": "68–74", "807": "75–80", "809": "81", "811": "82–84", "815": "85", "822": "86–90", "824A": "91", "828": "92", "830": "93–98", "830L": "99–104", "834": "105–106", "835": "107–113", "835KR": "114–117", "836": "118–123", "836KR": "124–129", "837": "130–134", "837KR": "135–139", "837L": "140–144", "838": "145–153", "839": "154", "842": "155–156", "845": "157–161", "845KR": "162–165", "846": "166–170", "846KR": "171", "847": "172–176", "847KR": "177–179", "848": "180–185", "848L": "186–188", "850": "189–195", "850L": "196–199", "851": "200–203", "852": "204–210", "855": "211–215", "856": "216–222", "856KFS": "223–224", "856L": "225–230", "858": "231–235", "859": "236–242", "859L": "243–247", "860": "248–251", "861": "252–253", "862": "254–259", "863": "260–265", "864": "266–269", "877": "270–274", "877K": "275–280", "878": "281–285", "878FS": "286–287", "878K": "288–294", "879": "295–299", "879K": "300–305", "879L": "306–308", "880": "309–311", "881": "312–316", "882": "317–320", "884": "321–322", "885": "323–325", "886": "326–330", "889": "331–332", "899": "333–334", "905": "335", "909": "336–338", "973": "339", "V850": "340", "6051": "341", "6052": "342", "6053": "343", "6055": "344–345", "Z379": "346–347", "Z801": "348", "Z850": "349–350", "Z856": "351", "Z863": "352", "Z880": "353–354", "Z881": "355–356" };
  var SETS = {"368":[["Onlay-Overlay Seti","dr-hakan-colak-onlay-overlay-frez-seti"],["Quick Preparation Seti","quick-preparation-set-kesim-frez-seti"],["Kompozit-Porselen Bitim ve Cila Seti","elmas-frez-kompozit-porselen-bitim-ve-cila-seti"]],"379":[["Güvenli Crown Preparation Seti","guvenli-crown-preparation-seti-elmas-frez"],["Lamine Veneer Seti","prof-dr-aslihan-usumez-lamine-veneer-frez-seti"],["Porselen Laminate Veneer Preparation Seti","dt-caner-alp-porselen-laminate-veneer-preparation-frez-seti"],["CVS Ceramic Lamine Veneer Seti","cvs-ceramic-veneer-set-lamine-seti"],["Seramik-Porselen Kron Seti","seramik-porselen-kron-set-elmas-frez"]],"801":[["Onlay-Overlay Seti","dr-hakan-colak-onlay-overlay-frez-seti"],["Kompozit-Porselen Bitim ve Cila Seti","elmas-frez-kompozit-porselen-bitim-ve-cila-seti"],["Endodontik Giriş Kavitesi Seti","hayrullah-kaya-endodontik-giris-kavitesi-frez-seti"],["Endodonti Seti","doc-dr-ismail-davut-capar-endodonti-frez-seti"]],"802":[["Endodonti Seti","doc-dr-ismail-davut-capar-endodonti-frez-seti"]],"834":[["Lamine Veneer Seti","prof-dr-aslihan-usumez-lamine-veneer-frez-seti"],["Porselen Laminate Veneer Preparation Seti","dt-caner-alp-porselen-laminate-veneer-preparation-frez-seti"],["CVS Ceramic Lamine Veneer Seti","cvs-ceramic-veneer-set-lamine-seti"]],"837":[["Quick Preparation Seti","quick-preparation-set-kesim-frez-seti"]],"839":[["Onlay-Overlay Seti","dr-hakan-colak-onlay-overlay-frez-seti"]],"846":[["Onlay-Overlay Seti","dr-hakan-colak-onlay-overlay-frez-seti"]],"850":[["Quick Preparation Seti","quick-preparation-set-kesim-frez-seti"],["Porselen Laminate Veneer Preparation Seti","dt-caner-alp-porselen-laminate-veneer-preparation-frez-seti"]],"851":[["Direct Kompozit Seti","dr-hakan-colak-direct-kompozit-frez-seti"],["Endodontik Giriş Kavitesi Seti","hayrullah-kaya-endodontik-giris-kavitesi-frez-seti"]],"852":[["CVS Ceramic Lamine Veneer Seti","cvs-ceramic-veneer-set-lamine-seti"]],"856":[["Güvenli Crown Preparation Seti","guvenli-crown-preparation-seti-elmas-frez"],["Kompozit-Porselen Bitim ve Cila Seti","elmas-frez-kompozit-porselen-bitim-ve-cila-seti"],["Seramik-Porselen Kron Seti","seramik-porselen-kron-set-elmas-frez"]],"859":[["Quick Preparation Seti","quick-preparation-set-kesim-frez-seti"]],"862":[["Direct Kompozit Seti","dr-hakan-colak-direct-kompozit-frez-seti"]],"863":[["Kompozit-Porselen Bitim ve Cila Seti","elmas-frez-kompozit-porselen-bitim-ve-cila-seti"]],"879":[["Quick Preparation Seti","quick-preparation-set-kesim-frez-seti"]],"882":[["Quick Preparation Seti","quick-preparation-set-kesim-frez-seti"]],"885":[["Kompozit-Porselen Bitim ve Cila Seti","elmas-frez-kompozit-porselen-bitim-ve-cila-seti"]],"889":[["Direct Kompozit Seti","dr-hakan-colak-direct-kompozit-frez-seti"],["Lamine Veneer Seti","prof-dr-aslihan-usumez-lamine-veneer-frez-seti"],["CVS Ceramic Lamine Veneer Seti","cvs-ceramic-veneer-set-lamine-seti"]],"899":[["Onlay-Overlay Seti","dr-hakan-colak-onlay-overlay-frez-seti"]],"973":[["Direct Kompozit Seti","dr-hakan-colak-direct-kompozit-frez-seti"]],"845KR":[["Direct Kompozit Seti","dr-hakan-colak-direct-kompozit-frez-seti"],["Onlay-Overlay Seti","dr-hakan-colak-onlay-overlay-frez-seti"]],"830L":[["Direct Kompozit Seti","dr-hakan-colak-direct-kompozit-frez-seti"]],"878K":[["Onlay-Overlay Seti","dr-hakan-colak-onlay-overlay-frez-seti"],["Güvenli Crown Preparation Seti","guvenli-crown-preparation-seti-elmas-frez"]],"856KFS":[["Güvenli Crown Preparation Seti","guvenli-crown-preparation-seti-elmas-frez"]],"878FS":[["Güvenli Crown Preparation Seti","guvenli-crown-preparation-seti-elmas-frez"]],"V850":[["Lamine Veneer Seti","prof-dr-aslihan-usumez-lamine-veneer-frez-seti"],["CVS Ceramic Lamine Veneer Seti","cvs-ceramic-veneer-set-lamine-seti"]],"850L":[["Porselen Laminate Veneer Preparation Seti","dt-caner-alp-porselen-laminate-veneer-preparation-frez-seti"]],"837KR":[["Seramik-Porselen Kron Seti","seramik-porselen-kron-set-elmas-frez"]],"836KR":[["Seramik-Porselen Kron Seti","seramik-porselen-kron-set-elmas-frez"]]};
  function st(css) { var s = document.createElement("style"); s.textContent = css; document.head.appendChild(s); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  var IK = {
    frez: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#b08a35" stroke-width="2"><path d="M12 2v6M9 8h6l-1 6h-4z"/><path d="M12 14v8"/></svg>',
    liste: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#b08a35" stroke-width="2" stroke-linecap="round"><path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/></svg>',
    tekrar: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#b08a35" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 0 1 15.5-6.2L21 8M21 3v5h-5M21 12a9 9 0 0 1-15.5 6.2L3 16M3 21v-5h5"/></svg>',
    klinik: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#b08a35" stroke-width="2" stroke-linejoin="round"><path d="M3 21V9l9-6 9 6v12z"/><path d="M10 21v-6h4v6M12 8v4M10 10h4"/></svg>'
  };

  function anasayfa() {
    if (Y !== "/" || document.getElementById("kd-araclar-band")) return;
    var hedef = document.getElementById("kd-hediye-b");
    if (!hedef) { var m = document.querySelector("main .container .row > section"); hedef = m && m.firstElementChild; }
    if (!hedef) return;
    st("#kd-araclar-band{display:flex;align-items:center;gap:10px;background:#fff;border:1px solid #e8e3d8;border-radius:12px;padding:8px 10px}"
      + "#kd-araclar-band .bas{font-size:13px;font-weight:800;color:#2b2724;white-space:nowrap;padding:0 4px}"
      + "#kd-araclar-band .cc{display:flex;gap:8px;flex:1;overflow-x:auto;scrollbar-width:none}#kd-araclar-band .cc::-webkit-scrollbar{display:none}"
      + "#kd-araclar-band a{display:flex;align-items:center;gap:7px;white-space:nowrap;text-decoration:none;color:#2b2724!important;background:#f7f2e7;border:1px solid #efe4cb;border-radius:999px;padding:7px 13px 7px 9px;font-size:13.5px;font-weight:700}"
      + "#kd-araclar-band a svg{flex:none;width:18px;height:18px}#kd-araclar-band a small{font-weight:500;color:#7a6f60;font-size:12.5px}"
      + "#kd-araclar-band a.yeni{padding:6px 12px 6px 7px;background:#2b2724;color:#fff!important;border-color:#2b2724}#kd-araclar-band a.yeni small{color:#cfc6b8}#kd-araclar-band a.yeni i{font-style:normal;background:#c9a24b;color:#2b2724;border-radius:6px;padding:1px 4px;font-size:9.5px;font-weight:800}"
      + "@media(max-width:1250px){#kd-araclar-band a small{display:none}}@media(max-width:600px){#kd-araclar-band .bas,#kd-araclar-band a small{display:none}#kd-araclar-band .cc{gap:6px}#kd-araclar-band a{padding:7px 11px 7px 8px;font-size:13px}}");
    var s = document.createElement("div"); s.className = "mb-4 mb-md-5";
    s.innerHTML = '<div id="kd-araclar-band"><span class="bas">Hekim Araçları</span><div class="cc">'
      + '<a href="/sayfa/tekrar-siparis" class="yeni"><i>YENİ</i>' + IK.tekrar + 'Tekrar Sipariş</a>'
      + '<a href="/sayfa/frez-bulucu">' + IK.frez + 'Frez Bulucu <small>· Komet → Frank</small></a>'
      + '<a href="/sayfa/fiyat-listemi-hazirla">' + IK.liste + 'Fiyat Listem <small>· listeyi fiyatla</small></a>'
      + '<a href="/sayfa/klinik-paketi">' + IK.klinik + 'Kliniğini Kur <small>· tek teklif</small></a></div></div>';
    hedef.parentNode.insertBefore(s, hedef.nextSibling);
  }

  function frezKategori() {
    if (Y.indexOf("/kategori/") !== 0 || document.getElementById("kd-frez-kutu")) return;
    var h = (document.querySelector("h1") || {}).textContent || document.title;
    if (!/frez/i.test(h + " " + Y)) return;
    var hedef = document.getElementById("product-list-container"); if (!hedef) return;
    st("#kd-frez-kutu{display:flex;gap:14px;align-items:center;flex-wrap:wrap;background:#2b2724;border-radius:14px;padding:14px 16px;color:#f4efe6;margin:0 0 16px}#kd-frez-kutu b{font-size:16px;color:#fff}#kd-frez-kutu small{color:#cfc6b8;display:block;font-size:13px}"
      + "#kd-frez-kutu form{flex:1;min-width:220px;display:flex;background:#fff;border-radius:10px;padding:4px}#kd-frez-kutu input{flex:1;border:0;font:inherit;padding:8px 10px;outline:none;color:#22201d}#kd-frez-kutu button{background:#c9a24b;border:0;border-radius:8px;font:inherit;font-weight:800;padding:0 16px;cursor:pointer;color:#2b2724}");
    var d = document.createElement("div"); d.id = "kd-frez-kutu";
    d.innerHTML = '<div><b>Bildiğiniz frez kodunu yazın</b><small>Komet, Meisinger ya da ISO kodu → Frank Dental karşılığı</small></div><form><input placeholder="Örn. 6856.314.016" aria-label="Frez kodu"><button>Bul</button></form>';
    d.querySelector("form").addEventListener("submit", function (e) { e.preventDefault(); var v = d.querySelector("input").value.trim(); location.href = "/sayfa/frez-bulucu" + (v ? "#kod=" + encodeURIComponent(v) : ""); });
    hedef.parentNode.insertBefore(d, hedef);
  }

  function frezUrun() {
    if (Y.indexOf("/urun/") !== 0 || document.getElementById("kd-frez-satir")) return;
    var h1 = (document.querySelector("h1") || {}).textContent || "";
    if (!/frez/i.test(h1 + " " + Y)) return;
    var fiyat = document.querySelector(".product-price-container"); if (!fiyat) return;
    var slug = Y.replace(/^\/urun\//, "").replace(/\/$/, "");
    fetch(APP + "/frez/veri.json?v=20261220b").then(function (r) { return r.json(); }).then(function (d) {
      var r = d.filter(function (x) { return x[5] === slug; })[0]; if (!r) return;
      var sek = r[0], boy = r[1], renk = r[2], sap = r[3], tip = r[4];
      var G = { siyah: "SG", yesil: "G", mavi: "", kirmizi: "F", sari: "C", beyaz: "UF" }, KG = { kirmizi: "", sari: "F", beyaz: "UF" };
      var g = tip === "k" ? KG[renk] : G[renk];
      var frank = (tip === "k" ? "C." : "D.") + sek + (boy ? "." + boy : "") + (g ? "." + g : "") + "." + sap;
      var komet = "";
      if (tip === "e" && /^\d{3}[A-Z]*$/.test(sek) && boy) {
        var on = { kirmizi: "8", yesil: "6", siyah: "5", sari: "8" }[renk] || "", son = renk === "sari" ? "EF" : renk === "beyaz" ? "UF" : "";
        var sk = { FG: "314", FGXL: "315", RA: "204", RAL: "205", RAXL: "206", HP: "104" }[sap];
        if (sk) komet = on + sek + son + "." + sk + "." + boy;
      }
      var setler = tip === "e" ? (SETS[sek] || []) : [];
      st("#kd-frez-satir{border:1px solid #e8e3d8;border-radius:12px;padding:12px 14px;display:grid;gap:8px;background:#fdfaf3;margin:12px 0;font-size:14.5px}#kd-frez-satir div{display:flex;gap:8px;flex-wrap:wrap;align-items:center}#kd-frez-satir .e{background:#f3ecdf;border-radius:7px;padding:2px 9px;font-weight:800}#kd-frez-satir a{color:#9a7623!important;font-weight:800}");
      var el = document.createElement("div"); el.id = "kd-frez-satir";
      el.innerHTML = "<div>Frank kodu <span class=e>" + esc(frank) + "</span>" + (komet ? " · Komet karşılığı <span class=e>" + esc(komet) + "</span>" : "") + (tip === "e" && SIRA[sek] ? " · Katalog sıra no " + esc(SIRA[sek]) : "") + "</div>"
        + (setler.length ? "<div>Bu frez şu setlerde var: " + setler.map(function (s) { return '<a href="/urun/' + esc(s[1]) + '">' + esc(s[0]) + "</a>"; }).join(", ") + "</div>" : "")
        + '<div><a href="/sayfa/frez-bulucu#kod=' + encodeURIComponent((tip === "k" ? "C." : "") + sek + (boy ? " " + boy : "")) + '">Diğer çap ve grenler → Frez Bulucu</a></div>';
      fiyat.parentNode.insertBefore(el, fiyat.nextSibling);
    }).catch(function () {});
  }

  function sepet() {
    if (Y.indexOf("/sepet") !== 0 || document.getElementById("kd-sepet-liste")) return;
    var c = document.getElementById("cart-container"); if (!c) return;
    st("#kd-sepet-liste{display:flex;gap:12px;align-items:center;flex-wrap:wrap;background:#fdf6e6;border:1px solid #f0e3c4;border-radius:12px;padding:12px 14px;margin:16px 0}#kd-sepet-liste p{margin:0;flex:1;font-size:14.5px;min-width:220px}#kd-sepet-liste b{display:block;font-size:15.5px}#kd-sepet-liste a{background:#c9a24b;color:#2b2724!important;font-weight:800;border-radius:9px;padding:8px 14px;text-decoration:none;font-size:14px}");
    var d = document.createElement("div"); d.id = "kd-sepet-liste";
    d.innerHTML = "<p><b>Elinizde uzun bir sipariş listesi mi var?</b>Listenizi yapıştırın ya da Excel/fotoğraf olarak yükleyin, ürünleri bulup tek seferde fiyatlandıralım.</p><a href=\"/sayfa/fiyat-listemi-hazirla\">Fiyat Listemi Hazırla</a>";
    c.appendChild(d);
  }

  function tekrar() {
    if (!document.getElementById("kd-tekrar-siparis") || window.__kdTekrarYuk) return; window.__kdTekrarYuk = 1;
    var s = document.createElement("script"); s.src = APP + "/tekrar/kd-tekrar.js?v=" + Math.floor(Date.now() / 36e5); s.defer = true; document.head.appendChild(s);
  }
  function klinik() {
    if (!document.getElementById("kd-klinik-paketi") || window.__kdKlinikYuk) return; window.__kdKlinikYuk = 1;
    var s = document.createElement("script"); s.src = APP + "/klinik/kd-klinik.js?v=" + Math.floor(Date.now() / 36e5); s.defer = true; document.head.appendChild(s);
  }

  /* Üst menü ve mobil menüdeki "Fiyat Listemi Hazırla" bağlantıları gizlenir (20.12.2026, Serhat: hepsi anasayfada var) */
  st(".menu-items .kd-fl-ust,#kd-fl-mob,#kd-fl-btn{display:none!important}");
  /* Kampanya rozetleri (4 Al 3 Öde rozetiyle aynı görünüm): vitrin kartlarında ve ürün sayfasında görselin üstünde */
  var ROZET = { "radyofrekans-elektrocerrahi-cihazi-surtron-80-monopolar-bipolar": ["9 TAKSİT", "VADE FARKSIZ"] };
  var RSTIL = "display:inline-block;background:linear-gradient(135deg,#1b2540,#0f1628);color:#fff;font:800 12px/1 Nunito,sans-serif;padding:7px 10px;border-radius:999px;border:2px solid #e8b04b;letter-spacing:.3px;margin-bottom:4px;white-space:nowrap;";
  function rozetHtml(r) { return '<div class="kd-promo kd-promo-js" style="' + RSTIL + '"><b style="color:#e8b04b">' + r[0] + "</b> " + r[1] + "</div>"; }
  function rozetler() {
    Object.keys(ROZET).forEach(function (slug) {
      document.querySelectorAll('a.showcase-label-container[href$="/urun/' + slug + '"]').forEach(function (a) {
        if (a.querySelector(".kd-promo-js")) return;
        var b = a.querySelector(".showcase-badges"); if (!b) { b = document.createElement("div"); b.className = "showcase-badges"; a.appendChild(b); }
        b.querySelectorAll(".kd-promo").forEach(function (e) { if (/TAKS/i.test(e.textContent)) e.remove(); });
        b.insertAdjacentHTML("afterbegin", rozetHtml(ROZET[slug]));
      });
      if (Y === "/urun/" + slug && !document.getElementById("kd-promo-detay")) {
        var g = document.querySelector(".product-images, .product-image, #product-images, .product-detail-image, .swiper-container, .product-slider");
        var img = document.querySelector('img[src*="/myassets/products/"]');
        var kap = g || (img && img.parentElement); if (!kap) return;
        if (getComputedStyle(kap).position === "static") kap.style.position = "relative";
        var d = document.createElement("div"); d.id = "kd-promo-detay"; d.style.cssText = "position:absolute;bottom:14px;left:14px;z-index:5;pointer-events:none";
        d.innerHTML = rozetHtml(ROZET[slug]); kap.appendChild(d);
      }
    });
  }
  var rn = 0, rt = setInterval(function () { try { rozetler(); } catch (e) {} if (++rn > 20) clearInterval(rt); }, 1500);

  function basla() { [anasayfa, frezKategori, frezUrun, sepet, klinik, tekrar, rozetler].forEach(function (f) { try { f(); } catch (e) {} }); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", basla); else basla();
})();
