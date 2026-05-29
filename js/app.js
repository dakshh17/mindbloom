// ===================================
// MindBloom — Core App Logic
// ===================================

const AFFIRMATIONS = [
  "You survived every hard day so far. You're doing better than you think. 🌸",
  "It's okay to just exist today. Breathing counts as doing something. 💛",
  "Your feelings are valid, even the messy complicated ones. 🌊",
  "Rest isn't laziness. Rest is how you grow. 🌿",
  "You don't have to be okay all the time. That's very human of you. 🤍",
  "Small steps are still steps forward. You're moving. 🦋",
  "Being gentle with yourself is not giving up. It's strategy. ✨",
  "You deserve the same patience you give to everyone else. 💜",
  "Today doesn't have to be productive to be meaningful. 🌙",
  "Your mind deserves care the same way your body does. 🌺",
  "It's okay to ask for help. Actually, it's brave. 💪",
  "You are allowed to take up space. All of it. 🌟",
  "Healing is not linear. The setbacks are part of the path. 🛤️",
  "You're not behind. Everyone's on their own timeline. ⏳",
  "Joy can coexist with pain. Both are real. 🌈",
  "The fact that you're checking in with yourself is already growth. 🌱",
  "You matter even on the days you don't feel like it. 💖",
  "Done is better than perfect. Always. 🎯",
  "Feeling overwhelmed doesn't mean you're weak. It means you're human. 🤗",
  "Even a tiny moment of peace counts. Find one today. 🕊️"
];

const WELLNESS_TIPS = {
  low: [
    "Try the 5-4-3-2-1 grounding technique: name 5 things you see, 4 you can touch, 3 you hear, 2 you smell, 1 you taste 🌿",
    "Put on a comfort show or playlist. Passive rest is valid recovery. 🎧",
    "Drink a glass of water and sit outside for 5 minutes. Seriously, try it. 🌤️",
    "Write down 3 things that didn't go terribly today. They don't have to be big. 📝",
    "Text someone you trust, even just 'hey'. Connection helps. 💬"
  ],
  mid: [
    "You're in the middle zone — this is actually a great time for a short walk 🚶",
    "Try journaling tonight. Getting thoughts out of your head can lighten the mental load 📖",
    "Do one small thing that usually makes you feel good — a snack, a song, a shower 🛁",
    "Check in with your body: are you hungry? tired? what do you actually need right now? 🔍",
    "Set one micro-goal for tomorrow. Just one. ✅"
  ],
  high: [
    "Amazing! Ride this energy — do something creative or call someone you love 🎨",
    "Journal about what made today good. Future you will thank you for capturing it 📔",
    "This is a great mood to build habits. Stack something healthy onto today's wins 🌟",
    "Share this good energy — send a kind message to someone 💌",
    "Reflect: what specifically helped today? More of that, please 🌻"
  ]
};

// ===== LOCAL STORAGE HELPERS =====
const Storage = {
  get: (key, fallback = null) => {
    try {
      const val = localStorage.getItem(key);
      return val ? JSON.parse(val) : fallback;
    } catch { return fallback; }
  },
  set: (key, value) => {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
  }
};

// ===== CHECKIN DATA =====
function saveCheckin(data) {
  const checkins = Storage.get('checkins', []);
  checkins.unshift({ ...data, id: Date.now(), date: new Date().toISOString() });
  if (checkins.length > 30) checkins.pop();
  Storage.set('checkins', checkins);
  updateStreak();
}

function getCheckins() {
  return Storage.get('checkins', []);
}

// ===== STREAK =====
function updateStreak() {
  const checkins = getCheckins();
  if (!checkins.length) return 0;
  let streak = 1;
  const today = new Date().toDateString();
  const lastDate = new Date(checkins[0].date).toDateString();
  if (lastDate !== today) return Storage.get('streak', 0);
  for (let i = 1; i < checkins.length; i++) {
    const d1 = new Date(checkins[i - 1].date);
    const d2 = new Date(checkins[i].date);
    d1.setHours(0,0,0,0); d2.setHours(0,0,0,0);
    const diff = (d1 - d2) / (1000 * 60 * 60 * 24);
    if (diff === 1) streak++;
    else break;
  }
  Storage.set('streak', streak);
  return streak;
}

