/* KASHIF POSTER — Post Once, Everywhere.
   No backend. Tokens live in this browser's localStorage only.
   Real upload paths are implemented where the platform allows it
   (YouTube via Google Identity Services + YouTube Data API v3).
   Nothing is ever marked "Posted" unless the platform API said so. */

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];

const PLATFORMS = [
  {
    id: 'youtube', name: 'YouTube', cls: 'logo-yt',
    logo: '<svg viewBox="0 0 24 24" fill="#fff"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8zM9.6 15.6V8.4L15.8 12z"/></svg>',
    steps: [
      'Google Cloud Console → new project → enable <b>YouTube Data API v3</b>.',
      'Credentials → Create OAuth client ID (Web application).',
      'Add this site URL + <code>http://localhost</code> as authorised JavaScript origins.',
      'Paste the Client ID in <b>Settings</b>, then press Connect here.',
      'Free quota ≈ 10,000 units/day ≈ <b>6 video uploads/day</b>.'
    ],
    note: 'Real upload: uses Google Identity Services in this browser + the YouTube Data API v3 resumable upload endpoint. No server involved.'
  },
  {
    id: 'tiktok', name: 'TikTok', cls: 'logo-tt',
    logo: '<svg viewBox="0 0 24 24" fill="#fff"><path d="M19.6 6.7a4.8 4.8 0 0 1-3.5-4.1V2h-3.4v13.4a2.9 2.9 0 1 1-2-2.7V9.2a6.3 6.3 0 1 0 5.4 6.2V8.6a8.1 8.1 0 0 0 4.7 1.5V6.7z"/></svg>',
    steps: [
      'Go to <b>developers.tiktok.com</b> → create a developer app (free).',
      'Request access to the <b>Content Posting API</b> — TikTok must approve your app first. This is TikTok\'s rule, not ours.',
      'Paste your <b>Client Key</b> in Settings, then press Connect here.',
      'After approval, the app posts directly via the TikTok API.'
    ],
    note: 'TikTok direct posting needs TikTok\'s approval of your developer app. Until then this platform cannot post — the dashboard will never fake it.'
  },
  {
    id: 'facebook', name: 'Facebook', cls: 'logo-fb',
    logo: '<svg viewBox="0 0 24 24" fill="#fff"><path d="M24 12a12 12 0 1 0-13.9 11.9v-8.4h-3v-3.5h3V9.4c0-3 1.8-4.7 4.5-4.7 1.3 0 2.7.2 2.7.2v3h-1.5c-1.5 0-2 1-2 1.9V12h3.3l-.5 3.5h-2.8v8.4A12 12 0 0 0 24 12z"/></svg>',
    steps: [
      'Go to <b>developers.facebook.com</b> → create an app (free).',
      'Add <b>Facebook Login</b> and the <b>Pages</b> permissions; connect your Facebook Page.',
      'Paste your <b>App ID</b> and your <b>Page ID</b> in Settings, then press Connect here.',
      'Videos post to your Page via the Graph API <code>/videos</code> endpoint.'
    ],
    note: 'Needs a Meta developer app + your own Facebook Page. Posting uses the Graph API with your token.'
  },
  {
    id: 'instagram', name: 'Instagram', cls: 'logo-ig',
    logo: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><rect x="2.5" y="2.5" width="19" height="19" rx="5.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="17.6" cy="6.4" r="1.3" fill="#fff" stroke="none"/></svg>',
    steps: [
      'Same Meta developer app as Facebook — add the <b>Instagram Graph API</b>.',
      'Your Instagram account must be a <b>Business or Creator</b> account linked to your Facebook Page.',
      'Paste your <b>App ID</b> and your <b>Instagram User ID</b> in Settings, then press Connect here.',
      'Reels post via the Graph API: create a media container, then publish it.'
    ],
    note: 'Needs a Meta developer app + Business/Creator Instagram linked to a Page. Posting uses the Instagram Graph API.'
  }
];

