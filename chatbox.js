// ============================================================
//  Nova Chat — script.js
// ============================================================

// ---------- DOM references ----------
const messagesArea  = document.getElementById('messagesArea');
const msgInput      = document.getElementById('msgInput');
const sendBtn       = document.getElementById('sendBtn');
const clearBtn      = document.getElementById('clearBtn');
const themeBtn      = document.getElementById('themeBtn');
const menuBtn       = document.getElementById('menuBtn');
const sidebar       = document.getElementById('sidebar');
const sidebarToggle = document.getElementById('sidebarToggle');
const searchBtn     = document.getElementById('searchBtn');
const searchBar     = document.getElementById('searchBar');
const searchInput   = document.getElementById('searchInput');
const searchClose   = document.getElementById('searchClose');
const emojiBtn      = document.getElementById('emojiBtn');
const emojiPicker   = document.getElementById('emojiPicker');
const emojiGrid     = document.getElementById('emojiGrid');
const topbarStatus  = document.getElementById('topbarStatus');

// ---------- State ----------
const STORAGE_KEY = 'nova_chat_v2';
let messages      = [];
let searchActive  = false;

// ---------- Bot responses (categorised) ----------
// const BOT_REPLIES = [
//   "That's interesting! Tell me more 😊",
//   "Got it! Is there anything else you'd like to discuss?",
//   "Great point! I totally agree with that.",
//   "Hmm, could you elaborate a bit more on that?",
//   "Thanks for sharing — really appreciate your perspective!",
//   "I see what you mean. Let me think about that… 🤔",
//   "That makes a lot of sense, actually.",
//   "Love that! What else is on your mind?",
//   "Ha! You made me think there for a second 😄",
//   "Noted! Feel free to keep the messages coming.",
//   "Absolutely! That's a great way to look at it.",
//   "You're on to something there — very insightful!",
//   "I'm glad you brought that up. Very relevant topic.",
//   "Interesting take! Have you considered the other side too?",
//   "That's super helpful context, thank you! 🙌",
// ];


// addition
function getBotReply(userMessage) {
  const message = userMessage.toLowerCase().trim();

  if (message.includes("hi") || message.includes("hello") || message.includes("hey")) {
    return "Hello! 👋 Welcome to Nova Chat. How can I help you today?";
  }

  else if (message.includes("how are you")) {
    return "I'm doing great! 😊 Thanks for asking. How about you?";
  }

  else if (message.includes("your name")) {
    return "I'm Nova AI 🤖, your simple chatbot.";
  }

  else if (message.includes("who are you")) {
    return "I'm a frontend chatbot created using HTML, CSS & JavaScript.";
  }

  else if (message.includes("html")) {
    return "HTML is the structure of every webpage. 🌐";
  }

  else if (message.includes("css")) {
    return "CSS is used to style beautiful websites. 🎨";
  }

  else if (message.includes("javascript") || message.includes("js")) {
    return "JavaScript makes websites interactive and dynamic. ⚡";
  }

  else if (message.includes("frontend")) {
    return "Frontend Development focuses on designing and building user interfaces. 💻";
  }

  else if (message.includes("tailwind")) {
    return "Tailwind CSS is a utility-first CSS framework that helps build responsive websites quickly.";
  }

  else if (message.includes("thank")) {
    return "You're welcome! 😊";
  }

  else if (message.includes("bye")) {
    return "Goodbye! 👋 Have a wonderful day.";
  }

  else if (message.includes("good morning")) {
    return "Good Morning! 🌞 Hope you have a productive day.";
  }

  else if (message.includes("good night")) {
    return "Good Night! 🌙 Sweet dreams.";
  }

  else if (message.includes("help")) {
    return "Sure! Ask me anything related to Frontend Development.";
  }

  else {
    const randomReplies = [
      "That's interesting! 😊",
      "Can you tell me more?",
      "I'm still learning. 🤖",
      "Nice! Keep going! 🚀",
      "Thanks for sharing!",
      "Interesting question!",
      "I understand. 👍",
      "Sounds great! 😄",
      
    ];

    return randomReplies[Math.floor(Math.random() * randomReplies.length)];
  }
}

const EMOJIS = [
  '😊','😂','❤️','👍','🎉','🔥','😎','🥳',
  '😍','🙏','💯','✨','🤔','😅','👏','🫡',
  '😭','🚀','💬','🌟','🥺','😆','👀','💪',
];

