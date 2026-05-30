'use strict';

// ── DOM ───────────────────────────────────────────────────────────────────────
const $ = id => document.getElementById(id);

function showScreen(name) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  $(`screen-${name}`).classList.add('active');
  appState.screen = name;
}

// ── App state ─────────────────────────────────────────────────────────────────
const appState = { screen: 'start', session: null, settings: {}, voices: [] };

// ── Settings ──────────────────────────────────────────────────────────────────
function loadSettings() {
  const defaults = { voiceSpeed: 1.0, voiceIndex: -1, aiEnabled: false, openaiKey: '' };
  appState.settings = { ...defaults, ...JSON.parse(localStorage.getItem('ipc_settings') || '{}') };
}

function saveSettings() {
  appState.settings.voiceSpeed  = parseFloat($('voice-speed').value);
  appState.settings.voiceIndex  = parseInt($('voice-select').value, 10);
  appState.settings.aiEnabled   = $('ai-feedback-enabled').checked;
  appState.settings.openaiKey   = $('openai-key').value.trim();
  localStorage.setItem('ipc_settings', JSON.stringify(appState.settings));
}

// ── TTS ───────────────────────────────────────────────────────────────────────
function populateVoices() {
  const voices = speechSynthesis.getVoices().filter(v => v.lang.startsWith('en'));
  appState.voices = voices;
  const sel = $('voice-select');
  sel.innerHTML = voices.map((v, i) => `<option value="${i}">${v.name} (${v.lang})</option>`).join('');
  const idx = appState.settings.voiceIndex;
  if (idx >= 0 && idx < voices.length) sel.value = idx;
}

function speak(text, onEnd) {
  speechSynthesis.cancel();
  const utt = new SpeechSynthesisUtterance(text);
  utt.rate = appState.settings.voiceSpeed || 1.0;
  const voices = speechSynthesis.getVoices();
  const idx = appState.settings.voiceIndex;
  if (idx >= 0 && idx < voices.length) utt.voice = voices[idx];
  utt.onend  = onEnd || null;
  utt.onerror = () => { if (onEnd) onEnd(); };
  speechSynthesis.speak(utt);
}

function stopSpeaking() { speechSynthesis.cancel(); }

// ── Speech Recognition ────────────────────────────────────────────────────────
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let recognizer = null;
let srActive   = false;

const COMMANDS = [
  { phrase: 'next question',   action: 'next'    },
  { phrase: 'next',            action: 'next'    },
  { phrase: 'repeat question', action: 'repeat'  },
  { phrase: 'repeat',          action: 'repeat'  },
  { phrase: 'pause',           action: 'pause'   },
  { phrase: 'resume',          action: 'resume'  },
  { phrase: 'restart answer',  action: 'restart' },
  { phrase: 'start over',      action: 'restart' },
  { phrase: 'end session',     action: 'end'     },
  { phrase: 'finish session',  action: 'end'     },
  { phrase: 'stop session',    action: 'end'     },
];

function detectCommand(text) {
  const t = text.toLowerCase().trim();
  for (const c of COMMANDS) {
    if (t === c.phrase || t.endsWith(c.phrase) || t.startsWith(c.phrase)) return c.action;
  }
  return null;
}

function startListening() {
  if (!SR || srActive) return;

  recognizer = new SR();
  recognizer.continuous     = true;
  recognizer.interimResults = true;
  recognizer.lang           = 'en-US';

  recognizer.onstart = () => {
    srActive = true;
    setListeningState('listening');
  };

  recognizer.onresult = (event) => {
    let interim = '', finalText = '';
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const r = event.results[i];
      if (r.isFinal) finalText += r[0].transcript;
      else           interim   += r[0].transcript;
    }
    if (finalText) {
      const cmd = detectCommand(finalText.trim());
      if (cmd) handleVoiceCommand(cmd);
      else     appendTranscript(finalText);
    }
    if (interim) updateInterim(interim);
  };

  recognizer.onerror = (e) => {
    if (e.error === 'no-speech') return;
    srActive = false;
    const sess = appState.session;
    if (sess && sess.phase === 'listening') setTimeout(startListening, 500);
  };

  recognizer.onend = () => {
    srActive = false;
    const sess = appState.session;
    if (sess && sess.phase === 'listening') setTimeout(startListening, 200);
  };

  try { recognizer.start(); } catch(e) {}
}

function stopListening() {
  srActive = false;
  if (recognizer) { try { recognizer.stop(); } catch(e) {} recognizer = null; }
}

