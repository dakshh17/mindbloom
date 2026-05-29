// ===================================
// MindBloom — Insights Logic
// ===================================

document.addEventListener('DOMContentLoaded', () => {
  const checkins = getCheckins();
  const journals = getJournalEntries();

  // Stats
  document.getElementById('stat-streak').textContent = getStreak();
  document.getElementById('stat-checkins').textContent = checkins.length;
  document.getElementById('stat-journals').textContent = journals.length;
  const el = document.getElementById('streak-count');
  if (el) el.textContent = getStreak();

  // Avg mood last 7 days
  const last7 = checkins.slice(0, 7);
  if (last7.length) {
    const avg = (last7.reduce((s, c) => s + (c.mood || 3), 0) / last7.length).toFixed(1);
    document.getElementById('stat-avg').textContent = avg + '/5';
  }

  // Charts
  renderMoodTrendChart(checkins);
  renderWeekChart(checkins);
  renderScoreChart(checkins);
  renderInsights(checkins);
});

function renderMoodTrendChart(checkins) {
  const last14 = checkins.slice(0, 14).reverse();
  if (!last14.length) {
    document.getElementById('mood-chart-wrap').style.display = 'none';
    document.getElementById('mood-chart-empty').style.display = 'block';
    return;
  }

  const labels = last14.map(c => formatDateShort(c.date));
  const data = last14.map(c => c.mood || 3);

  const ctx = document.getElementById('moodChart').getContext('2d');
  new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [{
        label: 'Mood',
        data,
        fill: true,
        borderColor: '#FF8C7A',
        backgroundColor: 'rgba(255,140,122,0.1)',
        tension: 0.4,
        pointBackgroundColor: '#FF8C7A',
        pointBorderColor: 'white',
        pointBorderWidth: 2,
        pointRadius: 5
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: ctx => `mood: ${ctx.raw}/5 ${['','😞','😔','😐','🙂','😄'][ctx.raw] || ''}`
          }
        }
      },
      scales: {
        y: {
          min: 1, max: 5,
          ticks: { stepSize: 1, font: { family: 'DM Sans' } },
          grid: { color: 'rgba(0,0,0,0.05)' }
        },
        x: {
          ticks: { font: { family: 'DM Sans', size: 11 } },
          grid: { display: false }
        }
      }
    }
  });
}

function renderWeekChart(checkins) {
  const days = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  const moodByDay = Array(7).fill(null);
  const today = new Date();

  checkins.slice(0, 14).forEach(c => {
    const d = new Date(c.date);
    const daysAgo = Math.round((today - d) / (1000 * 60 * 60 * 24));
    if (daysAgo < 7) {
      const dayIdx = d.getDay();
      if (!moodByDay[dayIdx]) moodByDay[dayIdx] = c.mood;
    }
  });

  const ctx = document.getElementById('weekChart').getContext('2d');
  const colors = moodByDay.map(m => {
    if (!m) return 'rgba(200,180,220,0.2)';
    if (m >= 4) return 'rgba(195,237,216,0.8)';
    if (m >= 3) return 'rgba(255,240,195,0.8)';
    return 'rgba(251,191,202,0.8)';
  });

  new Chart(ctx, {
    type: 'bar',
    data: {
      labels: days,
      datasets: [{
        label: 'Mood',
        data: moodByDay.map(m => m || 0),
        backgroundColor: colors,
        borderColor: colors.map(c => c.replace('0.8','1').replace('0.2','0.4')),
        borderWidth: 1.5,
        borderRadius: 8
      }]
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false } },
      scales: {
        y: {
          min: 0, max: 5,
          ticks: { stepSize: 1, font: { family: 'DM Sans' } },
          grid: { color: 'rgba(0,0,0,0.05)' }
        },
        x: {
          ticks: { font: { family: 'DM Sans', size: 11 } },
          grid: { display: false }
        }
      }
    }
  });
}