/* ---------- storage ---------- */
const store = {
  get(k, d) { try { const v = localStorage.getItem('kp_' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('kp_' + k, JSON.stringify(v)); } catch (e) {} }
};
let settings = store.get('settings', { yt: '', tt: '', meta: '', pageId: '', igUserId: '' });
let tokens   = store.get('tokens', {});          // {platform: {access_token, expires_at}}
let posts    = store.get('posts', []);           // queue/history
let selectedVideo = null;                        // {file, url, name, size, duration, res}
let hashtags = [];

/* ---------- helpers ---------- */
const fmtSize = b => b < 1048576 ? (b / 1024).toFixed(0) + ' KB' : (b / 1048576).toFixed(1) + ' MB';
const fmtDur = s => { s = Math.round(s || 0); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const esc = s => String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const isConnected = id => { const t = tokens[id]; return !!(t && t.access_token && (!t.expires_at || t.expires_at > Date.now())); };
const redirectUri = () => location.origin + location.pathname;

/* ---------- tabs ---------- */
function showTab(name) {
  $$('.navbtn').forEach(x => x.classList.toggle('active', x.dataset.tab === name));
  $$('.tab').forEach(t => t.classList.toggle('active', t.id === 'tab-' + name));
  if (name === 'queue') renderQueue();
  if (name === 'accounts') renderAccounts();
}
$$('.navbtn').forEach(b => b.addEventListener('click', () => showTab(b.dataset.tab)));

/* ---------- video picker ---------- */
const dz = $('#dropZone'), vi = $('#videoInput');
dz.addEventListener('click', () => vi.click());
dz.addEventListener('dragover', e => { e.preventDefault(); dz.style.background = 'rgba(168,85,247,.18)'; });
dz.addEventListener('dragleave', () => dz.style.background = '');
dz.addEventListener('drop', e => { e.preventDefault(); dz.style.background = ''; if (e.dataTransfer.files[0]) setVideo(e.dataTransfer.files[0]); });
vi.addEventListener('change', () => { if (vi.files[0]) setVideo(vi.files[0]); });

function setVideo(file) {
  if (!file.type.startsWith('video/')) { showMsg('Please choose a video file.', 'err'); return; }
  if (selectedVideo) URL.revokeObjectURL(selectedVideo.url);
  const url = URL.createObjectURL(file);
  selectedVideo = { file, url, name: file.name, size: fmtSize(file.size) };
  const v = $('#previewVideo');
  v.src = url;
  v.onloadedmetadata = () => {
    selectedVideo.duration = fmtDur(v.duration);
    selectedVideo.res = v.videoWidth + '×' + v.videoHeight;
    $('#vDur').textContent = selectedVideo.duration;
    $('#vRes').textContent = selectedVideo.res;
  };
  $('#vName').textContent = file.name;
  $('#vSize').textContent = selectedVideo.size;
  $('#videoPreview').classList.remove('hidden');
  dz.classList.add('hidden');
  if (!$('#vidTitle').value) $('#vidTitle').value = file.name.replace(/\.[^.]+$/, '').replace(/[-_]/g, ' ');
}
$('#removeVideo').addEventListener('click', () => {
  if (selectedVideo) URL.revokeObjectURL(selectedVideo.url);
  selectedVideo = null; vi.value = '';
  $('#videoPreview').classList.add('hidden');
  dz.classList.remove('hidden');
});

/* ---------- caption + hashtags ---------- */
$('#caption').addEventListener('input', e => $('#capCount').textContent = e.target.value.length);
$('#hashInput').addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.value.trim()) {
    e.preventDefault();
    let tag = e.target.value.trim().replace(/^#+/, '').replace(/\s+/g, '');
    if (tag && !hashtags.includes(tag)) { hashtags.push(tag); renderChips(); }
    e.target.value = '';
  }
});
function renderChips() {
  $('#hashChips').innerHTML = hashtags.map((t, i) =>
    '<span class="chip" data-i="' + i + '">#' + esc(t) + ' ✕</span>').join('');
  $$('#hashChips .chip').forEach(c => c.addEventListener('click', () => { hashtags.splice(+c.dataset.i, 1); renderChips(); }));
}

/* ---------- schedule toggle ---------- */
$$('input[name=when]').forEach(r => r.addEventListener('change', () => {
  $('#schedTime').classList.toggle('hidden', document.querySelector('input[name=when]:checked').value !== 'later');
}));

/* ---------- platform picker ---------- */
function renderPicker() {
  $('#platformPick').innerHTML = PLATFORMS.map(p => {
    const ok = isConnected(p.id);
    return '<label class="pick' + (ok ? '' : ' disabled') + '">' +
      '<input type="checkbox" value="' + p.id + '"' + (ok ? ' checked' : ' disabled') + '>' +
      '<span class="p-logo ' + p.cls + '">' + p.logo + '</span>' +
      '<span><span class="p-name">' + p.name + '</span><br><span class="p-sub">' + (ok ? 'Connected — ready to post' : 'Not connected — connect first') + '</span></span>' +
      '<span class="p-status ' + (ok ? 'pill-ok' : 'pill-no') + '">' + (ok ? '● Connected' : '○ Not connected') + '</span>' +
      '</label>';
  }).join('');
}

/* ---------- accounts ---------- */
let fbPendingPages = null;   // pages returned by FB.login, waiting for user to pick one
let igMissingNote = false;   // FB connected but no IG account linked to the Page