// ── Session ───────────────────────────────────────────────────────────────────
function startSession() {
  const questions = selectSessionQuestions();
  appState.session = {
    id:        Date.now(),
    questions,
    currentIndex: 0,
    answers:   questions.map(q => ({ question: q, transcript: '', analysis: null })),
    phase:     'idle',
    startedAt: new Date().toISOString(),
  };

  showScreen('session');
  $('q-total').textContent   = questions.length;
  $('btn-pause').textContent = 'Pause';
  askQuestion(0);
}

function askQuestion(index) {
  const sess = appState.session;
  if (index >= sess.questions.length) { endSession(); return; }

  sess.currentIndex = index;
  sess.phase        = 'speaking';

  const q = sess.questions[index];
  $('q-current').textContent    = index + 1;
  $('question-text').textContent = q.text;
  $('category-label').textContent = CATEGORY_LABELS[q.category] || '';
  $('transcript-preview').textContent = '';

  setListeningState('speaking');
  stopListening();

  speak(q.text, () => {
    if (sess.phase !== 'speaking') return;
    sess.phase = 'listening';
    startListening();
  });
}

function appendTranscript(text) {
  const sess = appState.session;
  if (!sess || sess.phase !== 'listening') return;
  const ans = sess.answers[sess.currentIndex];
  ans.transcript = (ans.transcript + ' ' + text).trim();
  showTranscriptTail(ans.transcript);
}

function updateInterim(text) {
  const sess = appState.session;
  if (!sess || sess.phase !== 'listening') return;
  const saved = sess.answers[sess.currentIndex].transcript;
  showTranscriptTail((saved + ' ' + text).trim());
}

function showTranscriptTail(text) {
  $('transcript-preview').textContent = text.length > 130 ? '…' + text.slice(-130) : text;
}

function handleVoiceCommand(action) {
  const sess = appState.session;
  if (!sess) return;

  switch (action) {
    case 'next':
      if (sess.phase === 'listening') {
        stopListening();
        speak('Moving on.', () => askQuestion(sess.currentIndex + 1));
      }
      break;
    case 'repeat':
      if (sess.phase === 'listening' || sess.phase === 'speaking') {
        stopListening(); stopSpeaking();
        sess.phase = 'speaking';
        speak(sess.questions[sess.currentIndex].text, () => {
          sess.phase = 'listening';
          startListening();
        });
      }
      break;
    case 'pause':
      if (sess.phase === 'listening') {
        stopListening(); stopSpeaking();
        sess.phase = 'paused';
        setListeningState('paused');
        $('btn-pause').textContent = 'Resume';
        speak('Paused. Say resume when ready.');
      }
      break;
    case 'resume':
      if (sess.phase === 'paused') {
        sess.phase = 'listening';
        $('btn-pause').textContent = 'Pause';
        startListening();
        speak('Resuming.');
      }
      break;
    case 'restart':
      if (sess.phase === 'listening') {
        sess.answers[sess.currentIndex].transcript = '';
        $('transcript-preview').textContent = '';
        speak('Answer cleared. Go ahead.');
      }
      break;
    case 'end':
      stopListening(); stopSpeaking();
      sess.phase = 'ended';
      speak('Ending session.', endSession);
      break;
  }
}

function setListeningState(stateName) {
  const icon  = $('state-icon');
  const label = $('state-label');
  icon.className = `state-icon ${stateName}`;
  const map = {
    listening: { emoji: '🎤', text: 'Listening…',   color: 'var(--green)'  },
    speaking:  { emoji: '🔊', text: 'Speaking…',    color: 'var(--accent)' },
    paused:    { emoji: '⏸',  text: 'Paused',       color: 'var(--yellow)' },
    preparing: { emoji: '●',  text: 'Preparing…',   color: 'var(--muted)'  },
  };
  const s = map[stateName] || map.preparing;
  icon.textContent    = s.emoji;
  label.textContent   = s.text;
  label.style.color   = s.color;
}

// ── End & Results ─────────────────────────────────────────────────────────────
function endSession() {
  const sess = appState.session;
  if (!sess) return;
  sess.phase = 'ended';
  stopListening(); stopSpeaking();

  for (const ans of sess.answers) ans.analysis = analyzeAnswer(ans.transcript);

  const saved = JSON.parse(localStorage.getItem('ipc_sessions') || '[]');
  saved.unshift({
    id:         sess.id,
    date:       sess.startedAt,
    questions:  sess.questions.map(q => q.text),
    transcripts:sess.answers.map(a => a.transcript),
    analyses:   sess.answers.map(a => a.analysis),
  });
  if (saved.length > 50) saved.splice(50);
  localStorage.setItem('ipc_sessions', JSON.stringify(saved));

  renderResults(sess);
  showScreen('results');
  updateSessionCount();
}

