// Scoring for Blend Bash: how close a typed guess is to the canonical blend,
// and what it is worth. An exact blend earns 100 plus a speed bonus (up to 30
// for a fast answer) plus 10 per blend in the current exact streak. A near
// miss — similar letters, wrong word — still earns partial credit so a good
// guess never feels wasted.

export const SECONDS_PER_BLEND = 40;
export const EXACT_BASE = 100;
export const SPEED_BONUS_MAX = 30;
export const STREAK_BONUS = 10;
export const NEAR_MISS_FLOOR = 0.6;

/** Classic edit distance between two lower-case words. */
export function levenshtein(a, b) {
  const prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i += 1) {
    let corner = prev[0];
    prev[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const tmp = prev[j];
      prev[j] = Math.min(
        prev[j] + 1,
        prev[j - 1] + 1,
        corner + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
      corner = tmp;
    }
  }
  return prev[b.length];
}

/** Letter similarity of a guess to the answer, 0 (nothing alike) to 1 (identical). */
export function similarity(guess, answer) {
  const g = guess.trim().toLowerCase();
  const a = answer.toLowerCase();
  if (g === a) return 1;
  const longest = Math.max(g.length, a.length);
  if (longest === 0) return 0;
  return 1 - levenshtein(g, a) / longest;
}

/**
 * Score one guess. Returns { kind, points, message } where kind is
 * 'exact' | 'near' | 'miss'. `secondsLeft` drives the speed bonus;
 * `streak` is the exact-streak before this guess; `hintUsed` caps an
 * exact answer at 70 points.
 */
export function scoreGuess(guess, answer, secondsLeft, streak, hintUsed) {
  const sim = similarity(guess, answer);
  if (sim === 1) {
    const speed = Math.round((secondsLeft / SECONDS_PER_BLEND) * SPEED_BONUS_MAX);
    const points = hintUsed
      ? 70
      : EXACT_BASE + speed + streak * STREAK_BONUS;
    return {
      kind: 'exact',
      points,
      message: streak > 0
        ? `Perfect blend! +${points} pts (streak x${streak + 1})`
        : `Perfect blend! +${points} pts`,
    };
  }
  if (sim >= NEAR_MISS_FLOOR) {
    const points = Math.round(sim * 60);
    return {
      kind: 'near',
      points,
      message: `So close — ${Math.round(sim * 100)}% alike! +${points} pts. The blend is ${answer.toUpperCase()}.`,
    };
  }
  return {
    kind: 'miss',
    points: 0,
    message: `Not quite — the blend is ${answer.toUpperCase()}. No points, but the hint is free next time.`,
  };
}