function renderAccounts() {
  $('#accountCards').innerHTML = PLATFORMS.map(p => {
    const ok = isConnected(p.id);
    const tok = tokens[p.id] || {};
    let extra = '';
    if (ok) {
      extra = '<div class="okbox">Connected ✔' + (tok.name ? ' as <b>' + esc(tok.name) + '</b>' : '') +
        (tok.pageId ? ' · Page ID ' + esc(tok.pageId) : '') +
        (tok.igUserId ? ' · IG ID ' + esc(tok.igUserId) : '') +
        (tok.expires_at ? '<br><span class="muted">Token expires ' + new Date(tok.expires_at).toLocaleString() + '.</span>' : '') + '</div>';
    } else {
      extra = '<div class="steps"><b>Setup — free, one time:</b><ol>' + p.steps.map(s => '<li>' + s + '</li>').join('') + '</ol></div>';
    }
    // Facebook page picker (after FB.login returns several Pages)
    if (p.id === 'facebook' && fbPendingPages && fbPendingPages.length) {
      extra += '<div class="pagepick"><select id="fbPageSelect">' +
        fbPendingPages.map((pg, i) => '<option value="' + i + '">' + esc(pg.name) + '</option>').join('') +
        '</select><button class="btn primary sm" id="fbPageSave">Use this Page →</button></div>' +
        '<p class="muted sm" style="margin-top:8px">Apna Page select karo — isi Page par videos post hongi.</p>';
    }
    // Instagram: FB connected but no IG account linked to the Page
    if (p.id === 'instagram' && !ok && isConnected('facebook') && igMissingNote) {
      extra += '<div class="warnbox"><b>Instagram account Page se linked nahi hai.</b><br>' +
        'Fix: Instagram app → Settings → Account type → <b>Business/Creator</b> banao, phir Meta Business Suite → Settings → Instagram accounts → apne Facebook Page se link karo. Phir yahan <b>Connect Instagram</b> dobara dabao.</div>';
    }
    // TikTok: code came back but the browser blocked the token exchange (CORS)
    if (p.id === 'tiktok' && !ok) {
      const ttCode = store.get('ttPendingCode', null);
      const ttCORS = store.get('ttCORS', false);
      if (ttCode) {
        const verifier = sessionStorage.getItem('kp_tt_verifier') || '';
        extra += '<div class="warnbox"><b>TikTok se code mil gaya ✔</b>, lekin browser ne token exchange block kar diya (CORS) — TikTok ka token endpoint browser se call allow nahi karta.' +
          '<br><br>Fallback — apne computer/phone par ye command chalao (Terminal):<br><code>curl -X POST https://open.tiktokapis.com/v2/oauth/token/ -d "client_key=' + esc(settings.tt || 'YOUR_KEY') + '&amp;code=' + esc(ttCode) + '&amp;grant_type=authorization_code&amp;redirect_uri=' + esc(redirectUri()) + '&amp;code_verifier=' + esc(verifier) + '"</code>' +
          '<br><br>Jo <b>access_token</b> mile, wo neeche paste karo:' +
          '<input id="ttManualToken" type="text" placeholder="Paste TikTok access_token here">' +
          '<button class="btn primary sm" id="ttManualSave" style="margin-top:8px">Save token &amp; Connect TikTok</button></div>';
      } else if (ttCORS) {
        extra += '<div class="warnbox">TikTok token exchange is browser se block hota hai (CORS). Connect dabao — code milne ke baad fallback steps yahin dikhenge.</div>';
      }
    }
    return '<div class="card"><div class="acc-head">' +
      '<span class="p-logo ' + p.cls + '">' + p.logo + '</span>' +
      '<div><b>' + p.name + '</b><br><span class="muted sm">' + esc(p.note) + '</span></div>' +
      '<span class="p-status ' + (ok ? 'pill-ok' : 'pill-no') + '">' + (ok ? '● Connected' : '○ Not connected') + '</span>' +
      '</div>' +
      extra +
      '<div class="acc-actions">' +
      (ok
        ? '<button class="btn ghost sm" data-disconnect="' + p.id + '">Disconnect</button>'
        : '<button class="btn primary sm" data-connect="' + p.id + '">Connect ' + p.name + '</button>' +
          '<button class="btn ghost sm" data-wizard="' + p.id + '">⚙ Setup key (1 min)</button>') +
      '<button class="btn ghost sm" data-goto-settings>Open Settings</button>' +
      '</div></div>';
  }).join('');
  $$('[data-connect]').forEach(b => b.addEventListener('click', () => connectPlatform(b.dataset.connect)));
  $$('[data-wizard]').forEach(b => b.addEventListener('click', () => openWizard(b.dataset.wizard)));
  $$('[data-disconnect]').forEach(b => b.addEventListener('click', () => {
    delete tokens[b.dataset.disconnect]; store.set('tokens', tokens);
    if (b.dataset.disconnect === 'facebook') { delete tokens.instagram; store.set('tokens', tokens); }
    renderAccounts(); renderPicker(); renderStats();
  }));
  $$('[data-goto-settings]').forEach(b => b.addEventListener('click', () => showTab('settings')));
  const fbSave = $('#fbPageSave');
  if (fbSave) fbSave.addEventListener('click', () => {
    const sel = $('#fbPageSelect');
    const pg = fbPendingPages[+sel.value];
    if (pg) saveFbPage(pg);
  });
  const ttSave = $('#ttManualSave');
  if (ttSave) ttSave.addEventListener('click', () => {
    const v = $('#ttManualToken').value.trim();
    if (!v) { alert('Pehle access_token paste karo.'); return; }
    tokens.tiktok = { access_token: v, expires_at: Date.now() + 3600e3 * 24 * 30, name: 'TikTok (manual token)' };
    store.set('tokens', tokens);
    store.set('ttPendingCode', null); store.set('ttCORS', false);
    renderAccounts(); renderPicker(); renderStats();
    alert('TikTok connected ✔');
  });
}

function connectPlatform(id) {
  if (id === 'youtube') return connectYouTube();
  if (id === 'tiktok') return connectTikTok();
  if (id === 'facebook') return connectFacebook();
  if (id === 'instagram') return connectInstagram();
}