function getStreak() {
  return Storage.get('streak', 0);
}

// ===== MENTAL HEALTH SCORE ENGINE =====
function calculateMentalHealthScore(data) {
  let score = 0;
  const max = 100;

  // Mood base (0-35)
  const moodMap = { 1: 5, 2: 15, 3: 22, 4: 28, 5: 35 };
  score += moodMap[data.mood] || 15;

  // Sleep (0-20)
  const sleepHrs = parseFloat(data.sleep) || 6;
  if (sleepHrs >= 8) score += 20;
  else if (sleepHrs >= 7) score += 17;
  else if (sleepHrs >= 6) score += 13;
  else if (sleepHrs >= 5) score += 8;
  else score += 3;

  // Physical activity (0-15)
  const actMap = { none: 0, light: 8, moderate: 12, intense: 15 };
  score += actMap[data.activity] || 0;

  // Social connection (0-10)
  if (data.social === 'yes') score += 10;
  else if (data.social === 'little') score += 5;

  // Stress level (0-10, inverted)
  const stressMap = { 1: 10, 2: 8, 3: 5, 4: 3, 5: 0 };
  score += stressMap[data.stress] || 5;

  // Journaling/reflection bonus (0-5)
  if (data.reflection && data.reflection.length > 50) score += 5;
  else if (data.reflection && data.reflection.length > 10) score += 2;

  // Gratitude bonus (0-5)
  if (data.gratitude && data.gratitude.length > 5) score += 5;

  // Cap at max
  score = Math.min(Math.round(score), max);

  return score;
}

function getScoreTag(score) {
  if (score >= 80) return { tag: '🌟 Thriving', level: 'high', color: '#A8D5BA', textColor: '#2D6A4F' };
  if (score >= 65) return { tag: '🌱 Growing', level: 'high', color: '#C3EDD8', textColor: '#2D6A4F' };
  if (score >= 50) return { tag: '🌤️ Steady', level: 'mid', color: '#FFF0C3', textColor: '#A0822A' };
  if (score >= 35) return { tag: '🌧️ Hanging In', level: 'mid', color: '#FFD4C2', textColor: '#8B4A3A' };
  if (score >= 20) return { tag: '🌊 Struggling', level: 'low', color: '#FBBFCA', textColor: '#8B2252' };
  return { tag: '🫂 Needs Care', level: 'low', color: '#D8C3F0', textColor: '#5A3A8A' };
}

function getWellnessTips(level) {
  const tips = WELLNESS_TIPS[level] || WELLNESS_TIPS.mid;
  return tips.sort(() => Math.random() - 0.5).slice(0, 3);
}

// ===== JOURNAL =====
function saveJournalEntry(entry) {
  const entries = Storage.get('journal', []);
  entries.unshift({ ...entry, id: Date.now(), date: new Date().toISOString() });
  Storage.set('journal', entries);
}

function getJournalEntries() {
  return Storage.get('journal', []);
}

// ===== TOAST =====
function showToast(message) {
  let toast = document.getElementById('global-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'global-toast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
}

// ===== GREETING =====
function getGreeting() {
  const h = new Date().getHours();
  if (h < 5) return 'up late? we see you 🌙';
  if (h < 12) return 'good morning, you 🌅';
  if (h < 17) return 'good afternoon, sunshine ☀️';
  if (h < 20) return 'golden hour feels 🌇';
  return 'good evening, you 🌙';
}

// ===== FORMAT DATE =====
function formatDate(isoString) {
  const d = new Date(isoString);
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function formatDateShort(isoString) {
  const d = new Date(isoString);
  const today = new Date();
  const yesterday = new Date(today); yesterday.setDate(today.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return 'Today';
  if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

// ===== MOOD EMOJIS =====
const MOOD_EMOJIS = { 1: '😞', 2: '😔', 3: '😐', 4: '🙂', 5: '😄' };
