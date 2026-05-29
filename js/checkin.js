// MindBloom — Check-In Logic

let currentStep = 0;
const totalSteps = 4;

const formData = {
  mood: null, sleep: 7, activity: null,
  social: null, stress: 3, reflection: '', gratitude: ''
};

const SIDEBAR_TIPS = [
  "💡 Be as honest as possible — this is just for you.",
  "😴 Sleep quality matters more than quantity. How rested do you actually feel?",
  "🏃 Even 10 minutes of movement can shift your mood significantly.",
  "💬 Loneliness is one of the biggest mental health risks for Gen Z.",
  "📝 Writing thoughts out can literally reduce cortisol (stress hormone)."
];

function selectMoodBtn(el, val) {
  document.querySelectorAll('.mood-btn').forEach(b => b.classList.remove('selected'));
  el.classList.add('selected');
  formData.mood = val;
}

function selectPill(el) {
  const field = el.dataset.field;
  const val = el.dataset.val;
  // deselect siblings with same field
  el.closest('.choice-group').querySelectorAll('.choice-pill').forEach(p => p.classList.remove('selected'));
  el.classList.add('selected');
  formData[field] = val;
}

function updateRange(displayId, val, suffix) {
  document.getElementById(displayId).textContent = val + suffix;
  if (displayId === 'sleep-val') formData.sleep = parseFloat(val);
  if (displayId === 'stress-val') formData.stress = parseInt(val);
}

function nextStep() {
  if (currentStep === 0 && !formData.mood) { showToast('pick how you\'re feeling! 😊'); return; }
  if (currentStep === 2 && !formData.activity) { showToast('pick your activity level! 🏃'); return; }
  if (currentStep === 3 && !formData.social) { showToast('let us know about your social day! 💬'); return; }

  if (currentStep === 1) formData.sleep = parseFloat(document.getElementById('sleep-range').value);
  if (currentStep === 3) formData.stress = parseInt(document.getElementById('stress-range').value);

  goToStep(currentStep + 1);
}

function prevStep() {
  if (currentStep === 0) return;
  goToStep(currentStep - 1);
}

function goToStep(n) {
  document.getElementById(`step-${currentStep}`).classList.remove('active');
  updateDot(currentStep, n > currentStep ? 'done' : '');
  currentStep = n;
  const stepEl = document.getElementById(`step-${currentStep}`);
  if (stepEl) {
    stepEl.classList.add('active');
    updateDot(currentStep, 'active');
  }
  updateProgress();
  const tipEl = document.getElementById('sidebar-tip');
  if (tipEl && SIDEBAR_TIPS[currentStep]) tipEl.textContent = SIDEBAR_TIPS[currentStep];
}

function updateDot(n, state) {
  const dot = document.getElementById(`dot-${n}`);
  if (!dot) return;
  dot.classList.remove('active', 'done');
  if (state) dot.classList.add(state);
}

function updateProgress() {
  const pct = (currentStep / totalSteps) * 100;
  const fill = document.getElementById('progress-fill');
  const label = document.getElementById('progress-label');
  if (fill) fill.style.width = pct + '%';
  if (label) label.textContent = `${currentStep} / ${totalSteps} steps`;
}

function submitCheckin() {
  formData.reflection = document.getElementById('reflection-input').value;
  formData.gratitude = document.getElementById('gratitude-input').value;

  document.getElementById('step-4').classList.remove('active');
  document.getElementById('result-area').classList.add('show');

  const score = calculateMentalHealthScore(formData);
  const tagInfo = getScoreTag(score);
  const tips = getWellnessTips(tagInfo.level);

  saveCheckin({ ...formData, score, tag: tagInfo.tag });

  const fill = document.getElementById('progress-fill');
  const label = document.getElementById('progress-label');
  if (fill) fill.style.width = '100%';
  if (label) label.textContent = 'complete! 🎉';

  document.getElementById('score-display-area').innerHTML = `
    <div class="score-display">
      <div class="score-circle">
        <span class="score-number">${score}</span>
        <span class="score-max">/100</span>
      </div>
      <div class="score-details">
        <span class="score-tag" style="background:${tagInfo.color};color:${tagInfo.textColor}">${tagInfo.tag}</span>
        <p class="score-message">${getScoreMessage(score)}</p>
      </div>
    </div>
  `;

  document.getElementById('tips-list').innerHTML = tips.map(t => `<li>${t}</li>`).join('');
  updateStreakDisplay();
  renderSidebarHistory();
}

function getScoreMessage(score) {
  if (score >= 80) return `You're genuinely doing well today. Keep this momentum going 🌟`;
  if (score >= 65) return `A decent day. There might be some areas to nurture, but you're on a good track 🌱`;
  if (score >= 50) return `A mixed day — totally valid. Tomorrow is a fresh start 🌤️`;
  if (score >= 35) return `Today was tough, and that's okay. Be gentle with yourself tonight 🌧️`;
  if (score >= 20) return `Sounds like a really hard day. Please be soft with yourself 🌊`;
  return `It sounds like you're going through something heavy. Support is always here 🫂`;
}

function resetCheckin() {
  document.getElementById('result-area').classList.remove('show');
  formData.mood = null; formData.activity = null; formData.social = null;
  formData.sleep = 7; formData.stress = 3; formData.reflection = ''; formData.gratitude = '';
  document.querySelectorAll('.mood-btn,.choice-pill').forEach(el => el.classList.remove('selected'));
  document.getElementById('reflection-input').value = '';
  document.getElementById('gratitude-input').value = '';
  currentStep = 0;
  for (let i = 0; i <= 4; i++) {
    const dot = document.getElementById(`dot-${i}`);
    if (dot) { dot.classList.remove('active','done'); if(i===0) dot.classList.add('active'); }
    const step = document.getElementById(`step-${i}`);
    if (step) { step.classList.remove('active'); if(i===0) step.classList.add('active'); }
  }
  updateProgress();
}

function renderSidebarHistory() {
  const container = document.getElementById('sidebar-history');
  if (!container) return;
  const checkins = getCheckins().slice(0, 4);
  if (!checkins.length) { container.innerHTML = '<p style="font-size:0.82rem;color:var(--text-soft)">no history yet</p>'; return; }
  container.innerHTML = checkins.map(c => `
    <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px">
      <span style="font-size:1.2rem">${MOOD_EMOJIS[c.mood] || '😐'}</span>
      <div>
        <div style="font-size:0.75rem;color:var(--text-soft)">${formatDateShort(c.date)}</div>
        ${c.score ? `<div style="font-size:0.85rem;font-weight:500">${c.score}/100</div>` : ''}
      </div>
    </div>
  `).join('');
}

function updateStreakDisplay() {
  const el = document.getElementById('streak-count');
  if (el) el.textContent = getStreak();
}

document.addEventListener('DOMContentLoaded', () => {
  updateProgress();
  renderSidebarHistory();
  updateStreakDisplay();
});