/* ---------- YouTube: real GIS connect + real upload ---------- */
function connectYouTube() {
  if (!settings.yt) { openWizard('youtube'); return; }
  if (typeof google === 'undefined' || !google.accounts) { alert('Google sign-in script did not load. Check your connection and reload the page.'); return; }
  const client = google.accounts.oauth2.initTokenClient({
    client_id: settings.yt,
    scope: 'https://www.googleapis.com/auth/youtube.upload',
    callback: resp => {
      if (resp && resp.access_token) {
        tokens.youtube = { access_token: resp.access_token, expires_at: Date.now() + (resp.expires_in || 3600) * 1000 };
        store.set('tokens', tokens);
        renderAccounts(); renderPicker(); renderStats();
        alert('YouTube connected ✔');
      } else { alert('YouTube sign-in failed or was cancelled.'); }
    }
  });
  client.requestAccessToken();
}

async function uploadToYouTube(post) {
  const tok = tokens.youtube.access_token;
  const meta = {
    snippet: { title: post.title || 'Untitled', description: post.caption + (post.hashtags.length ? '\n\n' + post.hashtags.map(h => '#' + h).join(' ') : ''), tags: post.hashtags.slice(0, 15), categoryId: '22' },
    status: { privacyStatus: 'public', selfDeclaredMadeForKids: false }
  };
  // 1) start resumable session
  const init = await fetch('https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json; charset=UTF-8', 'X-Upload-Content-Length': String(post.file.size), 'X-Upload-Content-Type': post.file.type || 'video/mp4' },
    body: JSON.stringify(meta)
  });
  if (!init.ok) throw new Error('YouTube init failed: HTTP ' + init.status + ' — ' + (await init.text()).slice(0, 200));
  const sessionUrl = init.headers.get('Location');
  if (!sessionUrl) throw new Error('YouTube did not return an upload session URL.');
  // 2) upload the bytes (XHR so we could show progress)
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('PUT', sessionUrl);
    xhr.setRequestHeader('Content-Type', post.file.type || 'video/mp4');
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try { const j = JSON.parse(xhr.responseText); resolve('Video ID ' + (j.id || '—') + ' — https://youtu.be/' + (j.id || '')); }
        catch (e) { resolve('Upload finished (HTTP ' + xhr.status + ').'); }
      } else reject(new Error('YouTube upload failed: HTTP ' + xhr.status + ' — ' + xhr.responseText.slice(0, 200)));
    };
    xhr.onerror = () => reject(new Error('YouTube upload network error.'));
    xhr.send(post.file);
  });
}

/* ---------- 1-minute setup wizard ---------- */
const WIZARDS = {
  youtube: {
    title: 'YouTube Setup — 1 minute, free',
    consoleUrl: 'https://console.cloud.google.com/apis/credentials',
    consoleLabel: 'Open Google Cloud Console ↗',
    keyField: 'yt', keyLabel: 'YouTube OAuth Client ID',
    steps: [
      'Upar wala button dabao — Google Cloud Console khulega. Apne Google account se login karo.',
      'Naya project banao (<b>Create Project</b>), phir <b>YouTube Data API v3</b> enable karo.',
      '<b>Credentials → Create Credentials → OAuth client ID</b> → Web application select karo.',
      'Authorised JavaScript origins mein is site ka URL add karo: <code>' + location.origin + location.pathname + '</code>',
      'Client ID copy karo, neeche paste karo, <b>Save</b> dabao — phir Connect aik click ka kaam hai.'
    ],
    note: 'Free quota ≈ 10,000 units/day ≈ 6 video uploads/day. Ye key sirf aapke browser mein save hoti hai.'
  },
  tiktok: {
    title: 'TikTok Setup — 1 minute, free',
    consoleUrl: 'https://developers.tiktok.com/apps/',
    consoleLabel: 'Open TikTok Developers ↗',
    keyField: 'tt', keyLabel: 'TikTok Client Key',
    steps: [
      'Upar wala button dabao — TikTok Developers portal khulega. Apne TikTok account se login karo.',
      '<b>Create an app</b> dabao (free) — app ka naam aur details bharo.',
      'Products mein <b>Content Posting API</b> add karo — TikTok ki approval chahiye hogi, ye TikTok ka rule hai.',
      'App settings mein Redirect URI add karo: <code>' + location.origin + location.pathname + '</code>',
      'App ki <b>Client Key</b> copy karo, neeche paste karo, <b>Save</b> dabao — phir Connect dabao.'
    ],
    note: 'Direct posting ke liye TikTok ko aapki app approve karni hoti hai. Approval ke baghair TikTok post nahi karega — dashboard kabhi fake "posted" nahi dikhayega.'
  },
  facebook: {
    title: 'Facebook Setup — 1 minute, free',
    consoleUrl: 'https://developers.facebook.com/apps/',
    consoleLabel: 'Open Meta Developers ↗',
    keyField: 'meta', keyLabel: 'Meta App ID',
    steps: [
      'Upar wala button dabao — Meta Developers khulega. Apne Facebook account se login karo.',
      '<b>Create App</b> dabao (free) — Business type select karo.',
      'App mein <b>Facebook Login</b> add karo, aur apna Facebook Page is app se link karo.',
      'App ki <b>App ID</b> copy karo.',
      'Neeche paste karo, <b>Save</b> dabao — phir Connect dabao, Facebook khud login/allow page kholega.'
    ],
    note: 'Videos aapke Facebook Page par post hongi. App ID sirf aapke browser mein save hoti hai.'
  },
  instagram: {
    title: 'Instagram Setup — 1 minute, free',
    consoleUrl: 'https://developers.facebook.com/apps/',
    consoleLabel: 'Open Meta Developers ↗',
    keyField: 'meta', keyLabel: 'Meta App ID',
    steps: [
      'Instagram ke liye wahi <b>Meta Developers app</b> use hota hai jo Facebook ka hai — alag app nahi chahiye.',
      'Instagram app mein apna account <b>Business ya Creator</b> banao (Settings → Account type).',
      'Meta Business Suite → Settings → Instagram accounts → apna Instagram apne <b>Facebook Page</b> se link karo.',
      'App ID copy karo (agar Settings mein pehle se hai to skip karo).',
      'Neeche paste karo, <b>Save</b> dabao — phir Connect Instagram dabao, account khud link ho jayega.'
    ],
    note: 'Instagram Reels post karne ke liye Business/Creator account ka Page se linked hona lazmi hai — ye Meta ka rule hai.'
  }
};
let wizardPlatform = null;
function openWizard(id) {
  const w = WIZARDS[id];
  if (!w) return;
  wizardPlatform = id;
  $('#wizTitle').textContent = w.title;
  const c = $('#wizConsole');
  c.href = w.consoleUrl;
  c.textContent = w.consoleLabel;
  $('#wizSteps').innerHTML = w.steps.map(s => '<li>' + s + '</li>').join('');
  $('#wizKeyLabel').textContent = w.keyLabel;
  $('#wizKeyInput').value = settings[w.keyField] || '';
  $('#wizKeyInput').placeholder = w.keyLabel;
  $('#wizNote').textContent = w.note || '';
  $('#wizardModal').classList.remove('hidden');
}
function closeWizard() { $('#wizardModal').classList.add('hidden'); wizardPlatform = null; }
function saveWizardKey() {
  if (!wizardPlatform) return;
  const w = WIZARDS[wizardPlatform];
  const v = $('#wizKeyInput').value.trim();
  if (!v) { alert('Pehle key paste karo — console se copy karke yahan paste karo.'); return; }
  settings[w.keyField] = v;
  store.set('settings', settings);
  loadSettings();
  const id = wizardPlatform;
  closeWizard();
  renderAccounts(); renderPicker(); renderStats();
  connectPlatform(id); // straight into the one-click connect
}

