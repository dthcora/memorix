const KEYS = {
  words: 'memorix_words',
  stats: 'memorix_stats',
}

// ── WORDS ──────────────────────────────────
export function loadWords() {
  const raw = localStorage.getItem(KEYS.words)
  return raw ? JSON.parse(raw) : null
}

export function persistWords(words) {
  localStorage.setItem(KEYS.words, JSON.stringify(words))
}

// ── STATS ──────────────────────────────────
export function loadStats() {
  const raw = localStorage.getItem(KEYS.stats)
  return raw
    ? JSON.parse(raw)
    : { streak: 0, totalXP: 0, lastStudy: null }
}

export function persistStats(stats) {
  localStorage.setItem(KEYS.stats, JSON.stringify(stats))
}