/* Toolora — all tools run in the browser, no signup, no upload. */
const TOOLS=[
{id:'pdf-compressor',name:'PDF Compressor',desc:'Reduce PDF Size',cat:'PDF',icon:'📄',color:'#dc2626'},
{id:'image-compressor',name:'Image Compressor',desc:'Compress Images',cat:'Image',icon:'🖼️',color:'#7c3aed'},
{id:'qr-generator',name:'QR Code Generator',desc:'Create QR Codes',cat:'Generator',icon:'🔳',color:'#2563eb'},
{id:'image-resizer',name:'Image Resizer',desc:'Resize Images',cat:'Image',icon:'↔️',color:'#16a34a'},
{id:'jpg-to-pdf',name:'JPG to PDF',desc:'Convert to PDF',cat:'PDF',icon:'📕',color:'#ea580c'},
{id:'age-calculator',name:'Age Calculator',desc:'Calculate Age',cat:'Calculator',icon:'🎂',color:'#2563eb'},
{id:'fancy-text',name:'Fancy Text Generator',desc:'Stylish Text Ideas',cat:'Text',icon:'Aa',color:'#16a34a'},
{id:'word-counter',name:'Word Counter',desc:'Count Words',cat:'Text',icon:'📝',color:'#7c3aed'},
{id:'json-formatter',name:'JSON Formatter',desc:'Format JSON',cat:'Text',icon:'{ }',color:'#0e7490'},
{id:'whatsapp-link',name:'WhatsApp Link',desc:'Generate Link',cat:'Generator',icon:'💬',color:'#16a34a'},
{id:'password-generator',name:'Password Generator',desc:'Strong passwords',cat:'Generator',icon:'🔑',color:'#b45309'},
{id:'percentage',name:'Percentage Calculator',desc:'Percent of a number',cat:'Calculator',icon:'%',color:'#0891b2'},
{id:'bmi',name:'BMI Calculator',desc:'Body Mass Index',cat:'Calculator',icon:'⚖️',color:'#db2777'},
{id:'unit-converter',name:'Unit Converter',desc:'Length converter',cat:'Calculator',icon:'📏',color:'#4d7c0f'},
{id:'case-converter',name:'Text Case Converter',desc:'UPPER / lower / Title',cat:'Text',icon:'aA',color:'#6d28d9'},
{id:'base64',name:'Base64 Encoder',desc:'Encode & decode',cat:'Text',icon:'🔣',color:'#0f766e'},
{id:'morse',name:'Morse Code',desc:'Text to Morse',cat:'Text',icon:'•••',color:'#334155'},
{id:'stopwatch',name:'Stopwatch',desc:'Start / stop / reset',cat:'Calculator',icon:'⏱️',color:'#c2410c'},
{id:'tip',name:'Tip Calculator',desc:'Bill + tip split',cat:'Calculator',icon:'💵',color:'#15803d'},
{id:'emi',name:'EMI Calculator',desc:'Loan EMI',cat:'Calculator',icon:'🏦',color:'#1d4ed8'},
];
let activeCat='All';
const grid=document.getElementById('grid'), allGrid=document.getElementById('allGrid');
const searchInput=document.getElementById('searchInput');
/* NOTE: toolBody is recreated every time a tool opens, so always look it up fresh. */
const B=()=>document.getElementById('toolBody');
const $=(sel,root)=> (root||document).querySelector(sel);