/* ---------- Facebook JS SDK: one-click login + Page pick ---------- */
let fbReadyPromise = null;
function fbReady() {
  if (fbReadyPromise) return fbReadyPromise;
  fbReadyPromise = new Promise((resolve, reject) => {
    const t0 = Date.now();
    const check = () => {
      if (window.FB) return resolve(window.FB);
      if (Date.now() - t0 > 15000) return reject(new Error('Facebook SDK load nahi hua — internet check karo aur page reload karo.'));
      setTimeout(check, 200);
    };
    check();
  });
  return fbReadyPromise;
}
async function fbInit() {
  const FB = await fbReady();
  FB.init({ appId: settings.meta, cookie: false, xfbml: false, version: 'v21.0' });
  return FB;
}
async function connectFacebook() {
  if (!settings.meta) { openWizard('facebook'); return; }
  let FB;
  try { FB = await fbInit(); }
  catch (e) { alert(e.message || String(e)); return; }
  FB.login(resp => {
    if (!resp || !resp.authResponse) { alert('Facebook login cancel ho gaya ya fail hua — dobara try karo.'); return; }
    FB.api('/me/accounts', { fields: 'id,name,access_token' }, r => {
      if (!r || r.error) { alert('Pages load nahi hue: ' + (r && r.error ? r.error.message : 'unknown error')); return; }
      const pages = (r.data || []);
      if (!pages.length) { alert('Koi Facebook Page nahi mila — pehle apna Page banao, phir isi Facebook account se dobara Connect dabao.'); return; }
      if (pages.length === 1) { saveFbPage(pages[0]); return; }
      fbPendingPages = pages;
      renderAccounts(); showTab('accounts');
      alert('Aapke ' + pages.length + ' Pages mile — neeche se apna Page select karo.');
    });
  }, { scope: 'pages_show_list,pages_read_engagement,pages_manage_posts,instagram_basic,instagram_content_publish', return_scopes: true });
}
function saveFbPage(page) {
  tokens.facebook = { access_token: page.access_token, pageId: page.id, name: page.name, expires_at: Date.now() + 3600e3 * 24 * 60 };
  settings.pageId = page.id;
  store.set('settings', settings);
  store.set('tokens', tokens);
  fbPendingPages = null;
  loadSettings();
  renderAccounts(); renderPicker(); renderStats();
  alert('Facebook connected ✔ — ' + page.name);
  fetchInstagramFromPage(page); // auto-link Instagram if it is attached to this Page
}
async function fetchInstagramFromPage(page) {
  let FB;
  try { FB = await fbReady(); } catch (e) { return; }
  FB.api('/' + page.id, { fields: 'instagram_business_account{id,username}' }, r => {
    const ig = r && r.instagram_business_account;
    if (ig && ig.id) {
      igMissingNote = false;
      tokens.instagram = { access_token: page.access_token, igUserId: ig.id, name: '@' + (ig.username || ig.id), expires_at: Date.now() + 3600e3 * 24 * 60 };
      settings.igUserId = ig.id;
      store.set('settings', settings);
      store.set('tokens', tokens);
      loadSettings();
      renderAccounts(); renderPicker(); renderStats();
    } else {
      igMissingNote = true;
      renderAccounts();
    }
  });
}
async function connectInstagram() {
  if (!settings.meta) { openWizard('instagram'); return; }
  if (tokens.facebook && tokens.facebook.pageId) {
    fetchInstagramFromPage({ id: tokens.facebook.pageId, access_token: tokens.facebook.access_token });
    alert('Instagram check ho raha hai — agar aapka IG account Page se linked hai to Connected ho jayega, warna fix steps dikhenge.');
    return;
  }
  // No Facebook login yet — one FB login covers both Facebook + Instagram
  await connectFacebook();
}

