// Bellearc — small interactions (no libraries, no tracking)
(function () {
  "use strict";
  var doc = document.documentElement;
  doc.classList.add("js");

  var header = document.querySelector(".site-header");
  var progress = document.querySelector(".progress");
  var lastY = 0;

  function onScroll() {
    var y = window.scrollY || 0;
    if (header) {
      header.classList.toggle("scrolled", y > 8);
      // 下へ読み進めているときはヘッダーを隠し、上へ戻るときに出す
      var menuOpen = document.body.classList.contains("menu-open");
      header.classList.toggle("hide", !menuOpen && y > 480 && y > lastY);
    }
    if (progress) {
      var max = doc.scrollHeight - window.innerHeight;
      progress.style.transform = "scaleX(" + (max > 0 ? Math.min(y / max, 1) : 0) + ")";
    }
    lastY = y;
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // mobile menu
  var btn = document.querySelector(".menu-btn");
  if (btn) {
    var close = function () {
      document.body.classList.remove("menu-open");
      btn.setAttribute("aria-expanded", "false");
      btn.textContent = "MENU";
    };
    btn.addEventListener("click", function () {
      var open = document.body.classList.toggle("menu-open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      btn.textContent = open ? "CLOSE" : "MENU";
    });
    document.querySelectorAll(".nav a").forEach(function (a) { a.addEventListener("click", close); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
  }

  // reveal on scroll
  var targets = document.querySelectorAll(".reveal, .steps");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
    targets.forEach(function (el) { io.observe(el); });
  } else {
    targets.forEach(function (el) { el.classList.add("in"); });
  }

  // highlight the current section in the nav
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav a[href^="#"]'));
  if (links.length && "IntersectionObserver" in window) {
    var map = {};
    links.forEach(function (a) { map[a.getAttribute("href").slice(1)] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var a = map[entry.target.id];
        if (a && entry.isIntersecting) {
          links.forEach(function (l) { l.classList.remove("active"); });
          a.classList.add("active");
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(map).forEach(function (id) {
      var s = document.getElementById(id);
      if (s) spy.observe(s);
    });
  }

  // 最初の動き。動きが止まる環境（裏のタブ・画面の撮影など）でも、少し後に必ず最後の形にする
  requestAnimationFrame(function () { doc.classList.add("ready"); });
  setTimeout(function () { doc.classList.add("ready"); }, 50);
  setTimeout(function () {
    doc.classList.add("settled");
    document.querySelectorAll(".reveal, .steps").forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) el.classList.add("in");
    });
  }, 2600);

  // footer year
  var y = document.querySelector("[data-year]");
  if (y) y.textContent = String(new Date().getFullYear());
})();