function renderResults(sess) {
  const summary = analyzeSession(sess.answers);
  $('results-date').textContent = new Date(sess.startedAt).toLocaleString();

  const c = $('results-content');
  if (!summary) { c.innerHTML = '<div class="card"><p>No answers were recorded.</p></div>'; return; }

  const scoreClass = summary.avgScore >= 75 ? 'good' : summary.avgScore >= 50 ? 'ok' : 'poor';

  c.innerHTML = `
    <div class="score-display">
      <div class="score-number score-${scoreClass}">${summary.avgScore}</div>
      <div class="score-sub">${summary.answeredCount} of ${summary.totalQuestions} answered</div>
    </div>

    <div class="card">
      <h3>Answer Scores</h3>
      ${sess.answers.map((a, i) => {
        const an = a.analysis;
        if (an.isEmpty) return `<div class="ans-row"><span class="ans-q">Q${i+1}: ${trunc(a.question.text,55)}</span><span class="score-poor">Skipped</span></div>`;
        const cls = an.score >= 75 ? 'score-good' : an.score >= 50 ? 'score-ok' : 'score-poor';
        return `<div class="ans-row"><span class="ans-q">Q${i+1}: ${trunc(a.question.text,55)}</span><span class="${cls}">${an.score}/100 · ${an.wordCount}w</span></div>`;
      }).join('')}
    </div>

    ${summary.best ? `
    <div class="card">
      <h3>Best Answer</h3>
      <p class="card-q">${trunc(summary.best.question.text, 80)}</p>
      <div class="score-good bold">${summary.best.analysis.score}/100</div>
      ${summary.best.analysis.strengths.map(s => `<div class="chip green">✓ ${s}</div>`).join('')}
    </div>` : ''}

    ${summary.worst && summary.worst !== summary.best ? `
    <div class="card">
      <h3>Needs Most Work</h3>
      <p class="card-q">${trunc(summary.worst.question.text, 80)}</p>
      <div class="score-poor bold">${summary.worst.analysis.score}/100</div>
      ${summary.worst.analysis.issues.map(s => `<div class="chip red">✗ ${s}</div>`).join('')}
    </div>` : ''}

    ${summary.habits.length ? `
    <div class="card">
      <h3>Repeated Habits</h3>
      <ul class="plain-list">${summary.habits.map(h => `<li>${h}</li>`).join('')}</ul>
    </div>` : ''}

    ${summary.suggestedPhrases.length ? `
    <div class="card">
      <h3>Phrases to Practice</h3>
      <div class="chip-row">${summary.suggestedPhrases.map(p => `<span class="chip muted">${p}</span>`).join('')}</div>
    </div>` : ''}

    ${summary.toRepeat.length ? `
    <div class="card">
      <h3>Repeat These Next Time</h3>
      <ul class="plain-list">${summary.toRepeat.map(q => `<li>${trunc(q,70)}</li>`).join('')}</ul>
    </div>` : ''}
  `;

  const showAI = appState.settings.aiEnabled && appState.settings.openaiKey;
  $('btn-ai-feedback').classList.toggle('hidden', !showAI);
  $('ai-feedback-content').classList.add('hidden');
}

function trunc(str, n) { return str.length > n ? str.slice(0, n) + '…' : str; }

