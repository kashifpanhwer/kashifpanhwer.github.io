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
    if (activeGenre !== "All" && activeGenre !== "Liked" && t.genre !== activeGenre && !(activeGenre==="Pop"&&t.genre==="Desi Pop")) return false;
    if (query && !(t.title+" "+t.genre).toLowerCase().includes(query)) return false;
    return true;
  });
}

function render(){
  const list = filtered();
  $("trackGrid").innerHTML = list.map(t=>cardHTML(t)).join("");
  $("topGrid").innerHTML = TRACKS.slice(0,3).map((t,i)=>cardHTML(t,i+1)).join("");
  $("trackCount").textContent = `(${list.length} of ${TRACKS.length})`;
  $("emptyMsg").hidden = list.length > 0;
}

function loadTrack(i, autoplay){
  current = (i + TRACKS.length) % TRACKS.length;
  const t = TRACKS[current];
  audio.src = t.file;
  $("pCover").src = t.cover;
  $("pTitle").textContent = t.title;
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
loadTrack(5, false);
