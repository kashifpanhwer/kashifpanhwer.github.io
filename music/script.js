// KASHIF BEATS — player + filters
const TRACKS = [
  {id:"midnight-drive", title:"Midnight Drive", genre:"Synthwave", bpm:100, dur:"0:54", file:"tracks/midnight-drive.mp3", cover:"covers/midnight-drive.webp", key:"A minor"},
  {id:"desi-vibes", title:"Desi Vibes", genre:"Desi Pop", bpm:110, dur:"0:53", file:"tracks/desi-vibes.mp3", cover:"covers/desi-vibes.webp", key:"A minor"},
  {id:"lofi-rain", title:"Lo-Fi Rain", genre:"Lo-Fi", bpm:72, dur:"0:54", file:"tracks/lofi-rain.mp3", cover:"covers/lofi-rain.webp", key:"C major"},
  {id:"trap-nights", title:"Trap Nights", genre:"Trap", bpm:140, dur:"0:52", file:"tracks/trap-nights.mp3", cover:"covers/trap-nights.webp", key:"A minor"},
  {id:"sunrise-pop", title:"Sunrise Pop", genre:"Pop", bpm:122, dur:"0:52", file:"tracks/sunrise-pop.mp3", cover:"covers/sunrise-pop.webp", key:"C major"},
  {id:"cyber-pulse", title:"Cyber Pulse", genre:"Electronic", bpm:128, dur:"0:54", file:"tracks/cyber-pulse.mp3", cover:"covers/cyber-pulse.webp", key:"A minor"},
  {id:"acoustic-dawn", title:"Acoustic Dawn", genre:"Acoustic", bpm:90, dur:"0:54", file:"tracks/acoustic-dawn.mp3", cover:"covers/acoustic-dawn.webp", key:"D major"},
  {id:"party-mode", title:"Party Mode", genre:"Dance", bpm:126, dur:"0:52", file:"tracks/party-mode.mp3", cover:"covers/party-mode.webp", key:"A minor"},
  {id:"dil-diwana", title:"Dil Diwana", urdu:"دل دیوانہ", genre:"Urdu Pop", bpm:95, dur:"0:54", file:"tracks/dil-diwana.mp3", cover:"covers/dil-diwana.webp", key:"A minor"},
  {id:"chandni-raatein", title:"Chandni Raatein", urdu:"چاندنی راتیں", genre:"Urdu Ghazal", bpm:80, dur:"0:52", file:"tracks/chandni-raatein.mp3", cover:"covers/chandni-raatein.webp", key:"D minor"},
  {id:"dhol-bajay", title:"Dhol Bajay", urdu:"ڈھول بجے", genre:"Urdu Bhangra", bpm:130, dur:"0:53", file:"tracks/dhol-bajay.mp3", cover:"covers/dhol-bajay.webp", key:"A minor"},
  {id:"sufi-raasta", title:"Sufi Raasta", urdu:"صوفی راستہ", genre:"Urdu Sufi", bpm:100, dur:"0:54", file:"tracks/sufi-raasta.mp3", cover:"covers/sufi-raasta.webp", key:"A minor"},
  {id:"yaadein", title:"Yaadein", urdu:"یادیں", genre:"Urdu Lo-Fi", bpm:70, dur:"0:56", file:"tracks/yaadein.mp3", cover:"covers/yaadein.webp", key:"C major"},
  {id:"pakistani-groove", title:"Pakistani Groove", urdu:"پاکستانی گروو", genre:"Urdu Hip-Hop", bpm:140, dur:"0:52", file:"tracks/pakistani-groove.mp3", cover:"covers/pakistani-groove.webp", key:"A minor"},
  {id:"mehfil", title:"Mehfil", urdu:"محفل", genre:"Urdu Classical", bpm:90, dur:"0:54", file:"tracks/mehfil.mp3", cover:"covers/mehfil.webp", key:"D major"},
  {id:"junoon", title:"Junoon", urdu:"جنون", genre:"Urdu Rock", bpm:120, dur:"0:53", file:"tracks/junoon.mp3", cover:"covers/junoon.webp", key:"A minor"},
];

