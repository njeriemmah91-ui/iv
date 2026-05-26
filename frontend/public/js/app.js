function showToast(msg, type = 'success') {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.className = `show ${type}`;
  setTimeout(() => t.className = '', 2800);
}

function fmtDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

const moodMusic = {
  Happy: {
    classic: {
      track: 'September',
      artist: 'Earth, Wind & Fire',
      url: 'https://www.youtube.com/watch?v=Gs069dndIYk'
    },
    modern: {
      track: 'Blinding Lights',
      artist: 'The Weeknd',
      url: 'https://www.youtube.com/watch?v=4NRXx6U8ABQ'
    },
    description: 'A bright mood mix with a classic feel and a modern anthem to keep the energy flowing.'
  },
  Sad: {
    classic: {
      track: 'Everybody Hurts',
      artist: 'R.E.M.',
      url: 'https://www.youtube.com/watch?v=ijZRCIrTgQc'
    },
    modern: {
      track: 'Someone You Loved',
      artist: 'Lewis Capaldi',
      url: 'https://www.youtube.com/watch?v=zABLecsR5UE'
    },
    description: 'A gentle emotional pairing with a timeless ballad and a modern cathartic release.'
  },
  Calm: {
    classic: {
      track: 'Clair de Lune',
      artist: 'Claude Debussy',
      url: 'https://www.youtube.com/watch?v=CvFH_6DNRCY'
    },
    modern: {
      track: 'Sunrise Projector',
      artist: 'Ólafur Arnalds',
      url: 'https://www.youtube.com/watch?v=07-xYkeIulw'
    },
    description: 'A calming blend of a classical favorite and a modern ambient piece to ground your mind.'
  },
  Stressed: {
    classic: {
      track: 'Weightless',
      artist: 'Marconi Union',
      url: 'https://www.youtube.com/watch?v=UfcAVejslrU'
    },
    modern: {
      track: 'Stressed Out',
      artist: 'Twenty One Pilots',
      url: 'https://www.youtube.com/watch?v=pXRviuL6vMY'
    },
    description: 'A stress-relief duo with a soothing classic and a modern thoughtful anthem.'
  },
  Angry: {
    classic: {
      track: 'Let It Be',
      artist: 'The Beatles',
      url: 'https://www.youtube.com/watch?v=QDYfEBY9NM4'
    },
    modern: {
      track: 'Praying',
      artist: 'Kesha',
      url: 'https://www.youtube.com/watch?v=H8O4oywFaHM'
    },
    description: 'A release-focused pairing that combines a timeless comfort song with a modern empowerment track.'
  },
  Tired: {
    classic: {
      track: 'Dreams',
      artist: 'Fleetwood Mac',
      url: 'https://www.youtube.com/watch?v=mrZRURcb1cM'
    },
    modern: {
      track: 'Hold On',
      artist: 'Chase Atlantic',
      url: 'https://www.youtube.com/watch?v=H7HyQ06nBDo'
    },
    description: 'A restful pairing of a classic soft rock lullaby and a contemporary chill track.'
  }
};

function updateMoodSuggestion(mood) {
  const suggestion = moodMusic[mood?.label];
  const suggestionCard = document.getElementById('mood-suggestion');
  const title = document.getElementById('mood-suggestion-title');
  const track = document.getElementById('mood-suggestion-track');
  const desc = document.getElementById('mood-suggestion-desc');
  const link = document.getElementById('mood-suggestion-link');

  if (!suggestion || !suggestionCard || !title || !track || !desc || !link) return;
  title.textContent = `Suggested music for ${mood.label}`;

  if (suggestion.classic && suggestion.modern) {
    track.innerHTML = `
      <span><strong>Classic:</strong> ${suggestion.classic.track} — ${suggestion.classic.artist}</span><br>
      <span><strong>Modern:</strong> ${suggestion.modern.track} — ${suggestion.modern.artist}</span>`;
    link.href = suggestion.modern.url;
    link.textContent = `Listen to ${suggestion.modern.track}`;
  } else {
    track.textContent = `${suggestion.track} — ${suggestion.artist}`;
    link.href = suggestion.url;
    link.textContent = `Listen to ${suggestion.track}`;
  }

  desc.textContent = suggestion.description;
  suggestionCard.style.display = 'block';
}

document.querySelectorAll('nav a').forEach(a => {
  if (location.pathname === new URL(a.href).pathname)
    a.classList.add('active');
});

async function updateAuthNav() {
  const authLink = document.getElementById('auth-link');
  if (!authLink) return;

  try {
    const status = await fetch('/session');
    const data = await status.json();
    if (data.user) {
      authLink.textContent = 'Logout';
      authLink.href = '#';
      authLink.onclick = async (e) => {
        e.preventDefault();
        await fetch('/logout');
        localStorage.removeItem('mindbloomUser');
        showToast('Logged out.');
        window.location.href = '/login';
      };
      return;
    }
  } catch (error) {
    console.warn('Session check failed', error);
  }

  authLink.textContent = 'Login';
  authLink.href = '/login';
  authLink.onclick = null;
}

updateAuthNav();

// ── HOME: Mood buttons ──────────────────────────────────────────────────────
const moodBtns = document.querySelectorAll('.mood-btn');
let selectedMood = null;

moodBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    moodBtns.forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
    selectedMood = { emoji: btn.dataset.emoji, label: btn.dataset.label };
    updateMoodSuggestion(selectedMood);
  });
});

const saveMoodBtn = document.getElementById('save-mood-btn');
if (saveMoodBtn) {
  saveMoodBtn.addEventListener('click', async () => {
    if (!selectedMood) return showToast('Pick a mood first! 😊', 'error');
    const note = document.getElementById('mood-note')?.value || '';
    try {
      const res = await fetch('/api/mood', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...selectedMood, note })
      });
      const data = await res.json();
      if (data.success) {
        showToast('Mood saved! 🌿');
        document.getElementById('mood-note').value = '';
        moodBtns.forEach(b => b.classList.remove('selected'));
        selectedMood = null;
      }
    } catch { showToast('Failed to save mood', 'error'); }
  });
}

// ── JOURNAL PAGE ─────────────────────────────────────────────────────────────
const journalForm = document.getElementById('journal-form');
if (journalForm) {
  loadJournals();
  journalForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = document.getElementById('j-title').value.trim();
    const content = document.getElementById('j-content').value.trim();
    const mood = document.getElementById('j-mood').value;
    if (!title || !content) return showToast('Fill in title and content', 'error');
    try {
      const res = await fetch('/api/journal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, content, mood })
      });
      const data = await res.json();
      if (data.success) {
        showToast('Journal saved! ✨');
        journalForm.reset();
        loadJournals();
      }
    } catch { showToast('Failed to save entry', 'error'); }
  });
}

async function loadJournals() {
  const list = document.getElementById('entry-list');
  if (!list) return;
  const res = await fetch('/api/journals');
  const entries = await res.json();
  if (!entries.length) {
    list.innerHTML = `<div class="empty"><div class="empty-icon">📖</div><p>No entries yet. Start writing!</p></div>`;
    return;
  }
  list.innerHTML = entries.map(e => `
    <div class="entry-card">
      <div style="flex:1;min-width:0">
        <div class="entry-meta">
          ${e.mood ? `<span class="entry-mood">${e.mood}</span>` : ''}
          <span class="entry-date">${fmtDate(e.created_at)}</span>
        </div>
        <div class="entry-title">${e.title}</div>
        <div class="entry-preview">${e.content}</div>
      </div>
      <button class="btn btn-danger" onclick="deleteEntry(${e.id})">✕ Delete</button>
    </div>
  `).join('');
}

async function deleteEntry(id) {
  if (!confirm('Delete this entry?')) return;
  await fetch(`/api/journal/${id}`, { method: 'DELETE' });
  showToast('Entry deleted');
  loadJournals();
}

// ── HISTORY PAGE ──────────────────────────────────────────────────────────────
if (document.getElementById('mood-log')) {
  loadHistory();
}

async function loadHistory() {
  const [moodsRes, statsRes] = await Promise.all([
    fetch('/api/moods'),
    fetch('/api/moods/stats')
  ]);
  const moods = await moodsRes.json();
  const stats = await statsRes.json();

  document.getElementById('stat-total').textContent = moods.length;
  if (stats.length) {
    document.getElementById('stat-top-emoji').textContent = stats[0].emoji;
    document.getElementById('stat-top-label').textContent = stats[0].label;
  }

  const log = document.getElementById('mood-log');
  if (!moods.length) {
    log.innerHTML = `<div class="empty"><div class="empty-icon">🌙</div><p>No moods tracked yet. Go to Home to log one!</p></div>`;
  } else {
    log.innerHTML = moods.slice(0, 20).map(m => `
      <div class="mood-log-item">
        <span class="log-emoji">${m.emoji}</span>
        <span class="log-label">${m.label}</span>
        ${m.note ? `<span class="log-note">"${m.note}"</span>` : ''}
        <span class="log-time">${fmtDate(m.created_at)}</span>
      </div>
    `).join('');
  }

  renderChart(stats);
}

function renderChart(stats) {
  const ctx = document.getElementById('moodChart');
  if (!ctx || !stats.length) return;
  const colors = ['#7a9e7e','#c4956a','#a8c5a0','#e8c9a8','#5a7c5e','#d4a574'];
  new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: stats.map(s => `${s.emoji} ${s.label}`),
      datasets: [{ data: stats.map(s => s.count), backgroundColor: colors.slice(0, stats.length), borderWidth: 0 }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'right',
          labels: { font: { family: 'DM Sans', size: 13 }, padding: 16, color: '#2d3a2e' }
        }
      }
    }
  });
}

const loginForm = document.getElementById('login-form');
if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value.trim();
    if (!email || !password) return showToast('Enter email and password.', 'error');

    try {
      const res = await fetch('/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (data.success) {
        localStorage.setItem('mindbloomUser', data.user.email);
        showToast('Welcome back!');
        updateAuthNav();
        setTimeout(() => { window.location.href = data.redirect || '/home'; }, 900);
      } else {
        showToast(data.error || 'Login failed.', 'error');
      }
    } catch (error) {
      showToast('Login failed.', 'error');
    }
  });
}