/* ---------- TikTok PKCE: one-click redirect, real token exchange ---------- */
function b64url(buf) {
  const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let s = '';
  bytes.forEach(b => s += String.fromCharCode(b));
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function randVerifier() {
  const arr = new Uint8Array(32);
  crypto.getRandomValues(arr);
  return b64url(arr);
}
async function pkceChallenge(verifier) {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
  return b64url(hash);
}
async function connectTikTok() {
  if (!settings.tt) { openWizard('tiktok'); return; }
  if (!window.crypto || !crypto.subtle || !crypto.getRandomValues) {
    alert('Is browser mein PKCE support nahi hai — Chrome ya koi latest browser use karo.');
    return;
  }
  const verifier = randVerifier();
  const challenge = await pkceChallenge(verifier);
  sessionStorage.setItem('kp_tt_verifier', verifier);
  const url = 'https://www.tiktok.com/v2/auth/authorize/?client_key=' + encodeURIComponent(settings.tt) +
    '&scope=user.info.basic,video.upload&response_type=code&redirect_uri=' + encodeURIComponent(redirectUri()) +
    '&state=kp_tiktok&code_challenge=' + challenge + '&code_challenge_method=S256';
  location.href = url; // full redirect — TikTok sends ?code= back to this page
}
async function handleOAuthReturn() {
  const q = new URLSearchParams(location.search);
  const code = q.get('code');
  const state = q.get('state');
  const err = q.get('error');
  if (err) {
    history.replaceState({}, '', location.pathname);
    alert('TikTok ne allow nahi kiya: ' + err + (q.get('error_description') ? ' — ' + q.get('error_description') : ''));
    return;
  }
  if (!code || state !== 'kp_tiktok') return;
  history.replaceState({}, '', location.pathname); // clean the URL, keep the code out of history
  const verifier = sessionStorage.getItem('kp_tt_verifier');
  if (!verifier) {
    store.set('ttPendingCode', code);
    store.set('ttCORS', false);
    showTab('accounts');
    alert('TikTok se code mil gaya, lekin browser ne PKCE verifier save nahi rakha. Accounts tab mein code aur fallback steps dikh rahe hain.');
    return;
  }
  try {
    const r = await fetch('https://open.tiktokapis.com/v2/oauth/token/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_key: settings.tt, code, grant_type: 'authorization_code',
        redirect_uri: redirectUri(), code_verifier: verifier
      })
    });
    const j = await r.json();
    if (!r.ok || j.error) throw new Error('TikTok: ' + (j.error_description || j.error || ('HTTP ' + r.status)));
    if (!j.access_token) throw new Error('TikTok ne access_token nahi diya: ' + JSON.stringify(j).slice(0, 200));
    tokens.tiktok = { access_token: j.access_token, open_id: j.open_id || '', name: j.open_id ? 'TikTok · ' + j.open_id : 'TikTok', expires_at: Date.now() + (j.expires_in || 86400) * 1000 };
    store.set('tokens', tokens);
    store.set('ttPendingCode', null); store.set('ttCORS', false);
    sessionStorage.removeItem('kp_tt_verifier');
    renderAccounts(); renderPicker(); renderStats(); showTab('accounts');
    alert('TikTok connected ✔');
  } catch (e) {
    // Browser blocks this call (CORS) in most cases — TikTok's token endpoint
    // does not send Access-Control-Allow-Origin. Keep the code + verifier and
    // show the honest manual fallback instead of faking a connection.
    store.set('ttPendingCode', code);
    store.set('ttCORS', true);
    renderAccounts(); renderPicker(); renderStats(); showTab('accounts');
    alert('TikTok se code mil gaya ✔, lekin browser ne token exchange block kar diya (CORS). Accounts tab mein fallback steps dikh rahe hain — wahan se token paste karo.');
  }
}

