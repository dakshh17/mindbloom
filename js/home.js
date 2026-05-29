// ===================================
// MindBloom — Home Page Logic
// ===================================

let selectedMood = null;

function selectMood(el) {
  document.querySelectorAll('.mood-option').forEach(m => m.classList.remove('selected'));
  el.classList.add('selected');
  selectedMood = parseInt(el.dataset.val);
}

function quickCheckin() {
  const word = document.getElementById('quick-word').value.trim();
  if (!selectedMood) { showToast('pick a mood first! 😊'); return; }
  saveCheckin({ mood: selectedMood, word: word || '—', type: 'quick' });
  showToast('vibe saved 🌿 keep going!');
  document.getElementById('quick-word').value = '';
  document.querySelectorAll('.mood-option').forEach(m => m.classList.remove('selected'));
  selectedMood = null;
  renderMoodHistory();
  updateStreakDisplay();
}

function newAffirmation() {
  const el = document.getElementById('daily-affirmation');
  const current = el.textContent;
  let next;
  do { next = AFFIRMATIONS[Math.floor(Math.random() * AFFIRMATIONS.length)]; }
  while (next === current);
  el.style.opacity = '0';
  setTimeout(() => { el.textContent = next; el.style.opacity = '1'; el.style.transition = 'opacity 0.4s'; }, 300);
}

function renderMoodHistory() {
  const container = document.getElementById('mood-history-display');
  if (!container) return;
  const checkins = getCheckins().slice(0, 7);
  if (!checkins.length) {
    container.innerHTML = '<p style="color:var(--text-soft);font-size:0.9rem;">no check-ins yet — start your first one! 🌱</p>';
    return;
  }
  container.innerHTML = checkins.map(c => `
    <div class="mood-history-item">
      <span class="mhi-emoji">${MOOD_EMOJIS[c.mood] || '😐'}</span>
      <div class="mhi-info">
        <span class="mhi-date">${formatDateShort(c.date)}</span>
        <span class="mhi-word">${c.word || '—'}</span>
      </div>
      ${c.score ? `<span class="mhi-score">${c.score}/100</span>` : ''}
    </div>
  `).join('');
}

function updateStreakDisplay() {
  const el = document.getElementById('streak-count');
  if (el) el.textContent = getStreak();
}

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
  // Greeting
  const tag = document.querySelector('.greeting-tag');
  if (tag) tag.textContent = getGreeting();

  // Affirmation
  const affEl = document.getElementById('daily-affirmation');
  if (affEl) affEl.textContent = AFFIRMATIONS[Math.floor(Math.random() * AFFIRMATIONS.length)];

  renderMoodHistory();
  updateStreakDisplay();
});