// Famous Pakistani hits — official YouTube videos ONLY (play-only embeds, no downloads).
// Every video ID below was verified via web search / YouTube page check on 2026-12-05.
// No MP3s are hosted for these songs; they play through YouTube's own official player.
const HITS = [
  {id:"tajdar-e-haram", title:"Tajdar-e-Haram", artist:"Atif Aslam", source:"Coke Studio Season 8", vid:"a18py61_F_w"},
  {id:"afreen-afreen", title:"Afreen Afreen", artist:"Rahat Fateh Ali Khan & Momina Mustehsan", source:"Coke Studio Season 9", vid:"kw4tT7SCmaY"},
  {id:"pasoori", title:"Pasoori", artist:"Ali Sethi x Shae Gill", source:"Coke Studio Season 14", vid:"5Eqb_-j3FDA"},
  {id:"kahani-suno-2", title:"Kahani Suno 2.0", artist:"Kaifi Khalil", source:"Official Music Video", vid:"_XBVWlI8TsQ"},
  {id:"tu-jhoom", title:"Tu Jhoom", artist:"Abida Parveen x Naseebo Lal", source:"Coke Studio Season 14", vid:"7D4vNcK6D38"},
  {id:"bol-hu", title:"Bol Hu", artist:"Soch ft. Hadiya Hashmi", source:"NESCAFÉ Basement Season 5", vid:"KmErtNSs5ak"},
  {id:"baarishein", title:"Baarishein", artist:"Atif Aslam", source:"T-Series", vid:"P0NfnFYpENo"},
  {id:"aadat", title:"Aadat", artist:"Jal — Farhan Saeed, Goher Mumtaz", source:"Jal", vid:"8YjQU3PUmcY"},
  {id:"kana-yaari", title:"Kana Yaari", artist:"Kaifi Khalil x Eva B x Abdul Wahab Bugti", source:"Coke Studio Season 14", vid:"zQDAi8tI-cU"},
  {id:"zaroori-tha", title:"Zaroori Tha", artist:"Rahat Fateh Ali Khan", source:"Universal Music India", vid:"6-n_szx2XRE"},
];

const audio = document.getElementById("audio");
const $ = (id) => document.getElementById(id);
let current = 5; // Cyber Pulse (featured)
let isPlaying = false, shuffle = false, repeat = false;
let activeGenre = "All", query = "";
let likes = JSON.parse(localStorage.getItem("kb_likes") || "[]");

const fmt = (s) => { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s/60) + ":" + String(s%60).padStart(2,"0"); };