function card(t,i){return `<div class="card" role="button" tabindex="0" data-tool="${t.id}" style="animation-delay:${(i%10)*40}ms"><div class="ticon" style="background:${t.color}">${t.icon}</div><div><b>${t.name}</b><span>${t.desc}</span></div><div class="arrow">→</div></div>`}
function render(){
 const q=(searchInput.value||'').toLowerCase().trim();
 const f=TOOLS.filter(t=>(activeCat==='All'||t.cat===activeCat)&&(t.name+' '+t.desc+' '+t.cat).toLowerCase().includes(q));
 grid.innerHTML=f.slice(0,10).map(card).join('')||'<div class="empty">No tool found — try another search.</div>';
 allGrid.innerHTML=f.map(card).join('')||'<div class="empty">No tool found.</div>';
 document.querySelectorAll('.chip[data-cat]').forEach(c=>c.classList.toggle('on',c.dataset.cat===activeCat));
}
function bindCards(){
 document.querySelectorAll('.card[data-tool]').forEach(c=>{
  c.onclick=()=>openTool(c.dataset.tool);
  c.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openTool(c.dataset.tool)}};
 });
}
function renderAll(){render();bindCards();}
searchInput.addEventListener('input',renderAll);
document.querySelectorAll('.chip[data-cat]').forEach(c=>c.addEventListener('click',()=>{activeCat=c.dataset.cat;renderAll()}));
document.querySelectorAll('.chip[data-q]').forEach(c=>c.addEventListener('click',()=>{searchInput.value=c.dataset.q;renderAll();document.getElementById('popular').scrollIntoView({behavior:'smooth'})}));
document.getElementById('searchBtn').addEventListener('click',()=>{renderAll();document.getElementById('popular').scrollIntoView({behavior:'smooth'})});
document.getElementById('viewAllBtn').addEventListener('click',()=>document.getElementById('all').scrollIntoView({behavior:'smooth'}));

/* ---------- header: hamburger + dark mode ---------- */
const hamburger=document.getElementById('hamburger'), mainNav=document.getElementById('mainNav');
hamburger.addEventListener('click',()=>{
 const open=mainNav.classList.toggle('open');
 hamburger.setAttribute('aria-expanded',open?'true':'false');
 hamburger.textContent=open?'✕':'☰';
});
mainNav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{
 mainNav.classList.remove('open');hamburger.textContent='☰';hamburger.setAttribute('aria-expanded','false');
}));
document.getElementById('darkBtn').addEventListener('click',()=>{
 document.body.classList.toggle('dark');
 document.getElementById('darkBtn').textContent=document.body.classList.contains('dark')?'🌙':'☀️';
});

/* ---------- scroll reveal + animated counters ---------- */
const revealObs=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');revealObs.unobserve(e.target)}}),{threshold:.12});
document.querySelectorAll('.reveal').forEach(el=>revealObs.observe(el));
const countObs=new IntersectionObserver(es=>es.forEach(e=>{
 if(!e.isIntersecting)return;countObs.unobserve(e.target);
 const el=e.target,target=+el.dataset.count,t0=performance.now();
 const tick=t=>{const p=Math.min(1,(t-t0)/1200);el.textContent=Math.round(target*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(tick)};
 requestAnimationFrame(tick);
}),{threshold:.4});
document.querySelectorAll('.count').forEach(el=>countObs.observe(el));

/* ---------- helpers ---------- */
function download(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),3000)}
function loadScript(src,timeoutMs){return new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;let done=false;const to=setTimeout(()=>{if(!done){done=true;s.remove();rej(new Error('Timed out loading '+src))}},timeoutMs||8000);s.onload=()=>{if(!done){done=true;clearTimeout(to);res()}};s.onerror=()=>{if(!done){done=true;clearTimeout(to);rej(new Error('Could not load '+src))}};document.head.appendChild(s)})}
function readFile(file){return new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(file)})}
function out(html){const d=document.createElement('div');d.className='out';d.innerHTML=html;B().appendChild(d);return d}
function errBox(msg){return `<span class="err">❌ ${msg}</span>`}

/* ---------- modal ---------- */
const modal=document.getElementById('modal'), panel=document.getElementById('panel');
function openTool(id){
 const t=TOOLS.find(x=>x.id===id);if(!t)return;
 stopStopwatch();
 panel.innerHTML=`<button class="close" id="closeBtn" aria-label="Close">✕</button><h3>${t.icon} ${t.name}</h3><p class="desc">${t.desc} — free, no signup, files stay in your browser.</p><div id="toolBody"></div>`;
 document.getElementById('closeBtn').addEventListener('click',closeModal);
 modal.classList.add('open');document.body.style.overflow='hidden';
 buildTool(t.id);
}
function closeModal(){modal.classList.remove('open');document.body.style.overflow='';stopStopwatch()}
modal.addEventListener('click',e=>{if(e.target===modal)closeModal()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal()});

