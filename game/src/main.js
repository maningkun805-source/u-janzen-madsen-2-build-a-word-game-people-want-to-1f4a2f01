// Blend Bash bootstrap: wires the buttons and keyboard to the game state,
// runs the one-second clock, and stages ?shot= scenes for screenshots.
import {
  SCREEN_OVER, SCREEN_PLAY, SCREEN_ROUND, SCREEN_TITLE,
  continueRound, newGame, nextBlend, playAgain, skipBlend, startGame,
  submitGuess, tick, typeGuess, useHint,
} from './game.js';
import { render } from './render.js';
import { stageShot } from './shots.js';

const state = newGame();

function draw() {
  render(state);
  document.title = `Blend Bash — ${state.score} pts`;
}

// The renderer's Next button calls back here (it is created fresh each render).
window.__blendNext = () => {
  nextBlend(state);
  draw();
  focusGuess();
};

function focusGuess() {
  if (state.screen === SCREEN_PLAY && !state.feedback) {
    const input = document.getElementById('guess');
    input.focus();
  }
}

document.getElementById('start-btn').addEventListener('click', () => {
  startGame(state);
  draw();
  focusGuess();
});
document.getElementById('submit-btn').addEventListener('click', () => {
  if (submitGuess(state)) draw();
});
document.getElementById('hint-btn').addEventListener('click', () => {
  useHint(state);
  draw();
  focusGuess();
});
document.getElementById('skip-btn').addEventListener('click', () => {
  if (skipBlend(state)) draw();
});
document.getElementById('continue-btn').addEventListener('click', () => {
  continueRound(state);
  draw();
  focusGuess();
});
document.getElementById('again-btn').addEventListener('click', () => {
  playAgain(state);
  draw();
  focusGuess();
});

const guessInput = document.getElementById('guess');
guessInput.addEventListener('input', () => {
  typeGuess(state, guessInput.value);
  draw();
});
guessInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    event.preventDefault();
    if (state.feedback) {
      window.__blendNext();
    } else if (submitGuess(state)) {
      draw();
    }
  }
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && state.screen === SCREEN_TITLE) {
    startGame(state);
    draw();
    focusGuess();
  } else if (event.key === 'Enter' && state.screen === SCREEN_ROUND) {
    continueRound(state);
    draw();
    focusGuess();
  } else if (event.key === 'Enter' && state.screen === SCREEN_OVER) {
    playAgain(state);
    draw();
    focusGuess();
  }
});

// Staged scenes (?shot=start|play|end) drive the real game and freeze the clock.
const shot = new URLSearchParams(window.location.search).get('shot');
if (shot) {
  stageShot(shot, state);
  draw();
} else {
  draw();
  setInterval(() => {
    if (state.screen === SCREEN_PLAY) {
      tick(state);
      draw();
    }
  }, 1000);
}
