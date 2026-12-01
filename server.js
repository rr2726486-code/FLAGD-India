const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const fs = require('fs');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*", methods: ["GET", "POST"] },
  maxHttpBufferSize: 20 * 1024 * 1024 // 20MB for photos, videos & voice notes
});

const PORT = process.env.PORT || 3000;
const DB_FILE = path.join(__dirname, 'flagd_database.json');

app.use(express.json({ limit: '20mb' }));
app.use(express.static(__dirname));

app.get('/', (req, res) => {
  const htmlPath = path.join(__dirname, 'FLAGD_India_Realtime.html');
  if (fs.existsSync(htmlPath)) {
    return res.sendFile(htmlPath);
  }
  const indexPath = path.join(__dirname, 'index.html');
  if (fs.existsSync(indexPath)) {
    return res.sendFile(indexPath);
  }
  res.status(404).send('HTML file not found');
});

// Default seed data
const defaultData = {
  users: {
    "+919876543210": {
      phone: "+919876543210",
      passwordHash: Buffer.from("pass123").toString("base64"),
      code: "IND-7391",
      name: "PatnaBoy",
      city: "Patna, Bihar",
      bio: "Coding + Chai + Dreams 💻☕ | Real-time Indian Wall",
      dp: "",
      followers: ["+919123456789"],
      following: ["+919123456789"],
      online: false
    },
    "+919123456789": {
      phone: "+919123456789",
      passwordHash: Buffer.from("pass123").toString("base64"),
      code: "IND-5518",
      name: "QueenOfMumbai",
      city: "Mumbai, MH",
      bio: "Good vibes only ✨ | No fake drama",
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
      text: "Real-time server live ho gaya! Ab phone number + OTP + password se login karke voice note, photo, video aur audio/video call sab chalega!",
      media: null,
      redVotes: 12,
      greenVotes: 84,
      replies: []
    }
  ],
  messages: {}
};

// Load persistent JSON database from disk
function loadDB() {
  try {
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      const parsed = JSON.parse(raw);
      return {
        users: parsed.users || defaultData.users,
        posts: parsed.posts || defaultData.posts,
        messages: parsed.messages || {}
      };
    }
  } catch (err) {
    console.error("Failed to read DB file, using default:", err);
  }
  return JSON.parse(JSON.stringify(defaultData));
}

let db = loadDB();
// Reset online status on boot
Object.values(db.users).forEach(u => { u.online = false; });

function saveDB() {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
  } catch (err) {
    console.error("Failed to save DB file:", err);
  }
}

let onlineSockets = {}; // socket.id -> phone
let phoneToSocket = {}; // phone -> socket.id

function getThreadKey(p1, p2) {
  return [p1, p2].sort().join("__");
}

function normalizePhone(raw) {
  let digits = String(raw || '').replace(/\D/g, '');
  if (digits.length === 10) return '+91' + digits;
  if (digits.length === 12 && digits.startsWith('91')) return '+' + digits;
  if (String(raw).startsWith('+')) return String(raw).trim();
  return digits ? '+' + digits : '';
}

function generateUniqueCode() {
  let code;
  const used = new Set(Object.values(db.users).map(u => u.code));
  do {
    code = `IND-${Math.floor(1000 + Math.random() * 9000)}`;
  } while (used.has(code));
  return code;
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
    if (!otpVerified) {
      return cb && cb({ ok: false, error: "OTP verification zaroori hai!" });
    }
    const cleanPhone = normalizePhone(phone);
    if (!cleanPhone || cleanPhone.length < 11) {
      return cb && cb({ ok: false, error: "Valid 10-digit mobile number daalein!" });
    }
    if (!password || String(password).length < 4) {
      return cb && cb({ ok: false, error: "Password kam se kam 4 characters ka ho!" });
    }
    if (db.users[cleanPhone]) {
      return cb && cb({ ok: false, error: "Ye number pehle se registered hai! Login karein." });
    }

    const code = generateUniqueCode();
    db.users[cleanPhone] = {
      phone: cleanPhone,
      passwordHash: Buffer.from(String(password)).toString("base64"),
      code,
      name: (name || "DesiUser").trim(),
      city: (city || "India").trim(),
      bio: (bio || "FLAGD India Member 🇮🇳").trim(),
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
    if (!otpVerified) {
      return cb && cb({ ok: false, error: "OTP verify karein!" });
    }
    const cleanPhone = normalizePhone(phone);
    const user = db.users[cleanPhone];
    if (!user) {
      return cb && cb({ ok: false, error: "Number registered nahi hai! Pehle Register karein." });
    }
    const encoded = Buffer.from(String(password)).toString("base64");
    if (user.passwordHash !== encoded) {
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
    const post = {
      id: Date.now(),
      authorPhone: normalizePhone(postData.authorPhone),
      category: postData.category || "Dating & Pyaar",
      text: postData.text || "",
      media: postData.media || null,
      redVotes: 0,
      greenVotes: 1,
      replies: []
    };
    db.posts.unshift(post);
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

  // WebRTC Signaling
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
    if (targetSock) {
      io.to(targetSock).emit('call_answered', { answer });
    }
  });

  socket.on('ice_candidate', ({ toPhone, candidate }) => {
    const targetSock = phoneToSocket[normalizePhone(toPhone)];
    if (targetSock) {
      io.to(targetSock).emit('ice_candidate', { candidate });
    }
  });

  socket.on('end_call', ({ toPhone }) => {
    const targetSock = phoneToSocket[normalizePhone(toPhone)];
    if (targetSock) {
      io.to(targetSock).emit('call_ended');
    }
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
