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

  // Languages + Tools grids (Kashif's real stack)
  // Languages — HTML, CSS and JavaScript each get their own drawn brand tile
  var langs = [
    ["HTML", "Markup", "&lt;/&gt;", "html"], ["CSS", "Styling", "#", "css"], ["JavaScript", "ES6+", "JS", "js"],
    ["TypeScript", "Typed JS", "TS", "ts"], ["React", "UI library", "R", ""], ["Next.js", "Full-stack", "N", ""],
    ["Node.js", "Backend", "N", ""], ["PHP", "Laravel", "P", ""], ["Python", "Automation", "Py", ""]
  ];
  var tools = [
    ["React", "Frontend", "R", ""], ["Next.js", "Framework", "N", ""], ["Three.js", "3D WebGL", "3D", ""],
    ["Tailwind CSS", "Styling", "T", ""], ["JavaScript", "ES6+ tooling", "JS", "js"], ["Node.js", "Backend", "N", ""],
    ["VS Code", "Editor", "V", ""], ["Laravel", "PHP backend", "L", ""], ["GitHub", "Code & Pages", "G", ""]
  ];
  function card(item) {
    var d = document.createElement("div");
    d.className = "card";
    d.innerHTML = '<span class="lg ' + (item[3] || "") + '">' + item[2] + '</span><b>' + item[0] + '</b><span class="tagline">' + item[1] + '</span>';
    return d;
  }
  langs.forEach(function (l) { $("#langGrid").appendChild(card(l)); });
  tools.forEach(function (t) { $("#toolGrid").appendChild(card(t)); });

  // Projects with category filter ("Pick a category")
  var projects = [
    { t: "K-Study Web", d: "Offline-first English learning & study app with Urdu support.", built: "Built: React PWA — works offline, tracks progress on-device.", tags: ["React", "PWA", "EdTech"], cat: "apps", url: "https://k-studyapp.vercel.app/", ini: "K" },
    { t: "Vantique Noire Perfumes", d: "Luxury fragrance e-commerce storefront with curated collections.", built: "Built: React storefront — Royal Oud, Ocean Breeze, Amber Touch, Midnight.", tags: ["React", "E-Commerce", "Luxury"], cat: "ecommerce", url: "https://vantique-noire-perfumes.vercel.app/", ini: "V" },
    { t: "Apna Kitchen", d: "Restaurant & cloud-kitchen app — menu, cart and live ordering.", built: "Built: full-stack food app — smart cart, table & delivery ordering.", tags: ["Full-Stack", "FoodTech"], cat: "apps", url: "https://bykashif.site", ini: "A" },
    { t: "Naxora Store", d: "High-precision luxury timepiece e-commerce experience.", built: "Built: luxury watch store — tactile product views, smooth checkout.", tags: ["E-Commerce", "Luxury UI"], cat: "ecommerce", url: "https://bykashif.site", ini: "N" },
    { t: "PK77JOB", d: "Job-discovery platform connecting talent with verified employers.", built: "Built: job portal — fast role filtering, clean applications.", tags: ["Full-Stack", "Search"], cat: "web", url: "https://bykashif.site", ini: "P" },
    { t: "Scam Detector App", d: "Android app that scores any message — OTP, urgency, fake links — as SCAM, SUSPICIOUS or SAFE, fully offline.", built: "Built: Android APK (Kotlin) — offline scam engine, Safe Word, NCCIA 1799 reporting.", tags: ["Android", "Kotlin", "Cyber Safety"], cat: "apps", url: "https://bykashif.site", ini: "S" }
  ];
  var grid = $("#projGrid");
  function render(filter) {
    grid.innerHTML = "";
    projects.filter(function (p) { return filter === "all" || p.cat === filter; }).forEach(function (p) {
      var a = document.createElement("a");
      a.className = "pc"; a.href = p.url; a.target = "_blank"; a.rel = "noopener";
      a.innerHTML = '<div class="th"><span class="th-t">' + p.ini + '</span></div><div class="bd"><h3>' + p.t + '</h3><p>' + p.d + '</p><p class="built">' + (p.built || "") + '</p><div class="tags">' +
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
    var link = "https://whatsapp.com/channel/0029VbDyCO1IiRozzoSWL410";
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
    bar.classList.toggle("z", y < 8);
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

  // Card mouse-glow, like the reference
  document.addEventListener("mousemove", function (e) {
    var c = e.target.closest && e.target.closest(".card,.pc");
    if (!c) return;
    var r = c.getBoundingClientRect();
    c.style.setProperty("--mx", ((e.clientX - r.left) / r.width * 100) + "%");
    c.style.setProperty("--my", ((e.clientY - r.top) / r.height * 100) + "%");
  });
})();
