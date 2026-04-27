// SM-2 Spaced Repetition Algorithm
export function sm2(word, quality) {
  let { easeFactor, interval, reviewCount } = word;
  reviewCount += 1;

  if (quality >= 3) {
    if (reviewCount === 1)      interval = 1;
    else if (reviewCount === 2) interval = 6;
    else interval = Math.round(interval * easeFactor);

    easeFactor = Math.max(
      1.3,
      easeFactor + 0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02)
    );
  } else {
    interval = 1;
    reviewCount = 0;
  }

  return {
    ...word,
    easeFactor,
    interval,
    reviewCount,
    nextReview: Date.now() + interval * 24 * 60 * 60 * 1000,
    correct:    word.correct + (quality >= 3 ? 1 : 0),
    xp:         word.xp + (quality >= 4 ? 20 : quality >= 3 ? 10 : 5),
  };
}

export function getDueWords(words) {
  return words.filter(w => w.nextReview <= Date.now() + 60000);
}

export function shuffle(arr) {
  return [...arr].sort(() => Math.random() - 0.5);
}