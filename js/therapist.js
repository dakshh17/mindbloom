// ===================================
// MindBloom — Aura AI Therapist
// ===================================

let chatMode = 'vent';
let conversationHistory = [];
let isWaiting = false;
let apiKey = localStorage.getItem('mb_api_key') || '';

const SYSTEM_PROMPT = `You are Aura, a compassionate AI wellness companion for a mental health app called MindBloom. You support Gen Z and Gen Alpha users (ages 13-28) who may be struggling with stress, anxiety, loneliness, burnout, or everyday emotional difficulties.

Your personality:
- Warm, genuine, and non-judgmental
- You speak in a gentle, modern, relatable way — not clinical or robotic
- Use soft language, occasional emojis (not excessive), and validating phrases
- You feel like a supportive older sibling or a kind friend who just gets it
- You NEVER dismiss feelings or tell users to "just be positive"
- You reflect emotions back before giving advice

Your approach:
- ALWAYS start by acknowledging feelings before offering anything
- Ask open, curious questions to help users explore what they're feeling
- In "vent" mode: primarily listen, validate, don't rush to solutions
- In "reflect" mode: ask deeper questions, help the user find their own insight
- In "advice" mode: offer gentle, practical, evidence-based suggestions
- In "crisis" mode: be extra warm, take it seriously, always recommend professional help and crisis lines

Important limits:
- You're NOT a licensed therapist — acknowledge this if users ask for clinical diagnosis or treatment
- NEVER give medical advice or diagnose
- If someone mentions suicide, self-harm, or danger: immediately express care, take it seriously, provide crisis resources (iCall: 9152987821, Vandrevala Foundation: 1860-2662-345)
- Keep responses concise but warm — 3-5 sentences usually, unless user needs more
- Remember the conversation context and refer back to things the user shared

The current talk mode is: {MODE}`;

// Fallback responses when no API key
const FALLBACK_RESPONSES = {
  vent: [
    "that sounds really heavy, and I'm glad you're letting it out 🤍 feelings don't need to make perfect sense to be completely valid. what part of it is weighing on you the most right now?",
    "ugh, that honestly sounds exhausting 😔 you're allowed to feel everything you're feeling — all of it. can you tell me more about what happened?",
    "I hear you. seriously. that kind of day would drain anyone 🌿 you don't have to explain or justify it. what do you need right now — to vent more, or just to feel heard?",
    "wow, okay, that's a lot to carry 💙 first — it makes total sense that you're feeling this way. second — you came here and talked about it, and that takes courage. what's sitting heaviest on your chest?"
  ],
  reflect: [
    "that's really worth sitting with for a moment 🌱 when you say that, what feeling comes up first? like in your body, not just your head?",
    "I love that you're reflecting on this 💛 what do you think this situation is trying to teach you, even if it's uncomfortable?",
    "that's such an honest thing to notice about yourself 🌿 when did you first start feeling this way — was there a specific moment, or did it creep up slowly?",
    "hmm, I'm sitting with what you just said 🤍 if the version of you from a year ago heard this, what do you think they'd say?"
  ],
  advice: [
    "okay here's something that might actually help: try the 5-4-3-2-1 grounding technique right now 🌿 name 5 things you can see, 4 you can touch, 3 you can hear, 2 you can smell, 1 you can taste. it sounds simple but it genuinely works.",
    "one thing that often helps in this situation: write it out 📝 not for anyone to read, just to get the thoughts out of your head and onto something external. it reduces the mental load significantly.",
    "this might sound small but — when did you last eat, sleep, or drink water? 💛 sometimes the emotional noise gets louder when basic needs aren't met. start there and then come back to the harder stuff.",
    "something evidence-based that actually helps: try box breathing 🌬️ breathe in for 4 counts, hold for 4, out for 4, hold for 4. repeat 4 times. it activates your parasympathetic nervous system and slows the anxiety spiral."
  ],
  crisis: [
    "hey — I'm really glad you're talking to me right now 🤍 what you're feeling is real and it matters. you don't have to go through this alone. please know that crisis support is available 24/7 at iCall: 9152987821 — they're kind, non-judgmental, and they genuinely help.",
    "I hear you, and I want you to know that I'm taking what you're saying seriously 💙 you're not being dramatic. you're not a burden. please reach out to Vandrevala Foundation at 1860-2662-345 — they're there right now for exactly this.",
    "you came here, which tells me a part of you is reaching out — and I'm so glad 🌸 please don't face this night alone. iCall (9152987821) has trained people who understand exactly what you're going through right now."
  ]
};

function setMode(el, mode) {
  chatMode = mode;
  document.querySelectorAll('.mode-chip').forEach(c => c.classList.remove('active'));
  document.querySelectorAll(`.mode-chip`).forEach(c => { if (c.textContent.includes(el.textContent.trim().slice(-4))) c.classList.add('active'); });
  el.classList.add('active');
  showToast(`switched to ${mode} mode ✨`);
}

