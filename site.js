// Bellearc — 小さな動き（ライブラリ・計測なし）
(function () {
  "use strict";
  var doc = document.documentElement;
  doc.classList.add("js");
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 上の帯：少し読み進めたら下に線を出す
  var nav = document.querySelector(".globalnav");
  function onScrollNav() { if (nav) nav.classList.toggle("scrolled", (window.scrollY || 0) > 4); }
  window.addEventListener("scroll", onScrollNav, { passive: true });
  onScrollNav();

  // スマホのメニュー
  var btn = document.querySelector(".menu-btn");
  if (btn) {
    var close = function () { document.body.classList.remove("menu-open"); btn.setAttribute("aria-expanded", "false"); };
    btn.addEventListener("click", function () {
      var open = document.body.classList.toggle("menu-open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.querySelectorAll(".nav a").forEach(function (a) { a.addEventListener("click", close); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
  }

  // 読み進めると現れる
  var targets = document.querySelectorAll(".reveal");
  function showVisible() {
    targets.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) el.classList.add("in");
    });
  }
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    targets.forEach(function (el) { io.observe(el); });
    requestAnimationFrame(showVisible);
    // 動きが止まる環境（裏のタブ・画面の撮影など）でも、少し後に必ず見えるようにする
    setTimeout(showVisible, 1500);
  } else {
    targets.forEach(function (el) { el.classList.add("in"); });
  }

  // スクロールで進む「発注の流れ」
  var track = document.querySelector(".flow-track");
  if (track) {
    var steps = track.querySelectorAll(".flow-steps li");
    var bar = track.querySelector(".flow-bar span");
    var useSticky = !reduce && window.innerHeight >= 560;
    if (!useSticky) {
      doc.classList.add("no-sticky");
    } else {
      var onFlow = function () {
        var r = track.getBoundingClientRect();
        var total = track.offsetHeight - window.innerHeight;
        var p = total > 0 ? Math.min(Math.max(-r.top / total, 0), 1) : 1;
        var idx = Math.min(steps.length - 1, Math.floor(p * steps.length));
        steps.forEach(function (li, i) { li.classList.toggle("on", i <= idx); });
        if (bar) bar.style.transform = "scaleX(" + p + ")";
      };
      window.addEventListener("scroll", onFlow, { passive: true });
      window.addEventListener("resize", onFlow);
      onFlow();
    }
  }

  // いま読んでいる所を上の帯で示す
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav a[href^="#"]'));
  if (links.length && "IntersectionObserver" in window) {
    var map = {};
    links.forEach(function (a) { map[a.getAttribute("href").slice(1)] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting && map[e.target.id]) {
          links.forEach(function (l) { l.classList.remove("active"); });
          map[e.target.id].classList.add("active");
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(map).forEach(function (id) { var s = document.getElementById(id); if (s) spy.observe(s); });
  }

  var y = document.querySelector("[data-year]");
  if (y) y.textContent = String(new Date().getFullYear());
})();
