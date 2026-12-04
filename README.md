# Blend Bash — a portmanteau word game

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/maningkun805-source/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/maningkun805-source/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

Two words walk into a blender. **You name what comes out.** Blend Bash is an
original word game about portmanteaus: each round shows two root words and a
definition, and you type the single blend word made by fusing them —
`breakfast + lunch = brunch`, `smoke + fog = smog`.

## The twist

You don't guess a word — you **invent the blend** that fits the meaning.
Every answer shows how it was built, letter by letter (the kept head of word
one in green, the kept tail of word two in orange), so each round teaches the
trick as you play.

## Rules

- **9 blends in 3 rounds** of rising difficulty, **40 seconds** per blend.
- **Exact blend:** 100 pts + up to 30 speed bonus + 10 per blend in your
  exact streak.
- **Near miss** (close letters, wrong word): partial points — a good guess
  never feels wasted.
- **Hint** shows the first letters (free, but caps an exact answer at 70).
- **Skip** reveals the answer for 0 pts. Time up reveals the answer too.
- Round summaries between rounds; a final screen ranks your game
  (Blend Beginner → Blend Master) and lists every blend you played.

## Controls

- Keyboard: type your guess, **Enter** to submit (Enter also starts the game,
  continues past round summaries, and restarts at the end).
- Mouse: **Submit / Hint / Skip** buttons, plus the on-screen Next button
  after every guess.

## Run it

No install, no network, no build step — static files under `game/`:

```sh
node serve.ts        # serves game/ on http://localhost:8080 (serve.ts is a dev helper)
# or open game/index.html directly in desktop Chrome
```

Hand-in: `MAKEFUN_OUTPUT_DIR=out node main.ts` copies `game/` and
`screenshots/` to the output directory and writes `dossier.json`.

## Competition

[Build a Word Game People Want to Play](https://make.fun/competitions/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) — $100 prize pool, 10 paid places.

## License

MIT — see [LICENSE](LICENSE).