/* ---------- stopwatch state ---------- */
let swTimer=null,swElapsed=0,swStartAt=0;
function stopStopwatch(){if(swTimer){clearInterval(swTimer);swTimer=null}}
function swText(ms){const t=Math.floor(ms/100);return `${String(Math.floor(t/600)).padStart(2,'0')}:${String(Math.floor(t/10)%60).padStart(2,'0')}.${t%10}`}

/* ---------- fancy text maps (correct Unicode offsets) ---------- */
function fancyMap(baseUpper,baseLower,exceptions){
 const m={};
 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').forEach((ch,i)=>{m[ch]=String.fromCodePoint(baseUpper+i)});
 'abcdefghijklmnopqrstuvwxyz'.split('').forEach((ch,i)=>{m[ch]=String.fromCodePoint(baseLower+i)});
 Object.assign(m,exceptions||{});
 return m;
}
const FANCY={
 'Bold':fancyMap(0x1D400,0x1D41A),
 'Script':fancyMap(0x1D49C,0x1D4B6,{h:'\u210E'}),
 'Monospace':fancyMap(0x1D670,0x1D68A),
 'Fullwidth':fancyMap(0xFF21,0xFF41),
 'Double-struck':fancyMap(0x1D538,0x1D552,{C:'\u2102',H:'\u210D',N:'\u2115',P:'\u2119',Q:'\u211A',R:'\u211D',Z:'\u2124'}),
 'Circled':(()=>{const m={};'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').forEach((ch,i)=>m[ch]=String.fromCodePoint(0x24B6+i));'abcdefghijklmnopqrstuvwxyz'.split('').forEach((ch,i)=>m[ch]=String.fromCodePoint(0x24D0+i));return m})(),
};
function applyFancy(text,map){return text.split('').map(ch=>map[ch]||ch).join('')}

