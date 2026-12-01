const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const fs = require('fs');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*", methods: ["GET", "POST"] },
  maxHttpBufferSize: 20 * 1024 * 1024
});

const PORT = process.env.PORT || 3000;
const DB_FILE = path.join(__dirname, 'flagd_database.json');

app.use(express.json({ limit: '20mb' }));
app.use(express.static(__dirname));

function getHtmlPath() {
  const names = [
    'index.html',
    'FLAGD_India_Clean_Settings.html',
    'FLAGD_India_Realtime.html',
    'FLAGD_India_Pro.html'
  ];
  for (const n of names) {
    const p = path.join(__dirname, n);
    if (fs.existsSync(p)) return p;
  }
  const files = fs.readdirSync(__dirname);
  const found = files.find(f => f.toLowerCase().endsWith('.html'));
  return found ? path.join(__dirname, found) : null;
}

const fallbackHtml = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
<title>FLAGD India</title>
<style>
  :root {
    --bg: #07070b; --card: #11111a; --elevated: #171723; --input: #1d1d2c;
    --border: rgba(255,255,255,0.12); --text: #f5f5fa; --muted: #9898b8;
    --saffron: #ff9933; --red: #ff2e55; --green: #00e676; --violet: #7c4dff;
  }
  body.light {
    --bg: #f3f4f8; --card: #ffffff; --elevated: #f8f9fc; --input: #eef0f6;
    --border: rgba(0,0,0,0.12); --text: #14141f; --muted: #5c5c78;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
  body { background: var(--bg); color: var(--text); min-height: 100vh; padding-bottom: 80px; display: flex; flex-direction: column; align-items: center; }
  header { width: 100%; max-width: 640px; position: sticky; top: 0; z-index: 50; background: var(--card); border-bottom: 1px solid var(--border); padding: 12px 16px; display: flex; justify-content: space-between; align-items: center; }
  .btn { border: none; border-radius: 10px; padding: 9px 14px; font-weight: 700; cursor: pointer; font-size: 13px; }
  .btn-primary { background: linear-gradient(135deg, var(--saffron), var(--red)); color: #fff; }
  .btn-sec { background: var(--input); color: var(--text); border: 1px solid var(--border); }
  .wrap { width: 100%; max-width: 640px; padding: 14px 16px; }
  .card { background: var(--card); border: 1px solid var(--border); border-radius: 16px; padding: 15px; margin-bottom: 12px; }
  .auth { position: fixed; inset: 0; background: rgba(7,7,11,0.96); z-index: 200; display: flex; align-items: center; justify-content: center; padding: 16px; }
  .auth.hidden { display: none; }
  .inp { width: 100%; background: var(--input); border: 1px solid var(--border); color: var(--text); padding: 10px 12px; border-radius: 10px; margin-bottom: 10px; font-size: 14px; outline: none; }
  .modal { position: fixed; inset: 0; background: rgba(0,0,0,0.75); z-index: 300; display: none; align-items: center; justify-content: center; padding: 16px; }
  .modal.open { display: flex; }
  .nav { position: fixed; bottom: 0; width: 100%; max-width: 640px; background: var(--card); border-top: 1px solid var(--border); display: grid; grid-template-columns: repeat(4,1fr); padding: 8px 0; z-index: 100; }
  .nav button { background: none; border: none; color: var(--muted); font-size: 11px; font-weight: 700; cursor: pointer; }
  .nav button.active { color: var(--saffron); }
  .msg { max-width: 78%; padding: 9px 13px; border-radius: 14px; margin-bottom: 8px; font-size: 13.5px; }
  .msg.out { margin-left: auto; background: var(--violet); color: #fff; }
  .msg.in { background: var(--input); color: var(--text); }
</style>
</head>
<body>
  <div class="auth" id="authBox">
    <div class="card" style="width:100%; max-width:400px;">
      <h2 style="margin-bottom:6px;">FLAGD INDIA</h2>
      <p style="font-size:12.5px; color:var(--muted); margin-bottom:12px;">Phone + OTP + Password se login ya register karein.</p>
      <div style="display:flex; gap:8px; margin-bottom:12px;">
        <button class="btn btn-primary" style="flex:1;" id="mLogin" onclick="setMode('login')">Login</button>
        <button class="btn btn-sec" style="flex:1;" id="mReg" onclick="setMode('reg')">Register</button>
      </div>
      <input class="inp" id="ph" placeholder="Mobile (e.g. 9876543210)">
      <div style="display:flex; gap:8px;">
        <input class="inp" id="otpVal" placeholder="6-digit OTP">
        <button class="btn btn-sec" style="height:40px;" onclick="makeOtp()">Get OTP</button>
      </div>
      <div id="otpNote" style="font-size:11px; color:var(--green); margin-bottom:8px;"></div>
      <input class="inp" type="password" id="pw" placeholder="Password">
      <div id="regBox" style="display:none;">
        <input class="inp" id="nm" placeholder="Display Name">
        <input class="inp" id="ct" placeholder="City">
      </div>
      <button class="btn btn-primary" style="width:100%;" onclick="submitAuth()">Continue</button>
      <div style="text-align:center; font-size:11px; color:var(--muted); margin-top:12px;">Made by Suraj</div>
    </div>
  </div>

  <header>
    <div style="font-weight:800; font-size:16px;" onclick="showTab('feed')">🚩 FLAGD INDIA</div>
    <button class="btn btn-sec" onclick="openSettings()">⚙️ Settings</button>
  </header>

  <div class="wrap">
    <div id="tab-feed"></div>
    <div id="tab-chat" style="display:none;"></div>
    <div id="tab-profile" style="display:none;"></div>
    <div style="text-align:center; font-size:11.5px; color:var(--muted); margin-top:24px;">Made by Suraj</div>
  </div>

  <div class="modal" id="setModal">
    <div class="card" style="width:100%; max-width:380px;">
      <div style="display:flex; justify-content:space-between; margin-bottom:12px;">
        <h3>⚙️ Settings</h3>
        <button class="btn btn-sec" onclick="closeSettings()">✕</button>
      </div>
      <button class="btn btn-sec" style="width:100%; margin-bottom:10px;" onclick="toggleTheme()">Toggle Dark / Light Theme</button>
      <button class="btn btn-primary" style="width:100%;" onclick="logoutNow()">Logout</button>
    </div>
  </div>

  <nav class="nav">
    <button class="active" id="n-feed" onclick="showTab('feed')">🏠<br>Feed</button>
    <button onclick="quickPost()">➕<br>Post</button>
    <button id="n-chat" onclick="showTab('chat')">💬<br>Chats</button>
    <button id="n-profile" onclick="showTab('profile')">👤<br>Profile</button>
  </nav>

<script src="/socket.io/socket.io.js"></script>
<script>
  const socket = typeof io !== 'undefined' ? io() : null;
  let mode = 'login', otpCode = null, me = JSON.parse(localStorage.getItem('flagd_me') || 'null');
  let users = {}, posts = [], chatWith = null, msgs = [];

  function norm(p) {
    const d = String(p||'').replace(/\D/g,'');
    if (d.length === 10) return '+91' + d;
    if (d.length === 12 && d.startsWith('91')) return '+' + d;
    return d ? '+' + d : '';
  }
  function setMode(m) {
    mode = m;
    document.getElementById('regBox').style.display = m === 'reg' ? 'block' : 'none';
  }
  function makeOtp() {
    otpCode = String(Math.floor(100000 + Math.random()*900000));
    document.getElementById('otpVal').value = otpCode;
    document.getElementById('otpNote').textContent = 'OTP: ' + otpCode;
  }
  function submitAuth() {
    const phone = norm(document.getElementById('ph').value);
    const otp = document.getElementById('otpVal').value.trim();
    const password = document.getElementById('pw').value;
    if (!phone || phone.length < 11) return alert('Valid phone daalein');
    if (!otpCode || otp !== otpCode) return alert('Pehle Get OTP par click karein');
    if (!password || password.length < 4) return alert('Password kam se kam 4 letters ka ho');

    if (mode === 'reg') {
      socket.emit('register_user', {
        phone, password,
        name: document.getElementById('nm').value.trim() || 'User',
        city: document.getElementById('ct').value.trim() || 'India',
        otpVerified: true
      }, (r) => {
        if (!r || !r.ok) return alert((r && r.error) || 'Error');
        me = r.user; localStorage.setItem('flagd_me', JSON.stringify(me));
        document.getElementById('authBox').classList.add('hidden');
        renderAll();
      });
    } else {
      socket.emit('login_user', { phone, password, otpVerified: true }, (r) => {
        if (!r || !r.ok) return alert((r && r.error) || 'Error');
        me = r.user; localStorage.setItem('flagd_me', JSON.stringify(me));
        document.getElementById('authBox').classList.add('hidden');
        renderAll();
      });
    }
  }
  function logoutNow() { localStorage.removeItem('flagd_me'); me = null; document.getElementById('authBox').classList.remove('hidden'); }
  function openSettings() { document.getElementById('setModal').classList.add('open'); }
  function closeSettings() { document.getElementById('setModal').classList.remove('open'); }
  function toggleTheme() { document.body.classList.toggle('light'); }

  function showTab(t) {
    ['feed','chat','profile'].forEach(x => document.getElementById('tab-'+x).style.display = x===t ? 'block' : 'none');
    renderAll();
  }
  function quickPost() {
    if (!me) return;
    const text = prompt('Apni baat likhein:');
    if (text && text.trim()) socket.emit('new_post', { authorPhone: me.phone, category: 'General', text: text.trim() });
  }
  function vote(id, type) { socket.emit('vote_post', { postId: id, type }); }
  function openDm(p) {
    chatWith = p;
    socket.emit('get_dm_history', { myPhone: me.phone, partnerPhone: p }, (list) => { msgs = list || []; renderChat(); });
  }
  function sendDm() {
    const inp = document.getElementById('dmBox');
    if (!inp || !inp.value.trim() || !chatWith) return;
    socket.emit('send_dm', { senderPhone: me.phone, receiverPhone: chatWith, text: inp.value.trim() });
    inp.value = '';
  }

  function renderFeed() {
    document.getElementById('tab-feed').innerHTML = posts.map(p => {
      const u = users[p.authorPhone] || { name: 'User', city: 'India' };
      return '<div class="card"><div style="font-weight:800;">' + u.name + ' <span style="font-size:11px; color:var(--muted);">• ' + u.city + '</span></div><p style="margin:10px 0;">' + p.text + '</p><div style="display:flex; gap:8px;"><button class="btn btn-sec" onclick="vote(' + p.id + ','red')">🚩 Red (' + p.redVotes + ')</button><button class="btn btn-sec" onclick="vote(' + p.id + ','green')">🟢 Green (' + p.greenVotes + ')</button></div></div>';
    }).join('');
  }
  function renderChat() {
    const others = Object.values(users).filter(u => me && u.phone !== me.phone);
    let html = '<div class="card"><b>Users:</b><div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:8px;">' +
      others.map(u => '<button class="btn btn-sec" onclick="openDm('' + u.phone + '')">' + u.name + '</button>').join('') + '</div></div>';
    if (chatWith) {
      const partner = users[chatWith] || { name: chatWith };
      html += '<div class="card"><div style="font-weight:800; margin-bottom:10px;">Chat with ' + partner.name + '</div>' +
        msgs.map(m => '<div class="msg ' + (m.senderPhone === me.phone ? 'out' : 'in') + '">' + m.text + '</div>').join('') +
        '<div style="display:flex; gap:8px; margin-top:10px;"><input class="inp" id="dmBox" style="margin:0;" placeholder="Message..."><button class="btn btn-primary" onclick="sendDm()">Send</button></div></div>';
    }
    document.getElementById('tab-chat').innerHTML = html;
  }
  function renderProfile() {
    if (!me) return;
    document.getElementById('tab-profile').innerHTML = '<div class="card"><h3>' + me.name + '</h3><p style="color:var(--muted); margin-top:4px;">' + me.city + ' • ' + me.phone + '</p></div>';
  }
  function renderAll() { renderFeed(); renderChat(); renderProfile(); }

  if (socket) {
    socket.on('init_data', d => { users = d.users || {}; posts = d.posts || []; if (me && users[me.phone]) { me = users[me.phone]; document.getElementById('authBox').classList.add('hidden'); } renderAll(); });
    socket.on('users_updated', u => { users = u || {}; renderAll(); });
    socket.on('posts_updated', p => { posts = p || []; renderAll(); });
    socket.on('new_dm', m => { if (me && ((m.senderPhone===me.phone && m.receiverPhone===chatWith) || (m.senderPhone===chatWith && m.receiverPhone===me.phone))) { msgs.push(m); renderChat(); } });
  }
  if (me) { document.getElementById('authBox').classList.add('hidden'); renderAll(); }
</script>
</body>
</html>`;

app.get('/', (req, res) => {
  const htmlPath = getHtmlPath();
  if (htmlPath) return res.sendFile(htmlPath);
  res.type('html').send(fallbackHtml);
});

const seed = {
  users: {
    "+919876543210": { phone: "+919876543210", passwordHash: Buffer.from("pass123").toString("base64"), name: "PatnaBoy", city: "Patna, Bihar", followers: [], following: [], online: false },
    "+919123456789": { phone: "+919123456789", passwordHash: Buffer.from("pass123").toString("base64"), name: "QueenOfMumbai", city: "Mumbai, MH", followers: [], following: [], online: false }
  },
  posts: [{ id: 1, authorPhone: "+919876543210", category: "General", text: "FLAGD India live on Render!", redVotes: 5, greenVotes: 25 }],
  messages: {}
};

function loadDB() {
  try {
    if (fs.existsSync(DB_FILE)) {
      const p = JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
      return { users: p.users || seed.users, posts: p.posts || seed.posts, messages: p.messages || {} };
    }
  } catch (e) {}
  return JSON.parse(JSON.stringify(seed));
}
let db = loadDB();
function saveDB() { try { fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2)); } catch (e) {} }
function norm(p) {
  const d = String(p||'').replace(/\D/g,'');
  if (d.length === 10) return '+91' + d;
  if (d.length === 12 && d.startsWith('91')) return '+' + d;
  return d ? '+' + d : '';
}
function safeUsers() {
  return Object.fromEntries(Object.entries(db.users).map(([k, v]) => { const { passwordHash, ...s } = v; return [k, s]; }));
}

let sockToPhone = {}, phoneToSock = {};

io.on('connection', (socket) => {
  socket.emit('init_data', { users: safeUsers(), posts: db.posts });

  socket.on('register_user', ({ phone, password, name, city, otpVerified }, cb) => {
    if (!otpVerified) return cb && cb({ ok: false, error: 'OTP zaroori hai' });
    const p = norm(phone);
    if (!p || p.length < 11) return cb && cb({ ok: false, error: 'Valid phone daalein' });
    if (!password || String(password).length < 4) return cb && cb({ ok: false, error: 'Password 4+ letters ka ho' });
    if (db.users[p]) return cb && cb({ ok: false, error: 'Number pehle se registered hai' });
    db.users[p] = { phone: p, passwordHash: Buffer.from(String(password)).toString('base64'), name: (name||'User').trim(), city: (city||'India').trim(), followers: [], following: [], online: true };
    sockToPhone[socket.id] = p; phoneToSock[p] = socket.id;
    saveDB(); io.emit('users_updated', safeUsers());
    const { passwordHash, ...u } = db.users[p];
    cb && cb({ ok: true, user: u });
  });

  socket.on('login_user', ({ phone, password, otpVerified }, cb) => {
    if (!otpVerified) return cb && cb({ ok: false, error: 'OTP zaroori hai' });
    const p = norm(phone);
    const u = db.users[p];
    if (!u) return cb && cb({ ok: false, error: 'Number registered nahi hai' });
    if (u.passwordHash !== Buffer.from(String(password)).toString('base64')) return cb && cb({ ok: false, error: 'Galat password' });
    u.online = true; sockToPhone[socket.id] = p; phoneToSock[p] = socket.id;
    saveDB(); io.emit('users_updated', safeUsers());
    const { passwordHash, ...safe } = u;
    cb && cb({ ok: true, user: safe });
  });

  socket.on('new_post', ({ authorPhone, category, text }) => {
    db.posts.unshift({ id: Date.now(), authorPhone: norm(authorPhone), category: category||'General', text, redVotes: 0, greenVotes: 1 });
    saveDB(); io.emit('posts_updated', db.posts);
  });

  socket.on('vote_post', ({ postId, type }) => {
    const post = db.posts.find(x => x.id === postId);
    if (!post) return;
    if (type === 'red') post.redVotes++;
    if (type === 'green') post.greenVotes++;
    saveDB(); io.emit('posts_updated', db.posts);
  });

  socket.on('get_dm_history', ({ myPhone, partnerPhone }, cb) => {
    const key = [norm(myPhone), norm(partnerPhone)].sort().join('__');
    cb && cb(db.messages[key] || []);
  });

  socket.on('send_dm', ({ senderPhone, receiverPhone, text }) => {
    const s = norm(senderPhone), r = norm(receiverPhone);
    const key = [s, r].sort().join('__');
    if (!db.messages[key]) db.messages[key] = [];
    const msg = { id: Date.now(), senderPhone: s, receiverPhone: r, text };
    db.messages[key].push(msg); saveDB();
    if (phoneToSock[s]) io.to(phoneToSock[s]).emit('new_dm', msg);
    if (phoneToSock[r] && phoneToSock[r] !== phoneToSock[s]) io.to(phoneToSock[r]).emit('new_dm', msg);
  });

  socket.on('disconnect', () => {
    const p = sockToPhone[socket.id];
    if (p && db.users[p]) { db.users[p].online = false; delete sockToPhone[socket.id]; delete phoneToSock[p]; io.emit('users_updated', safeUsers()); }
  });
});

server.listen(PORT, () => console.log('Server running on port ' + PORT));
