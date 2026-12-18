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
    // Asistandan belgeyle gelen: çalışma alanını seç, ad-soyad ve e-postayı doldur (sohbette yüklenen belge yeniden istenmez)
    (function asistandanGelen() {
      try {
        var d = JSON.parse(localStorage.getItem("kd-dogrulama") || "null");
        if (!d || Date.now() - d.t > 2 * 864e5 || sel.selectedIndex > 0) return;
        var hedef = d.tur === "ogrenci" ? /Öğrenci/i : d.tur === "hekim_belge" ? /Hekimiyim/i : null; if (!hedef) return;
        for (var i = 0; i < sel.options.length; i++) if (hedef.test(sel.options[i].text)) { sel.selectedIndex = i; break; }
        if (em && !em.value.trim()) em.value = d.email;
        var p = String(d.ad || "").trim().split(/\s+/), ad = fm.querySelector('[name="firstname"]'), soyad = fm.querySelector('[name="surname"]');
        if (p.length > 1) { if (ad && !ad.value) ad.value = p.slice(0, -1).join(" "); if (soyad && !soyad.value) soyad.value = p[p.length - 1]; }
        else if (ad && !ad.value && p[0]) ad.value = p[0];
      } catch (e) { }
    })();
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
    return true;
  }
  if (!bas()) { var n = 0; var t = setInterval(function () { if (bas() || ++n > 20) clearInterval(t); }, 300); }
})();
