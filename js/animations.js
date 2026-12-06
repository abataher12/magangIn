/* =========================================================
   MagangIn — animations.js
   Reveal saat scroll, count-up angka, tilt 3D kartu, ripple tombol,
   progress scroll, navbar mengecil, transisi antar halaman
   ========================================================= */
(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $all = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- Transisi antar halaman ---------- */
  document.addEventListener("click", function (e) {
    var a = e.target.closest("a[href]");
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    var href = a.getAttribute("href");
    if (!href || href.charAt(0) === "#" || a.target === "_blank" || /^(https?:|mailto:|tel:|javascript:)/i.test(href)) return;
    if (!/\.html(\?.*)?(#.*)?$/i.test(href)) return;
    if (reduce) return;
    e.preventDefault();
    document.body.classList.add("is-leaving");
    setTimeout(function () { window.location.href = a.href; }, 260);
  });
  window.addEventListener("pageshow", function () { document.body.classList.remove("is-leaving"); });

  /* ---------- Tombol kembali ke atas ---------- */
  var topBtn = document.createElement("button");
  topBtn.type = "button"; topBtn.className = "mi-top"; topBtn.setAttribute("aria-label", "Kembali ke atas");
  topBtn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m18 15-6-6-6 6"/></svg>';
  document.body.appendChild(topBtn);
  topBtn.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }); });
  window.addEventListener("scroll", function () { topBtn.classList.toggle("is-on", window.scrollY > 500); }, { passive: true });

  if (reduce) return;

  /* ---------- Progress scroll & navbar mengecil ---------- */
  var bar = document.createElement("div");
  bar.className = "mi-progress";
  document.body.appendChild(bar);
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (h > 0 ? (window.scrollY / h) * 100 : 0) + "%";
      var hd = document.querySelector(".mi-header");
      if (hd) hd.classList.toggle("is-scrolled", window.scrollY > 24);
      ticking = false;
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Count-up angka statistik ---------- */
  function countUp(el) {
    var m = el.textContent.match(/^(\d+)(.*)$/);
    if (!m) return;
    var target = parseInt(m[1], 10), suffix = m[2], t0 = null, dur = 1600;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / dur, 1), eased = 1 - Math.pow(1 - p, 4);
      el.textContent = Math.round(target * eased) + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    el.textContent = "0" + suffix;
    requestAnimationFrame(step);
  }

  /* ---------- Reveal saat scroll ---------- */
  var SELECTOR = [
    ".stat", ".feature", ".features h2", ".features__sub", ".cta h2", ".cta p", ".cta__btn",
    ".step", ".steps h2", ".steps__sub", ".why h2", ".why__card", ".testi h2", ".testi__card",
    ".latest h2", ".latest__sub", ".filter", ".jobs-count", ".pager", ".d-info", ".d-sec", ".d-main h2", ".d-main .lead", ".d-side",
    ".a-card", ".apply-submit", ".stepper", ".tabs", ".s-sum", ".prof__card", ".prof__menu", ".p-card",
    ".mi-footer__grid > div", ".mi-footer__bottom"
  ].join(",");
  var DIRECTIONAL = ".stat,.feature,.step,.why__card,.testi__card";

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      var el = en.target;
      io.unobserve(el);
      el.classList.add("is-visible");
      var num = el.querySelector && el.matches(".stat") ? el.querySelector("strong") : null;
      if (num) setTimeout(function () { countUp(num); }, 250);
      var done = function () { el.classList.remove("reveal", "is-visible"); el.style.removeProperty("--d"); el.removeAttribute("data-dir"); };
      el.addEventListener("transitionend", function h(e) { if (e.propertyName === "transform") { el.removeEventListener("transitionend", h); done(); } });
      setTimeout(done, 2200);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -50px 0px" });

  function scan() {
    $all(SELECTOR).forEach(function (el) {
      if (el.dataset.rv) return;
      el.dataset.rv = "1";
      var sibs = el.parentElement ? Array.prototype.filter.call(el.parentElement.children, function (c) { return c.matches(SELECTOR); }) : [el];
      var i = sibs.indexOf(el);
      el.style.setProperty("--d", Math.min(i, 6) * 0.14 + "s");
      if (el.matches(DIRECTIONAL) && sibs.length > 1) {
        if (i === 0) el.setAttribute("data-dir", "left");
        else if (i === sibs.length - 1) el.setAttribute("data-dir", "right");
      }
      el.classList.add("reveal");
      io.observe(el);
    });
  }
  document.addEventListener("DOMContentLoaded", scan);
  window.addEventListener("load", scan);
  new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true });

  /* ---------- Tilt 3D pada kartu ---------- */
  if (window.matchMedia("(hover: hover)").matches) {
    var TILT = ".stat,.feature,.job,.why__card,.testi__card";
    var last = null;
    document.addEventListener("mousemove", function (e) {
      var card = e.target.closest && e.target.closest(TILT);
      if (last && last !== card) { last.style.transform = ""; last.style.transitionDuration = ""; }
      last = card;
      if (!card || card.classList.contains("reveal")) return;
      var r = card.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transitionDuration = ".12s";
      card.style.transform = "perspective(900px) rotateX(" + (-y * 9).toFixed(2) + "deg) rotateY(" + (x * 9).toFixed(2) + "deg) translateY(-10px)";
    }, { passive: true });
    document.addEventListener("mouseleave", function () { if (last) { last.style.transform = ""; last.style.transitionDuration = ""; last = null; } });
  }

  /* ---------- Ripple pada tombol ---------- */
  document.addEventListener("click", function (e) {
    var btn = e.target.closest(".mi-btn,.hero__btn,.cta__btn,.p-save,.btn-mi,.mi-btn-nav");
    if (!btn) return;
    var r = btn.getBoundingClientRect(), s = document.createElement("span");
    s.className = "mi-ripple";
    s.style.left = e.clientX - r.left + "px";
    s.style.top = e.clientY - r.top + "px";
    btn.appendChild(s);
    setTimeout(function () { s.remove(); }, 700);
  });
})();