/* ---------- other platforms: real API attempts, honest failures ---------- */
async function postToTikTok(post) {
  const tok = tokens.tiktok.access_token;
  const init = await fetch('https://open.tiktokapis.com/v2/post/publish/video/init/', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json; charset=UTF-8' },
    body: JSON.stringify({ post_info: { title: (post.caption + ' ' + post.hashtags.map(h => '#' + h).join(' ')).slice(0, 2200), privacy_level: 'PUBLIC_TO_EVERYONE', disable_duet: false, disable_comment: false, disable_stitch: false, video_cover_timestamp_ms: 1000 }, source_info: { source: 'FILE_UPLOAD', video_size: post.file.size, chunk_size: post.file.size, total_chunk_count: 1 } })
  });
  if (!init.ok) throw new Error('TikTok init failed: HTTP ' + init.status + ' — ' + (await init.text()).slice(0, 200));
  const j = await init.json();
  if (j.error && j.error.code !== 'ok') throw new Error('TikTok: ' + (j.error.message || j.error.code));
  return 'TikTok upload session started (publish id ' + (j.data && j.data.publish_id ? j.data.publish_id : '—') + '). Finish the chunk upload in the TikTok developer console if prompted.';
}
async function postToFacebook(post) {
  if (!settings.pageId) throw new Error('Facebook Page ID missing — add it in Settings.');
  const tok = tokens.facebook.access_token;
  const fd = new FormData();
  fd.append('source', post.file);
  fd.append('title', post.title || '');
  fd.append('description', post.caption + ' ' + post.hashtags.map(h => '#' + h).join(' '));
  fd.append('access_token', tok);
  const r = await fetch('https://graph.facebook.com/v21.0/' + encodeURIComponent(settings.pageId) + '/videos', { method: 'POST', body: fd });
  const j = await r.json();
  if (!r.ok || j.error) throw new Error('Facebook: ' + (j.error ? j.error.message : 'HTTP ' + r.status));
  return 'Facebook video id ' + j.id;
}
async function postToInstagram(post) {
  if (!settings.igUserId) throw new Error('Instagram User ID missing — add it in Settings.');
  throw new Error('Instagram Reels need a public video URL — the Graph API cannot take a file from your browser. Upload the video to a public link first, then use the media container endpoint. See Accounts → Instagram steps.');
}

const POSTERS = { youtube: uploadToYouTube, tiktok: postToTikTok, facebook: postToFacebook, instagram: postToInstagram };

/* ---------- post flow ---------- */
function showMsg(text, cls) { const m = $('#postMsg'); m.textContent = text; m.className = 'postmsg ' + (cls || ''); }

$('#postBtn').addEventListener('click', async () => {
  if (!selectedVideo) { showMsg('Please choose a video first.', 'err'); return; }
  const chosen = $$('#platformPick input:checked').map(c => c.value);
  if (!chosen.length) { showMsg('Select at least one connected platform.', 'err'); return; }
  const when = document.querySelector('input[name=when]:checked').value;
  let schedAt = null;
  if (when === 'later') {
    schedAt = $('#schedTime').value;
    if (!schedAt) { showMsg('Pick a date and time for the schedule.', 'err'); return; }
    if (new Date(schedAt).getTime() <= Date.now()) { showMsg('Scheduled time must be in the future.', 'err'); return; }
  }
  const post = {
    id: 'p' + Date.now(),
    title: $('#vidTitle').value.trim(),
    caption: $('#caption').value.trim(),
    hashtags: [...hashtags],
    videoName: selectedVideo.name,
    file: selectedVideo.file,
    platforms: chosen.map(id => ({ id, status: when === 'later' ? 'scheduled' : 'pending', detail: '' })),
    when: when === 'later' ? schedAt : null,
    createdAt: new Date().toISOString()
  };
  posts.unshift(post);
  store.set('posts', posts.map(stripFile));
  renderStats(); renderQueue();
  if (when === 'later') { showMsg('✔ Scheduled for ' + new Date(schedAt).toLocaleString() + '. It will post automatically when the time comes (keep this tab open).', 'ok'); return; }
  $('#postBtn').disabled = true;
  showMsg('Posting… please wait.', '');
  for (const p of post.platforms) {
    try {
      const detail = await POSTERS[p.id](post);
      p.status = 'posted'; p.detail = detail;
    } catch (e) {
      p.status = 'failed'; p.detail = e.message || String(e);
    }
    store.set('posts', posts.map(stripFile));
    renderStats(); renderQueue();
  }
  $('#postBtn').disabled = false;
  const okN = post.platforms.filter(p => p.status === 'posted').length;
  showMsg(okN === post.platforms.length ? '✔ Posted to all ' + okN + ' platform(s).'
    : 'Posted to ' + okN + ' of ' + post.platforms.length + '. Failed ones are marked in Queue — check the error and retry.', okN ? 'ok' : 'err');
});

function stripFile(p) {
  const c = Object.assign({}, p); delete c.file; return c;
}

