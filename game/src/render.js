// Drawing Blend Bash: turns game state into DOM. Every screen is a plain
// <section> in index.html; render() shows the live one and fills its fields,
// so the rules, the feedback and the score are always readable at a glance.
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_ROUND, SCREEN_TITLE, currentBlend, finalTitle } from './game.js';
import { SECONDS_PER_BLEND } from './scoring.js';
import { TOTAL_BLANDS, blendAt } from './words.js';

const $ = (id) => document.getElementById(id);

function show(id) {
  for (const name of ['screen-title', 'screen-play', 'screen-round', 'screen-over']) {
    $(name).hidden = name !== id;
  }
}

function rootsLine(blend) {
  return `${blend.roots[0].toUpperCase()}  +  ${blend.roots[1].toUpperCase()}`;
}

function blendWord(blend) {
  const a = blend.roots[0];
  const b = blend.roots[1];
  const answer = blend.answer;
  // Show how the blend is built: the kept head of word 1 + the kept tail of word 2.
  let head = 0;
  while (head < a.length && head < answer.length && a[head] === answer[head]) head += 1;
  let tail = 0;
  while (tail < b.length && tail < answer.length && b[b.length - 1 - tail] === answer[answer.length - 1 - tail]) tail += 1;
  // The head and the tail must not overlap: the tail only covers what the head leaves.
  tail = Math.min(tail, answer.length - head);
  return { head: answer.slice(0, head), mid: answer.slice(head, answer.length - tail), tail: answer.slice(answer.length - tail) };
}

export function render(state) {
  $('score').textContent = state.score;
  $('streak').textContent = state.streak > 1 ? `🔥 streak x${state.streak}` : 'streak x0';
  $('progress').textContent = `Blend ${Math.min(state.index + 1, TOTAL_BLANDS)} / ${TOTAL_BLANDS}`;
  const blend = currentBlend(state);
  const pct = blend ? Math.round((state.secondsLeft / SECONDS_PER_BLEND) * 100) : 0;
  $('timer-fill').style.width = `${pct}%`;
  $('timer-text').textContent = blend ? `${state.secondsLeft}s` : '';
  $('timer-fill').classList.toggle('low', state.secondsLeft <= 10);

  if (state.screen === SCREEN_TITLE) {
    show('screen-title');
  } else if (state.screen === SCREEN_PLAY) {
    show('screen-play');
    $('round-name').textContent = blend.roundName;
    $('roots').textContent = rootsLine(blend);
    $('definition').textContent = `“${blend.definition}”`;
    $('hint').textContent = state.hintShown ? `Hint: it starts ${blend.hint}` : 'Hint: the first letters — free, but caps an exact answer at 70.';
    $('guess').value = state.guess;
    $('guess').disabled = !!state.feedback;
    $('submit-btn').disabled = !!state.feedback || state.guess.length === 0;
    $('hint-btn').disabled = !!state.feedback || state.hintShown;
    $('skip-btn').disabled = !!state.feedback;
    const fb = $('feedback');
    if (state.feedback) {
      fb.hidden = false;
      fb.className = `feedback ${state.feedback.kind}`;
      const parts = blendWord(blend);
      fb.innerHTML = '';
      const msg = document.createElement('p');
      msg.className = 'feedback-msg';
      msg.textContent = state.feedback.message;
      fb.appendChild(msg);
      const build = document.createElement('p');
      build.className = 'feedback-build';
      build.innerHTML = '';
      const s1 = document.createElement('span');
      s1.className = 'keep';
      s1.textContent = parts.head;
      const s2 = document.createElement('span');
      s2.className = 'mid';
      s2.textContent = parts.mid;
      const s3 = document.createElement('span');
      s3.className = 'tail';
      s3.textContent = parts.tail;
      build.append(s1, s2, s3);
      const cap = document.createElement('span');
      cap.className = 'feedback-cap';
      cap.textContent = ` — ${blend.answer.toUpperCase()} = ${blend.roots[0]} + ${blend.roots[1]}`;
      build.appendChild(cap);
      fb.appendChild(build);
      const next = document.createElement('button');
      next.id = 'next-btn';
      next.className = 'btn primary';
      next.textContent = state.index + 1 >= TOTAL_BLANDS ? 'See my results →' : 'Next blend →';
      next.addEventListener('click', () => window.__blendNext());
      fb.appendChild(next);
    } else {
      fb.hidden = true;
      fb.className = 'feedback';
      fb.innerHTML = '';
    }
  } else if (state.screen === SCREEN_ROUND) {
    show('screen-round');
    const done = blendAt(Math.max(0, state.index - 1));
    $('round-done-title').textContent = `${done.roundName} — done!`;
    $('round-done-score').textContent = `Round score: ${state.roundScores[done.round - 1]} pts · Total: ${state.score} pts`;
    $('round-done-line').textContent = state.exactCount > 0
      ? `You nailed ${state.exactCount} blend${state.exactCount === 1 ? '' : 's'} exactly so far — best streak x${state.bestStreak}.`
      : 'No exact blends yet — the next round is a fresh start.';
  } else if (state.screen === SCREEN_OVER) {
    show('screen-over');
    $('final-title').textContent = `🏆 ${finalTitle(state)}!`;
    $('final-score').textContent = `${state.score} pts`;
    $('final-line').textContent =
      `${state.exactCount} exact blends · ${state.nearCount} near misses · best streak x${state.bestStreak}`;
    const list = $('final-list');
    list.innerHTML = '';
    for (const h of state.history) {
      const li = document.createElement('li');
      li.className = `history-${h.kind}`;
      const mark = h.kind === 'exact' ? '✓' : h.kind === 'near' ? '~' : '✗';
      li.textContent = `${mark} ${h.roots[0]} + ${h.roots[1]} = ${h.answer.toUpperCase()} — you typed “${h.guess}” · +${h.points}`;
      list.appendChild(li);
    }
  }
}
