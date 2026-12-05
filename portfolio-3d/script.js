// Kashif Panhwer — 3D Portfolio (white theme), classic script.
// Three.js hero scene lives in scene3d.js (ES module, WebGL with fallback).
(function () {
  "use strict";
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  /* ---------- header: scroll state + progress bar ---------- */
  var top = $("#top"), bar = $("#bar");
  function onScroll() {
    var y = window.scrollY || 0;
    top.classList.toggle("scrolled", y > 8);
    var h = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = (h > 0 ? (y / h) * 100 : 0) + "%";
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- mobile menu ---------- */
  var menuBtn = $("#menuBtn"), links = $("#links");
  menuBtn.addEventListener("click", function () {
    var open = links.classList.toggle("open");
    menuBtn.classList.toggle("open", open);
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
  });
  $$("#links a").forEach(function (a) {
    a.addEventListener("click", function () {
      links.classList.remove("open");
      menuBtn.classList.remove("open");
      menuBtn.setAttribute("aria-expanded", "false");
    });
  });

  /* ---------- scroll-spy ---------- */
  var spySections = ["home", "about", "skills", "projects", "gallery", "contact"];
  function spy() {
    var pos = (window.scrollY || 0) + 140, current = "home";
    spySections.forEach(function (id) {
      var el = document.getElementById(id);
      if (el && el.offsetTop <= pos) current = id;
    });
    $$("#links a").forEach(function (a) {
      a.classList.toggle("on", a.getAttribute("href") === "#" + current);
    });
  }
  window.addEventListener("scroll", spy, { passive: true });
  spy();

  /* ---------- typing roles ---------- */
  var roles = ["Full-Stack Web Developer", "Cyber Security Specialist", "Three.js 3D Engineer", "App & E-Commerce Developer"];
  var roleEl = $("#role"), ri = 0, ci = 0, del = false;
  function tick() {
    var word = roles[ri];
    roleEl.textContent = word.slice(0, ci);
    if (!del) { ci++; if (ci > word.length) { del = true; return setTimeout(tick, 1500); } }
    else { ci--; if (ci === 0) { del = false; ri = (ri + 1) % roles.length; } }
    setTimeout(tick, del ? 40 : 90);
  }
  tick();

  /* ---------- scroll reveal (fade + gentle rise only) ---------- */
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
  $$(".reveal").forEach(function (el) { io.observe(el); });

  /* ---------- animated counters ---------- */
  var cio = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      cio.unobserve(e.target);
      var el = e.target, to = parseInt(el.getAttribute("data-to"), 10), t0 = null;
      function step(ts) {
        if (!t0) t0 = ts;
        var p = Math.min((ts - t0) / 1400, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(to * eased).toLocaleString("en-US");
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }, { threshold: 0.5 });
  $$(".count").forEach(function (el) { cio.observe(el); });

  /* ---------- skills (real Devicon logos, local files) ---------- */
  var langs = [
    ["HTML", "Markup", "html5-original.svg"], ["CSS", "Styling", "css3-original.svg"],
    ["JavaScript", "ES6+", "javascript-original.svg"], ["TypeScript", "Typed JS", "typescript-original.svg"],
    ["React", "UI library", "react-original.svg"], ["Next.js", "Full-stack", "nextjs-original.svg"],
    ["Node.js", "Backend", "nodejs-original.svg"], ["PHP", "Laravel", "php-original.svg"],
    ["Python", "Automation", "python-original.svg"]
  ];
  var tools = [
    ["React", "Frontend", "react-original.svg"], ["Next.js", "Framework", "nextjs-original.svg"],
    ["Three.js", "3D WebGL", "threejs-original.svg"], ["Tailwind CSS", "Styling", "tailwindcss-original.svg"],
    ["JavaScript", "ES6+ tooling", "javascript-original.svg"], ["Node.js", "Backend", "nodejs-original.svg"],
    ["VS Code", "Editor", "vscode-original.svg"], ["Laravel", "PHP backend", "laravel-original.svg"],
    ["Git", "Version control", "git-original.svg"]
  ];
  function skillCard(item) {
    var d = document.createElement("div");
    d.className = "skill";
    d.setAttribute("data-tilt", "");
    d.innerHTML = '<span class="lg"><img src="images/logos/' + item[2] + '" alt="' + item[0] + ' logo" loading="lazy"></span><b>' + item[0] + '</b><span class="tagline">' + item[1] + '</span>';
    return d;
  }
  langs.forEach(function (l) { $("#langGrid").appendChild(skillCard(l)); });
  tools.forEach(function (t) { $("#toolGrid").appendChild(skillCard(t)); });

  /* ---------- projects (REAL only, no live links on cards) ---------- */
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
    projGrid.innerHTML = "";
    projects.forEach(function (pr) {
      if (filter && filter !== "all" && pr.cat !== filter) return;
      var d = document.createElement("article");
      d.className = "pcard";
      d.setAttribute("data-tilt", "");
      d.innerHTML =
        '<div class="pth ' + pr.fit + '"><img src="' + pr.img + '" alt="' + pr.name + ' preview" loading="lazy"></div>' +
        '<div class="bd"><h3>' + pr.name + '</h3><p class="built">' + pr.built + '</p>' +
        '<div class="tags">' + pr.tags.map(function (t) { return "<span>" + t + "</span>"; }).join("") + "</div></div>";
      projGrid.appendChild(d);
    });
    bindTilt(projGrid);
  }
  renderProjects("all");
  $$("#projFilters .fbtn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      $$("#projFilters .fbtn").forEach(function (b) { b.classList.remove("on"); });
      btn.classList.add("on");
      renderProjects(btn.getAttribute("data-f"));
    });
  });

  /* ---------- 3D tilt on cards (mouse) ---------- */
  function bindTilt(root) {
    (root || document).querySelectorAll("[data-tilt]").forEach(function (card) {
      if (card._tiltBound) return;
      card._tiltBound = true;
      var inner = card.querySelector(".tilt-inner") || card;
      card.addEventListener("mousemove", function (e) {
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        inner.style.transform = "rotateY(" + (x * 10).toFixed(2) + "deg) rotateX(" + (-y * 10).toFixed(2) + "deg) translateZ(8px)";
      });
      card.addEventListener("mouseleave", function () {
        inner.style.transform = "";
      });
    });
  }
  bindTilt(document);

  /* ---------- hero photo tilt (stronger, follows cursor) ---------- */
  var heroTilt = $("#heroTilt");
  if (heroTilt) {
    var heroInner = heroTilt.querySelector(".tilt-inner");
    heroTilt.addEventListener("mousemove", function (e) {
      var r = heroTilt.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5;
      var y = (e.clientY - r.top) / r.height - 0.5;
      heroInner.style.transform = "rotateY(" + (x * 14).toFixed(2) + "deg) rotateX(" + (-y * 12).toFixed(2) + "deg)";
    });
    heroTilt.addEventListener("mouseleave", function () { heroInner.style.transform = ""; });
  }

  /* ---------- gallery lightbox ---------- */
  var items = $$(".gal-item");
  var lb = $("#lightbox"), lbImg = $("#lbImg"), lbCap = $("#lbCap"), idx = 0;
  function showLb(i) {
    idx = (i + items.length) % items.length;
    lbImg.src = items[idx].getAttribute("data-full");
    lbImg.alt = items[idx].getAttribute("data-cap");
    lbCap.textContent = items[idx].getAttribute("data-cap");
    lb.classList.add("open");
    lb.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }
  function closeLb() {
    lb.classList.remove("open");
    lb.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }
  items.forEach(function (it, i) {
    it.addEventListener("click", function () { showLb(i); });
    it.setAttribute("tabindex", "0");
    it.addEventListener("keydown", function (e) { if (e.key === "Enter") showLb(i); });
  });
  $("#lbClose").addEventListener("click", closeLb);
  $("#lbPrev").addEventListener("click", function (e) { e.stopPropagation(); showLb(idx - 1); });
  $("#lbNext").addEventListener("click", function (e) { e.stopPropagation(); showLb(idx + 1); });
  lb.addEventListener("click", function (e) { if (e.target === lb) closeLb(); });
  document.addEventListener("keydown", function (e) {
    if (!lb.classList.contains("open")) return;
    if (e.key === "Escape") closeLb();
    if (e.key === "ArrowLeft") showLb(idx - 1);
    if (e.key === "ArrowRight") showLb(idx + 1);
  });

  /* ---------- contact form (front-end validation only) ---------- */
  var form = $("#contactForm");
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var ok = true;
    var name = $("#fName").value.trim(), email = $("#fEmail").value.trim(), msg = $("#fMsg").value.trim();
    $("#eName").textContent = "";
    $("#eEmail").textContent = "";
    $("#eMsg").textContent = "";
    $("#formOk").textContent = "";
    if (name.length < 2) { $("#eName").textContent = "Please enter your name."; ok = false; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { $("#eEmail").textContent = "Please enter a valid email address."; ok = false; }
    if (msg.length < 10) { $("#eMsg").textContent = "Please write a message (at least 10 characters)."; ok = false; }
    if (!ok) return;
    $("#formOk").textContent = "Thanks " + name.split(" ")[0] + "! Your message is ready — tap WhatsApp to send it to me instantly.";
    form.reset();
  });
})();
