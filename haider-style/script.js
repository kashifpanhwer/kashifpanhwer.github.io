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
    if (!del) { ci++; if (ci > word.length) { del = true; return setTimeout(tick, 1600); } }
    else { ci--; if (ci === 0) { del = false; ri = (ri + 1) % roles.length; } }
    setTimeout(tick, del ? 40 : 70);
  }
  tick();

  // Languages + Tools grids (Kashif's real stack)
  var langs = [
    ["HTML", "Markup"], ["CSS", "Styling"], ["JavaScript", "ES6+"],
    ["TypeScript", "Typed JS"], ["React", "UI library"], ["Next.js", "Full-stack"],
    ["Node.js", "Backend"], ["PHP", "Laravel"], ["Python", "Automation"]
  ];
  var tools = [
    ["React", "Frontend"], ["Next.js", "Framework"], ["Three.js", "3D WebGL"],
    ["VS Code", "Editor"], ["Laravel", "PHP backend"], ["GitHub", "Code & Pages"]
  ];
  function card(item) {
    var d = document.createElement("div");
    d.className = "card";
    d.innerHTML = '<span class="lg">' + item[0].charAt(0) + '</span><b>' + item[0] + '</b><span class="tagline">' + item[1] + '</span>';
    return d;
  }
  langs.forEach(function (l) { $("#langGrid").appendChild(card(l)); });
  tools.forEach(function (t) { $("#toolGrid").appendChild(card(t)); });

  // Projects with category filter ("Pick a category")
  var projects = [
    { t: "K-Study Web", d: "Offline-first English learning & study app with Urdu support.", tags: ["React", "PWA", "EdTech"], cat: "apps", url: "https://k-studyapp.vercel.app/", ini: "K" },
    { t: "Vantique Noire Perfumes", d: "Luxury fragrance e-commerce storefront with curated collections.", tags: ["React", "E-Commerce", "Luxury"], cat: "ecommerce", url: "https://vantique-noire-perfumes.vercel.app/", ini: "V" },
    { t: "Apna Kitchen", d: "Restaurant & cloud-kitchen app — menu, cart and live ordering.", tags: ["Full-Stack", "FoodTech"], cat: "apps", url: "https://bykashif.site", ini: "A" },
    { t: "Naxora Store", d: "High-precision luxury timepiece e-commerce experience.", tags: ["E-Commerce", "Luxury UI"], cat: "ecommerce", url: "https://bykashif.site", ini: "N" },
    { t: "PK77JOB", d: "Job-discovery platform connecting talent with verified employers.", tags: ["Full-Stack", "Search"], cat: "web", url: "https://bykashif.site", ini: "P" },
    { t: "Kashif Official Portfolio", d: "Interactive engineering portfolio — posters, 3D hub and project planner.", tags: ["Next.js", "Three.js"], cat: "web", url: "https://kashif.zone.id/", ini: "K" }
  ];
  var grid = $("#projGrid");
  function render(filter) {
    grid.innerHTML = "";
    projects.filter(function (p) { return filter === "all" || p.cat === filter; }).forEach(function (p) {
      var a = document.createElement("a");
      a.className = "pc"; a.href = p.url; a.target = "_blank"; a.rel = "noopener";
      a.innerHTML = '<div class="th"><span class="th-t">' + p.ini + '</span></div><div class="bd"><h3>' + p.t + '</h3><p>' + p.d + '</p><div class="tags">' +
        p.tags.map(function (t) { return "<span>" + t + "</span>"; }).join("") +
        '</div><span class="open">Open live site &rarr;</span></div>';
      grid.appendChild(a);
    });
  }
  render("all");
  $$("#filters .fbtn").forEach(function (b) {
    b.addEventListener("click", function () {
      $$("#filters .fbtn").forEach(function (x) { x.classList.remove("on"); });
      b.classList.add("on");
      render(b.getAttribute("data-f"));
    });
  });

  // Copy WhatsApp link
  var copyBtn = $("#copyLink");
  if (copyBtn) copyBtn.addEventListener("click", function () {
    var link = "https://wa.me/923162563671";
    function done() { $("#copied").style.display = "block"; setTimeout(function () { $("#copied").style.display = "none"; }, 2000); }
    if (navigator.clipboard) navigator.clipboard.writeText(link).then(done, done); else done();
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
    var h = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = (h > 0 ? (y / h) * 100 : 0) + "%";
    var cur = links[0];
    ["home", "about", "skills", "experience", "channels", "projects", "contact"].forEach(function (id, i) {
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

  // Theme toggle (persisted)
  var saved = null;
  try { saved = localStorage.getItem("kp-theme"); } catch (e) {}
  if (saved) document.documentElement.setAttribute("data-theme", saved);
  $("#themeBtn").addEventListener("click", function () {
    var next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try { localStorage.setItem("kp-theme", next); } catch (e) {}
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