// ---------- Helpers ----------
function getTime(ts) {
  return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function getDateLabel(ts) {
  const d    = new Date(ts);
  const now  = new Date();
  const yest = new Date(now);
  yest.setDate(now.getDate() - 1);
  if (d.toDateString() === now.toDateString())   return 'Today';
  if (d.toDateString() === yest.toDateString())  return 'Yesterday';
  return d.toLocaleDateString([], { weekday:'long', month:'short', day:'numeric' });
}

function scrollDown(smooth = true) {
  messagesArea.scrollTo({ top: messagesArea.scrollHeight, behavior: smooth ? 'smooth' : 'instant' });
}

// ---------- localStorage ----------
function loadMessages() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    messages  = raw ? JSON.parse(raw) : [];
  } catch {
    messages  = [];
  }
}

function saveMessages() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(messages)); } catch {}
}

// ---------- Render ----------
function highlightText(text, query) {
  if (!query) return escHtml(text);
  const re  = new RegExp(`(${escapeRegex(query)})`, 'gi');
  return escHtml(text).replace(re, '<span class="highlight">$1</span>');
}

function escHtml(str) {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildBubble(msg, query = '') {
  const row  = document.createElement('div');
  row.className = `msg-row ${msg.type}`;
  row.dataset.id = msg.id;

  const html = msg.type === 'received'
    ? `<div class="bot-avatar">🤖</div>
       <div class="msg-content">
         <div class="bubble">${highlightText(msg.text, query)}</div>
         <div class="msg-meta">${getTime(msg.ts)}</div>
       </div>`
    : `<div class="msg-content">
         <div class="bubble">${highlightText(msg.text, query)}</div>
         <div class="msg-meta">${getTime(msg.ts)} <span class="msg-tick">✓✓</span></div>
       </div>`;

  row.innerHTML = html;
  return row;
}

function renderAll(query = '') {
  messagesArea.innerHTML = '';
  if (messages.length === 0) {
    renderEmptyState();
    return;
  }

  let lastDate = null;
  const filtered = query
    ? messages.filter(m => m.text.toLowerCase().includes(query.toLowerCase()))
    : messages;

  if (filtered.length === 0) {
    const p = document.createElement('p');
    p.style.cssText = 'text-align:center;color:var(--muted);font-size:14px;margin-top:40px';
    p.textContent   = 'No messages match your search.';
    messagesArea.appendChild(p);
    return;
  }

  filtered.forEach(msg => {
    const label = getDateLabel(msg.ts);
    if (label !== lastDate) {
      const div = document.createElement('div');
      div.className   = 'date-divider';
      div.textContent = label;
      messagesArea.appendChild(div);
      lastDate = label;
    }
    messagesArea.appendChild(buildBubble(msg, query));
  });

  scrollDown(false);
}

function renderEmptyState() {
  messagesArea.innerHTML = `
    <div class="empty-state">
      <div class="icon">💬</div>
      <strong>No messages yet</strong>
      <p>Say hello to Nova AI and start the conversation!</p>
    </div>`;
}

// ---------- Append a single new bubble ----------
function appendMessage(msg) {
  // Remove empty state if present
  const empty = messagesArea.querySelector('.empty-state');
  if (empty) empty.remove();

  // Date divider check
  const last       = messages[messages.length - 2]; // second-last because msg is already pushed
  const curLabel   = getDateLabel(msg.ts);
  const lastLabel  = last ? getDateLabel(last.ts) : null;
  if (curLabel !== lastLabel) {
    const div = document.createElement('div');
    div.className   = 'date-divider';
    div.textContent = curLabel;
    messagesArea.appendChild(div);
  }

  messagesArea.appendChild(buildBubble(msg));
  scrollDown();
}

// ---------- Typing indicator ----------
function showTyping() {
  const row = document.createElement('div');
  row.id        = 'typingRow';
  row.innerHTML = `
    <div class="bot-avatar">🤖</div>
    <div class="typing-bubble">
      <span></span><span></span><span></span>
    </div>`;
  messagesArea.appendChild(row);
  scrollDown();
}

function removeTyping() {
  const el = document.getElementById('typingRow');
  if (el) el.remove();
}

// ---------- Bot reply ----------
function botReply() {
  showTyping();
  const delay = 700 + Math.random() * 900;
  setTimeout(() => {
    removeTyping();
    // const text = BOT_REPLIES[Math.floor(Math.random() * BOT_REPLIES.length)];

    const lastUserMessage = messages[messages.length - 1].text;
const text = getBotReply(lastUserMessage);
    const msg  = { id: Date.now() + 1, type: 'received', text, ts: Date.now() };
    messages.push(msg);
    saveMessages();
    appendMessage(msg);
  }, delay);
}




// ---------- Send ----------
function sendMessage() {
  const text = msgInput.value.trim();
  if (!text) return;

  const msg = { id: Date.now(), type: 'sent', text, ts: Date.now() };
  messages.push(msg);
  saveMessages();
  appendMessage(msg);

  msgInput.value      = '';
  msgInput.style.height = 'auto';

  botReply();
}

// ---------- Clear ----------
function clearChat() {
  if (!confirm('Clear all chat history? This cannot be undone.')) return;
  messages = [];
  saveMessages();
  renderAll();
}

// ---------- Theme ----------
function loadTheme() {
  const saved = localStorage.getItem('nova_theme') || 'light';
  document.documentElement.dataset.theme = saved;
  themeBtn.textContent = saved === 'dark' ? '☀️' : '🌙';
}

function toggleTheme() {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  localStorage.setItem('nova_theme', next);
  themeBtn.textContent = next === 'dark' ? '☀️' : '🌙';
}

// ---------- Search ----------
function openSearch() {
  searchBar.style.display = 'flex';
  searchInput.focus();
  searchActive = true;
}

function closeSearch() {
  searchBar.style.display = 'none';
  searchInput.value = '';
  searchActive = false;
  renderAll();
}

// ---------- Emoji picker ----------
function buildEmojiPicker() {
  EMOJIS.forEach(emoji => {
    const btn = document.createElement('button');
    btn.textContent = emoji;
    btn.title       = emoji;
    btn.addEventListener('click', () => {
      const start = msgInput.selectionStart;
      const end   = msgInput.selectionEnd;
      msgInput.value = msgInput.value.slice(0, start) + emoji + msgInput.value.slice(end);
      msgInput.selectionStart = msgInput.selectionEnd = start + emoji.length;
      msgInput.focus();
      emojiPicker.style.display = 'none';
    });
    emojiGrid.appendChild(btn);
  });
}

// ---------- Auto-resize textarea ----------
function autoResize() {
  msgInput.style.height = 'auto';
  msgInput.style.height = Math.min(msgInput.scrollHeight, 120) + 'px';
}

// ---------- Event listeners ----------
sendBtn.addEventListener('click', sendMessage);

msgInput.addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
  }
});

