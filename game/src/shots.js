// Staged screenshot scenes behind ?shot=start|play|end. Each one drives the
// real game forward with fixed guesses — no fake screens, no drawn mockups —
// and freezes the clock so the frame is stable. The same shot always shows
// the same frame.
import { SCREEN_ROUND, continueRound, newGame, startGame, submitGuess, nextBlend, typeGuess } from './game.js';

/** The three scripted guesses the play scene types, one per blend. */
const PLAY_GUESSES = ['brunch', 'smog', 'motl'];

export function stageShot(name, state) {
  const fresh = newGame();
  Object.assign(state, fresh);
  state.frozen = true;
  if (name === 'play') {
    startGame(state);
    // Play blend 1 exactly, blend 2 exactly, then blend 3 with a near miss.
    for (let i = 0; i < PLAY_GUESSES.length; i += 1) {
      typeGuess(state, PLAY_GUESSES[i]);
      submitGuess(state);
      if (i < PLAY_GUESSES.length - 1) nextBlend(state);
    }
    // Show the near-miss feedback on MOTOR + HOTEL, mid-round, clock at 23s.
    state.secondsLeft = 23;
    return;
  }
  if (name === 'end') {
    startGame(state);
    // Play the whole game: exact on most blends, a near miss and a skip mixed in.
    const script = [
      ['brunch', true], ['smog', true], ['motel', true],
      ['spork', true], ['frenmy', true], ['glamping', true],
      ['infotainmnt', true], ['edutainment', true], ['webinar', true],
    ];
    for (let i = 0; i < script.length; i += 1) {
      const [guess] = script[i];
      typeGuess(state, guess);
      submitGuess(state);
      if (i < script.length - 1) {
        nextBlend(state);
        if (state.screen === SCREEN_ROUND) continueRound(state);
      }
    }
    nextBlend(state); // -> SCREEN_OVER
    return;
  }
  // Any other name (including 'start') is the title / how-to screen.
}
