// Kashif Panhwer portfolio — Haider's exact motion engine (site.js + home.js),
// adapted to Kashif's sections. Values are Haider's own: lerp .14/.16/.3/.12,
// tilt max card 9 / pc 6, lift 9/8, dock Gaussian sigma 46, reveal stagger 75ms.
(function () {
  document.documentElement.classList.add("js");
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var fine = matchMedia("(hover:hover) and (pointer:fine)").matches;

  // Typing role, like the reference hero
  var roles = ["Full-Stack Web Developer", "Cyber Security Specialist", "Three.js 3D Engineer", "App & E-Commerce Developer"];
  var roleEl = $("#role"), ri = 0, ci = 0, del = false;
  function tick() {
    var word = roles[ri];
    roleEl.textContent = word.slice(0, ci);
    if (!del) { ci++; if (ci > word.length) { del = true; return setTimeout(tick, 1400); } }
    else { ci--; if (ci === 0) { del = false; ri = (ri + 1) % roles.length; } }
    setTimeout(tick, del ? 40 : 90);
  }
  tick();

  // Languages + Tools grids (Kashif's real stack) — real official brand logos,
  // local files in images/logos/ (Devicon), not drawn letter tiles
  var langs = [
    ["HTML", "Markup", "html5-original.svg", ""], ["CSS", "Styling", "css3-original.svg", ""], ["JavaScript", "ES6+", "javascript-original.svg", ""],
    ["TypeScript", "Typed JS", "typescript-original.svg", ""], ["React", "UI library", "react-original.svg", ""], ["Next.js", "Full-stack", "nextjs-original.svg", "dark-invert"],
    ["Node.js", "Backend", "nodejs-original.svg", ""], ["PHP", "Laravel", "php-original.svg", ""], ["Python", "Automation", "python-original.svg", ""]
  ];
  var tools = [
    ["React", "Frontend", "react-original.svg", ""], ["Next.js", "Framework", "nextjs-original.svg", "dark-invert"], ["Three.js", "3D WebGL", "threejs-original.svg", "dark-invert"],
    ["Tailwind CSS", "Styling", "tailwindcss-original.svg", ""], ["JavaScript", "ES6+ tooling", "javascript-original.svg", ""], ["Node.js", "Backend", "nodejs-original.svg", ""],
    ["VS Code", "Editor", "vscode-original.svg", ""], ["Laravel", "PHP backend", "laravel-original.svg", ""], ["Git", "Version control", "git-original.svg", ""]
  ];
  function card(item) {
    var d = document.createElement("div");
    d.className = "card";
    d.innerHTML = '<span class="lg"><img src="images/logos/' + item[2] + '" alt="' + item[0] + ' logo" loading="lazy" class="' + (item[3] || "") + '"></span><b>' + item[0] + '</b><span class="tagline">' + item[1] + '</span>';
    return d;
  }
  langs.forEach(function (l) { $("#langGrid").appendChild(card(l)); });
  tools.forEach(function (t) { $("#toolGrid").appendChild(card(t)); });



  // Projects — REAL projects only. No live links on cards (user: no live links).
  // Images: K-Study = real app icon fetched from the live K-Study site;
  // Vantique = real hero photo fetched from the live Vantique site;
  // the other four = designed preview cards with the project's own name/branding
  // (no standalone site exists for them, no Pinterest/stock photos, no fake screenshots).
  var projects = [
    { name: "K-Study Web", cat: "apps", img: "images/projects/kstudy-icon.webp", fit: "contain",
      built: "Offline-first English learning app", tags: ["Next.js", "Offline-first", "PWA"] },
    { name: "Vantique Noire Perfumes", cat: "ecommerce", img: "images/projects/vantique-hero.webp", fit: "cover",
      built: "Luxury perfume storefront", tags: ["Next.js", "E-Commerce", "Luxury UI"] },
    { name: "Apna Kitchen", cat: "websites", img: "images/projects/apna-kitchen.webp", fit: "cover",
      built: "Food & restaurant website", tags: ["Website", "Restaurant", "Menu"] },
    { name: "Naxora Store", cat: "ecommerce", img: "images/projects/naxora.webp", fit: "cover",
      built: "Luxury watches store", tags: ["E-Commerce", "Watches", "Storefront"] },
    { name: "PK77JOB", cat: "websites", img: "images/projects/pk77job.webp", fit: "cover",
      built: "Jobs portal website", tags: ["Website", "Jobs", "Portal"] },
    { name: "Scam Detector App", cat: "apps", img: "images/projects/scam-detector.webp", fit: "cover",
      built: "Offline scam-checker app with Safe Word & NCCIA 1799 reporting", tags: ["Android", "Offline", "Cyber Safety"] }
  ];
  var projGrid = $("#projGrid");
  function renderProjects(filter) {
    if (!projGrid) return;
    projGrid.innerHTML = "";
    projects.forEach(function (pr) {
      if (filter && filter !== "all" && pr.cat !== filter) return;
      var d = document.createElement("article");
      d.className = "pc";
      d.innerHTML = '<div class="th"><img src="' + pr.img + '" alt="' + pr.name + ' preview" loading="lazy" class="fit-' + pr.fit + '"></div>'
        + '<div class="bd"><h3>' + pr.name + '</h3>'
        + '<p class="built">Built: ' + pr.built + '</p>'
        + '<div class="tags">' + pr.tags.map(function (t) { return "<span>" + t + "</span>"; }).join("") + "</div></div>";
      projGrid.appendChild(d);
    });
    markTilt();
  }
  renderProjects("all");
  $$("#projFilters .fbtn").forEach(function (b) {
    b.addEventListener("click", function () {
      $$("#projFilters .fbtn").forEach(function (x) { x.classList.remove("on"); });
      b.classList.add("on");
      renderProjects(b.getAttribute("data-f"));
    });
  });

  // Header shrink + scroll progress + nav indicator (Haider home.js:
  // sc after 20px, bar hidden under 8px, active when section top < 160px)
  var top = $("#top"), bar = $("#bar"), links = $$("#links a"), ind = $("#ind");
  function moveInd(el) {
    if (!el || !ind) return;
    ind.style.left = el.offsetLeft + "px";
    ind.style.width = el.offsetWidth + "px";
  }
  function onScroll() {
    var y = window.scrollY;
    top.classList.toggle("sc", y > 20);
    bar.classList.toggle("z", y < 8);
    var h = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = (h > 0 ? (y / h) * 100 : 0) + "%";
    var cur = "home";
    links.forEach(function (a) {
      var el = document.getElementById(a.getAttribute("href").slice(1));
      if (el && el.getBoundingClientRect().top < 160) cur = a.getAttribute("href").slice(1);
    });
    links.forEach(function (a) { a.classList.toggle("on", a.getAttribute("href").slice(1) === cur); });
    var on = document.querySelector("#links a.on");
    if (on) moveInd(on);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  window.addEventListener("load", onScroll);
  links.forEach(function (a) { a.addEventListener("click", function () { moveInd(a); }); });
  onScroll();

  // Parallax blobs, Haider home.js: --py = scrollY*.12, --pp = min(scrollY,600)*-.06
  var tk = 0;
  window.addEventListener("scroll", function () {
    if (tk) return; tk = 1;
    requestAnimationFrame(function () {
      tk = 0;
      document.documentElement.style.setProperty("--py", window.scrollY * 0.12 + "px");
      document.documentElement.style.setProperty("--pp", Math.min(window.scrollY, 600) * -0.06 + "px");
    });
  }, { passive: true });

  /* ---------- background motion layer (.mg m1–m5) ---------- */
  var mg = document.createElement("div"); mg.className = "mg"; mg.setAttribute("aria-hidden", "true");
  mg.innerHTML = '<span class="m1"></span><span class="m2"></span><span class="m3"></span><span class="m4"></span><span class="m5"></span>';
  document.body.insertBefore(mg, document.body.firstChild);

  /* ---------- scroll reveal, Haider exact ----------
     threshold 0, rootMargin -7%, stagger --d = min(i,9)*75ms sorted by
     top/40 then left; per-type --rty/--s0 (h2 -26px/1, card 26px/.8,
     pc 40px/.94, edu/cta 34px/.95, hero pic 0px/.78) */
  var rv = $$(".rvx");
  rv.forEach(function (el) {
    if (el.matches("h2")) { el.style.setProperty("--tx", "-26px"); el.style.setProperty("--rty", "0px"); el.style.setProperty("--s0", "1"); }
    else if (el.matches(".card")) { el.style.setProperty("--rty", "26px"); el.style.setProperty("--s0", ".8"); }
    else if (el.matches(".pc,.gal-item")) { el.style.setProperty("--rty", "40px"); el.style.setProperty("--s0", ".94"); }
    else if (el.matches(".edu,.cta")) { el.style.setProperty("--rty", "34px"); el.style.setProperty("--s0", ".95"); }
    else if (el.matches(".hero .pic")) { el.style.setProperty("--rty", "0px"); el.style.setProperty("--s0", ".78"); }
  });
  // tilt targets get .tl (cards are built by JS after this runs — see renderProjects)
  function markTilt() { $$(".card,.pc,.gal-item").forEach(function (el) { el.classList.add("tl"); }); }
  markTilt();
  var show = function (el) { el.classList.add("vis", "show", "on"); };
  if (!("IntersectionObserver" in window)) rv.forEach(show);
  else {
    var io = new IntersectionObserver(function (es) {
      var vis = [], gone = [];
      es.forEach(function (e) {
        if (e.isIntersecting) vis.push(e.target);
        else if (e.boundingClientRect.top < 0) gone.push(e.target);
      });
      gone.forEach(function (el) { io.unobserve(el); el.style.setProperty("--d", "0ms"); show(el); });
      vis.sort(function (a, b) {
        var A = a.getBoundingClientRect(), B = b.getBoundingClientRect();
        return (Math.round(A.top / 40) - Math.round(B.top / 40)) || (A.left - B.left);
      }).forEach(function (el, i) { io.unobserve(el); el.style.setProperty("--d", Math.min(i, 9) * 75 + "ms"); show(el); });
    }, { threshold: 0, rootMargin: "0px 0px -7% 0px" });
    rv.forEach(function (el) { io.observe(el); });
  }

  /* ---------- one rAF loop: smoothed parallax + card tilt + cursor glow + dock magnify ---------- */
  var raf = 0, sy = scrollY;
  var wake = function () { if (!raf) raf = requestAnimationFrame(frame); };
  var px = [];
  [[".blob.b1", .1], [".blob.b2", -.07], [".mg .m1", -.14], [".hero .txt", -.05]].forEach(function (p) {
    var el = document.querySelector(p[0]); if (el) px.push({ el: el, f: p[1] });
  });
  var pic = document.querySelector(".hero .pic .in"); if (pic) px.push({ el: pic, f: .12, scale: true });
  var ST = new Map(), cur = null;
  var MAXR = { card: 9, pc: 6, "gal-item": 5 }, LIFT = { card: 9, pc: 8, "gal-item": 6 };
  function kind(el) { return el.classList.contains("card") ? "card" : el.classList.contains("pc") ? "pc" : "gal-item"; }
  function st(el) {
    var s = ST.get(el);
    if (!s) { var k = kind(el); s = { k: k, max: MAXR[k], lift: LIFT[k], rx: 0, ry: 0, ty: 0, sc: 1, mx: 0, my: 0, ix: 0, iy: 0, t: { rx: 0, ry: 0, ty: 0, sc: 1, mx: 0, my: 0, ix: 0, iy: 0 } }; ST.set(el, s); }
    return s;
  }
  function enter(el) { var s = st(el); s.t.ty = -s.lift; s.t.sc = 1.012; el.classList.add("hv"); wake(); }
  function leave(el) { var s = st(el); s.t.rx = s.t.ry = s.t.ix = s.t.iy = 0; s.t.ty = 0; s.t.sc = 1; wake(); }
  if (fine) {
    document.addEventListener("pointermove", function (e) {
      if (e.pointerType === "touch") return;
      var el = e.target.closest && e.target.closest(".card,.pc,.gal-item");
      if (el && !el.classList.contains("vis")) el = null;
      if (el !== cur) { if (cur) leave(cur); cur = el; if (el) enter(el); }
      if (!el) return;
      var s = st(el), r = el.getBoundingClientRect(), top2 = r.top - s.ty;
      var nx = clamp((e.clientX - r.left) / r.width, 0, 1), ny = clamp((e.clientY - top2) / r.height, 0, 1);
      s.t.ry = (nx - .5) * 2 * s.max; s.t.rx = (.5 - ny) * 2 * s.max;
      s.t.mx = e.clientX - r.left; s.t.my = e.clientY - top2;
      s.t.ix = (nx - .5) * 12; s.t.iy = (ny - .5) * 12;
      if (s.first !== 1) { s.mx = s.t.mx; s.my = s.t.my; s.first = 1; }
      wake();
    }, { passive: true });
    document.addEventListener("pointerleave", function () { if (cur) { leave(cur); cur = null; } });
  }
  var cg = null, cgx = 0, cgy = 0, cgtx = 0, cgty = 0;
  if (fine) {
    cg = document.createElement("div"); cg.className = "cg"; document.body.appendChild(cg);
    addEventListener("pointermove", function (e) { cgtx = e.clientX; cgty = e.clientY; cg.classList.add("on"); wake(); }, { passive: true });
    document.addEventListener("pointerleave", function () { cg.classList.remove("on"); });
  }
  var dk = document.querySelector(".dock"), di = [], pill = null;
  if (dk) {
    di = $$(".dock a,.dock button").map(function (el) { return { el: el, s: 1, t: 1 }; });
    pill = document.createElement("i"); pill.className = "dk-i"; dk.insertBefore(pill, dk.firstChild);
    if (fine) {
      dk.addEventListener("pointermove", function (e) {
        di.forEach(function (d) {
          var r = d.el.getBoundingClientRect(), c = r.left + r.width / 2, dist = e.clientX - c;
          d.t = 1 + .34 * Math.exp(-(dist * dist) / (2 * 46 * 46));
        });
        wake();
      }, { passive: true });
      dk.addEventListener("pointerleave", function () { di.forEach(function (d) { d.t = 1; }); wake(); });
    }
  }
  var pillInit = false, lockUntil = 0;
  function placePill() {
    if (!dk || !pill) return;
    var a = dk.querySelector("a.act");
    if (!a) { pill.style.opacity = "0"; return; }
    if (!pillInit) { pill.style.transition = "none"; }
    pill.style.opacity = "1"; pill.style.width = a.offsetWidth + "px"; pill.style.height = a.offsetHeight + "px";
    pill.style.transform = "translate(" + a.offsetLeft + "px," + a.offsetTop + "px)";
    if (!pillInit) { void pill.offsetWidth; pill.style.transition = ""; pillInit = true; }
  }
  var proj = document.getElementById("projects");
  function dockSpy() {
    if (!dk || !proj || !document.getElementById("about") || Date.now() < lockUntil) return;
    var on = proj.getBoundingClientRect().top < innerHeight * .55;
    var h = dk.querySelector('a[href="#home"]'), p = dk.querySelector('a[href="#projects"]');
    if (!h || !p) return;
    if (p.classList.contains("act") !== on) { p.classList.toggle("act", on); h.classList.toggle("act", !on); placePill(); }
  }
  addEventListener("resize", placePill);
  addEventListener("load", function () { placePill(); dockSpy(); });
  placePill(); dockSpy();
  if (dk) dk.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href="#home"],a[href="#projects"]'); if (!a || !proj) return;
    lockUntil = Date.now() + 1300; dk.querySelectorAll("a.act").forEach(function (x) { x.classList.remove("act"); }); a.classList.add("act"); placePill();
  });
  addEventListener("scroll", function () { dockSpy(); wake(); }, { passive: true });
  function frame() {
    raf = 0; var busy = false;
    if (px.length) {
      var t = scrollY; sy += (t - sy) * .1;
      if (Math.abs(t - sy) < .15) sy = t; else busy = true;
      px.forEach(function (p) {
        p.el.style.translate = "0 " + (sy * p.f).toFixed(1) + "px";
        if (p.scale) p.el.style.scale = (1 - Math.min(sy / 1800, .12)).toFixed(3);
      });
    }
    ST.forEach(function (s, el) {
      var T = s.t, k = .14;
      s.rx = lerp(s.rx, T.rx, k); s.ry = lerp(s.ry, T.ry, k); s.ty = lerp(s.ty, T.ty, .16); s.sc = lerp(s.sc, T.sc, .16);
      s.mx = lerp(s.mx, T.mx, .3); s.my = lerp(s.my, T.my, .3); s.ix = lerp(s.ix, T.ix, .12); s.iy = lerp(s.iy, T.iy, .12);
      var st_ = el.style;
      st_.setProperty("--rx", s.rx.toFixed(2) + "deg"); st_.setProperty("--ry", s.ry.toFixed(2) + "deg");
      st_.setProperty("--ty", s.ty.toFixed(2) + "px"); st_.setProperty("--sc", s.sc.toFixed(4));
      st_.setProperty("--mx", s.mx.toFixed(1) + "px"); st_.setProperty("--my", s.my.toFixed(1) + "px");
      st_.setProperty("--ix", s.ix.toFixed(2) + "px"); st_.setProperty("--iy", s.iy.toFixed(2) + "px");
      var settled = Math.abs(s.rx - T.rx) < .02 && Math.abs(s.ry - T.ry) < .02 && Math.abs(s.ty - T.ty) < .03 && Math.abs(s.sc - T.sc) < .0006 && Math.abs(s.ix - T.ix) < .03 && Math.abs(s.iy - T.iy) < .03;
      if (settled && el !== cur) { ST.delete(el); el.classList.remove("hv"); ["--rx", "--ry", "--ty", "--sc", "--ix", "--iy"].forEach(function (v) { st_.removeProperty(v); }); }
      else busy = true;
    });
    if (cg) {
      cgx = lerp(cgx, cgtx, .12); cgy = lerp(cgy, cgty, .12);
      cg.style.transform = "translate3d(" + (cgx - 230).toFixed(1) + "px," + (cgy - 230).toFixed(1) + "px,0)";
      if (Math.abs(cgx - cgtx) > .4 || Math.abs(cgy - cgty) > .4) busy = true;
    }
    di.forEach(function (d) {
      if (Math.abs(d.s - d.t) > .002) { d.s = lerp(d.s, d.t, .2); busy = true; } else d.s = d.t;
      d.el.style.setProperty("--s", d.s.toFixed(3)); d.el.style.setProperty("--dy", (-(d.s - 1) * 16).toFixed(2) + "px");
    });
    if (busy) raf = requestAnimationFrame(frame);
  }

  // Theme toggle (persisted) — Haider exact: circular View Transition reveal,
  // 700ms cubic-bezier(.22,1,.36,1) from the button, fallback .tt cross-fade 650ms
  var saved = null;
  try { saved = localStorage.getItem("kp-theme"); } catch (e) {}
  if (saved) document.documentElement.setAttribute("data-theme", saved);
  var tg = $("#themeBtn");
  if (tg) tg.addEventListener("click", function () {
    var next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    var apply = function () {
      document.documentElement.setAttribute("data-theme", next);
      try { localStorage.setItem("kp-theme", next); } catch (e) {}
    };
    tg.classList.remove("pop"); void tg.offsetWidth; tg.classList.add("pop");
    if (document.startViewTransition) {
      var r = tg.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
      var rad = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      document.documentElement.classList.add("vt");
      var tr = document.startViewTransition(apply);
      tr.ready.then(function () {
        document.documentElement.animate({ clipPath: ["circle(0px at " + x + "px " + y + "px)", "circle(" + rad + "px at " + x + "px " + y + "px)"] },
          { duration: 700, easing: "cubic-bezier(.22,1,.36,1)", pseudoElement: "::view-transition-new(root)" });
      }).catch(function () {});
      tr.finished.then(function () { document.documentElement.classList.remove("vt"); }, function () { document.documentElement.classList.remove("vt"); });
    } else {
      document.documentElement.classList.add("tt"); apply(); setTimeout(function () { document.documentElement.classList.remove("tt"); }, 650);
    }
  });

  // Gallery lightbox — tap a photo to open it bigger; ✕ / backdrop / Esc closes
  var galItems = $$(".gal-item");
  var lb = $("#lightbox"), lbImg = $("#lbImg"), lbCap = $("#lbCap"), lbIdx = 0;
  function lbShow(i) {
    if (!galItems.length || !lb) return;
    lbIdx = (i + galItems.length) % galItems.length;
    var img = galItems[lbIdx].querySelector("img");
    var cap = galItems[lbIdx].querySelector("figcaption b");
    lbImg.src = img.getAttribute("src");
    lbImg.alt = img.getAttribute("alt") || "";
    lbCap.textContent = cap ? cap.textContent : "";
    lb.classList.add("open");
    lb.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }
  function lbHide() {
    if (!lb) return;
    lb.classList.remove("open");
    lb.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }
  galItems.forEach(function (item, i) {
    item.addEventListener("click", function () { lbShow(i); });
  });
  var lbClose = $("#lbClose"), lbPrev = $("#lbPrev"), lbNext = $("#lbNext");
  if (lbClose) lbClose.addEventListener("click", lbHide);
  if (lbPrev) lbPrev.addEventListener("click", function (e) { e.stopPropagation(); lbShow(lbIdx - 1); });
  if (lbNext) lbNext.addEventListener("click", function (e) { e.stopPropagation(); lbShow(lbIdx + 1); });
  if (lb) lb.addEventListener("click", function (e) { if (e.target === lb) lbHide(); });
  document.addEventListener("keydown", function (e) {
    if (!lb || !lb.classList.contains("open")) return;
    if (e.key === "Escape") lbHide();
    if (e.key === "ArrowLeft") lbShow(lbIdx - 1);
    if (e.key === "ArrowRight") lbShow(lbIdx + 1);
  });

  // (Card mouse-glow + tilt are driven by the Haider rAF engine above — no separate handler.)
})();

// Code protection — deterrent only (client-side code can never be 100% uncopyable)
document.addEventListener("contextmenu", function (e) { e.preventDefault(); });
document.addEventListener("keydown", function (e) {
  if (e.key === "F12") { e.preventDefault(); return; }
  if ((e.ctrlKey || e.metaKey) && ["u", "s", "p"].indexOf(e.key.toLowerCase()) !== -1) { e.preventDefault(); return; }
  if ((e.ctrlKey || e.metaKey) && e.shiftKey && ["i", "j", "c"].indexOf(e.key.toLowerCase()) !== -1) { e.preventDefault(); }
});
document.addEventListener("dragstart", function (e) { if (e.target.tagName === "IMG") e.preventDefault(); });
