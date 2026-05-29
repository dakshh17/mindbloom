// ===================================
// MindBloom — Journal Logic
// ===================================

let journalMood = null;
let currentView = 'write';

const ALL_PROMPTS = [
  "What's something you're carrying today that you haven't told anyone?",
  "If your emotions were weather right now, what would the forecast be?",
  "What do you wish people understood about what you're going through?",
  "What's one small win from today, even if it feels insignificant?",
  "Write a letter to the version of you from a year ago.",
  "What would you tell your best friend if they were feeling the way you are right now?",
  "Describe a moment today when you felt the most like yourself.",
  "What's something you're afraid to admit you need?",
  "If today was a chapter in your life story, what would the title be?",
  "What are you holding onto that you might need to let go of?",
  "Write about something that surprised you recently — good or bad.",
  "What does 'being okay' actually look like for you right now?",
  "Describe your ideal day. What would make tomorrow that?",
  "What are three things that made you feel something today?",
  "Write to your future self six months from now.",
  "What's a boundary you've been struggling to set, and why?",
  "What part of your routine actually brings you peace?",
  "When did you last feel genuinely proud of yourself? Write about that.",
  "What's something you've been avoiding thinking about?",
  "Describe how your body feels right now. What is it trying to tell you?"
];

function selectJournalMood(el, val) {
  document.querySelectorAll('.jmp-emoji').forEach(e => e.classList.remove('selected'));
  el.classList.add('selected');
  journalMood = val;
}

function updateWordCount() {
  const body = document.getElementById('journal-body').value;
  const words = body.trim() ? body.trim().split(/\s+/).length : 0;
  document.getElementById('word-count').textContent = words;
}

function saveEntry() {
  const title = document.getElementById('journal-title').value.trim() || 'Untitled entry';
  const body = document.getElementById('journal-body').value.trim();
  const tags = document.getElementById('journal-tags').value.trim();

  if (!body) { showToast('write something first! 📝'); return; }

  const entry = {
    title,
    body,
    tags: tags ? tags.split(',').map(t => t.trim()).filter(Boolean) : [],
    mood: journalMood || 3,
    wordCount: body.split(/\s+/).length
  };

  saveJournalEntry(entry);
  showToast('entry saved 🌿 you did great for writing today!');
  clearEntry();
  document.getElementById('word-count').textContent = '0';
}

function clearEntry() {
  document.getElementById('journal-title').value = '';
  document.getElementById('journal-body').value = '';
  document.getElementById('journal-tags').value = '';
  document.querySelectorAll('.jmp-emoji').forEach(e => e.classList.remove('selected'));
  journalMood = null;
  updateWordCount();
}

function usePrompt(el) {
  const body = document.getElementById('journal-body');
  const currentText = body.value.trim();
  body.value = currentText ? currentText + '\n\n' + el.textContent + '\n' : el.textContent + '\n';
  body.focus();
  updateWordCount();
}

function getPrompt() {
  const random = ALL_PROMPTS[Math.floor(Math.random() * ALL_PROMPTS.length)];
  const body = document.getElementById('journal-body');
  body.value = body.value.trim() ? body.value + '\n\n' + random + '\n' : random + '\n';
  body.focus();
  updateWordCount();
}

function shufflePrompts() {
  const shuffled = [...ALL_PROMPTS].sort(() => Math.random() - 0.5).slice(0, 5);
  document.getElementById('prompt-display').innerHTML = shuffled.map(p => `
    <div class="prompt-item" onclick="usePrompt(this)">${p}</div>
  `).join('');
}

function switchView(btn, view) {
  currentView = view;
  document.querySelectorAll('.vt-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('write-view').style.display = view === 'write' ? 'block' : 'none';
  document.getElementById('entries-view').style.display = view === 'entries' ? 'block' : 'none';
  if (view === 'entries') renderEntries();
}

function renderEntries() {
  const container = document.getElementById('entries-container');
  const entries = getJournalEntries();
  document.getElementById('entry-detail-view').classList.remove('show');

  if (!entries.length) {
    container.innerHTML = `
      <div style="text-align:center;padding:60px 20px;color:var(--text-soft)">
        <div style="font-size:3rem;margin-bottom:16px">📖</div>
        <div style="font-family:'Fraunces',serif;font-size:1.2rem;color:var(--text-mid);margin-bottom:8px">no entries yet</div>
        <div style="font-size:0.9rem">your journal awaits 🌱</div>
      </div>
    `;
    return;
  }

  container.innerHTML = entries.map((e, i) => `
    <div class="journal-entry-card" onclick="viewEntry(${i})">
      <div class="je-header">
        <span class="je-date">${formatDate(e.date)}</span>
        <span class="je-mood-tag">${MOOD_EMOJIS[e.mood] || '😐'} ${getMoodLabel(e.mood)}</span>
      </div>
      <div class="je-title">${e.title}</div>
      <div class="je-preview">${e.body}</div>
      ${e.tags && e.tags.length ? `<div style="margin-top:10px;display:flex;gap:6px;flex-wrap:wrap">${e.tags.map(t => `<span style="font-size:0.75rem;background:var(--lilac);color:#5A3A8A;padding:3px 10px;border-radius:999px">${t}</span>`).join('')}</div>` : ''}
      <div style="font-size:0.75rem;color:var(--text-soft);margin-top:8px">${e.wordCount || '?'} words</div>
    </div>
  `).join('');
}

function viewEntry(index) {
  const entries = getJournalEntries();
  const e = entries[index];
  if (!e) return;

  const detail = document.getElementById('entry-detail-view');
  detail.classList.add('show');
  detail.innerHTML = `
    <button onclick="document.getElementById('entry-detail-view').classList.remove('show')" style="background:transparent;border:none;cursor:pointer;font-size:0.9rem;color:var(--text-soft);margin-bottom:20px;font-family:'DM Sans',sans-serif;padding:0">← back to entries</button>
    <div style="font-family:'Caveat',cursive;font-size:1.1rem;color:var(--text-soft);margin-bottom:8px">${formatDate(e.date)} · ${MOOD_EMOJIS[e.mood]} ${getMoodLabel(e.mood)}</div>
    <h2 style="font-family:'Fraunces',serif;font-size:1.8rem;font-weight:300;color:var(--text-dark);margin-bottom:20px">${e.title}</h2>
    ${e.tags && e.tags.length ? `<div style="margin-bottom:20px;display:flex;gap:8px;flex-wrap:wrap">${e.tags.map(t => `<span style="font-size:0.8rem;background:var(--lilac);color:#5A3A8A;padding:4px 12px;border-radius:999px">${t}</span>`).join('')}</div>` : ''}
    <div style="font-size:1rem;line-height:1.85;color:var(--text-mid);white-space:pre-wrap">${e.body}</div>
    <div style="margin-top:28px;padding-top:20px;border-top:1px solid var(--border);font-size:0.82rem;color:var(--text-soft)">${e.wordCount} words written</div>
  `;
  detail.scrollIntoView({ behavior: 'smooth' });
}

function getMoodLabel(val) {
  const labels = { 1: 'rough', 2: 'low', 3: 'meh', 4: 'good', 5: 'great' };
  return labels[val] || 'okay';
}

document.addEventListener('DOMContentLoaded', () => {
  const dateEl = document.getElementById('journal-date-display');
  if (dateEl) {
    const now = new Date();
    dateEl.textContent = now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });
  }
  const el = document.getElementById('streak-count');
  if (el) el.textContent = getStreak();
});
