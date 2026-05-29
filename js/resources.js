// ===================================
// MindBloom — Resources / Calm Corner
// ===================================

// ===== BREATHWORK =====
let breathInterval = null;
let breathRunning = false;
let cycleCount = 0;
let currentTechnique = 'box';

const TECHNIQUES = {
  box:  { phases: ['inhale','hold','exhale','hold'], times: [4,4,4,4], label: 'Box Breathing' },
  '478':{ phases: ['inhale','hold','exhale'], times: [4,7,8], label: '4-7-8 Breathing' },
  calm: { phases: ['inhale','exhale'], times: [4,6], label: 'Calming Breath' }
};

const PHASE_LABELS = { inhale: 'breathe in…', hold: 'hold…', exhale: 'breathe out…' };

function selectTechnique(el, key) {
  document.querySelectorAll('.technique-card').forEach(c => c.classList.remove('selected'));
  el.classList.add('selected');
  currentTechnique = key;
  resetBreathing();
}

function startBreathing() {
  if (breathRunning) return;
  breathRunning = true;
  document.getElementById('breathe-btn').textContent = 'breathing… 🌬️';
  runBreathCycle();
}

async function runBreathCycle() {
  const tech = TECHNIQUES[currentTechnique];
  while (breathRunning) {
    for (let i = 0; i < tech.phases.length; i++) {
      if (!breathRunning) break;
      const phase = tech.phases[i];
      const duration = tech.times[i];
      document.getElementById('breathe-phase').textContent = PHASE_LABELS[phase] || phase;
      animateCircle(phase, duration);
      for (let t = duration; t > 0; t--) {
        if (!breathRunning) break;
        document.getElementById('breathe-counter').textContent = t;
        await sleep(1000);
      }
    }
    cycleCount++;
    document.getElementById('cycle-count').textContent = cycleCount;
  }
}

function animateCircle(phase, duration) {
  const circle = document.getElementById('breathe-circle');
  if (phase === 'inhale') {
    circle.style.transition = `transform ${duration}s ease-in-out, box-shadow ${duration}s ease`;
    circle.style.transform = 'scale(1.3)';
    circle.style.boxShadow = `0 20px 80px rgba(180,140,200,0.6)`;
    circle.textContent = '🌬️';
  } else if (phase === 'exhale') {
    circle.style.transition = `transform ${duration}s ease-in-out, box-shadow ${duration}s ease`;
    circle.style.transform = 'scale(1)';
    circle.style.boxShadow = `0 12px 48px rgba(180,140,200,0.4)`;
    circle.textContent = '😮‍💨';
  } else {
    circle.style.transition = 'none';
    circle.textContent = '🤫';
  }
}

function resetBreathing() {
  breathRunning = false;
  cycleCount = 0;
  document.getElementById('breathe-phase').textContent = '';
  document.getElementById('breathe-counter').textContent = '';
  document.getElementById('cycle-count').textContent = '0';
  document.getElementById('breathe-btn').textContent = 'start 🌬️';
  const circle = document.getElementById('breathe-circle');
  circle.style.transition = 'transform 0.5s ease';
  circle.style.transform = 'scale(1)';
  circle.textContent = 'tap to begin';
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

// ===== AFFIRMATIONS =====
const AFFIRMATION_CATS = {
  all: [...AFFIRMATIONS],
  worth: [
    "You are worthy of love and belonging exactly as you are right now. Not a future version of you. You. 💛",
    "You don't have to earn your place in the world. You belong here simply because you exist. 🌸",
    "Your worth is not determined by your productivity, your grades, or how much you do for others. 🤍",
    "You are allowed to take up space. Your needs, your feelings, your presence — all of it. ✨",
    "You are not too much. You have just been around people who couldn't handle your depth. 💜"
  ],
  anxiety: [
    "This feeling is temporary. It has always passed before, and it will pass again. 🌊",
    "Your brain is trying to protect you. It's doing its job, even if it's being a bit overzealous right now. 🧠",
    "You don't have to solve everything tonight. You just have to get through this moment. 🌙",
    "Anxiety lies. It makes things feel more permanent and catastrophic than they are. 🛡️",
    "Right now, in this moment, you are safe. Breathe. You're okay. 🌿"
  ],
  strength: [
    "You have survived 100% of your worst days. That's not a small thing. 💪",
    "The fact that you keep going when things get hard is genuinely remarkable. 🌟",
    "You are stronger than you give yourself credit for. The evidence is your entire history. 🏆",
    "Every hard thing you've gotten through has made you more capable, not broken. 🔥",
    "You don't have to feel strong to be strong. Showing up when you don't want to IS strength. 🦁"
  ]
};

let currentAffCat = 'all';
let affIndex = 0;

function setAffCat(el, cat) {
  document.querySelectorAll('.aff-cat').forEach(c => c.classList.remove('active'));
  el.classList.add('active');
  currentAffCat = cat;
  affIndex = 0;
  nextAffirmation();
}

function nextAffirmation() {
  const list = AFFIRMATION_CATS[currentAffCat] || AFFIRMATION_CATS.all;
  const el = document.getElementById('aff-display');
  el.style.opacity = '0';
  setTimeout(() => {
    affIndex = (affIndex + 1) % list.length;
    el.textContent = list[affIndex];
    el.style.opacity = '1';
  }, 300);
}

function saveToJournal() {
  const text = document.getElementById('aff-display').textContent;
  const entries = JSON.parse(localStorage.getItem('journal') || '[]');
  entries.unshift({
    title: 'Affirmation ✨',
    body: text,
    tags: ['affirmation'],
    mood: 4,
    wordCount: text.split(' ').length,
    id: Date.now(),
    date: new Date().toISOString()
  });
  localStorage.setItem('journal', JSON.stringify(entries));
  showToast('saved to your journal 📝');
}

// ===== TABS =====
function switchTab(btn, tab) {
  document.querySelectorAll('.calm-tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  document.querySelectorAll('.calm-section').forEach(s => s.classList.remove('active'));
  document.getElementById(`tab-${tab}`).classList.add('active');
}

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
  const el = document.getElementById('streak-count');
  if (el) el.textContent = getStreak();

  const affEl = document.getElementById('aff-display');
  if (affEl) {
    const list = AFFIRMATION_CATS.all;
    affEl.textContent = list[Math.floor(Math.random() * list.length)];
  }
});