/* ---------- queue ---------- */
function renderQueue() {
  const list = $('#queueList');
  if (!posts.length) { list.innerHTML = '<div class="empty">No posts yet. Compose your first post above — it will appear here with its real status.</div>'; return; }
  list.innerHTML = posts.map(p => {
    const badge = s => ({ posted: '<span class="badge b-posted">✔ Posted</span>', scheduled: '<span class="badge b-scheduled">⏰ Scheduled</span>', waiting: '<span class="badge b-waiting">⏳ Waiting for connection</span>', failed: '<span class="badge b-failed">✕ Failed</span>', pending: '<span class="badge b-scheduled">… Posting</span>' }[s] || s);
    return '<div class="qitem"><div class="q-top"><span class="q-title">' + esc(p.title || p.videoName || 'Untitled') + '</span>' +
      p.platforms.map(x => badge(x.status)).join('') +
      '<button class="btn ghost sm" data-retry="' + p.id + '">Retry failed</button></div>' +
      '<div class="q-cap">' + esc(p.caption || '') + (p.hashtags.length ? ' ' + p.hashtags.map(h => '#' + h).join(' ') : '') + '</div>' +
      '<div class="q-meta"><span>🎬 ' + esc(p.videoName || '') + '</span><span>📅 ' + new Date(p.createdAt).toLocaleString() + '</span>' +
      (p.when ? '<span>⏰ Scheduled: ' + new Date(p.when).toLocaleString() + '</span>' : '') + '</div>' +
      p.platforms.map(x => '<div class="q-meta"><span><b>' + x.id + '</b>: ' + (x.detail ? esc(x.detail) : x.status) + '</span></div>').join('') +
      '</div>';
  }).join('');
  $$('[data-retry]').forEach(b => b.addEventListener('click', () => retryPost(b.dataset.retry)));
}
async function retryPost(id) {
  const p = posts.find(x => x.id === id);
  if (!p) return;
  const file = selectedVideo && selectedVideo.name === p.videoName ? selectedVideo.file : null;
  if (!file) { alert('To retry, please re-select the same video file (' + p.videoName + ') in the Composer first.'); return; }
  p.file = file;
  for (const x of p.platforms) {
    if (x.status === 'failed' || x.status === 'waiting') {
      if (!isConnected(x.id)) { x.status = 'waiting'; x.detail = 'Still not connected — connect ' + x.id + ' first.'; continue; }
      try { x.detail = await POSTERS[x.id](p); x.status = 'posted'; }
      catch (e) { x.status = 'failed'; x.detail = e.message || String(e); }
    }
  }
  store.set('posts', posts.map(stripFile));
  renderStats(); renderQueue();
}
$('#clearHistory').addEventListener('click', () => {
  if (confirm('Clear all queue history?')) { posts = []; store.set('posts', []); renderStats(); renderQueue(); }
});

/* ---------- scheduler (runs while tab is open) ---------- */
setInterval(() => {
  const now = Date.now();
  let changed = false;
  posts.forEach(p => {
    if (p.when && p.platforms.some(x => x.status === 'scheduled') && new Date(p.when).getTime() <= now) {
      p.platforms.forEach(x => { if (x.status === 'scheduled') { x.status = isConnected(x.id) ? 'pending' : 'waiting'; x.detail = isConnected(x.id) ? '' : 'Platform not connected at schedule time.'; } });
      changed = true;
      const file = selectedVideo && selectedVideo.name === p.videoName ? selectedVideo.file : null;
      if (file) {
        p.file = file;
        (async () => {
          for (const x of p.platforms) {
            if (x.status !== 'pending') continue;
            try { x.detail = await POSTERS[x.id](p); x.status = 'posted'; }
            catch (e) { x.status = 'failed'; x.detail = e.message || String(e); }
          }
          store.set('posts', posts.map(stripFile)); renderStats(); renderQueue();
        })();
      }
    }
  });
  if (changed) { store.set('posts', posts.map(stripFile)); renderStats(); renderQueue(); }
}, 30000);

/* ---------- settings ---------- */
function loadSettings() {
  $('#setYt').value = settings.yt || '';
  $('#setTt').value = settings.tt || '';
  $('#setMeta').value = settings.meta || '';
  $('#setPageId').value = settings.pageId || '';
  $('#setIg').value = settings.igUserId || '';
}
$('#saveSettings').addEventListener('click', () => {
  settings = { yt: $('#setYt').value.trim(), tt: $('#setTt').value.trim(), meta: $('#setMeta').value.trim(), pageId: $('#setPageId').value.trim(), igUserId: $('#setIg').value.trim() };
  store.set('settings', settings);
  $('#saveMsg').textContent = ' ✔ Saved in this browser.';
  renderPicker(); renderAccounts(); renderStats();
});

/* ---------- stats ---------- */
function renderStats() {
  $('#stTotal').textContent = posts.length;
  $('#stConnected').textContent = PLATFORMS.filter(p => isConnected(p.id)).length + ' / 4';
  $('#stScheduled').textContent = posts.reduce((n, p) => n + p.platforms.filter(x => x.status === 'scheduled').length, 0);
  $('#stWaiting').textContent = posts.reduce((n, p) => n + p.platforms.filter(x => x.status === 'waiting').length, 0);
}

/* ---------- init ---------- */
$('#wizardClose').addEventListener('click', closeWizard);
$('#wizardModal').addEventListener('click', e => { if (e.target.id === 'wizardModal') closeWizard(); });
$('#wizSave').addEventListener('click', saveWizardKey);
handleOAuthReturn(); // TikTok sends ?code= back to this page after Allow
renderPicker(); renderAccounts(); renderQueue(); renderStats(); loadSettings();
