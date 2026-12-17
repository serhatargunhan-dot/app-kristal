/* === Kristal Fiyat Listemi Hazırla (17.12.2026) === */
(function () {
  var SAYFA = "/sayfa/fiyat-listemi-hazirla";
  var ETIKET = "Fiyat Listemi Hazırla";
  function yukle() {
    if (!document.getElementById("kd-liste-fiyatla") || window.__kdListeYuk) return;
    window.__kdListeYuk = 1;
    var s = document.createElement("script");
    s.src = "https://app.kristaldisdeposu.com/liste/kd-liste.js?v=20261217";
    s.defer = true;
    document.head.appendChild(s);
  }
  function menu() {
    if (document.getElementById("kd-fl-btn")) return;
    var st = document.createElement("style");
    st.textContent = ""
      + "#kd-fl-btn{display:flex;align-items:center;margin-left:auto;align-self:center}"
      + "#kd-fl-btn a{background:linear-gradient(135deg,#c9a24a,#9c7424)!important;color:#fff!important;font-weight:800;font-size:13px;border-radius:8px;height:40px!important;line-height:1!important;padding:0 12px!important;white-space:nowrap;text-decoration:none;display:inline-flex;gap:6px;align-items:center;box-shadow:0 2px 6px rgba(156,116,36,.35)}"
      + "#kd-fl-btn a:hover{filter:brightness(1.06)}"
      + "@media(min-width:992px){#navigation ul>li:not(#kd-fl-btn)>a{padding-left:8px!important;padding-right:8px!important;white-space:nowrap}}"
      + "@media(max-width:991px){#kd-fl-btn{order:-1;margin:10px 12px;align-self:stretch}#kd-fl-btn a{width:100%;justify-content:center;height:44px}}"
      + ".kd-fl-ust a{color:#b8892d!important;font-weight:800}"
      + "#kd-fl-mob{padding:12px}#kd-fl-mob a{display:flex;justify-content:center;align-items:center;gap:6px;height:44px;border-radius:8px;background:linear-gradient(135deg,#c9a24a,#9c7424);color:#fff!important;font-weight:800;font-size:14px;text-decoration:none}";
    document.head.appendChild(st);
    var ikon = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6h.01M4 12h.01M4 18h.01"/></svg>';
    var ul = document.querySelector("#navigation ul");
    if (ul) {
      var li = document.createElement("li"); li.id = "kd-fl-btn";
      li.innerHTML = '<a href="' + SAYFA + '">' + ikon + ETIKET.toLocaleUpperCase("tr") + "</a>";
      ul.appendChild(li);
    }
    // Mobil menü sayfa açıldıktan sonra oluşuyor: hazır olana kadar birkaç kez dene
    var deneme = 0;
    function mobil() {
      var mob = document.querySelector(".mobile-navigation");
      if (mob && !document.getElementById("kd-fl-mob")) {
        var d = document.createElement("div"); d.id = "kd-fl-mob";
        d.innerHTML = '<a href="' + SAYFA + '">' + ikon + ETIKET + "</a>";
        mob.insertBefore(d, mob.firstChild);
      }
      if (!document.getElementById("kd-fl-mob") && ++deneme < 20) setTimeout(mobil, 500);
    }
    mobil();
    document.addEventListener("click", function (e) { if (e.target.closest && e.target.closest(".toggle-bar")) setTimeout(function () { deneme = 0; mobil(); }, 150); }, true);
    var ust = document.querySelector(".menu-items");
    if (ust) {
      var li2 = document.createElement("li"); li2.className = "kd-fl-ust";
      li2.innerHTML = '<a href="' + SAYFA + '">' + ETIKET + "</a>";
      ust.appendChild(li2);
    }
  }
  function basla() { try { menu(); } catch (e) {} try { yukle(); } catch (e) {} }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", basla); else basla();
})();
