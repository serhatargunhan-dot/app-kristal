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
    function tamamla(kod, ek) {
      durum = { tamam: true, kod: kod, email: em.value.trim().toLowerCase() };
      em.readOnly = true; // doğrulama bu e-postaya bağlı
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
      if (durum.tamam && durum.email === em.value.trim().toLowerCase()) {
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
    ustPanel({ fm: fm, sel: sel, em: em, secim: secim, tamamla: tamamla, msj: msj, esc: esc });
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
      + "#kdu .no{flex:none;width:32px;height:32px;border-radius:50%;background:#f7ecd2;color:#8a6a22;font-weight:900;display:flex;align-items:center;justify-content:center}"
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
      + '<div class="adim"><span class="no">1</span><div><b>Bilgilerinizi yazın</b><span>Ad soyad, cep telefonu ve e-posta adresiniz.</span></div></div>'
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
    function ciz(msjHtml) {
      var og = t.mod === "ogrenci";
      ki.innerHTML = '<div class="sek"><button type="button" data-m="hekim" class="' + (og ? "" : "on") + '">Diş hekimiyim</button><button type="button" data-m="ogrenci" class="' + (og ? "on" : "") + '">Öğrenciyim</button></div>'
        + alan("adsoyad", "Ad soyad", "text", ' autocomplete="name" maxlength="80" placeholder="Adınız ve soyadınız"')
        + '<div class="iki"><div>' + alan("cep", "Cep telefonu", "tel", ' autocomplete="tel" maxlength="16" placeholder="05XX XXX XX XX"') + '</div><div>' + alan("email", "E-posta", "email", ' autocomplete="email" maxlength="120" placeholder="ornek@mail.com"') + '</div></div>'
        + (!og && !t.belge
            ? alan("no", "TC kimlik no / Vergi no", "text", ' inputmode="numeric" maxlength="11" autocomplete="off" placeholder="11 haneli TC ya da 10 haneli vergi no"')
              + '<button type="button" class="ana" data-e="uts">Kaydımı Doğrula →</button>'
              + '<button type="button" class="alt" data-e="belge">Numaram yok / ÜTS kaydım çıkmıyor → diploma ile doğrula</button>'
            : '<label>' + (og ? "Öğrenci belgesi" : "Diploma, YÖK mezun belgesi ya da oda belgesi") + '</label><div class="dosya" data-e="dosya">📎 <span>' + (t.dosya ? x.esc(t.dosya.name).slice(0, 50) : "Dosya seçin (PDF ya da fotoğraf, en fazla 5 MB)") + '</span></div>'
              + '<button type="button" class="ana" data-e="gonder">' + (og ? "Belgemi Gönder →" : "Belgemle Doğrula →") + '</button>'
              + (og ? "" : '<button type="button" class="alt" data-e="numara">← TC / vergi numarasıyla doğrula</button>'))
        + (msjHtml || "")
        + '<button type="button" class="asis" data-e="asistan">💬 <u>Asistanla üye ol</u></button>'
        + '<div class="ipucu">🔒 Bilgileriniz yalnızca mesleki doğrulama ve mevzuat gereği ÜTS bildirimleri için kullanılır. <a href="/sayfa/kisisel-veriler-politikasi" target="_blank">Kişisel Verilerin Korunması</a></div>';
    }
    var gizliDosya = document.createElement("input"); gizliDosya.type = "file"; gizliDosya.accept = "application/pdf,image/*"; gizliDosya.hidden = true; p.appendChild(gizliDosya);
    gizliDosya.addEventListener("change", function () { var f = gizliDosya.files && gizliDosya.files[0]; gizliDosya.value = ""; if (f) { t.dosya = f; var sp = ki.querySelector(".dosya span"); if (sp) sp.textContent = f.name.slice(0, 50); } });
    ki.addEventListener("input", function (e) { var k = e.target.dataset && e.target.dataset.k; if (!k) return; if (k === "no") e.target.value = e.target.value.replace(/\D/g, "").slice(0, 11); degerler[k] = e.target.value; });
    ki.addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target.tagName === "INPUT") { e.preventDefault(); var a = ki.querySelector(".ana"); if (a) a.click(); } });
    function uyar(tur, html) { var m = ki.querySelector(".m"); if (!m) { m = document.createElement("div"); var a = ki.querySelector(".ipucu"); ki.insertBefore(m, a); } m.className = "m " + tur; m.innerHTML = html; }
    function temel() {
      var a = (degerler.adsoyad || "").trim(), c = (degerler.cep || "").replace(/\D/g, "").replace(/^90/, "").replace(/^0/, ""), e = (degerler.email || "").trim().toLowerCase();
      if (a.split(/\s+/).length < 2) { uyar("no", "Adınızı ve soyadınızı yazın."); return null; }
      if (!/^5\d{9}$/.test(c)) { uyar("no", "Cep telefonunuzu 05XX XXX XX XX şeklinde yazın."); return null; }
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) { uyar("no", "Geçerli bir e-posta adresi yazın."); return null; }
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
    function formuAc(b, kod, ek, tur) {
      var hedef = tur === "ogrenci" ? /Öğrenci/i : /Hekimiyim/i;
      for (var i = 0; i < sel.options.length; i++) if (hedef.test(sel.options[i].text)) { sel.selectedIndex = i; break; }
      var pr = b.ad.split(/\s+/), ad = fm.querySelector('[name="firstname"]'), soy = fm.querySelector('[name="surname"]'), cell = fm.querySelector('[name="cell"]');
      if (ad) ad.value = pr.slice(0, -1).join(" "); if (soy) soy.value = pr[pr.length - 1];
      em.value = b.email;
      if (cell && b.cep) cell.value = "+90 (" + b.cep.slice(0, 3) + ") " + b.cep.slice(3, 6) + " " + b.cep.slice(6, 8) + " " + b.cep.slice(8);
      [ad, soy, em, cell].forEach(function (el) { if (el) el.dispatchEvent(new Event("input", { bubbles: true })); });
      x.secim(); var ic = fm.querySelector(".kdk"); if (ic) ic.innerHTML = ""; x.tamamla(kod, ek);
      x.msj("ok", "✓ Kaydınız başarıyla doğrulandı (" + x.esc(kod) + "). Şifrenizi belirleyip Kaydet'e basın.");
      kapGizli.forEach(function (c) { c.style.display = ""; }); formBas.style.display = ""; bekle.style.display = "none";
      var sf = fm.querySelector('[name="s_pass"]');
      setTimeout(function () { kap.scrollIntoView({ behavior: "smooth", block: "start" }); if (sf) sf.focus({ preventScroll: true }); }, 400);
    }
    ki.addEventListener("click", function (e) {
      var b = e.target.closest("button,[data-e]"); if (!b) return;
      if (b.dataset.m) { t.mod = b.dataset.m; t.belge = t.mod === "ogrenci"; t.dosya = null; ciz(); return; }
      var ey = b.dataset.e;
      if (ey === "belge") { t.belge = true; ciz(); return; }
      if (ey === "numara") { t.belge = false; t.dosya = null; ciz(); return; }
      if (ey === "dosya") { gizliDosya.click(); return; }
      if (ey === "asistan") { if (window.kdUyelikBaslat) window.kdUyelikBaslat(true); else if (window.kdAsistanAc) window.kdAsistanAc(); else location.href = "https://wa.me/905340867700"; return; }
      var bb = temel(); if (!bb) return;
      if (ey === "uts") {
        var no = (degerler.no || "").replace(/\D/g, "");
        if (no.length !== 10 && no.length !== 11) { uyar("no", "11 haneli TC kimlik no ya da 10 haneli vergi no yazın."); return; }
        istek({ islem: "uts", email: bb.email, no: no }, b).then(function (j) {
          if (j && j.ok && j.kod) {
            ciz('<div class="m ok"><span class="tik">✓</span>Kaydınız başarıyla doğrulandı</div>');
            ki.querySelectorAll("input,button:not(.asis)").forEach(function (el) { el.disabled = true; if (el.classList.contains("alt") || el.parentNode.classList.contains("sek")) el.style.display = "none"; }); var sk = ki.querySelector(".sek"); if (sk) sk.style.display = "none";
            formuAc(bb, j.kod, "ÜTS doğrulandı", "hekim");
          } else if (j && j.sonuc) { t.belge = true; ciz('<div class="m red" role="alert"><span class="ik">!</span>Kaydınız doğrulanamadı. Belge ile devam edelim.</div>'); }
          else uyar("no", x.esc((j && (j.mesaj || j.error)) || "Doğrulanamadı.") + ' <a href="' + WA + '" target="_blank" rel="noopener">WhatsApp</a>');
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
              formuAc(bb, j.kod, "belge yüklendi", tur);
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
