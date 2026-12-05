// Kashif Panhwer portfolio — behaviour (own implementation)
(function () {
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };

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

  // Header shrink + scroll progress + nav indicator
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
    var cur = links[0];
    ["home", "about", "skills", "projects", "gallery", "experience", "channels", "contact"].forEach(function (id, i) {
      var el = document.getElementById(id);
      if (el && el.getBoundingClientRect().top <= 120) cur = links[i] || cur;
    });
    links.forEach(function (a) { a.classList.remove("on"); });
    if (cur) { cur.classList.add("on"); moveInd(cur); }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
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

  // Scroll-reveal, Haider .rvx system (IntersectionObserver, staggered by --d)
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("vis"); io.unobserve(en.target); } });
  }, { threshold: 0.12 });
  $$(".rvx").forEach(function (el) { io.observe(el); });

  // Theme toggle (persisted)
  var saved = null;
  try { saved = localStorage.getItem("kp-theme"); } catch (e) {}
  if (saved) document.documentElement.setAttribute("data-theme", saved);
  $("#themeBtn").addEventListener("click", function () {
    var btn = $("#themeBtn"); btn.classList.remove("pop"); void btn.offsetWidth; btn.classList.add("pop");
    var next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try { localStorage.setItem("kp-theme", next); } catch (e) {}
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

  // Card mouse-glow, like the reference
  document.addEventListener("mousemove", function (e) {
    var c = e.target.closest && e.target.closest(".card,.pc");
    if (!c) return;
    var r = c.getBoundingClientRect();
    c.style.setProperty("--mx", ((e.clientX - r.left) / r.width * 100) + "%");
    c.style.setProperty("--my", ((e.clientY - r.top) / r.height * 100) + "%");
  });
})();

// Code protection — deterrent only (client-side code can never be 100% uncopyable)
document.addEventListener("contextmenu", function (e) { e.preventDefault(); });
document.addEventListener("keydown", function (e) {
  if (e.key === "F12") { e.preventDefault(); return; }
  if ((e.ctrlKey || e.metaKey) && ["u", "s", "p"].indexOf(e.key.toLowerCase()) !== -1) { e.preventDefault(); return; }
  if ((e.ctrlKey || e.metaKey) && e.shiftKey && ["i", "j", "c"].indexOf(e.key.toLowerCase()) !== -1) { e.preventDefault(); }
});
document.addEventListener("dragstart", function (e) { if (e.target.tagName === "IMG") e.preventDefault(); });
