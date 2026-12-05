// Kashif Panhwer portfolio — ORIGINAL motion system (not Haider's):
// slide-in reveal from alternating sides + blur, orb parallax, simple
// spotlight hover, dock active-dot, plain theme cross-fade.
(function () {
  document.documentElement.classList.add("js");
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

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

  // Orb parallax — orbs drift opposite to scroll, smoothed with rAF
  var px = [];
  [[".orb.o1", -.08], [".orb.o2", .06], [".hero .pic .in", .1]].forEach(function (p) {
    var el = document.querySelector(p[0]); if (el) px.push({ el: el, f: p[1] });
  });
  var raf = 0, sy = scrollY;
  function frame() {
    raf = 0; var busy = false, t = scrollY;
    sy += (t - sy) * .12;
    if (Math.abs(t - sy) < .15) sy = t; else busy = true;
    px.forEach(function (p) { p.el.style.translate = "0 " + (sy * p.f).toFixed(1) + "px"; });
    if (busy) raf = requestAnimationFrame(frame);
  }
  function wake() { if (!raf) raf = requestAnimationFrame(frame); }
  window.addEventListener("scroll", wake, { passive: true });

  /* ---------- scroll reveal — ORIGINAL: alternating side slide + blur ----------
     threshold 0, rootMargin -8%, stagger --d = min(i,9)*60ms, direction
     alternates left/right per element order */
  var rv = $$(".rvx");
  rv.forEach(function (el, i) {
    el.style.setProperty("--tx", (i % 2 === 0 ? -40 : 40) + "px");
  });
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
      }).forEach(function (el, i) { io.unobserve(el); el.style.setProperty("--d", Math.min(i, 9) * 60 + "ms"); show(el); });
    }, { threshold: 0, rootMargin: "0px 0px -8% 0px" });
    rv.forEach(function (el) { io.observe(el); });
  }

  /* ---------- dock: active-dot spy (no magnify, no sliding pill) ---------- */
  var dk = document.querySelector(".dock");
  var proj = document.getElementById("projects");
  function dockSpy() {
    if (!dk || !proj || !document.getElementById("about")) return;
    var on = proj.getBoundingClientRect().top < innerHeight * .55;
    var h = dk.querySelector('a[href="#home"]'), p = dk.querySelector('a[href="#projects"]');
    if (!h || !p) return;
    p.classList.toggle("act", on); h.classList.toggle("act", !on);
  }
  addEventListener("scroll", dockSpy, { passive: true });
  addEventListener("load", dockSpy);
  dockSpy();

  // Theme toggle (persisted) — original simple cross-fade + icon spin
  var saved = null;
  try { saved = localStorage.getItem("kp-theme"); } catch (e) {}
  if (saved) document.documentElement.setAttribute("data-theme", saved);
  var tg = $("#themeBtn");
  if (tg) tg.addEventListener("click", function () {
    var next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try { localStorage.setItem("kp-theme", next); } catch (e) {}
  });

  // Card spotlight follows the mouse (simple, no tilt)
  document.addEventListener("pointermove", function (e) {
    var c = e.target.closest && e.target.closest(".card,.pc,.gal-item");
    if (!c) return;
    var r = c.getBoundingClientRect();
    c.style.setProperty("--mx", (e.clientX - r.left).toFixed(1) + "px");
    c.style.setProperty("--my", (e.clientY - r.top).toFixed(1) + "px");
  }, { passive: true });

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

  // (Card spotlight is handled by the pointermove handler above.)
})();

// Code protection — deterrent only (client-side code can never be 100% uncopyable)
document.addEventListener("contextmenu", function (e) { e.preventDefault(); });
document.addEventListener("keydown", function (e) {
  if (e.key === "F12") { e.preventDefault(); return; }
  if ((e.ctrlKey || e.metaKey) && ["u", "s", "p"].indexOf(e.key.toLowerCase()) !== -1) { e.preventDefault(); return; }
  if ((e.ctrlKey || e.metaKey) && e.shiftKey && ["i", "j", "c"].indexOf(e.key.toLowerCase()) !== -1) { e.preventDefault(); }
});
document.addEventListener("dragstart", function (e) { if (e.target.tagName === "IMG") e.preventDefault(); });
