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

  // 「発注の流れ」：読み進めると線が伸び、届いた段が点く（画面は止めない）
  var tl = document.querySelector(".timeline");
  if (tl) {
    var items = tl.querySelectorAll(".flow-steps li");
    var fill = tl.querySelector(".flow-line span");
    var onTl = function () {
      var mark = window.innerHeight * 0.62;
      var r = tl.getBoundingClientRect();
      var p = reduce ? 1 : Math.min(Math.max((mark - r.top) / r.height, 0), 1);
      if (fill) fill.style.transform = "scaleY(" + p + ")";
      items.forEach(function (li) { li.classList.toggle("on", reduce || li.getBoundingClientRect().top + 12 < mark); });
    };
    window.addEventListener("scroll", onTl, { passive: true });
    window.addEventListener("resize", onTl);
    onTl();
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

  // 日本語の文を、言葉の切れ目で折り返す。
  // Chrome などは CSS の auto-phrase で自分で切れ目を見つける。対応していない Safari などでは、
  // 「の・を・に・、」などの後ろに折り返しの印（<wbr>）を入れ、CSS で印の所だけで折り返す。
  // 文字を足すだけで、ページの文は変えない（innerHTML は使わない）
  var phraseSel = ".headline, .subhead, .product-name, .app-lead, .lead-text, .tile h3, .tile p, .cols h3, .cols p, " +
    ".feature-row h2, .feature-row p, .flow-steps h3, .flow-steps p, .tour-steps strong, .tour-steps .t, " +
    ".doc h2, .doc p, .doc li, .doc dd, .doc th, .doc td, .help-tile h2, .help-tile p, .news-list a, .caption";
  // 短い文（50文字まで）だけを言葉の切れ目で折る。長い段落はふつうの折り返しのまま、CSS で両端をそろえる
  var phraseEls = [];
  document.querySelectorAll(phraseSel).forEach(function (el) {
    if (el.textContent.replace(/\s+/g, "").length <= 50) { phraseEls.push(el); } else { el.classList.add("long"); }
  });
  if (window.CSS && CSS.supports && CSS.supports("word-break", "auto-phrase")) {
    phraseEls.forEach(function (el) { el.classList.add("phrase-auto"); });
  } else {
    var HIRA = /[ぁ-ゟ]/, WORD = /[一-鿿々゠-ヿA-Za-z0-9０-９（「]/;
    var PARTICLE = "のをにがはでともへやからてどる";
    var AFTER = "、。・）」！？";
    var CLOSE = "、。・）」！？ー";
    var canBreak = function (t, i) {
      var p = t.charAt(i - 1), c = t.charAt(i);
      if (CLOSE.indexOf(c) >= 0 || /\s/.test(c) || /\s/.test(p)) return false;
      // 「」の後ろの「を・は」などは、前の言葉から離さない
      if ((p === "」" || p === "）") && HIRA.test(c)) return false;
      if (AFTER.indexOf(p) >= 0) return true;
      // かぎかっこ・かっこの前でも折り返せる（「」の中の言葉は1つにまとめる）
      if ((c === "「" || c === "（") && "「（".indexOf(p) < 0) return true;
      if (!HIRA.test(p) || !WORD.test(c)) return false;
      // 頭の「お」「ご」（お知らせ・ご利用）は、後ろの言葉と離さない
      if ((p === "お" || p === "ご") && !HIRA.test(t.charAt(i - 2))) return false;
      // 「その画面」「この案件」なども、離さない
      if (p === "の" && "こそあど".indexOf(t.charAt(i - 2)) >= 0 && !HIRA.test(t.charAt(i - 3))) return false;
      return PARTICLE.indexOf(p) >= 0;
    };
    phraseEls.forEach(function (el) {
      var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
      var nodes = [], n;
      while ((n = walker.nextNode())) nodes.push(n);
      nodes.forEach(function (node) {
        var t = node.nodeValue, start = 0, frag = null;
        for (var i = 1; i < t.length; i++) {
          if (canBreak(t, i)) {
            frag = frag || document.createDocumentFragment();
            frag.appendChild(document.createTextNode(t.slice(start, i)));
            frag.appendChild(document.createElement("wbr"));
            start = i;
          }
        }
        if (frag) { frag.appendChild(document.createTextNode(t.slice(start))); node.parentNode.replaceChild(frag, node); }
      });
      el.classList.add("phrase");
    });
  }

  var y = document.querySelector("[data-year]");
  if (y) y.textContent = String(new Date().getFullYear());

  // 動画（音なし・くり返し）：見えている間だけ再生。動きを減らす設定では止めたまま（最初のコマを見せる）
  var vids = Array.prototype.slice.call(document.querySelectorAll("video[data-autoplay]"));
  var paused = reduce;
  function playIf(v, visible) { if (!paused && visible) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else { v.pause(); } }
  if (vids.length) {
    var vis = new Map();
    if ("IntersectionObserver" in window) {
      var vio = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { vis.set(e.target, e.isIntersecting); playIf(e.target, e.isIntersecting); });
      }, { threshold: 0.25 });
      vids.forEach(function (v) { vio.observe(v); });
    } else { vids.forEach(function (v) { vis.set(v, true); playIf(v, true); }); }
    var toggles = document.querySelectorAll("[data-video-toggle]");
    var setLabel = function () { toggles.forEach(function (b) { b.textContent = paused ? "動画を再生する" : "動画を止める"; b.setAttribute("aria-pressed", paused ? "true" : "false"); }); };
    toggles.forEach(function (b) {
      b.addEventListener("click", function () { paused = !paused; vids.forEach(function (v) { playIf(v, vis.get(v) !== false); }); setLabel(); });
    });
    setLabel();
  }

  // KYO-NETSU：画面を切り替えて見せる（自動で進む。押すとその画面へ。止める・再生できる）
  var tour = document.querySelector("[data-tour]");
  if (tour) {
    var img = tour.querySelector(".tour-screen img");
    var btns = Array.prototype.slice.call(tour.querySelectorAll(".tour-steps button"));
    var ctrl = tour.querySelector(".tour-ctrl");
    var ms = 4500, idx = 0, timer = null, swap = null, running = !reduce;
    tour.style.setProperty("--tour-ms", ms + "ms");
    var show = function (i) {
      idx = (i + btns.length) % btns.length;
      btns.forEach(function (b, k) {
        var bar = b.querySelector(".bar");
        if (k === idx) { b.setAttribute("aria-current", "step"); } else { b.removeAttribute("aria-current"); }
        if (bar) { bar.classList.remove("run"); }
      });
      var b = btns[idx];
      // 続けて押されても、最後に選んだ画面だけを出す（前の切り替えの予約は取り消す）
      clearTimeout(swap);
      if (img && img.getAttribute("src") !== b.getAttribute("data-src")) {
        img.classList.add("fade");
        swap = setTimeout(function () { img.src = b.getAttribute("data-src"); img.alt = b.getAttribute("data-alt"); img.classList.remove("fade"); }, reduce ? 0 : 250);
      }
      // 進みの線は、次の描画のときに伸ばし始める（描画を無理に起こす書き方をやめた）
      var bar = b.querySelector(".bar");
      if (bar && running) { requestAnimationFrame(function () { requestAnimationFrame(function () { bar.classList.add("run"); }); }); }
    };
    var schedule = function () { clearTimeout(timer); if (running) timer = setTimeout(function () { show(idx + 1); schedule(); }, ms); };
    var setCtrl = function () { if (ctrl) { ctrl.textContent = running ? "自動の切り替えを止める" : "自動で切り替える"; ctrl.setAttribute("aria-pressed", running ? "false" : "true"); } };
    btns.forEach(function (b, k) { b.addEventListener("click", function () { running = false; clearTimeout(timer); show(k); setCtrl(); }); });
    if (ctrl) ctrl.addEventListener("click", function () { running = !running; show(idx); schedule(); setCtrl(); });
    // 画面に入ってから動かし始める
    if ("IntersectionObserver" in window && running) {
      var tio = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) { tio.disconnect(); show(0); schedule(); }
      }, { threshold: 0.3 });
      tio.observe(tour);
    } else { show(0); }
    setCtrl();
  }
})();
