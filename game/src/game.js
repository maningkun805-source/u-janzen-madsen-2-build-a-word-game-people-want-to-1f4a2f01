// Game state for Blend Bash: one small state machine with four screens —
// title (how to play), play (one blend at a time), round (round summary),
// over (final results). Pure logic, no DOM here; render.js draws it.
import { TOTAL_BLANDS, blendAt } from './words.js';
import { SECONDS_PER_BLEND, scoreGuess } from './scoring.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_ROUND = 'round';
export const SCREEN_OVER = 'over';

/** A fresh game: title screen, no score, first blend waiting. */
export function newGame() {
  return {
    screen: SCREEN_TITLE,
    index: 0, // flat blend index, 0..TOTAL_BLANDS-1
    score: 0,
    streak: 0,
    bestStreak: 0,
    secondsLeft: SECONDS_PER_BLEND,
    guess: '',
    hintUsed: false,
    hintShown: false,
    feedback: null, // { kind, points, message } after a guess, else null
    lastAnswer: null,
    exactCount: 0,
    nearCount: 0,
    roundScores: [0, 0, 0],
    history: [], // { roots, answer, guess, kind, points } per finished blend
    frozen: false, // staged screenshots stop the clock
  };
}

/** The blend the player is on now (null once the game is over). */
export function currentBlend(state) {
  return state.index < TOTAL_BLANDS ? blendAt(state.index) : null;
}

/** Start playing from the title screen. */
export function startGame(state) {
  state.screen = SCREEN_PLAY;
  state.secondsLeft = SECONDS_PER_BLEND;
}

/** Type into the guess box (letters only, lower-cased). */
export function typeGuess(state, text) {
  if (state.screen !== SCREEN_PLAY || state.feedback) return;
  state.guess = text.toLowerCase().replace(/[^a-z]/g, '').slice(0, 16);
}

/** Reveal the first letters of the answer. Free, but caps an exact score at 70. */
export function useHint(state) {
  if (state.screen !== SCREEN_PLAY || state.feedback) return;
  state.hintUsed = true;
  state.hintShown = true;
}

/** Submit the current guess and score it. Returns false when nothing to submit. */
export function submitGuess(state) {
  if (state.screen !== SCREEN_PLAY || state.feedback) return false;
  const blend = currentBlend(state);
  if (!blend || state.guess.length === 0) return false;
  const result = scoreGuess(state.guess, blend.answer, state.secondsLeft, state.streak, state.hintUsed);
  applyResult(state, blend, state.guess, result);
  return true;
}

/** Skip this blend: reveal the answer, no points. */
export function skipBlend(state) {
  if (state.screen !== SCREEN_PLAY || state.feedback) return false;
  const blend = currentBlend(state);
  if (!blend) return false;
  applyResult(state, blend, '(skipped)', {
    kind: 'miss',
    points: 0,
    message: `Skipped — the blend is ${blend.answer.toUpperCase()}.`,
  });
  return true;
}

/** One second of clock. Times out the blend at zero. */
export function tick(state) {
  if (state.screen !== SCREEN_PLAY || state.feedback || state.frozen) return;
  state.secondsLeft -= 1;
  if (state.secondsLeft <= 0) {
    state.secondsLeft = 0;
    const blend = currentBlend(state);
    applyResult(state, blend, '(time up)', {
      kind: 'miss',
      points: 0,
      message: `Time up! The blend is ${blend.answer.toUpperCase()}.`,
    });
  }
}

function applyResult(state, blend, guess, result) {
  state.feedback = result;
  state.lastAnswer = blend.answer;
  state.score += result.points;
  state.roundScores[blend.round - 1] += result.points;
  if (result.kind === 'exact') {
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    state.exactCount += 1;
  } else {
    state.streak = 0;
    if (result.kind === 'near') state.nearCount += 1;
  }
  state.history.push({ roots: blend.roots, answer: blend.answer, guess, kind: result.kind, points: result.points });
}

/** Move on after feedback: next blend, or the round summary, or the final screen. */
export function nextBlend(state) {
  if (!state.feedback) return;
  state.index += 1;
  state.guess = '';
  state.hintUsed = false;
  state.hintShown = false;
  state.feedback = null;
  state.lastAnswer = null;
  state.secondsLeft = SECONDS_PER_BLEND;
  if (state.index >= TOTAL_BLANDS) {
    state.screen = SCREEN_OVER;
    return;
  }
  const blend = blendAt(state.index);
  const prev = blendAt(state.index - 1);
  state.screen = blend.round !== prev.round ? SCREEN_ROUND : SCREEN_PLAY;
}

/** Continue from a round summary into the next round. */
export function continueRound(state) {
  if (state.screen === SCREEN_ROUND) state.screen = SCREEN_PLAY;
}

/** Back to the title screen and start over. */
export function playAgain(state) {
  const fresh = newGame();
  Object.assign(state, fresh, { frozen: state.frozen });
  state.screen = SCREEN_PLAY;
  state.secondsLeft = SECONDS_PER_BLEND;
}

/** Title for the final screen, by how many blends were nailed exactly. */
export function finalTitle(state) {
  if (state.exactCount >= 8) return 'Blend Master';
  if (state.exactCount >= 6) return 'Word Smith';
  if (state.exactCount >= 4) return 'Blend Apprentice';
  return 'Blend Beginner';
}
