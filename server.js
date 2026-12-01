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

function resolveHtmlEntry() {
  const candidates = [
    'index.html',
    'FLAGD_India_Clean_Settings.html',
    'FLAGD_India_Realtime.html',
    'FLAGD_India_Pro.html'
  ];
  for (const name of candidates) {
    const fullPath = path.join(__dirname, name);
    if (fs.existsSync(fullPath)) return fullPath;
  }
  try {
    const files = fs.readdirSync(__dirname);
    const found = files.find(f => f.toLowerCase().endsWith('.html'));
    if (found) return path.join(__dirname, found);
  } catch (err) {
    console.error("Error scanning directory for HTML:", err);
  }
  return null;
}

const embeddedFallbackHtml = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
<title>FLAGD India — Social & Confession Platform</title>
<style>
  :root {
    --bg-canvas: #07070b;
    --bg-surface: #11111a;
    --bg-elevated: #171723;
    --bg-input: #1d1d2c;
    --border-subtle: rgba(255, 255, 255, 0.08);
    --border-strong: rgba(255, 255, 255, 0.16);
    --text-primary: #f5f5fa;
    --text-secondary: #9898b8;
    --text-muted: #6c6c8a;
    --brand-saffron: #ff9933;
    --brand-red: #ff2e55;
    --brand-green: #00e676;
    --brand-violet: #7c4dff;
    --msg-sent: linear-gradient(135deg, #6d3bff, #512da8);
    --msg-recv: #1e1e2e;
    --radius-sm: 10px;
    --radius-md: 14px;
    --radius-lg: 20px;
    --radius-xl: 26px;
    --shadow-card: 0 12px 32px rgba(0, 0, 0, 0.42);
  }
  body.light-theme {
    --bg-canvas: #f3f4f8;
    --bg-surface: #ffffff;
    --bg-elevated: #f8f9fc;
    --bg-input: #eef0f6;
    --border-subtle: rgba(0, 0, 0, 0.08);
    --border-strong: rgba(0, 0, 0, 0.16);
    --text-primary: #14141f;
    --text-secondary: #4e4e6a;
    --text-muted: #787896;
    --msg-recv: #eef0f6;
    --shadow-card: 0 8px 24px rgba(0, 0, 0, 0.06);
  }
  * { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", Roboto, Helvetica, Arial, sans-serif; -webkit-tap-highlight-color: transparent; }
  body { background-color: var(--bg-canvas); color: var(--text-primary); min-height: 100vh; display: flex; flex-direction: column; align-items: center; padding-bottom: 88px; }
  .auth-overlay { position: fixed; inset: 0; background: radial-gradient(circle at 50% 0%, #1d1538, #07070b 72%); z-index: 600; display: flex; align-items: center; justify-content: center; padding: 18px; overflow-y: auto; }
  .auth-overlay.hidden { display: none; }
  .auth-panel { width: 100%; max-width: 430px; background: #11111a; border: 1px solid rgba(255,255,255,0.16); border-radius: var(--radius-xl); padding: 26px 22px; color: #f5f5fa; }
  .brand-chip { display: inline-flex; align-items: center; gap: 6px; padding: 5px 11px; border-radius: 999px; font-size: 11px; font-weight: 700; background: rgba(255,153,51,0.12); border: 1px solid rgba(255,153,51,0.3); color: #ffb86c; margin-bottom: 12px; }
  .auth-title { font-size: 25px; font-weight: 900; background: linear-gradient(90deg, #ff9933 0%, #ffffff 50%, #22c55e 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; margin-bottom: 6px; }
  .auth-subtitle { font-size: 13px; color: #9898b8; line-height: 1.5; margin-bottom: 18px; }
  .segmented-control { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; background: #1d1d2c; padding: 4px; border-radius: var(--radius-md); margin-bottom: 16px; }
  .seg-btn { padding: 9px 12px; border: none; border-radius: var(--radius-sm); background: transparent; color: #9898b8; font-size: 12.5px; font-weight: 700; cursor: pointer; }
  .seg-btn.active { background: var(--brand-violet); color: #fff; }
  .field-group { margin-bottom: 12px; }
  .field-label { display: block; font-size: 11.5px; font-weight: 700; color: var(--text-secondary); margin-bottom: 5px; }
  .input-control { width: 100%; background: var(--bg-input); border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: 11px 14px; color: var(--text-primary); font-size: 13.5px; outline: none; }
  .auth-panel .input-control { background: #1d1d2c; border-color: rgba(255,255,255,0.08); color: #f5f5fa; }
  .otp-flex { display: flex; gap: 8px; }
  .btn-otp { background: rgba(255,153,51,0.14); border: 1px solid rgba(255,153,51,0.4); color: #ffb86c; border-radius: var(--radius-md); padding: 0 14px; font-size: 12px; font-weight: 800; white-space: nowrap; cursor: pointer; }
  .btn-primary { background: linear-gradient(135deg, var(--brand-saffron), var(--brand-red)); border: none; border-radius: var(--radius-md); padding: 12px 16px; color: #fff; font-size: 13.5px; font-weight: 800; cursor: pointer; }
  .btn-secondary { background: var(--bg-input); border: 1px solid var(--border-strong); border-radius: var(--radius-md); padding: 11px 14px; color: var(--text-primary); font-size: 13px; font-weight: 700; cursor: pointer; }
  .topbar { width: 100%; max-width: 660px; position: sticky; top: 0; z-index: 120; background: var(--bg-surface); border-bottom: 1px solid var(--border-subtle); padding: 11px 16px; display: flex; justify-content: space-between; align-items: center; }
  .brand-left { display: flex; align-items: center; gap: 10px; cursor: pointer; }
  .brand-mark { width: 36px; height: 36px; border-radius: 11px; background: linear-gradient(135deg, var(--brand-saffron), var(--brand-red)); display: flex; align-items: center; justify-content: center; font-size: 18px; }
  .brand-meta h2 { font-size: 16.5px; font-weight: 850; }
  .status-line { display: flex; align-items: center; gap: 5px; font-size: 10.5px; font-weight: 600; color: var(--brand-green); margin-top: 1px; }
  .status-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--brand-green); }
  .settings-trigger-btn { background: var(--bg-input); border: 1px solid var(--border-strong); color: var(--text-primary); padding: 7px 13px; border-radius: 12px; font-size: 12.5px; font-weight: 750; display: inline-flex; align-items: center; gap: 6px; cursor: pointer; }
  .workspace { width: 100%; max-width: 660px; padding: 14px 16px; }
  .view-panel { display: none; }
  .view-panel.active { display: block; }
  .filter-strip { display: flex; gap: 8px; overflow-x: auto; padding-bottom: 6px; margin-bottom: 14px; }
  .chip-btn { background: var(--bg-surface); border: 1px solid var(--border-subtle); color: var(--text-secondary); padding: 7px 14px; border-radius: 999px; font-size: 12px; font-weight: 700; white-space: nowrap; cursor: pointer; }
  .chip-btn.active { background: var(--brand-violet); border-color: var(--brand-violet); color: #fff; }
  .surface-card { background: var(--bg-surface); border: 1px solid var(--border-subtle); border-radius: var(--radius-lg); padding: 16px; margin-bottom: 14px; box-shadow: var(--shadow-card); }
  .card-head { display: flex; justify-content: space-between; align-items: center; gap: 10px; margin-bottom: 12px; }
  .author-trigger { display: flex; align-items: center; gap: 11px; cursor: pointer; }
  .avatar { width: 42px; height: 42px; border-radius: 50%; object-fit: cover; background: linear-gradient(135deg, var(--brand-violet), var(--brand-red)); display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 16px; color: #fff; flex-shrink: 0; }
  .avatar-xl { width: 80px; height: 80px; font-size: 30px; border: 2.5px solid var(--brand-saffron); }
  .author-info h4 { font-size: 14.5px; font-weight: 800; display: flex; align-items: center; gap: 6px; }
  .author-info span { font-size: 11.5px; color: var(--text-muted); }
  .online-indicator { width: 8px; height: 8px; border-radius: 50%; background: var(--brand-green); display: inline-block; }
  .follow-pill { background: rgba(124,77,255,0.16); border: 1px solid rgba(124,77,255,0.45); color: var(--brand-violet); padding: 6px 12px; border-radius: var(--radius-sm); font-size: 11.5px; font-weight: 700; cursor: pointer; }
  .follow-pill.following { background: transparent; border-color: var(--border-strong); color: var(--text-secondary); }
  .post-body { font-size: 14.5px; line-height: 1.58; margin-bottom: 12px; word-wrap: break-word; }
  .post-media img, .post-media video { width: 100%; max-height: 320px; border-radius: var(--radius-md); margin-bottom: 12px; background: #050508; object-fit: cover; }
  .poll-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .poll-btn { padding: 10px 12px; border-radius: var(--radius-md); border: 1px solid var(--border-subtle); background: var(--bg-input); font-size: 13px; font-weight: 750; cursor: pointer; }
  .poll-btn.red { color: #ff2e55; }
  .poll-btn.green { color: #00b862; }
  .discussion-area { margin-top: 13px; padding-top: 11px; border-top: 1px solid var(--border-subtle); }
  .comment-row { background: var(--bg-input); border-radius: var(--radius-sm); padding: 7px 10px; font-size: 12.5px; margin-bottom: 6px; }
  .comment-form { display: flex; gap: 8px; margin-top: 8px; }
  .stats-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; flex: 1; text-align: center; }
  .stat-value { font-size: 17px; font-weight: 850; }
  .stat-label { font-size: 11px; color: var(--text-muted); }
  .thread-item { background: var(--bg-surface); border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: 12px 14px; display: flex; align-items: center; gap: 12px; margin-bottom: 10px; cursor: pointer; }
  .chat-shell { background: var(--bg-surface); border: 1px solid var(--border-strong); border-radius: var(--radius-lg); display: flex; flex-direction: column; height: 74vh; overflow: hidden; }
  .chat-topbar { padding: 12px 15px; background: var(--bg-elevated); border-bottom: 1px solid var(--border-subtle); display: flex; justify-content: space-between; align-items: center; }
  .call-btn-group { display: flex; gap: 8px; }
  .btn-call { background: rgba(0,230,118,0.14); border: 1px solid rgba(0,230,118,0.42); color: #00c86b; border-radius: var(--radius-sm); padding: 7px 11px; font-size: 12px; font-weight: 800; cursor: pointer; }
  .message-stream { flex: 1; padding: 14px; overflow-y: auto; display: flex; flex-direction: column; gap: 10px; }
  .msg-bubble { max-width: 78%; padding: 10px 14px; border-radius: 16px; font-size: 13.5px; line-height: 1.45; word-wrap: break-word; }
  .msg-bubble.out { align-self: flex-end; background: var(--msg-sent); color: #fff; border-bottom-right-radius: 4px; }
  .msg-bubble.in { align-self: flex-start; background: var(--msg-recv); border: 1px solid var(--border-subtle); border-bottom-left-radius: 4px; }
  .msg-bubble img, .msg-bubble video { max-width: 220px; max-height: 220px; border-radius: 10px; margin-top: 6px; display: block; }
  .msg-bubble audio { width: 210px; height: 36px; margin-top: 6px; display: block; }
  .msg-meta { font-size: 10px; opacity: 0.7; text-align: right; margin-top: 4px; }
  .composer-bar { padding: 9px 11px; background: var(--bg-elevated); border-top: 1px solid var(--border-subtle); display: flex; align-items: center; gap: 7px; }
  .tool-icon-btn { background: var(--bg-input); border: 1px solid var(--border-subtle); color: var(--text-primary); border-radius: var(--radius-sm); padding: 9px 11px; font-size: 14px; cursor: pointer; }
  .tool-icon-btn.recording { background: rgba(255,46,85,0.22); border-color: var(--brand-red); color: #ff2e55; }
  .settings-section-title { font-size: 11px; font-weight: 800; text-transform: uppercase; color: var(--text-muted); margin: 14px 0 8px; }
  .setting-row { display: flex; justify-content: space-between; align-items: center; padding: 12px 14px; background: var(--bg-input); border: 1px solid var(--border-subtle); border-radius: var(--radius-md); margin-bottom: 8px; cursor: pointer; }
  .setting-row-info h4 { font-size: 13.5px; font-weight: 750; }
  .setting-row-info p { font-size: 11px; color: var(--text-muted); margin-top: 2px; }
  .switch { position: relative; display: inline-block; width: 44px; height: 24px; flex-shrink: 0; }
  .switch input { opacity: 0; width: 0; height: 0; }
  .slider { position: absolute; cursor: pointer; inset: 0; background-color: #3a3a52; transition: 0.25s; border-radius: 34px; }
  .slider:before { position: absolute; content: ""; height: 18px; width: 18px; left: 3px; bottom: 3px; background-color: white; transition: 0.25s; border-radius: 50%; }
  input:checked + .slider { background-color: var(--brand-violet); }
  input:checked + .slider:before { transform: translateX(20px); }
  .call-screen { position: fixed; inset: 0; background: rgba(7,7,12,0.96); z-index: 800; display: none; flex-direction: column; align-items: center; justify-content: space-between; padding: 32px 20px; color: #fff; }
  .call-screen.open { display: flex; }
  .stream-stage { width: 100%; max-width: 520px; display: flex; flex-direction: column; gap: 12px; align-items: center; }
  video.stream-view { width: 100%; max-height: 260px; border-radius: var(--radius-lg); background: #12121d; border: 1px solid rgba(255,255,255,0.16); object-fit: cover; }
  .call-actions-bar { display: flex; gap: 14px; }
  .btn-decline { background: var(--brand-red); color: #fff; border: none; border-radius: 999px; padding: 13px 24px; font-size: 14px; font-weight: 800; cursor: pointer; }
  .btn-accept { background: var(--brand-green); color: #06120b; border: none; border-radius: 999px; padding: 13px 24px; font-size: 14px; font-weight: 800; cursor: pointer; }
  .bottom-dock { position: fixed; bottom: 0; width: 100%; max-width: 660px; background: var(--bg-surface); border-top: 1px solid var(--border-subtle); display: grid; grid-template-columns: repeat(4, 1fr); padding: 8px 0; z-index: 250; }
  .dock-btn { background: none; border: none; color: var(--text-muted); display: flex; flex-direction: column; align-items: center; gap: 3px; font-size: 11px; font-weight: 700; cursor: pointer; }
  .dock-btn .ico { font-size: 18px; }
  .dock-btn.active { color: var(--brand-saffron); }
  .dialog-backdrop { position: fixed; inset: 0; background: rgba(0,0,0,0.8); display: none; align-items: center; justify-content: center; padding: 16px; z-index: 450; }
  .dialog-backdrop.open { display: flex; }
  .dialog-card { background: var(--bg-surface); border: 1px solid var(--border-strong); border-radius: var(--radius-xl); width: 100%; max-width: 460px; padding: 22px; max-height: 90vh; overflow-y: auto; }
  .toast-banner { position: fixed; top: 68px; left: 50%; transform: translateX(-50%) translateY(-18px); background: var(--bg-elevated); border: 1px solid rgba(255,153,51,0.45); color: var(--text-primary); padding: 9px 18px; border-radius: 999px; font-size: 12.5px; font-weight: 700; opacity: 0; pointer-events: none; transition: all 0.28s ease; z-index: 900; }
  .toast-banner.show { opacity: 1; transform: translateX(-50%) translateY(0); }
  .app-footer { margin-top: 26px; text-align: center; font-size: 11.5px; color: var(--text-muted); line-height: 1.6; padding: 16px 10px; border-top: 1px solid var(--border-subtle); }
</style>
</head>
<body>
  <div class="toast-banner" id="toastBanner">Notification</div>

  <div class="auth-overlay" id="authScreen">
    <div class="auth-panel">
      <div class="brand-chip">🇮🇳 FLAGD INDIA • SOCIAL & MESSAGING</div>
      <h1 class="auth-title">FLAGD INDIA</h1>
      <p class="auth-subtitle">Mobile number, OTP aur password se login karein. Apni profile banayein, posts karein, aur private chat ya audio/video calls karein.</p>
      <div class="segmented-control">
        <button class="seg-btn active" id="tabLogin" onclick="switchAuthMode('login')">Sign In</button>
        <button class="seg-btn" id="tabRegister" onclick="switchAuthMode('register')">Create Account</button>
      </div>
      <div class="field-group">
        <label class="field-label" style="color:#9898b8;">Mobile Number</label>
        <input type="tel" id="authPhone" class="input-control" placeholder="9876543210 or +919876543210">
      </div>
      <div class="field-group">
        <label class="field-label" style="color:#9898b8;">OTP Verification</label>
        <div class="otp-flex">
          <input type="text" id="authOtpInput" class="input-control" maxlength="6" placeholder="6-digit OTP">
          <button type="button" class="btn-otp" onclick="sendDemoOTP()">Send OTP</button>
        </div>
        <div id="otpStatusText" style="font-size: 11px; color: var(--brand-green); margin-top: 5px;"></div>
      </div>
      <div class="field-group">
        <label class="field-label" style="color:#9898b8;">Password</label>
        <input type="password" id="authPassword" class="input-control" placeholder="Minimum 4 characters">
      </div>
      <div id="registerFields" style="display: none;">
        <div class="field-group">
          <label class="field-label" style="color:#9898b8;">Display Name</label>
          <input type="text" id="regName" class="input-control" maxlength="20" placeholder="e.g., Suraj">
        </div>
        <div class="field-group">
          <label class="field-label" style="color:#9898b8;">City / State</label>
          <input type="text" id="regCity" class="input-control" maxlength="20" placeholder="e.g., Patna, Bihar">
        </div>
        <div class="field-group">
          <label class="field-label" style="color:#9898b8;">Bio</label>
          <input type="text" id="regBio" class="input-control" maxlength="95" placeholder="Short bio about yourself...">
        </div>
      </div>
      <button class="btn-primary" id="authSubmitBtn" style="width: 100%; margin-top: 6px;" onclick="handleAuthSubmit()">Continue to FLAGD</button>
      <div style="text-align: center; font-size: 11px; color: #6c6c8a; margin-top: 16px; line-height: 1.5;">
        Demo Credentials: <code>9876543210</code> / <code>pass123</code><br>
        Crafted with care • <strong>Made by Suraj</strong>
      </div>
    </div>
  </div>

  <header class="topbar">
    <div class="brand-left" onclick="switchTab('feed')">
      <div class="brand-mark">🚩</div>
      <div class="brand-meta">
        <h2>FLAGD INDIA</h2>
        <div class="status-line"><span class="status-dot"></span><span id="connLabel">Online</span></div>
      </div>
    </div>
    <button class="settings-trigger-btn" onclick="openSettingsDialog()"><span>⚙️</span><span>Settings</span></button>
  </header>

  <main class="workspace">
    <section class="view-panel active" id="view-feed">
      <div class="filter-strip">
        <button class="chip-btn active" onclick="setFeedFilter('all', this)">All Posts</button>
        <button class="chip-btn" onclick="setFeedFilter('following', this)">Following</button>
        <button class="chip-btn" onclick="setFeedFilter('Dating & Pyaar', this)">Dating</button>
        <button class="chip-btn" onclick="setFeedFilter('College & Exam', this)">College</button>
        <button class="chip-btn" onclick="setFeedFilter('Family & Ghar', this)">Family</button>
        <button class="chip-btn" onclick="setFeedFilter('Office & Boss', this)">Career</button>
      </div>
      <div id="feedList"></div>
    </section>

    <section class="view-panel" id="view-profile">
      <div id="profileViewBox"></div>
    </section>

    <section class="view-panel" id="view-chat">
      <div id="inboxPanel">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
          <h3 style="font-size: 16px; font-weight: 800;">Direct Messages & Calls</h3>
          <span style="font-size: 11.5px; color: var(--text-muted);">Private Room</span>
        </div>
        <div id="chatContactsList"></div>
      </div>
      <div id="conversationPanel" style="display: none;">
        <div class="chat-shell">
          <div class="chat-topbar">
            <div style="display:flex; align-items:center; gap:10px; cursor:pointer;" onclick="backToInbox()">
              <span style="font-size:18px; color:var(--text-secondary);">←</span>
              <div>
                <div id="dmPartnerTitle" style="font-size:14px; font-weight:800;">Partner</div>
                <div id="dmPartnerSub" style="font-size:11px; color:var(--brand-green);">Online</div>
              </div>
            </div>
            <div class="call-btn-group">
              <button class="btn-call" onclick="startCall('audio')">📞 Audio</button>
              <button class="btn-call" onclick="startCall('video')">🎥 Video</button>
            </div>
          </div>
          <div class="message-stream" id="dmMessageStream"></div>
          <div class="composer-bar">
            <input type="file" id="dmAttachmentInput" accept="image/*,video/*" style="display:none;" onchange="handleDmMedia(event)">
            <button type="button" class="tool-icon-btn" onclick="document.getElementById('dmAttachmentInput').click()">📎</button>
            <button type="button" class="tool-icon-btn" id="voiceBtn" onclick="toggleVoiceNote()">🎤</button>
            <input type="text" id="dmInput" class="input-control" style="padding: 9px 12px;" placeholder="Write a message..." onkeypress="if(event.key==='Enter') sendTextMessage()">
            <button type="button" class="btn-primary" style="padding: 9px 14px;" onclick="sendTextMessage()">Send</button>
          </div>
        </div>
      </div>
    </section>

    <footer class="app-footer">
      FLAGD India Social Platform • Real-Time Messaging, Media & Calling<br>
      <strong>Made by Suraj</strong>
    </footer>
  </main>

  <div class="dialog-backdrop" id="settingsDialog">
    <div class="dialog-card">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
        <h3 style="font-size:18px; font-weight:850;">⚙️ App Settings</h3>
        <button onclick="closeSettingsDialog()" style="background:none; border:none; color:var(--text-secondary); font-size:24px; cursor:pointer;">&times;</button>
      </div>
      <div class="settings-section-title">Appearance & Theme</div>
      <div class="setting-row">
        <div class="setting-row-info"><h4>Dark Mode</h4><p>Switch between Dark and Light theme</p></div>
        <label class="switch"><input type="checkbox" id="darkModeToggle" checked onchange="toggleAppTheme()"><span class="slider"></span></label>
      </div>
      <div class="settings-section-title">Privacy & Notifications</div>
      <div class="setting-row">
        <div class="setting-row-info"><h4>Show Online Status</h4><p>Let others see when you are active</p></div>
        <label class="switch"><input type="checkbox" id="onlineStatusToggle" checked onchange="saveAppPreferences()"><span class="slider"></span></label>
      </div>
      <div class="setting-row">
        <div class="setting-row-info"><h4>Allow Direct Messages & Calls</h4><p>Receive private chats and audio/video calls</p></div>
        <label class="switch"><input type="checkbox" id="allowDmToggle" checked onchange="saveAppPreferences()"><span class="slider"></span></label>
      </div>
      <div class="setting-row">
        <div class="setting-row-info"><h4>Sound & Toast Alerts</h4><p>Get instant alerts for new messages</p></div>
        <label class="switch"><input type="checkbox" id="alertsToggle" checked onchange="saveAppPreferences()"><span class="slider"></span></label>
      </div>
      <div class="settings-section-title">Account</div>
      <div class="setting-row" onclick="closeSettingsDialog(); openProfileDialog();">
        <div class="setting-row-info"><h4>✏️ Edit Profile, DP & Bio</h4><p>Update your name, city, bio, or photo</p></div>
        <span style="color:var(--text-muted); font-weight:700;">→</span>
      </div>
      <div class="setting-row" onclick="clearLocalChatCache()">
        <div class="setting-row-info"><h4>🧹 Clear Chat History Cache</h4><p>Free up local storage space</p></div>
        <span style="color:var(--text-muted); font-weight:700;">Clear</span>
      </div>
      <button class="btn-primary" style="width:100%; margin-top:10px;" onclick="closeSettingsDialog(); signOut();">🚪 Sign Out</button>
    </div>
  </div>

  <div class="call-screen" id="callScreen">
    <div style="text-align:center;">
      <div id="callHeading" style="font-size: 19px; font-weight: 850;">Connecting...</div>
      <div id="callSubtext" style="font-size: 12.5px; color: #9898b8; margin-top: 4px;">WebRTC Peer Stream</div>
    </div>
    <div class="stream-stage">
      <video id="remoteStreamVideo" class="stream-view" autoplay playsinline></video>
      <video id="localStreamVideo" class="stream-view" autoplay playsinline muted style="max-height: 125px; width: 185px;"></video>
    </div>
    <div class="call-actions-bar" id="callActionButtons">
      <button class="btn-decline" onclick="endActiveCall()">End Call</button>
    </div>
  </div>

  <div class="dialog-backdrop" id="postDialog">
    <div class="dialog-card">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;">
        <h3 style="font-size:17px; font-weight:850;">Create New Post</h3>
        <button onclick="closePostDialog()" style="background:none; border:none; color:var(--text-secondary); font-size:24px; cursor:pointer;">&times;</button>
      </div>
      <div class="field-group">
        <label class="field-label">Topic Category</label>
        <select id="newPostCategory" class="input-control">
          <option value="Dating & Pyaar">Dating & Pyaar</option>
          <option value="College & Exam">College & Exam</option>
          <option value="Family & Ghar">Family & Ghar</option>
          <option value="Office & Boss">Office & Boss</option>
        </select>
      </div>
      <div class="field-group">
        <label class="field-label">Your Message</label>
        <textarea id="newPostText" class="input-control" style="height: 95px; resize: none;" placeholder="Share your thought or confession..."></textarea>
      </div>
      <div class="field-group">
        <label class="field-label">Attach Photo or Video (Optional)</label>
        <input type="file" id="newPostMedia" accept="image/*,video/*" class="input-control">
      </div>
      <button class="btn-primary" style="width: 100%;" onclick="publishPost()">Publish Post</button>
    </div>
  </div>

  <div class="dialog-backdrop" id="profileDialog">
    <div class="dialog-card">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;">
        <h3 style="font-size:17px; font-weight:850;">Edit Profile</h3>
        <button onclick="closeProfileDialog()" style="background:none; border:none; color:var(--text-secondary); font-size:24px; cursor:pointer;">&times;</button>
      </div>
      <div class="field-group">
        <label class="field-label">Profile Photo (DP)</label>
        <input type="file" id="editDpInput" accept="image/*" class="input-control" onchange="onDpSelected(event)">
      </div>
      <div class="field-group">
        <label class="field-label">Display Name</label>
        <input type="text" id="editNameInput" class="input-control" maxlength="20">
      </div>
      <div class="field-group">
        <label class="field-label">City / Location</label>
        <input type="text" id="editCityInput" class="input-control" maxlength="20">
      </div>
      <div class="field-group">
        <label class="field-label">Bio</label>
        <input type="text" id="editBioInput" class="input-control" maxlength="95">
      </div>
      <button class="btn-primary" style="width: 100%;" onclick="saveProfileEdits()">Save Changes</button>
    </div>
  </div>

  <nav class="bottom-dock">
    <button class="dock-btn active" id="dock-feed" onclick="switchTab('feed')"><span class="ico">🏠</span><span>Feed</span></button>
    <button class="dock-btn" onclick="openPostDialog()"><span class="ico">➕</span><span>Post</span></button>
    <button class="dock-btn" id="dock-chat" onclick="switchTab('chat')"><span class="ico">💬</span><span>Chats</span></button>
    <button class="dock-btn" id="dock-profile" onclick="openMyProfile()"><span class="ico">👤</span><span>Profile</span></button>
  </nav>

<script src="/socket.io/socket.io.js"></script>
<script>
  const seedUsers = {
    "+919876543210": { phone: "+919876543210", passwordHash: btoa("pass123"), name: "PatnaBoy", city: "Patna, Bihar", bio: "Building web & mobile apps • Made by Suraj", dp: "", followers: ["+919123456789"], following: ["+919123456789"], online: true },
    "+919123456789": { phone: "+919123456789", passwordHash: btoa("pass123"), name: "QueenOfMumbai", city: "Mumbai, MH", bio: "Good vibes only • No drama", dp: "", followers: ["+919876543210"], following: ["+919876543210"], online: true }
  };
  const seedPosts = [
    { id: 101, authorPhone: "+919876543210", category: "College & Exam", text: "FLAGD India is live! Sign in with your mobile number, OTP, and password to post, chat, send media, and call.", media: null, redVotes: 14, greenVotes: 96, replies: [] }
  ];
  let usersDB = JSON.parse(localStorage.getItem('flagd_clean_users')) || seedUsers;
  let postsDB = JSON.parse(localStorage.getItem('flagd_clean_posts')) || seedPosts;
  let messagesDB = JSON.parse(localStorage.getItem('flagd_clean_msgs')) || {};
  let currentUser = JSON.parse(localStorage.getItem('flagd_clean_session')) || null;
  let appPrefs = JSON.parse(localStorage.getItem('flagd_clean_prefs')) || { darkMode: true, onlineStatus: true, allowDm: true, alerts: true };
  let socket = typeof io !== 'undefined' ? io() : null;
  let isServerLive = false, authMode = 'login', activeFilter = 'all', generatedOTP = null, activePartnerPhone = null, activeDmList = [], pendingDpBase64 = null;
  let recorderInstance = null, recordedChunks = [], recordingActive = false;
  let rtcPeer = null, localMediaStream = null, callPeerPhone = null, incomingSdpOffer = null, incomingCallKind = 'audio';
  const rtcConfig = { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] };

  function saveLocalCache() {
    localStorage.setItem('flagd_clean_users', JSON.stringify(usersDB));
    localStorage.setItem('flagd_clean_posts', JSON.stringify(postsDB));
    localStorage.setItem('flagd_clean_msgs', JSON.stringify(messagesDB));
  }
  function showToast(msg) {
    if (!appPrefs.alerts) return;
    const el = document.getElementById('toastBanner');
    el.textContent = msg;
    el.classList.add('show');
    setTimeout(() => el.classList.remove('show'), 2600);
  }
  function escapeHTML(str) {
    if (!str) return '';
    return String(str).replace(/[&<>'"]/g, tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag]));
  }
  function normalizePhone(raw) {
    const digits = String(raw || '').replace(/\D/g, '');
    if (digits.length === 10) return '+91' + digits;
    if (digits.length === 12 && digits.startsWith('91')) return '+' + digits;
    if (String(raw).startsWith('+')) return String(raw).trim();
    return digits ? '+' + digits : '';
  }
  function renderAvatar(user, large = false) {
    const cls = large ? 'avatar avatar-xl' : 'avatar';
    if (user && user.dp) return '<img src="' + user.dp + '" class="' + cls + '" alt="Avatar">';
    const letter = user && user.name ? user.name.charAt(0).toUpperCase() : '?';
    return '<div class="' + cls + '">' + letter + '</div>';
  }
  function applyAppPreferences() {
    document.body.classList.toggle('light-theme', !appPrefs.darkMode);
    document.getElementById('darkModeToggle').checked = appPrefs.darkMode;
    document.getElementById('onlineStatusToggle').checked = appPrefs.onlineStatus;
    document.getElementById('allowDmToggle').checked = appPrefs.allowDm;
    document.getElementById('alertsToggle').checked = appPrefs.alerts;
    document.getElementById('connLabel').textContent = appPrefs.onlineStatus ? (isServerLive ? 'Live Sync' : 'Online') : 'Invisible';
  }
  function toggleAppTheme() { appPrefs.darkMode = document.getElementById('darkModeToggle').checked; localStorage.setItem('flagd_clean_prefs', JSON.stringify(appPrefs)); applyAppPreferences(); }
  function saveAppPreferences() { appPrefs.onlineStatus = document.getElementById('onlineStatusToggle').checked; appPrefs.allowDm = document.getElementById('allowDmToggle').checked; appPrefs.alerts = document.getElementById('alertsToggle').checked; localStorage.setItem('flagd_clean_prefs', JSON.stringify(appPrefs)); applyAppPreferences(); showToast("Settings saved"); }
  function openSettingsDialog() { applyAppPreferences(); document.getElementById('settingsDialog').classList.add('open'); }
  function closeSettingsDialog() { document.getElementById('settingsDialog').classList.remove('open'); }
  function clearLocalChatCache() { messagesDB = {}; activeDmList = []; saveLocalCache(); if (activePartnerPhone) renderDmStream(); closeSettingsDialog(); showToast("Chat cache cleared"); }

  if (socket) {
    socket.on('connect', () => { isServerLive = true; applyAppPreferences(); if (currentUser && currentUser.phone && appPrefs.onlineStatus) socket.emit('set_online_phone', currentUser.phone); });
    socket.on('disconnect', () => { isServerLive = false; applyAppPreferences(); });
    socket.on('init_data', ({ users, posts }) => {
      if (users && Object.keys(users).length) usersDB = { ...usersDB, ...users };
      if (posts && posts.length) postsDB = posts;
      saveLocalCache();
      if (currentUser && usersDB[currentUser.phone]) { currentUser = usersDB[currentUser.phone]; localStorage.setItem('flagd_clean_session', JSON.stringify(currentUser)); unlockWorkspace(); }
      renderFeed(); renderChatContacts();
    });
    socket.on('users_updated', (users) => {
      usersDB = { ...usersDB, ...users }; saveLocalCache();
      if (currentUser && usersDB[currentUser.phone]) { currentUser = usersDB[currentUser.phone]; localStorage.setItem('flagd_clean_session', JSON.stringify(currentUser)); }
      renderFeed(); renderChatContacts();
    });
    socket.on('posts_updated', (posts) => { postsDB = posts || []; saveLocalCache(); renderFeed(); });
    socket.on('new_dm', (msg) => {
      if (!currentUser || !appPrefs.allowDm) return;
      const key = [msg.senderPhone, msg.receiverPhone].sort().join('__');
      if (!messagesDB[key]) messagesDB[key] = [];
      if (!messagesDB[key].some(m => m.id === msg.id)) { messagesDB[key].push(msg); saveLocalCache(); }
      if ((msg.senderPhone === currentUser.phone && msg.receiverPhone === activePartnerPhone) || (msg.senderPhone === activePartnerPhone && msg.receiverPhone === currentUser.phone)) {
        activeDmList = messagesDB[key]; renderDmStream();
      } else if (msg.receiverPhone === currentUser.phone) {
        const sender = usersDB[msg.senderPhone];
        showToast('New message from ' + (sender ? sender.name : msg.senderPhone));
      }
    });
    socket.on('incoming_call', ({ fromPhone, offer, callType }) => {
      if (!appPrefs.allowDm) return;
      callPeerPhone = fromPhone; incomingSdpOffer = offer; incomingCallKind = callType;
      const caller = usersDB[fromPhone];
      document.getElementById('callHeading').textContent = 'Incoming ' + (callType === 'video' ? 'Video' : 'Audio') + ' Call';
      document.getElementById('callSubtext').textContent = caller ? caller.name : fromPhone;
      document.getElementById('callActionButtons').innerHTML = '<button class="btn-accept" onclick="acceptCall()">Accept</button><button class="btn-decline" onclick="endActiveCall()">Decline</button>';
      document.getElementById('callScreen').classList.add('open');
    });
    socket.on('call_answered', async ({ answer }) => { if (rtcPeer) { await rtcPeer.setRemoteDescription(new RTCSessionDescription(answer)); document.getElementById('callHeading').textContent = "Call Connected"; } });
    socket.on('ice_candidate', async ({ candidate }) => { if (rtcPeer && candidate) await rtcPeer.addIceCandidate(new RTCIceCandidate(candidate)); });
    socket.on('call_ended', () => { resetCallScreen(); showToast("Call ended"); });
    socket.on('call_failed', ({ reason }) => { resetCallScreen(); showToast(reason || "Unable to connect call"); });
  }

  function switchAuthMode(mode) { authMode = mode; document.getElementById('tabLogin').classList.toggle('active', mode === 'login'); document.getElementById('tabRegister').classList.toggle('active', mode === 'register'); document.getElementById('registerFields').style.display = mode === 'register' ? 'block' : 'none'; document.getElementById('authSubmitBtn').textContent = mode === 'login' ? 'Continue to FLAGD' : 'Create Account'; }
  function sendDemoOTP() { const cleanPhone = normalizePhone(document.getElementById('authPhone').value); if (cleanPhone.length < 11) return showToast("Enter a valid 10-digit mobile number"); generatedOTP = String(Math.floor(100000 + Math.random() * 900000)); document.getElementById('otpStatusText').textContent = 'OTP sent to ' + cleanPhone + ': ' + generatedOTP; document.getElementById('authOtpInput').value = generatedOTP; showToast('OTP sent: ' + generatedOTP); }
  function handleAuthSubmit() {
    const cleanPhone = normalizePhone(document.getElementById('authPhone').value);
    const otpVal = document.getElementById('authOtpInput').value.trim();
    const password = document.getElementById('authPassword').value;
    if (cleanPhone.length < 11) return showToast("Enter a valid mobile number");
    if (!generatedOTP || otpVal !== generatedOTP) return showToast("Verify OTP first");
    if (!password || password.length < 4) return showToast("Password must be at least 4 characters");
    if (authMode === 'register') {
      const name = document.getElementById('regName').value.trim() || 'Member';
      const city = document.getElementById('regCity').value.trim() || 'India';
      const bio = document.getElementById('regBio').value.trim() || 'FLAGD India Member';
      if (isServerLive && socket) {
        socket.emit('register_user', { phone: cleanPhone, password, name, city, bio, otpVerified: true }, (res) => {
          if (!res || !res.ok) return showToast((res && res.error) || "Registration failed");
          usersDB[cleanPhone] = res.user; currentUser = res.user; saveLocalCache(); localStorage.setItem('flagd_clean_session', JSON.stringify(currentUser)); unlockWorkspace(); showToast('Welcome, ' + currentUser.name);
        });
      } else {
        if (usersDB[cleanPhone]) return showToast("Number already registered. Please sign in.");
        const newUser = { phone: cleanPhone, passwordHash: btoa(password), name, city, bio, dp: "", followers: [], following: [], online: true };
        usersDB[cleanPhone] = newUser; currentUser = newUser; saveLocalCache(); localStorage.setItem('flagd_clean_session', JSON.stringify(currentUser)); unlockWorkspace(); showToast('Welcome, ' + newUser.name);
      }
    } else {
      if (isServerLive && socket) {
        socket.emit('login_user', { phone: cleanPhone, password, otpVerified: true }, (res) => {
          if (!res || !res.ok) return showToast((res && res.error) || "Sign in failed");
          usersDB[cleanPhone] = res.user; currentUser = res.user; saveLocalCache(); localStorage.setItem('flagd_clean_session', JSON.stringify(currentUser)); unlockWorkspace(); showToast('Welcome back, ' + currentUser.name);
        });
      } else {
        const u = usersDB[cleanPhone];
        if (!u) return showToast("Account not found. Please register first.");
        if (u.passwordHash && u.passwordHash !== btoa(password)) return showToast("Incorrect password");
        currentUser = u; localStorage.setItem('flagd_clean_session', JSON.stringify(currentUser)); unlockWorkspace(); showToast('Welcome back, ' + currentUser.name);
      }
    }
  }
  function unlockWorkspace() { document.getElementById('authScreen').classList.add('hidden'); applyAppPreferences(); renderFeed(); renderChatContacts(); }
  function signOut() { localStorage.removeItem('flagd_clean_session'); currentUser = null; document.getElementById('authScreen').classList.remove('hidden'); }
  function switchTab(tab) { document.querySelectorAll('.view-panel').forEach(p => p.classList.remove('active')); document.querySelectorAll('.dock-btn').forEach(b => b.classList.remove('active')); document.getElementById('view-' + tab).classList.add('active'); const btn = document.getElementById('dock-' + tab); if (btn) btn.classList.add('active'); if (tab === 'chat') renderChatContacts(); }
  function setFeedFilter(filter, btn) { activeFilter = filter; document.querySelectorAll('.chip-btn').forEach(b => b.classList.remove('active')); btn.classList.add('active'); renderFeed(); }
  function renderFeed() {
    const container = document.getElementById('feedList');
    let list = [...postsDB];
    if (activeFilter === 'following' && currentUser) { const followingSet = currentUser.following || []; list = list.filter(p => followingSet.includes(p.authorPhone) || p.authorPhone === currentUser.phone); }
    else if (activeFilter !== 'all') { list = list.filter(p => p.category === activeFilter); }
    if (!list.length) { container.innerHTML = '<div class="surface-card" style="text-align:center; color:var(--text-muted);">No posts in this view yet.</div>'; return; }
    container.innerHTML = list.map(p => {
      const author = usersDB[p.authorPhone] || { name: "Member", city: "India", dp: "", followers: [] };
      const isMe = currentUser && p.authorPhone === currentUser.phone;
      const isFollowing = currentUser && Array.isArray(author.followers) && author.followers.includes(currentUser.phone);
      let mediaHtml = '';
      if (p.media && p.media.type === 'image') mediaHtml = '<div class="post-media"><img src="' + p.media.data + '" alt="Attachment"></div>';
      else if (p.media && p.media.type === 'video') mediaHtml = '<div class="post-media"><video src="' + p.media.data + '" controls playsinline></video></div>';
      const repliesHtml = (p.replies || []).map(r => { const rUser = usersDB[r.authorPhone] || { name: "Member" }; return '<div class="comment-row"><strong>' + escapeHTML(rUser.name) + '</strong>: ' + escapeHTML(r.text) + '</div>'; }).join('');
      return '<article class="surface-card"><div class="card-head"><div class="author-trigger" onclick="openProfile('' + p.authorPhone + '')">' + renderAvatar(author) + '<div class="author-info"><h4>' + escapeHTML(author.name) + (author.online ? '<span class="online-indicator"></span>' : '') + '</h4><span>' + escapeHTML(author.city) + ' • ' + escapeHTML(p.category) + '</span></div></div>' + (!isMe && currentUser ? '<button class="follow-pill ' + (isFollowing ? 'following' : '') + '" onclick="toggleFollow('' + p.authorPhone + '')">' + (isFollowing ? 'Following' : 'Follow') + '</button>' : '') + '</div><div class="post-body">' + escapeHTML(p.text) + '</div>' + mediaHtml + '<div class="poll-grid"><button class="poll-btn red" onclick="voteOnPost(' + p.id + ', 'red')">🚩 Red Flag (' + p.redVotes + ')</button><button class="poll-btn green" onclick="voteOnPost(' + p.id + ', 'green')">🟢 Green Flag (' + p.greenVotes + ')</button></div><div class="discussion-area"><div>' + repliesHtml + '</div><div class="comment-form"><input type="text" id="commentInput-' + p.id + '" class="input-control" style="padding: 8px 11px;" placeholder="Add a reply..."><button class="btn-primary" style="padding: 8px 13px;" onclick="addPostReply(' + p.id + ')">Reply</button></div></div></article>';
    }).join('');
  }
  function toggleFollow(targetPhone) { if (!currentUser) return; if (isServerLive && socket) socket.emit('toggle_follow', { myPhone: currentUser.phone, targetPhone }); else { const me = usersDB[currentUser.phone], target = usersDB[targetPhone]; if (!me || !target) return; const idx = me.following.indexOf(targetPhone); if (idx === -1) { me.following.push(targetPhone); target.followers.push(currentUser.phone); } else { me.following.splice(idx, 1); target.followers = target.followers.filter(p => p !== currentUser.phone); } saveLocalCache(); renderFeed(); } }
  function voteOnPost(postId, type) { if (isServerLive && socket) socket.emit('vote_post', { postId, type }); else { const post = postsDB.find(p => p.id === postId); if (post) { if (type === 'red') post.redVotes++; if (type === 'green') post.greenVotes++; saveLocalCache(); renderFeed(); } } }
  function addPostReply(postId) { if (!currentUser) return; const inp = document.getElementById('commentInput-' + postId); const text = inp.value.trim(); if (!text) return; inp.value = ''; if (isServerLive && socket) socket.emit('reply_post', { postId, authorPhone: currentUser.phone, text }); else { const post = postsDB.find(p => p.id === postId); if (post) { post.replies.push({ authorPhone: currentUser.phone, text }); saveLocalCache(); renderFeed(); } } }
  function openPostDialog() { document.getElementById('postDialog').classList.add('open'); }
  function closePostDialog() { document.getElementById('postDialog').classList.remove('open'); }
  function publishPost() {
    if (!currentUser) return;
    const text = document.getElementById('newPostText').value.trim(), category = document.getElementById('newPostCategory').value, file = document.getElementById('newPostMedia').files[0];
    if (!text && !file) return showToast("Write something or attach media");
    const done = (mediaObj) => {
      if (isServerLive && socket) socket.emit('new_post', { authorPhone: currentUser.phone, category, text, media: mediaObj });
      else { postsDB.unshift({ id: Date.now(), authorPhone: currentUser.phone, category, text, media: mediaObj, redVotes: 0, greenVotes: 1, replies: [] }); saveLocalCache(); renderFeed(); }
      document.getElementById('newPostText').value = ''; document.getElementById('newPostMedia').value = ''; closePostDialog(); showToast("Post published");
    };
    if (file) { if (file.size > 8 * 1024 * 1024) return showToast("File size must be under 8MB"); const reader = new FileReader(); reader.onload = (e) => done({ type: file.type.startsWith('video/') ? 'video' : 'image', data: e.target.result }); reader.readAsDataURL(file); } else done(null);
  }
  function openMyProfile() { if (currentUser) openProfile(currentUser.phone); }
  function openProfile(phone) {
    const u = usersDB[phone]; if (!u) return;
    const isMe = currentUser && phone === currentUser.phone, isFollowing = currentUser && Array.isArray(u.followers) && u.followers.includes(currentUser.phone), userPosts = postsDB.filter(p => p.authorPhone === phone);
    document.querySelectorAll('.view-panel').forEach(p => p.classList.remove('active')); document.getElementById('view-profile').classList.add('active'); document.querySelectorAll('.dock-btn').forEach(b => b.classList.remove('active')); if (isMe) document.getElementById('dock-profile').classList.add('active');
    document.getElementById('profileViewBox').innerHTML = '<div class="surface-card"><div style="display:flex; align-items:center; gap:16px; margin-bottom:14px;">' + renderAvatar(u, true) + '<div class="stats-row"><div><div class="stat-value">' + userPosts.length + '</div><div class="stat-label">Posts</div></div><div><div class="stat-value">' + (u.followers || []).length + '</div><div class="stat-label">Followers</div></div><div><div class="stat-value">' + (u.following || []).length + '</div><div class="stat-label">Following</div></div></div></div><h3 style="font-size:17px; font-weight:850;">' + escapeHTML(u.name) + '</h3><div style="font-size:12px; color:var(--brand-saffron); margin:4px 0 8px;">📍 ' + escapeHTML(u.city) + '</div><div style="font-size:13.5px; color:var(--text-secondary); line-height:1.5; margin-bottom:16px;">' + escapeHTML(u.bio) + '</div><div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">' + (isMe ? '<button class="btn-primary" onclick="openProfileDialog()">Edit Profile</button><button class="btn-secondary" onclick="openSettingsDialog()">⚙️ Settings</button>' : '<button class="' + (isFollowing ? 'btn-secondary' : 'btn-primary') + '" onclick="toggleFollow('' + u.phone + ''); setTimeout(()=>openProfile('' + u.phone + ''), 150);">' + (isFollowing ? 'Following' : 'Follow') + '</button><button class="btn-primary" style="background:linear-gradient(135deg, var(--brand-violet), #00b894);" onclick="openChatWith('' + u.phone + '')">Message</button>') + '</div></div>';
  }
  function openProfileDialog() { if (!currentUser) return; pendingDpBase64 = currentUser.dp || null; document.getElementById('editNameInput').value = currentUser.name; document.getElementById('editCityInput').value = currentUser.city; document.getElementById('editBioInput').value = currentUser.bio; document.getElementById('profileDialog').classList.add('open'); }
  function closeProfileDialog() { document.getElementById('profileDialog').classList.remove('open'); }
  function onDpSelected(e) { const file = e.target.files[0]; if (!file) return; const reader = new FileReader(); reader.onload = (ev) => { const img = new Image(); img.onload = () => { const canvas = document.createElement('canvas'); canvas.width = 160; canvas.height = 160; canvas.getContext('2d').drawImage(img, 0, 0, 160, 160); pendingDpBase64 = canvas.toDataURL('image/jpeg', 0.82); }; img.src = ev.target.result; }; reader.readAsDataURL(file); }
  function saveProfileEdits() {
    if (!currentUser) return;
    const name = document.getElementById('editNameInput').value.trim(), city = document.getElementById('editCityInput').value.trim(), bio = document.getElementById('editBioInput').value.trim();
    if (isServerLive && socket) socket.emit('update_profile', { phone: currentUser.phone, name, city, bio, dp: pendingDpBase64 });
    else { if (name) currentUser.name = name; if (city) currentUser.city = city; currentUser.bio = bio; if (pendingDpBase64) currentUser.dp = pendingDpBase64; usersDB[currentUser.phone] = currentUser; saveLocalCache(); localStorage.setItem('flagd_clean_session', JSON.stringify(currentUser)); openMyProfile(); }
    closeProfileDialog(); showToast("Profile updated");
  }
  function renderChatContacts() {
    if (!currentUser) return;
    const box = document.getElementById('chatContactsList');
    const others = Object.values(usersDB).filter(u => u.phone !== currentUser.phone);
    box.innerHTML = others.map(u => '<div class="thread-item" onclick="openChatWith('' + u.phone + '')">' + renderAvatar(u) + '<div style="flex:1;"><div style="font-size:14px; font-weight:800;">' + escapeHTML(u.name) + (u.online ? '<span class="online-indicator"></span>' : '') + '</div><div style="font-size:11.5px; color:var(--text-muted); margin-top:2px;">' + escapeHTML(u.city) + ' • Tap to message or call</div></div><span style="color:var(--brand-green); font-size:12px; font-weight:750;">Open →</span></div>').join('');
  }
  function openChatWith(partnerPhone) {
    activePartnerPhone = partnerPhone; switchTab('chat'); document.getElementById('inboxPanel').style.display = 'none'; document.getElementById('conversationPanel').style.display = 'block';
    const partner = usersDB[partnerPhone]; document.getElementById('dmPartnerTitle').textContent = partner ? partner.name : partnerPhone; document.getElementById('dmPartnerSub').textContent = (partner ? partner.city : '') + ' • ' + (partner && partner.online ? 'Online' : 'Offline');
    const key = [currentUser.phone, partnerPhone].sort().join('__');
    if (isServerLive && socket) socket.emit('get_dm_history', { myPhone: currentUser.phone, partnerPhone }, (msgs) => { activeDmList = msgs || []; messagesDB[key] = activeDmList; saveLocalCache(); renderDmStream(); });
    else { activeDmList = messagesDB[key] || []; renderDmStream(); }
  }
  function backToInbox() { activePartnerPhone = null; document.getElementById('conversationPanel').style.display = 'none'; document.getElementById('inboxPanel').style.display = 'block'; }
  function renderDmStream() {
    const stream = document.getElementById('dmMessageStream');
    if (!activeDmList.length) { stream.innerHTML = '<div style="text-align:center; color:var(--text-muted); font-size:12.5px; margin-top:28px;">Start a private conversation with text, voice notes, or media.</div>'; return; }
    stream.innerHTML = activeDmList.map(m => {
      const isOut = m.senderPhone === currentUser.phone;
      let mediaTag = '';
      if (m.mediaType === 'image') mediaTag = '<img src="' + m.mediaData + '" alt="Image">';
      else if (m.mediaType === 'video') mediaTag = '<video src="' + m.mediaData + '" controls playsinline></video>';
      else if (m.mediaType === 'audio') mediaTag = '<audio src="' + m.mediaData + '" controls></audio>';
      return '<div class="msg-bubble ' + (isOut ? 'out' : 'in') + '">' + (m.text ? '<div>' + escapeHTML(m.text) + '</div>' : '') + mediaTag + '<div class="msg-meta">' + escapeHTML(m.time) + '</div></div>';
    }).join('');
    stream.scrollTop = stream.scrollHeight;
  }
  function dispatchMessage(payload) {
    const key = [payload.senderPhone, payload.receiverPhone].sort().join('__');
    if (!messagesDB[key]) messagesDB[key] = [];
    const msgObj = { id: Date.now() + "_" + Math.random().toString(36).slice(2, 6), ...payload };
    if (isServerLive && socket) socket.emit('send_dm', msgObj);
    else { messagesDB[key].push(msgObj); saveLocalCache(); activeDmList = messagesDB[key]; renderDmStream(); }
  }
  function sendTextMessage() { if (!currentUser || !activePartnerPhone) return; const inp = document.getElementById('dmInput'); const text = inp.value.trim(); if (!text) return; inp.value = ''; dispatchMessage({ senderPhone: currentUser.phone, receiverPhone: activePartnerPhone, text, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }); }
  function handleDmMedia(e) { const file = e.target.files[0]; if (!file || !currentUser || !activePartnerPhone) return; if (file.size > 10 * 1024 * 1024) return showToast("Max file size is 10MB"); const reader = new FileReader(); reader.onload = (ev) => dispatchMessage({ senderPhone: currentUser.phone, receiverPhone: activePartnerPhone, text: "", mediaType: file.type.startsWith('video/') ? 'video' : 'image', mediaData: ev.target.result, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }); reader.readAsDataURL(file); e.target.value = ''; }
  async function toggleVoiceNote() {
    if (!currentUser || !activePartnerPhone) return; const btn = document.getElementById('voiceBtn');
    if (!recordingActive) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        recorderInstance = new MediaRecorder(stream); recordedChunks = [];
        recorderInstance.ondataavailable = (ev) => recordedChunks.push(ev.data);
        recorderInstance.onstop = () => { const blob = new Blob(recordedChunks, { type: 'audio/webm' }); const reader = new FileReader(); reader.onload = (ev) => dispatchMessage({ senderPhone: currentUser.phone, receiverPhone: activePartnerPhone, text: "Voice Note", mediaType: 'audio', mediaData: ev.target.result, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }); reader.readAsDataURL(blob); stream.getTracks().forEach(t => t.stop()); };
        recorderInstance.start(); recordingActive = true; btn.classList.add('recording'); btn.textContent = '⏹️'; showToast("Recording voice note...");
      } catch (err) { showToast("Microphone access unavailable"); }
    } else { recorderInstance.stop(); recordingActive = false; btn.classList.remove('recording'); btn.textContent = '🎤'; }
  }
  async function startCall(callType) {
    if (!isServerLive || !socket) return showToast("Real-time server required for live calls");
    if (!activePartnerPhone || !currentUser) return;
    callPeerPhone = activePartnerPhone; incomingCallKind = callType;
    try {
      localMediaStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: callType === 'video' });
      document.getElementById('localStreamVideo').srcObject = localMediaStream;
      document.getElementById('callHeading').textContent = (callType === 'video' ? 'Video' : 'Audio') + ' Calling...';
      document.getElementById('callScreen').classList.add('open');
      rtcPeer = new RTCPeerConnection(rtcConfig);
      localMediaStream.getTracks().forEach(track => rtcPeer.addTrack(track, localMediaStream));
      rtcPeer.ontrack = (ev) => { document.getElementById('remoteStreamVideo').srcObject = ev.streams[0]; };
      rtcPeer.onicecandidate = (ev) => { if (ev.candidate) socket.emit('ice_candidate', { toPhone: callPeerPhone, candidate: ev.candidate }); };
      const offer = await rtcPeer.createOffer(); await rtcPeer.setLocalDescription(offer);
      socket.emit('call_user', { toPhone: callPeerPhone, fromPhone: currentUser.phone, offer, callType });
    } catch (err) { showToast("Camera/Microphone permission denied"); resetCallScreen(); }
  }
  async function acceptCall() {
    try {
      localMediaStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: incomingCallKind === 'video' });
      document.getElementById('localStreamVideo').srcObject = localMediaStream;
      document.getElementById('callActionButtons').innerHTML = '<button class="btn-decline" onclick="endActiveCall()">End Call</button>';
      rtcPeer = new RTCPeerConnection(rtcConfig);
      localMediaStream.getTracks().forEach(track => rtcPeer.addTrack(track, localMediaStream));
      rtcPeer.ontrack = (ev) => { document.getElementById('remoteStreamVideo').srcObject = ev.streams[0]; };
      rtcPeer.onicecandidate = (ev) => { if (ev.candidate) socket.emit('ice_candidate', { toPhone: callPeerPhone, candidate: ev.candidate }); };
      await rtcPeer.setRemoteDescription(new RTCSessionDescription(incomingSdpOffer));
      const answer = await rtcPeer.createAnswer(); await rtcPeer.setLocalDescription(answer);
      socket.emit('answer_call', { toPhone: callPeerPhone, answer });
    } catch (err) { showToast("Unable to accept call"); resetCallScreen(); }
  }
  function endActiveCall() { if (callPeerPhone && isServerLive && socket) socket.emit('end_call', { toPhone: callPeerPhone }); resetCallScreen(); }
  function resetCallScreen() {
    if (localMediaStream) { localMediaStream.getTracks().forEach(t => t.stop()); localMediaStream = null; }
    if (rtcPeer) { rtcPeer.close(); rtcPeer = null; }
    callPeerPhone = null; incomingSdpOffer = null; document.getElementById('callScreen').classList.remove('open');
  }
  applyAppPreferences();
  if (currentUser) unlockWorkspace();
</script>
</body>
</html>`;

app.get('/', (req, res) => {
  const entry = resolveHtmlEntry();
  if (entry) {
    return res.sendFile(entry);
  }
  res.type('html').send(embeddedFallbackHtml);
});

const defaultData = {
  users: {
    "+919876543210": {
      phone: "+919876543210",
      passwordHash: Buffer.from("pass123").toString("base64"),
      name: "PatnaBoy",
      city: "Patna, Bihar",
      bio: "Building web & mobile apps • Made by Suraj",
      dp: "",
      followers: ["+919123456789"],
      following: ["+919123456789"],
      online: false
    },
    "+919123456789": {
      phone: "+919123456789",
      passwordHash: Buffer.from("pass123").toString("base64"),
      name: "QueenOfMumbai",
      city: "Mumbai, MH",
      bio: "Good vibes only • No drama",
      dp: "",
      followers: ["+919876543210"],
      following: ["+919876543210"],
      online: false
    }
  },
  posts: [
    {
      id: 101,
      authorPhone: "+919876543210",
      category: "College & Exam",
      text: "FLAGD India is live! Sign in with your mobile number, OTP, and password to post, chat, send media, and call.",
      media: null,
      redVotes: 14,
      greenVotes: 96,
      replies: []
    }
  ],
  messages: {}
};

function loadDB() {
  try {
    if (fs.existsSync(DB_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
      return {
        users: parsed.users || defaultData.users,
        posts: parsed.posts || defaultData.posts,
        messages: parsed.messages || {}
      };
    }
  } catch (err) {
    console.error("Failed to load database:", err);
  }
  return JSON.parse(JSON.stringify(defaultData));
}

let db = loadDB();
Object.values(db.users).forEach(u => { u.online = false; });

function saveDB() {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
  } catch (err) {
    console.error("Failed to save database:", err);
  }
}

let onlineSockets = {};
let phoneToSocket = {};

function getThreadKey(p1, p2) {
  return [p1, p2].sort().join("__");
}

function normalizePhone(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.length === 10) return '+91' + digits;
  if (digits.length === 12 && digits.startsWith('91')) return '+' + digits;
  if (String(raw).startsWith('+')) return String(raw).trim();
  return digits ? '+' + digits : '';
}

function sanitizeUser(u) {
  if (!u) return null;
  const { passwordHash, ...safe } = u;
  return safe;
}

function getAllSafeUsers() {
  return Object.fromEntries(Object.entries(db.users).map(([k, v]) => [k, sanitizeUser(v)]));
}

io.on('connection', (socket) => {
  socket.emit('init_data', {
    users: getAllSafeUsers(),
    posts: db.posts
  });

  socket.on('register_user', ({ phone, password, name, city, bio, otpVerified }, cb) => {
    if (!otpVerified) return cb && cb({ ok: false, error: "OTP verification zaroori hai!" });
    const cleanPhone = normalizePhone(phone);
    if (!cleanPhone || cleanPhone.length < 11) return cb && cb({ ok: false, error: "Valid 10-digit mobile number daalein!" });
    if (!password || String(password).length < 4) return cb && cb({ ok: false, error: "Password kam se kam 4 characters ka ho!" });
    if (db.users[cleanPhone]) return cb && cb({ ok: false, error: "Ye number pehle se registered hai!" });

    db.users[cleanPhone] = {
      phone: cleanPhone,
      passwordHash: Buffer.from(String(password)).toString("base64"),
      name: (name || "DesiUser").trim(),
      city: (city || "India").trim(),
      bio: (bio || "FLAGD India Member").trim(),
      dp: "",
      followers: [],
      following: [],
      online: true
    };

    onlineSockets[socket.id] = cleanPhone;
    phoneToSocket[cleanPhone] = socket.id;
    saveDB();
    io.emit('users_updated', getAllSafeUsers());
    cb && cb({ ok: true, user: sanitizeUser(db.users[cleanPhone]) });
  });

  socket.on('login_user', ({ phone, password, otpVerified }, cb) => {
    if (!otpVerified) return cb && cb({ ok: false, error: "OTP verify karein!" });
    const cleanPhone = normalizePhone(phone);
    const user = db.users[cleanPhone];
    if (!user) return cb && cb({ ok: false, error: "Number registered nahi hai! Pehle Register karein." });
    if (user.passwordHash !== Buffer.from(String(password)).toString("base64")) {
      return cb && cb({ ok: false, error: "Galat password!" });
    }

    user.online = true;
    onlineSockets[socket.id] = cleanPhone;
    phoneToSocket[cleanPhone] = socket.id;
    saveDB();
    io.emit('users_updated', getAllSafeUsers());
    cb && cb({ ok: true, user: sanitizeUser(user) });
  });

  socket.on('set_online_phone', (phone) => {
    const cleanPhone = normalizePhone(phone);
    if (cleanPhone && db.users[cleanPhone]) {
      db.users[cleanPhone].online = true;
      onlineSockets[socket.id] = cleanPhone;
      phoneToSocket[cleanPhone] = socket.id;
      io.emit('users_updated', getAllSafeUsers());
    }
  });

  socket.on('update_profile', ({ phone, name, city, bio, dp }) => {
    const cleanPhone = normalizePhone(phone);
    const u = db.users[cleanPhone];
    if (!u) return;
    if (name) u.name = name.trim();
    if (city) u.city = city.trim();
    if (typeof bio === 'string') u.bio = bio.trim();
    if (typeof dp === 'string') u.dp = dp;
    saveDB();
    io.emit('users_updated', getAllSafeUsers());
  });

  socket.on('toggle_follow', ({ myPhone, targetPhone }) => {
    const p1 = normalizePhone(myPhone);
    const p2 = normalizePhone(targetPhone);
    const me = db.users[p1];
    const target = db.users[p2];
    if (!me || !target || p1 === p2) return;

    const idx = me.following.indexOf(p2);
    if (idx === -1) {
      me.following.push(p2);
      if (!target.followers.includes(p1)) target.followers.push(p1);
    } else {
      me.following.splice(idx, 1);
      target.followers = target.followers.filter(p => p !== p1);
    }
    saveDB();
    io.emit('users_updated', getAllSafeUsers());
  });

  socket.on('new_post', (postData) => {
    db.posts.unshift({
      id: Date.now(),
      authorPhone: normalizePhone(postData.authorPhone),
      category: postData.category || "Dating & Pyaar",
      text: postData.text || "",
      media: postData.media || null,
      redVotes: 0,
      greenVotes: 1,
      replies: []
    });
    saveDB();
    io.emit('posts_updated', db.posts);
  });

  socket.on('vote_post', ({ postId, type }) => {
    const post = db.posts.find(p => p.id === postId);
    if (!post) return;
    if (type === 'red') post.redVotes++;
    if (type === 'green') post.greenVotes++;
    saveDB();
    io.emit('posts_updated', db.posts);
  });

  socket.on('reply_post', ({ postId, authorPhone, text }) => {
    const post = db.posts.find(p => p.id === postId);
    if (!post || !text) return;
    post.replies.push({
      authorPhone: normalizePhone(authorPhone),
      text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    });
    saveDB();
    io.emit('posts_updated', db.posts);
  });

  socket.on('get_dm_history', ({ myPhone, partnerPhone }, cb) => {
    const key = getThreadKey(normalizePhone(myPhone), normalizePhone(partnerPhone));
    cb && cb(db.messages[key] || []);
  });

  socket.on('send_dm', (msgPayload) => {
    const senderPhone = normalizePhone(msgPayload.senderPhone);
    const receiverPhone = normalizePhone(msgPayload.receiverPhone);
    const key = getThreadKey(senderPhone, receiverPhone);
    if (!db.messages[key]) db.messages[key] = [];

    const fullMsg = {
      id: Date.now() + "_" + Math.random().toString(36).slice(2, 6),
      senderPhone,
      receiverPhone,
      text: msgPayload.text || "",
      mediaType: msgPayload.mediaType || null,
      mediaData: msgPayload.mediaData || null,
      time: msgPayload.time || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    db.messages[key].push(fullMsg);
    saveDB();

    const senderSock = phoneToSocket[senderPhone];
    const receiverSock = phoneToSocket[receiverPhone];
    if (senderSock) io.to(senderSock).emit('new_dm', fullMsg);
    if (receiverSock && receiverSock !== senderSock) io.to(receiverSock).emit('new_dm', fullMsg);
  });

  socket.on('call_user', ({ toPhone, fromPhone, offer, callType }) => {
    const targetSock = phoneToSocket[normalizePhone(toPhone)];
    if (targetSock) {
      io.to(targetSock).emit('incoming_call', { fromPhone: normalizePhone(fromPhone), offer, callType });
    } else {
      socket.emit('call_failed', { reason: "User abhi offline hai!" });
    }
  });

  socket.on('answer_call', ({ toPhone, answer }) => {
    const targetSock = phoneToSocket[normalizePhone(toPhone)];
    if (targetSock) io.to(targetSock).emit('call_answered', { answer });
  });

  socket.on('ice_candidate', ({ toPhone, candidate }) => {
    const targetSock = phoneToSocket[normalizePhone(toPhone)];
    if (targetSock) io.to(targetSock).emit('ice_candidate', { candidate });
  });

  socket.on('end_call', ({ toPhone }) => {
    const targetSock = phoneToSocket[normalizePhone(toPhone)];
    if (targetSock) io.to(targetSock).emit('call_ended');
  });

  socket.on('disconnect', () => {
    const phone = onlineSockets[socket.id];
    if (phone && db.users[phone]) {
      db.users[phone].online = false;
      delete onlineSockets[socket.id];
      if (phoneToSocket[phone] === socket.id) delete phoneToSocket[phone];
      io.emit('users_updated', getAllSafeUsers());
    }
  });
});

server.listen(PORT, () => {
  console.log(`FLAGD India Real-Time Server running on port ${PORT}`);
});