function cardHTML(t, rank){
  const liked = likes.includes(t.id) ? " liked" : "";
  const heart = likes.includes(t.id) ? "♥" : "♡";
  return `<article class="card${current===TRACKS.indexOf(t)?" playing":""}" data-id="${t.id}">
    <div class="cover-wrap">
      ${rank?`<span class="rank">#${rank}</span>`:""}
      <img src="${t.cover}" alt="${t.title} cover" loading="lazy">
      <button class="play-ov" data-play="${t.id}" aria-label="Play ${t.title}"><span>▶</span></button>
    </div>
    <div class="card-body">
      <h3>${t.title}</h3>
      ${t.urdu?`<p class="urdu-title" lang="ur">${t.urdu}</p>`:""}
      <p class="genre">${t.genre} · ${t.key}</p>
      <p class="meta">${t.bpm} BPM · ${t.dur} · Free</p>
      <div class="card-actions">
        <a class="btn-dl" href="${t.file}" download="${t.title} - Kashif Beats.mp3">⬇ Download</a>
        <button class="btn-like${liked}" data-like="${t.id}" aria-label="Like ${t.title}">${heart}</button>
      </div>
    </div>
  </article>`;
}

function filtered(){
  return TRACKS.filter(t => {
    if (activeGenre === "Liked" && !likes.includes(t.id)) return false;
    if (activeGenre === "Urdu" && !t.genre.startsWith("Urdu")) return false;
    if (activeGenre !== "All" && activeGenre !== "Liked" && activeGenre !== "Urdu" && t.genre !== activeGenre && !(activeGenre==="Pop"&&t.genre==="Desi Pop")) return false;
    if (query && !(t.title+" "+(t.urdu||"")+" "+t.genre).toLowerCase().includes(query)) return false;
    return true;
  });
}

function render(){
  const list = filtered();
  $("trackGrid").innerHTML = list.map(t=>cardHTML(t)).join("");
  $("topGrid").innerHTML = TRACKS.slice(0,3).map((t,i)=>cardHTML(t,i+1)).join("");
  const urduGrid = $("urduGrid");
  if (urduGrid) urduGrid.innerHTML = TRACKS.filter(t=>t.genre.startsWith("Urdu")).map(t=>cardHTML(t)).join("");
  $("trackCount").textContent = `(${list.length} of ${TRACKS.length})`;
  $("emptyMsg").hidden = list.length > 0;
}

const hitEmbed = (vid, autoplay) => `https://www.youtube-nocookie.com/embed/${vid}?rel=0${autoplay ? "&autoplay=1" : ""}`;
let currentHit = 2; // Pasoori (default loaded in the embed player)

function renderHits(){
  const list = $("hitsList");
  if (!list) return;
  list.innerHTML = HITS.map((h,i)=>`<div class="hit-row${i===currentHit?" active":""}" data-hit="${i}">
    <span class="hit-num">${i+1}</span>
    <img class="hit-thumb" src="https://i.ytimg.com/vi/${h.vid}/mqdefault.jpg" alt="${h.title} thumbnail" loading="lazy">
    <div class="hit-info">
      <b>${h.title}</b>
      <span>${h.artist} · ${h.source}</span>
    </div>
    <span class="hit-badge">▶ Official video · Play only</span>
    <button class="hit-play" data-hit="${i}" aria-label="Play ${h.title}">${i===currentHit?"⏸":"▶"}</button>
  </div>`).join("");
}

function playHit(i){
  currentHit = (i + HITS.length) % HITS.length;
  const h = HITS[currentHit];
  audio.pause(); // stop any local track playing in the sticky player
  $("hitFrame").src = hitEmbed(h.vid, true);
  $("hitNow").innerHTML = `<b>▶ Now Playing:</b> ${h.title} — ${h.artist} · ${h.source}`;
  renderHits();
  document.getElementById("pakistani-hits").scrollIntoView({behavior:"smooth", block:"start"});
}

function loadTrack(i, autoplay){
  current = (i + TRACKS.length) % TRACKS.length;
  const t = TRACKS[current];
  audio.src = t.file;
  const hf = $("hitFrame"); if (hf) hf.src = hitEmbed(HITS[currentHit].vid, false); // stop any YouTube hit playing
  $("pCover").src = t.cover;
  $("pTitle").textContent = t.urdu ? `${t.title} · ${t.urdu}` : t.title;
  $("pMeta").textContent = `${t.genre} · ${t.bpm} BPM`;
  $("pDownload").href = t.file;
  $("pDownload").setAttribute("download", `${t.title} - Kashif Beats.mp3`);
  render();
  if (autoplay) audio.play().catch(()=>{});
}

function setPlayIcon(){
  $("pPlay").textContent = isPlaying ? "⏸" : "▶";
  document.querySelectorAll(".play-ov span").forEach(()=>{});
}

function togglePlay(){
  if (!audio.src) { loadTrack(current, true); return; }
  if (audio.paused) audio.play(); else audio.pause();
}

function nextTrack(){
  if (shuffle) { let n; do { n = Math.floor(Math.random()*TRACKS.length); } while (n===current && TRACKS.length>1); loadTrack(n, true); }
  else loadTrack(current+1, true);
}
function prevTrack(){ loadTrack(current-1, true); }

audio.addEventListener("play", ()=>{ isPlaying=true; setPlayIcon(); });
audio.addEventListener("pause", ()=>{ isPlaying=false; setPlayIcon(); });
audio.addEventListener("ended", ()=>{ if (repeat) { audio.currentTime=0; audio.play(); } else nextTrack(); });
audio.addEventListener("timeupdate", ()=>{
  if (audio.duration) $("pSeek").value = (audio.currentTime/audio.duration)*100;
  $("pCur").textContent = fmt(audio.currentTime);
});
audio.addEventListener("loadedmetadata", ()=>{ $("pDur").textContent = fmt(audio.duration); });

$("pPlay").addEventListener("click", togglePlay);
$("pNext").addEventListener("click", nextTrack);
$("pPrev").addEventListener("click", prevTrack);
$("pShuffle").addEventListener("click", (e)=>{ shuffle=!shuffle; e.currentTarget.classList.toggle("on", shuffle); });
$("pRepeat").addEventListener("click", (e)=>{ repeat=!repeat; e.currentTarget.classList.toggle("on", repeat); });
$("pSeek").addEventListener("input", (e)=>{ if (audio.duration) audio.currentTime = (e.target.value/100)*audio.duration; });
$("pVol").addEventListener("input", (e)=>{ audio.volume = e.target.value/100; });
audio.volume = 0.8;

$("heroPlay").addEventListener("click", ()=>{ loadTrack(5, true); });
$("featuredPlay").addEventListener("click", ()=>{ loadTrack(5, true); });

document.addEventListener("click", (e)=>{
  const hitBtn = e.target.closest("[data-hit]");
  if (hitBtn) { playHit(+hitBtn.dataset.hit); return; }
  const playBtn = e.target.closest("[data-play]");
  if (playBtn) { const i = TRACKS.findIndex(t=>t.id===playBtn.dataset.play); if (i===current && !audio.paused) audio.pause(); else loadTrack(i, true); return; }
  const likeBtn = e.target.closest("[data-like]");
  if (likeBtn) {
    const id = likeBtn.dataset.like;
    likes = likes.includes(id) ? likes.filter(x=>x!==id) : [...likes, id];
    localStorage.setItem("kb_likes", JSON.stringify(likes));
    render();
  }
});

$("searchInput").addEventListener("input", (e)=>{ query = e.target.value.trim().toLowerCase(); render(); });
$("genreChips").addEventListener("click", (e)=>{
  const chip = e.target.closest(".chip"); if (!chip) return;
  document.querySelectorAll(".chip").forEach(c=>c.classList.remove("active"));
  chip.classList.add("active");
  activeGenre = chip.dataset.genre;
  render();
});

$("menuBtn").addEventListener("click", ()=>{ $("mainNav").classList.toggle("open"); });
document.querySelectorAll(".main-nav a").forEach(a=>a.addEventListener("click", ()=>$("mainNav").classList.remove("open")));

render();
renderHits();
loadTrack(5, false);