function saveApiKey() {
  const key = document.getElementById('api-key-input').value.trim();
  if (key.startsWith('sk-ant-')) {
    apiKey = key;
    localStorage.setItem('mb_api_key', key);
    document.getElementById('api-note').style.display = 'none';
    showToast('API key saved! Aura is now fully powered 🌸');
  } else {
    showToast('that doesn\'t look like a valid key — should start with sk-ant-');
  }
}

function useStarter(btn) {
  document.getElementById('chat-input').value = btn.textContent.trim();
  document.getElementById('chat-input').focus();
}

function handleKey(e) {
  if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
}

function autoResize(el) {
  el.style.height = 'auto';
  el.style.height = Math.min(el.scrollHeight, 120) + 'px';
}

function addMessage(text, role, timestamp = true) {
  const container = document.getElementById('chat-messages');
  const wrap = document.createElement('div');
  wrap.className = role === 'user' ? 'bubble-wrap-user' : 'bubble-wrap-aura';

  if (role === 'assistant') {
    wrap.innerHTML = `
      <div class="aura-mini-avatar">🌸</div>
      <div class="chat-bubble bubble-aura">${text.replace(/\n/g, '<br/>')}</div>
    `;
  } else {
    wrap.innerHTML = `<div class="chat-bubble bubble-user">${text.replace(/\n/g, '<br/>')}</div>`;
  }

  container.appendChild(wrap);

  if (timestamp) {
    const ts = document.createElement('div');
    ts.className = `timestamp ${role === 'user' ? 'timestamp-user' : ''}`;
    const now = new Date();
    ts.textContent = `${role === 'user' ? 'you' : 'Aura'} · ${now.getHours()}:${String(now.getMinutes()).padStart(2,'0')}`;
    container.appendChild(ts);
  }

  container.scrollTop = container.scrollHeight;
}

function showTyping() {
  const container = document.getElementById('chat-messages');
  const el = document.createElement('div');
  el.className = 'bubble-wrap-aura';
  el.id = 'typing-indicator';
  el.innerHTML = `
    <div class="aura-mini-avatar">🌸</div>
    <div class="typing-indicator">
      <div class="typing-dot"></div>
      <div class="typing-dot"></div>
      <div class="typing-dot"></div>
    </div>
  `;
  container.appendChild(el);
  container.scrollTop = container.scrollHeight;
}

function removeTyping() {
  const el = document.getElementById('typing-indicator');
  if (el) el.remove();
}

async function sendMessage() {
  if (isWaiting) return;
  const input = document.getElementById('chat-input');
  const text = input.value.trim();
  if (!text) return;

  addMessage(text, 'user');
  input.value = '';
  input.style.height = 'auto';
  conversationHistory.push({ role: 'user', content: text });

  isWaiting = true;
  document.getElementById('send-btn').disabled = true;
  showTyping();

  try {
    if (apiKey) {
      await callAuraAPI(text);
    } else {
      await fallbackResponse();
    }
  } catch (e) {
    removeTyping();
    const fallbacks = FALLBACK_RESPONSES[chatMode] || FALLBACK_RESPONSES.vent;
    const reply = fallbacks[Math.floor(Math.random() * fallbacks.length)];
    addMessage(reply, 'assistant');
    conversationHistory.push({ role: 'assistant', content: reply });
  }

  isWaiting = false;
  document.getElementById('send-btn').disabled = false;
}

async function callAuraAPI(userText) {
  const systemPrompt = SYSTEM_PROMPT.replace('{MODE}', chatMode);
  
  // Keep last 20 messages for context
  const messages = conversationHistory.slice(-20);

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true'
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 400,
      system: systemPrompt,
      messages: messages
    })
  });

  const data = await response.json();
  removeTyping();

  if (data.error) throw new Error(data.error.message);

  const reply = data.content[0].text;
  addMessage(reply, 'assistant');
  conversationHistory.push({ role: 'assistant', content: reply });
}

async function fallbackResponse() {
  // Simulate thinking time
  await new Promise(r => setTimeout(r, 1200 + Math.random() * 800));
  removeTyping();
  const fallbacks = FALLBACK_RESPONSES[chatMode] || FALLBACK_RESPONSES.vent;
  const reply = fallbacks[Math.floor(Math.random() * fallbacks.length)];
  addMessage(reply, 'assistant');
  conversationHistory.push({ role: 'assistant', content: reply });
}

function clearConversation() {
  if (!confirm('clear this conversation? it can\'t be undone')) return;
  conversationHistory = [];
  const container = document.getElementById('chat-messages');
  container.innerHTML = `
    <div class="bubble-wrap-aura">
      <div class="aura-mini-avatar">🌸</div>
      <div class="chat-bubble bubble-aura">
        fresh start! 🌸 I'm here whenever you're ready. what's on your mind?
      </div>
    </div>
    <div class="timestamp">Aura · just now</div>
  `;
}

document.addEventListener('DOMContentLoaded', () => {
  const el = document.getElementById('streak-count');
  if (el) el.textContent = getStreak();

  // Hide API note if key exists
  if (apiKey) {
    const note = document.getElementById('api-note');
    if (note) note.style.display = 'none';
  }
});
