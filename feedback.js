const FILLERS = ['um', 'uh', 'like', 'basically', 'you know', 'kind of', 'sort of', 'right', 'i mean'];
const WEAK_CONFIDENCE = ['i think', 'maybe', 'probably', 'i guess', 'i believe', 'i feel like', 'not sure but', 'might be'];

const STAR = {
  situation: ['situation', 'context', 'background', 'when i', 'at the time', 'we were', 'there was'],
  task:      ['task', 'goal', 'objective', 'needed to', 'my role', 'responsible for', 'i was asked', 'my job was'],
  action:    ['i decided', 'i took', 'i implemented', 'i created', 'i worked', 'i collaborated', 'i reached out', 'i designed', 'i developed', 'i built', 'i led', 'i used'],
  result:    ['result', 'outcome', 'as a result', 'in the end', 'ultimately', 'the impact', 'we saw', 'improved', 'increased', 'decreased', 'reduced', 'it helped', 'we were able'],
};

const LD_KEYWORDS = [
  'learner', 'learning objective', 'assessment', 'stakeholder', 'sme', 'subject matter expert',
  'accessibility', 'data', 'outcome', 'lms', 'evaluation', 'iteration', 'instructional design',
  'addie', 'sam', 'bloom', 'scaffolding', 'engagement', 'performance', 'prototype', 'pilot',
  'curriculum', 'module', 'course', 'facilitat', 'feedback loop', 'needs analysis',
];

const EVIDENCE_RE = [
  /\d+/,
  /\b(canvas|articulate|storyline|moodle|blackboard|unity|scratch|figma|camtasia|zoom|teams)\b/i,
  /\b(jica|emporia|teachers college)\b/i,
  /\b(workshop|percent|%|students|participants|employees|users)\b/i,
];

function analyzeAnswer(text) {
  if (!text || text.trim().split(/\s+/).length < 5) {
    return { score: 0, wordCount: 0, isEmpty: true, issues: [], strengths: [] };
  }

  const lower = text.toLowerCase();
  const words = text.trim().split(/\s+/);
  const wordCount = words.length;
  let score = 50;
  const issues = [], strengths = [];

  // Length
  if (wordCount < 30) {
    score -= 20; issues.push('Very short answer (under 30 words)');
  } else if (wordCount < 60) {
    score -= 10; issues.push('Brief answer (under 60 words)');
  } else if (wordCount > 400) {
    score -= 10; issues.push('Very long answer (over 400 words) — aim for 100–250');
  } else if (wordCount >= 100 && wordCount <= 250) {
    score += 15; strengths.push('Good answer length (100–250 words)');
  } else {
    score += 5;
  }

  // Filler words
  let fillerCount = 0;
  const foundFillers = [];
  for (const f of FILLERS) {
    const m = lower.match(new RegExp(`\\b${f}\\b`, 'g'));
    if (m) { fillerCount += m.length; foundFillers.push(f); }
  }
  const fillerRate = fillerCount / wordCount;
  if (fillerRate > 0.05) {
    score -= 15; issues.push(`High filler word usage: ${foundFillers.join(', ')}`);
  } else if (fillerRate > 0.02) {
    score -= 5;  issues.push(`Some filler words: ${foundFillers.join(', ')}`);
  }

  // Weak confidence
  let weakCount = 0;
  for (const p of WEAK_CONFIDENCE) { if (lower.includes(p)) weakCount++; }
  if (weakCount >= 3) {
    score -= 10; issues.push('Multiple hedging phrases ("I think", "maybe", "I guess")');
  } else if (weakCount >= 1) {
    score -= 3;
  }

  // STAR
  let starCount = 0;
  for (const clues of Object.values(STAR)) {
    if (clues.some(c => lower.includes(c))) starCount++;
  }
  if (starCount >= 3) {
    score += 15; strengths.push('Strong STAR structure');
  } else if (starCount === 2) {
    score += 8;  strengths.push('Partial STAR structure');
  } else {
    score -= 5;  issues.push('Missing STAR structure (Situation, Task, Action, Result)');
  }

  // LD keywords
  let ldCount = 0;
  for (const kw of LD_KEYWORDS) { if (lower.includes(kw)) ldCount++; }
  if (ldCount >= 4) {
    score += 12; strengths.push('Strong learning design vocabulary');
  } else if (ldCount >= 2) {
    score += 5;  strengths.push('Some learning design vocabulary');
  } else {
    score -= 5;  issues.push('Low use of learning design keywords');
  }

  // Evidence
  let evidenceCount = 0;
  for (const re of EVIDENCE_RE) { if (re.test(lower)) evidenceCount++; }
  if (evidenceCount >= 3) {
    score += 10; strengths.push('Concrete evidence with specifics');
  } else if (evidenceCount >= 1) {
    score += 5;  strengths.push('Some concrete details');
  } else {
    score -= 5;  issues.push('No numbers, tool names, or specific examples');
  }

  return {
    score: Math.max(0, Math.min(100, score)),
    wordCount,
    fillerCount,
    foundFillers,
    weakCount,
    starCount,
    ldCount,
    evidenceCount,
    issues,
    strengths,
    isEmpty: false,
  };
}

function analyzeSession(answers) {
  const scored = answers.filter(a => a.analysis && !a.analysis.isEmpty);
  if (!scored.length) return null;

  const avgScore = Math.round(scored.reduce((s, a) => s + a.analysis.score, 0) / scored.length);
  const sorted = [...scored].sort((a, b) => b.analysis.score - a.analysis.score);

  // Repeated habits
  const fillerFreq = {};
  let totalWeak = 0;
  for (const a of scored) {
    for (const f of (a.analysis.foundFillers || [])) fillerFreq[f] = (fillerFreq[f] || 0) + 1;
    totalWeak += a.analysis.weakCount || 0;
  }
  const habits = [];
  for (const [w, n] of Object.entries(fillerFreq)) {
    if (n >= 2) habits.push(`"${w}" appeared in ${n} answers`);
  }
  if (totalWeak >= 4) habits.push(`Hedging language used ${totalWeak} times across answers`);

  // Suggested phrases
  const phrases = [];
  const lowSTAR = scored.filter(a => a.analysis.starCount < 2).length;
  const lowLD   = scored.filter(a => a.analysis.ldCount   < 2).length;
  const highFill= scored.filter(a => a.analysis.fillerCount > 3).length;

  if (lowSTAR >= 2) {
    phrases.push('In that situation, my task was to…');
    phrases.push('The action I took was…');
    phrases.push('As a result, we were able to…');
  }
  if (lowLD >= 2) {
    phrases.push('From a learner-centered perspective…');
    phrases.push('I aligned the objectives, activities, and assessment by…');
  }
  if (highFill >= 2) phrases.push('(Use a pause instead of a filler — silence sounds confident)');
  if (phrases.length < 5) {
    phrases.push('The evidence I have for that is…');
    phrases.push('I measured success by…');
  }

  return {
    avgScore,
    best:  sorted[0],
    worst: sorted.length > 1 ? sorted[sorted.length - 1] : null,
    habits:          habits.slice(0, 3),
    suggestedPhrases: phrases.slice(0, 5),
    toRepeat: scored.filter(a => a.analysis.score < 60).map(a => a.question.text).slice(0, 3),
    answeredCount:  scored.length,
    totalQuestions: answers.length,
  };
}
