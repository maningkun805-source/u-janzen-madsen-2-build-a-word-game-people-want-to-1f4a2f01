// The blend deck: every puzzle is two root words, a definition, and the
// canonical blend that fuses them. Nine blends in three rounds of rising
// difficulty — round 1 fuses everyday words, round 3 fuses longer ones.
export const ROUNDS = [
  {
    name: 'Round 1 · Warm-up',
    blends: [
      { roots: ['breakfast', 'lunch'], answer: 'brunch', definition: 'a late-morning meal, between breakfast and lunch', hint: 'br…' },
      { roots: ['smoke', 'fog'], answer: 'smog', definition: 'hazy, polluted air hanging over a city', hint: 'sm…' },
      { roots: ['motor', 'hotel'], answer: 'motel', definition: 'a roadside hotel built for drivers', hint: 'mo…' },
    ],
  },
  {
    name: 'Round 2 · Trickier',
    blends: [
      { roots: ['spoon', 'fork'], answer: 'spork', definition: 'a spoon with fork tines at the tip', hint: 'sp…' },
      { roots: ['friend', 'enemy'], answer: 'frenemy', definition: 'a friend who sometimes acts like a rival', hint: 'fr…' },
      { roots: ['glamorous', 'camping'], answer: 'glamping', definition: 'luxury camping, with real beds and lights', hint: 'gl…' },
    ],
  },
  {
    name: 'Round 3 · Brain-bender',
    blends: [
      { roots: ['information', 'entertainment'], answer: 'infotainment', definition: 'news served up as entertainment', hint: 'in…' },
      { roots: ['education', 'entertainment'], answer: 'edutainment', definition: 'learning disguised as fun', hint: 'ed…' },
      { roots: ['web', 'seminar'], answer: 'webinar', definition: 'a seminar held live on the internet', hint: 'we…' },
    ],
  },
];

/** Total number of blends in a full game. */
export const TOTAL_BLANDS = ROUNDS.reduce((n, r) => n + r.blends.length, 0);

/** The blend at flat index `i` (0-based), with its round number attached. */
export function blendAt(i) {
  let seen = 0;
  for (let r = 0; r < ROUNDS.length; r += 1) {
    for (let b = 0; b < ROUNDS[r].blends.length; b += 1) {
      if (seen === i) return { round: r + 1, roundName: ROUNDS[r].name, ...ROUNDS[r].blends[b] };
      seen += 1;
    }
  }
  return null;
}