function renderScoreChart(checkins) {
  const withScores = checkins.filter(c => c.score).slice(0, 14).reverse();
  if (!withScores.length) {
    document.getElementById('scoreChart').parentElement.style.display = 'none';
    return;
  }

  const ctx = document.getElementById('scoreChart').getContext('2d');
  new Chart(ctx, {
    type: 'line',
    data: {
      labels: withScores.map(c => formatDateShort(c.date)),
      datasets: [{
        label: 'Score',
        data: withScores.map(c => c.score),
        fill: true,
        borderColor: '#B8A9E8',
        backgroundColor: 'rgba(184,169,232,0.12)',
        tension: 0.4,
        pointBackgroundColor: '#B8A9E8',
        pointBorderColor: 'white',
        pointBorderWidth: 2,
        pointRadius: 5
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { display: false },
        tooltip: { callbacks: { label: ctx => `score: ${ctx.raw}/100` } }
      },
      scales: {
        y: {
          min: 0, max: 100,
          ticks: { font: { family: 'DM Sans' } },
          grid: { color: 'rgba(0,0,0,0.05)' }
        },
        x: {
          ticks: { font: { family: 'DM Sans', size: 11 } },
          grid: { display: false }
        }
      }
    }
  });
}

function renderInsights(checkins) {
  const patternEl = document.getElementById('pattern-insights');
  const focusEl = document.getElementById('weekly-focus');

  if (!checkins.length) {
    patternEl.innerHTML = '<span style="color:var(--text-soft)">start checking in to uncover your patterns 🌱</span>';
    focusEl.innerHTML = '<span style="color:var(--text-soft)">your focus areas will show up here after a few days 🎯</span>';
    return;
  }

  const last7 = checkins.slice(0, 7);
  const avgMood = last7.reduce((s, c) => s + (c.mood || 3), 0) / last7.length;
  const avgStress = last7.filter(c => c.stress).reduce((s, c) => s + c.stress, 0) / (last7.filter(c => c.stress).length || 1);
  const avgSleep = last7.filter(c => c.sleep).reduce((s, c) => s + parseFloat(c.sleep), 0) / (last7.filter(c => c.sleep).length || 1);

  let patterns = [];
  if (avgMood >= 4) patterns.push('💚 your mood has been strong this week — keep whatever you\'re doing going');
  else if (avgMood <= 2.5) patterns.push('💙 mood has been lower than usual — that\'s valid, and support is always here');
  else patterns.push('💛 your mood has been steady — middle ground is actually a good place to build from');

  if (avgSleep < 6) patterns.push('😴 you\'re sleeping less than optimal — even 30 more minutes can shift your entire mental state');
  else if (avgSleep >= 8) patterns.push('😴 solid sleep! you\'re giving your brain the recovery it needs');

  if (avgStress >= 4) patterns.push('🧘 stress levels look high — try to build even one 10-min decompression ritual into your day');
  else if (avgStress <= 2) patterns.push('🧘 stress has been low — your nervous system is getting a bit of a break');

  patternEl.innerHTML = patterns.map(p => `<div style="margin-bottom:10px;padding:10px 14px;background:rgba(255,255,255,0.6);border-radius:10px;border:1px solid var(--border)">${p}</div>`).join('');

  // Weekly focus
  let focus = [];
  if (avgSleep < 6.5) focus.push('🛌 <strong>sleep hygiene</strong> — try a wind-down routine: no screens 30 mins before bed, dim lights, one calming thing');
  if (avgStress >= 3.5) focus.push('🌊 <strong>stress relief</strong> — box breathing, a walk without music, or 5 mins of journaling before bed');
  if (avgMood < 3) focus.push('☀️ <strong>mood boost</strong> — tiny joys: a favorite snack, a playlist that hits, 10 mins of sunshine');
  if (!focus.length) focus.push('🌟 <strong>maintenance mode</strong> — you\'re doing well! focus on keeping your good habits consistent and celebrating your wins');

  focusEl.innerHTML = focus.map(f => `<div style="margin-bottom:10px;padding:10px 14px;background:rgba(255,255,255,0.6);border-radius:10px;border:1px solid var(--border)">${f}</div>`).join('');
}