/* ---------- tools ---------- */
function buildTool(id){
 const body=B(); if(!body) return;
 if(id==='word-counter'){
  body.innerHTML=`<label for="wc">Your text</label><textarea id="wc" rows="6" placeholder="Type or paste text here..."></textarea><div id="wcOut" class="out">Words: 0 • Characters: 0 • Sentences: 0</div>`;
  $('#wc',body).addEventListener('input',e=>{const v=e.target.value;const w=v.trim()?v.trim().split(/\s+/).length:0;
   $('#wcOut',body).textContent=`Words: ${w} • Characters: ${v.length} • Characters (no spaces): ${v.replace(/\s/g,'').length} • Sentences: ${(v.match(/[.!?]+/g)||[]).length} • Reading time: ${Math.max(1,Math.ceil(w/200))} min`;});
 }
 else if(id==='age-calculator'){
  body.innerHTML=`<label for="dob">Date of birth</label><input type="date" id="dob"><button class="btn-grn" id="go">Calculate Age</button><div id="o"></div>`;
  $('#go',body).addEventListener('click',()=>{const dv=$('#dob',body).value;const d=new Date(dv);if(!dv||isNaN(d.getTime())){out(errBox('Please pick a valid date of birth.'));return}
   const n=new Date();let y=n.getFullYear()-d.getFullYear(),m=n.getMonth()-d.getMonth(),da=n.getDate()-d.getDate();
   if(da<0){m--;da+=new Date(n.getFullYear(),n.getMonth(),0).getDate()} if(m<0){y--;m+=12}
   if(y<0){out('That date is in the future.');return}
   out(`You are <b>${y} years, ${m} months, ${da} days</b> old.<br>Total days: ${Math.floor((n-d)/86400000).toLocaleString()}`);});
 }
 else if(id==='json-formatter'){
  body.innerHTML=`<label for="j">Paste JSON</label><textarea id="j" rows="6" placeholder='{"name":"Toolora"}'></textarea><div class="row"><button class="btn-grn" id="fmt">Format</button><button class="btn-grn" id="min">Minify</button></div><div id="o"></div>`;
  const fmt=p=>{try{const o=JSON.parse($('#j',body).value);out(`<pre>${JSON.stringify(o,null,p?2:0).replace(/</g,'&lt;')}</pre>`)}catch(e){out(errBox('Invalid JSON: '+e.message))}};
  $('#fmt',body).addEventListener('click',()=>fmt(true));$('#min',body).addEventListener('click',()=>fmt(false));
 }
 else if(id==='whatsapp-link'){
  body.innerHTML=`<label for="ph">Phone (with country code, e.g. 923162563671)</label><input id="ph" inputmode="tel" placeholder="923162563671"><label for="msg">Message (optional)</label><input id="msg" placeholder="Hello!"><button class="btn-grn" id="go">Generate Link</button><div id="o"></div>`;
  $('#go',body).addEventListener('click',()=>{
   const p=$('#ph',body).value.replace(/\D/g,'');const m=$('#msg',body).value;
   if(p.length<7){out(errBox('Please enter a valid phone number with country code.'));return}
   const u=`https://wa.me/${p}${m?`?text=${encodeURIComponent(m)}`:''}`;
   const d=out(`<a href="${u}" target="_blank" rel="noopener" style="color:#16a34a;font-weight:700;word-break:break-all">${u}</a>`);
   const b=document.createElement('button');b.className='btn-ghost';b.textContent='📋 Copy link';
   b.addEventListener('click',()=>{navigator.clipboard&&navigator.clipboard.writeText(u);b.textContent='✅ Copied!'});d.appendChild(b);});
 }
 else if(id==='fancy-text'){
  body.innerHTML=`<label for="ft">Your text</label><input id="ft" placeholder="Toolora"><button class="btn-grn" id="go">Generate Styles</button><div id="o"></div>`;
  $('#go',body).addEventListener('click',()=>{
   const s=$('#ft',body).value;if(!s){out(errBox('Please type some text first.'));return}
   let h='';for(const [name,map] of Object.entries(FANCY)){const styled=applyFancy(s,map);h+=`<b>${name}:</b> ${styled}<br><button class="btn-ghost" data-copy="${styled.replace(/"/g,'&quot;')}">Copy</button><br><br>`}
   const d=out(h);
   d.querySelectorAll('[data-copy]').forEach(b=>b.addEventListener('click',()=>{navigator.clipboard&&navigator.clipboard.writeText(b.dataset.copy);b.textContent='✅ Copied!'}));});
 }
 else if(id==='password-generator'){
  body.innerHTML=`<label for="plen">Length (6–64)</label><input type="number" id="plen" value="16" min="6" max="64"><button class="btn-grn" id="go">Generate Password</button><div id="o"></div>`;
  $('#go',body).addEventListener('click',()=>{
   const n=Math.min(64,Math.max(6,+$('#plen',body).value||16));
   const c='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%&*';let p='';
   crypto.getRandomValues(new Uint32Array(n)).forEach(x=>p+=c[x%c.length]);
   const d=out(`<b style="font-size:18px;word-break:break-all">${p}</b>`);
   const b=document.createElement('button');b.className='btn-ghost';b.textContent='📋 Copy';
   b.addEventListener('click',()=>{navigator.clipboard&&navigator.clipboard.writeText(p);b.textContent='✅ Copied!'});d.appendChild(b);});
 }
 else if(id==='percentage'){
  body.innerHTML=`<div class="row"><div><label for="p1">What is</label><input type="number" id="p1" value="20"></div><div><label for="p2">% of</label><input type="number" id="p2" value="500"></div></div><button class="btn-grn" id="go">Calculate</button><div id="o"></div>`;
  $('#go',body).addEventListener('click',()=>{const a=+$('#p1',body).value,b=+$('#p2',body).value;out(`${a}% of ${b} = <b>${(a*b/100).toFixed(2)}</b>`);});
 }
 else if(id==='bmi'){
  body.innerHTML=`<div class="row"><div><label for="w">Weight (kg)</label><input type="number" id="w" value="70"></div><div><label for="h">Height (cm)</label><input type="number" id="h" value="175"></div></div><button class="btn-grn" id="go">Calculate BMI</button><div id="o"></div>`;
  $('#go',body).addEventListener('click',()=>{const w=+$('#w',body).value,h=+$('#h',body).value/100;if(!w||!h){out(errBox('Please enter weight and height.'));return}const b=w/(h*h);out(`BMI: <b>${b.toFixed(1)}</b> — ${b<18.5?'Underweight':b<25?'Normal':b<30?'Overweight':'Obese'}`);});
 }
 else if(id==='unit-converter'){
  body.innerHTML=`<label for="uv">Value</label><input type="number" id="uv" value="1"><div class="row"><div><label for="uf">From</label><select id="uf"><option value="1">Metre</option><option value="1000">Kilometre</option><option value="0.3048">Feet</option><option value="0.0254">Inch</option><option value="1609.34">Mile</option></select></div><div><label for="ut">To</label><select id="ut"><option value="0.3048">Feet</option><option value="1">Metre</option><option value="1000">Kilometre</option><option value="0.0254">Inch</option><option value="1609.34">Mile</option></select></div></div><button class="btn-grn" id="go">Convert</button><div id="o"></div>`;
  $('#go',body).addEventListener('click',()=>{const v=+$('#uv',body).value;out(`${v} = <b>${(v*+$('#uf',body).value/+$('#ut',body).value).toFixed(4)}</b>`);});
 }
 else if(id==='case-converter'){
  body.innerHTML=`<label for="cc">Your text</label><textarea id="cc" rows="4" placeholder="Type something..."></textarea><div class="row"><button class="btn-grn" data-m="up">UPPERCASE</button><button class="btn-grn" data-m="lo">lowercase</button></div><button class="btn-grn" data-m="ti">Title Case</button><button class="btn-grn" data-m="se">Sentence case</button><div id="o"></div>`;
  body.querySelectorAll('[data-m]').forEach(b=>b.addEventListener('click',()=>{
   const v=$('#cc',body).value;const m=b.dataset.m;
   out(m==='up'?v.toUpperCase():m==='lo'?v.toLowerCase():m==='ti'?v.replace(/\w\S*/g,w=>w[0].toUpperCase()+w.slice(1).toLowerCase()):v.charAt(0).toUpperCase()+v.slice(1).toLowerCase());}));
 }
 else if(id==='base64'){
  body.innerHTML=`<label for="b64">Text</label><textarea id="b64" rows="4" placeholder="Hello Toolora"></textarea><div class="row"><button class="btn-grn" id="enc">Encode</button><button class="btn-grn" id="dec">Decode</button></div><div id="o"></div>`;
  const go=e=>{try{out(e?btoa(unescape(encodeURIComponent($('#b64',body).value))):decodeURIComponent(escape(atob($('#b64',body).value.trim()))))}catch(err){out(errBox('Could not decode — that is not valid Base64.'))}};
  $('#enc',body).addEventListener('click',()=>go(true));$('#dec',body).addEventListener('click',()=>go(false));
 }
 else if(id==='morse'){
  body.innerHTML=`<label for="mo">Text</label><input id="mo" placeholder="HELLO"><button class="btn-grn" id="go">To Morse</button><div id="o"></div>`;
  $('#go',body).addEventListener('click',()=>{const M={A:'.-',B:'-...',C:'-.-.',D:'-..',E:'.',F:'..-.',G:'--.',H:'....',I:'..',J:'.---',K:'-.-',L:'.-..',M:'--',N:'-.',O:'---',P:'.--.',Q:'--.-',R:'.-.',S:'...',T:'-',U:'..-',V:'...-',W:'.--',X:'-..-',Y:'-.--',Z:'--..',0:'-----',1:'.----',2:'..---',3:'...--',4:'....-',5:'.....',6:'-....',7:'--...',8:'---..',9:'----.',' ':'/'};
   out($('#mo',body).value.toUpperCase().split('').map(c=>M[c]||c).join(' ')||'—');});
 }
 else if(id==='stopwatch'){
  body.innerHTML=`<div class="out" id="swOut" style="font-size:32px;text-align:center;font-family:ui-monospace,monospace">00:00.0</div><div class="row"><button class="btn-grn" id="start">Start</button><button class="btn-grn" id="stop">Stop</button></div><button class="btn-ghost" id="reset" style="width:100%">Reset</button>`;
  swElapsed=0;
  $('#start',body).addEventListener('click',()=>{if(swTimer)return;swStartAt=Date.now()-swElapsed;swTimer=setInterval(()=>{swElapsed=Date.now()-swStartAt;const el=$('#swOut',body);if(el)el.textContent=swText(swElapsed)},100)});
  $('#stop',body).addEventListener('click',stopStopwatch);
  $('#reset',body).addEventListener('click',()=>{stopStopwatch();swElapsed=0;const el=$('#swOut',body);if(el)el.textContent='00:00.0'});
 }
 else if(id==='tip'){
  body.innerHTML=`<div class="row"><div><label for="bill">Bill amount</label><input type="number" id="bill" value="1000"></div><div><label for="tipP">Tip %</label><input type="number" id="tipP" value="10"></div></div><label for="ppl">People</label><input type="number" id="ppl" value="2" min="1"><button class="btn-grn" id="go">Calculate</button><div id="o"></div>`;
  $('#go',body).addEventListener('click',()=>{const b=+$('#bill',body).value,t=b*+$('#tipP',body).value/100,p=Math.max(1,+$('#ppl',body).value||1);out(`Tip: <b>${t.toFixed(2)}</b> • Total: <b>${(b+t).toFixed(2)}</b> • Per person: <b>${((b+t)/p).toFixed(2)}</b>`);});
 }
 else if(id==='emi'){
  body.innerHTML=`<div class="row"><div><label for="la">Loan amount</label><input type="number" id="la" value="500000"></div><div><label for="ir">Interest % / year</label><input type="number" id="ir" value="12"></div></div><label for="mo2">Months</label><input type="number" id="mo2" value="24"><button class="btn-grn" id="go">Calculate EMI</button><div id="o"></div>`;
  $('#go',body).addEventListener('click',()=>{const P=+$('#la',body).value,r=+$('#ir',body).value/1200,n=+$('#mo2',body).value;if(!P||!r||!n){out(errBox('Please fill in all three fields.'));return}const e=P*r*Math.pow(1+r,n)/(Math.pow(1+r,n)-1);out(`Monthly EMI: <b>${e.toFixed(2)}</b> • Total payable: <b>${(e*n).toFixed(2)}</b> • Total interest: <b>${(e*n-P).toFixed(2)}</b>`);});
 }
 else if(id==='qr-generator'){
  body.innerHTML=`<label for="qrT">Text or link</label><input id="qrT" placeholder="https://toolora.example"><button class="btn-grn" id="go">Generate QR Code</button><div id="o"></div><p class="note">QR is generated in your browser. If the library cannot load (no internet), a QR image service is used instead.</p>`;
  $('#go',body).addEventListener('click',async()=>{
   const v=$('#qrT',body).value.trim()||'Toolora';const o=$('#o',body);const btn=$('#go',body);btn.disabled=true;btn.textContent='Generating…';
   try{
    if(!window.QRCode)await loadScript('https://cdn.jsdelivr.net/npm/qrcode@1.5.3/build/qrcode.min.js');
    const c=document.createElement('canvas');await window.QRCode.toCanvas(c,v,{width:220,margin:2});
    o.innerHTML='<div class="qr-wrap"></div>';o.querySelector('.qr-wrap').appendChild(c);
    const dl=document.createElement('button');dl.className='btn-ghost';dl.textContent='⬇ Download QR PNG';
    dl.addEventListener('click',()=>c.toBlob(bl=>download(bl,'qr-code.png')));o.appendChild(dl);
   }catch(e){
    const img=new Image();img.alt='QR code';img.style.maxWidth='220px';let settled=false;
    img.onerror=()=>{if(settled)return;settled=true;o.innerHTML=errBox('QR could not be generated — check your internet connection and try again.')};
    img.onload=()=>{if(settled)return;settled=true;o.innerHTML='<div class="qr-wrap"></div>';o.querySelector('.qr-wrap').appendChild(img)};
    img.src=`https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(v)}`;
    setTimeout(()=>{if(!settled){settled=true;o.innerHTML=errBox('QR could not be generated — check your internet connection and try again.')}},6000);
   }finally{btn.disabled=false;btn.textContent='Generate QR Code'}
  });
 }
 else if(id==='image-compressor'||id==='image-resizer'){
  const isC=id==='image-compressor';
  body.innerHTML=`<label for="imgFile">Choose image (JPG / PNG)</label><input type="file" id="imgFile" accept="image/*"><div id="imgInfo"></div>${isC?'<label for="q">Quality: <span id="qv">70%</span></label><input type="range" id="q" min="10" max="95" value="70">':'<div class="row"><div><label for="rw">Width (px)</label><input type="number" id="rw" value="800"></div><div><label for="rh">Height (px)</label><input type="number" id="rh" value="600"></div></div>'}<div id="o"></div>`;
  if(isC)$('#q',body).addEventListener('input',e=>$('#qv',body).textContent=e.target.value+'%');
  $('#imgFile',body).addEventListener('change',e=>{
   const f=e.target.files[0];if(!f)return;
   const img=new Image();
   img.onerror=()=>out(errBox('That file could not be read as an image.'));
   img.onload=()=>{
    const cv=document.createElement('canvas');
    if(isC){cv.width=img.width;cv.height=img.height}
    else{cv.width=Math.max(1,+$('#rw',body).value||img.width);cv.height=Math.max(1,+$('#rh',body).value||img.height)}
    cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);
    cv.toBlob(bl=>{
     if(!bl){out(errBox('Could not process this image.'));return}
     const url=URL.createObjectURL(bl);
     const d=out(`Original: <b>${(f.size/1024).toFixed(0)} KB</b> → New: <b>${(bl.size/1024).toFixed(0)} KB</b> (${bl.size<f.size?'smaller ✅':'larger — try a lower quality'})<br><img src="${url}" alt="Processed image">`);
     const a=document.createElement('button');a.className='btn-ghost';a.textContent='⬇ Download image';
     a.addEventListener('click',()=>download(bl,isC?'compressed.jpg':'resized.jpg'));d.appendChild(a);
    },'image/jpeg',isC?+$('#q',body).value/100:0.92);
   };
   img.src=URL.createObjectURL(f);
  });
 }
 else if(id==='jpg-to-pdf'){
  body.innerHTML=`<label for="pdfFile">Choose JPG / PNG image</label><input type="file" id="pdfFile" accept="image/*"><div id="o"></div><p class="note">Uses jsPDF in your browser. Your image never leaves your device. Needs internet the first time to load jsPDF.</p>`;
  $('#pdfFile',body).addEventListener('change',async e=>{
   const f=e.target.files[0];if(!f)return;
   try{
    if(!window.jspdf)await loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js');
    const data=await readFile(f);
    const img=new Image();
    img.onerror=()=>out(errBox('That file could not be read as an image.'));
    img.onload=()=>{
     const {jsPDF}=window.jspdf;
     const pdf=new jsPDF({orientation:img.width>img.height?'landscape':'portrait',unit:'pt',format:[img.width,img.height]});
     pdf.addImage(data,'JPEG',0,0,img.width,img.height);pdf.save('image.pdf');out('✅ PDF downloaded.');
    };
    img.src=data;
   }catch(err){out(errBox('Could not load jsPDF — check your internet connection and try again.'))}
  });
 }
 else if(id==='pdf-compressor'){
  body.innerHTML=`<label for="pdfIn">Choose PDF</label><input type="file" id="pdfIn" accept="application/pdf"><div id="o"></div><p class="note">Honest note: browsers cannot truly re-compress a PDF like a desktop app. This tool re-saves your PDF with pdf-lib, which often makes it a little smaller, and reports the real before / after size. No file is uploaded. Needs internet the first time to load pdf-lib.</p>`;
  $('#pdfIn',body).addEventListener('change',async e=>{
   const f=e.target.files[0];if(!f)return;
   try{
    if(!window.PDFLib)await loadScript('https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js');
    const bytes=await f.arrayBuffer();
    const doc=await window.PDFLib.PDFDocument.load(bytes);
    const saved=await doc.save({useObjectStreams:true});
    const bl=new Blob([saved],{type:'application/pdf'});
    out(`Original: <b>${(f.size/1024).toFixed(0)} KB</b> → Re-saved: <b>${(bl.size/1024).toFixed(0)} KB</b> (${bl.size<f.size?'smaller ✅':'not smaller — this PDF is already optimised'})`);
    if(bl.size<f.size)download(bl,'compressed.pdf');
   }catch(err){out(errBox('Could not process that PDF: '+(err.message||'check your internet and try again.')))}
  });
 }
}

renderAll();