// ── AI Feedback ───────────────────────────────────────────────────────────────
async function getAIFeedback() {
  const sess = appState.session;
  if (!sess) return;

  const btn = $('btn-ai-feedback');
  const box = $('ai-feedback-content');
  btn.disabled = true; btn.textContent = 'Getting AI feedback…';
  box.classList.remove('hidden');
  box.innerHTML = '<div class="card muted-text">Analyzing your session with AI…</div>';

  const pairs = sess.answers.map((a, i) =>
    `Q${i+1}: ${a.question.text}\nAnswer: ${a.transcript || '(no answer recorded)'}`
  ).join('\n\n');

  const prompt = `You are an expert interview coach for Learning Design and Instructional Design roles.

Analyze this mock interview session and provide concise coaching.

${pairs}

Provide:
1. Two-sentence session summary
2. For each answer: score /100, one strength, one improvement, one stronger opening line
3. Top 3 gaps vs L&D/ID job posting expectations
4. Recommended focus for the next session

Be direct and coaching-focused. Use plain text, no markdown headers.`;

  try {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${appState.settings.openaiKey}` },
      body: JSON.stringify({ model: 'gpt-4o-mini', messages: [{ role: 'user', content: prompt }], max_tokens: 2000 }),
    });
    if (!res.ok) throw new Error(`API error ${res.status}`);
    const data = await res.json();
    const text = data.choices[0].message.content;

    box.innerHTML = `<div class="card"><h3>AI Coaching</h3><pre class="ai-text">${text}</pre></div>`;
    btn.textContent = 'Refresh AI Feedback'; btn.disabled = false;

    const stored = JSON.parse(localStorage.getItem('ipc_sessions') || '[]');
    const idx = stored.findIndex(s => s.id === sess.id);
    if (idx >= 0) { stored[idx].aiFeedback = text; localStorage.setItem('ipc_sessions', JSON.stringify(stored)); }
  } catch (err) {
    box.innerHTML = `<div class="card" style="color:var(--red)">AI feedback failed: ${err.message}</div>`;
    btn.disabled = false; btn.textContent = 'Retry AI Feedback';
  }
}

// ── History ───────────────────────────────────────────────────────────────────
function renderHistory() {
  const sessions = JSON.parse(localStorage.getItem('ipc_sessions') || '[]');
  const list = $('history-list');
  if (!sessions.length) {
    list.innerHTML = '<p class="muted-text center-text" style="padding:40px">No sessions yet.</p>';
    return;
  }
  list.innerHTML = sessions.map(s => {
    const analyses = (s.analyses || []).filter(a => a && !a.isEmpty);
    const avg = analyses.length ? Math.round(analyses.reduce((n, a) => n + a.score, 0) / analyses.length) : 0;
    const scoreClass = avg >= 75 ? 'score-good' : avg >= 50 ? 'score-ok' : 'score-poor';
    return `<div class="card history-item">
      <div class="muted-text" style="font-size:0.8rem">${new Date(s.date).toLocaleString()}</div>
      <div class="${scoreClass}" style="font-size:1.4rem;font-weight:700;margin:4px 0">${avg > 0 ? avg + '/100' : '—'}</div>
      <div class="muted-text" style="font-size:0.78rem">${s.questions.length} questions</div>
    </div>`;
  }).join('');
}

function updateSessionCount() {
  const n = JSON.parse(localStorage.getItem('ipc_sessions') || '[]').length;
  $('session-count').textContent = n > 0 ? `${n} session${n > 1 ? 's' : ''} completed` : '';
}

// ── Init ──────────────────────────────────────────────────────────────────────
function init() {
  loadSettings();
  updateSessionCount();

  if (speechSynthesis.onvoiceschanged !== undefined) speechSynthesis.onvoiceschanged = populateVoices;
  populateVoices();

  $('btn-start').addEventListener('click', () => {
    if (!SR) { alert('Speech recognition is not supported. Please use Chrome on Android.'); return; }
    startSession();
  });

  $('btn-settings').addEventListener('click', () => {
    $('openai-key').value           = appState.settings.openaiKey  || '';
    $('voice-speed').value          = appState.settings.voiceSpeed || 1.0;
    $('voice-speed-val').textContent = (appState.settings.voiceSpeed || 1.0).toFixed(1) + 'x';
    $('ai-feedback-enabled').checked = appState.settings.aiEnabled || false;
    populateVoices();
    $('panel-settings').classList.remove('hidden');
  });

  $('voice-speed').addEventListener('input', e => {
    $('voice-speed-val').textContent = parseFloat(e.target.value).toFixed(1) + 'x';
  });

  $('btn-settings-save').addEventListener('click', () => {
    saveSettings();
    $('panel-settings').classList.add('hidden');
  });

  $('btn-settings-close').addEventListener('click', () => {
    $('panel-settings').classList.add('hidden');
  });

  $('btn-pause').addEventListener('click', () => {
    const sess = appState.session;
    if (!sess) return;
    if      (sess.phase === 'listening') handleVoiceCommand('pause');
    else if (sess.phase === 'paused')   handleVoiceCommand('resume');
  });

  $('btn-end-session').addEventListener('click', () => {
    if (confirm('End session now and see results?')) handleVoiceCommand('end');
  });

  $('btn-new-session').addEventListener('click', () => showScreen('start'));

  $('btn-view-history').addEventListener('click', () => {
    renderHistory();
    showScreen('history');
  });

  $('btn-back-from-history').addEventListener('click', () => showScreen('results'));

  $('btn-ai-feedback').addEventListener('click', getAIFeedback);

  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
}

document.addEventListener('DOMContentLoaded', init);