msgInput.addEventListener('input', autoResize);

clearBtn.addEventListener('click', clearChat);

themeBtn.addEventListener('click', toggleTheme);

menuBtn.addEventListener('click', () => sidebar.classList.toggle('open'));

sidebarToggle.addEventListener('click', () => sidebar.classList.remove('open'));

searchBtn.addEventListener('click', openSearch);

searchClose.addEventListener('click', closeSearch);

searchInput.addEventListener('input', () => {
  renderAll(searchInput.value.trim());
});

emojiBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  const visible = emojiPicker.style.display !== 'none';
  emojiPicker.style.display = visible ? 'none' : 'block';
});

document.addEventListener('click', (e) => {
  if (!emojiPicker.contains(e.target) && e.target !== emojiBtn) {
    emojiPicker.style.display = 'none';
  }
});


document.addEventListener('click', (e) => {
  if (
    window.innerWidth <= 640 &&
    sidebar.classList.contains('open') &&
    !sidebar.contains(e.target) &&
    e.target !== menuBtn
  ) {
    sidebar.classList.remove('open');
  }
});


(function init() {
  loadTheme();
  loadMessages();
  buildEmojiPicker();

 
  if (messages.length === 0) {
    const welcome = {
      id:   Date.now(),
      type: 'received',
      text: "Hey there! 👋 I'm Nova AI. Type something and I'll reply. Your messages are saved automatically — even after a refresh!",
      ts:   Date.now(),
    };
    messages.push(welcome);
    saveMessages();
  }

  renderAll();
})();
