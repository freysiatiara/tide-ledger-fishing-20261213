# tide-ledger-fishing-20261213

**Tideledger Cove — a tide-clock fishing day**

[![make.fun bounty](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/freysiatiara/tide-ledger-fishing-20261213/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/freysiatiara/tide-ledger-fishing-20261213/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

Entry for the make.fun bounty [Make the best fishing game](https://make.fun/bounty/best-fishing-game-20261213-1200).

One fishing day, 06:00 to 19:00, on a pier over layered water. The **tide clock**
is the ecology: as the moon swings, whole species rise or sink between the
Sunlit Surface, the Kelp Midwater and the Lantern Deep, so where the money
swims at dawn is not where it swims at dusk. **Today's order board** pays a
premium for named species at a named size. Reeling is a **tension duel**: hold
to reel, keep line tension in the green band while the fish surges in its
species' named pattern (Flutter, Zigzag, Bulldog, Corkscrew, Glide-Surge,
Lunge-Rest), drain its stamina — red-line it and the line snaps, let it go
slack and the hook shakes free. Every landed fish is **counted in the catch
ledger** with its size, value and any order stamp, and the day's earnings buy
better tackle at the **tackle shop** (braided line, brass reel, willow rod,
tide charm).

## Play

Open `game/index.html` in desktop Chrome (any static server works; no network,
no build step). Keyboard and mouse both play the whole loop:

- **Hold SPACE / mouse** to charge the cast, release to throw
- **1–3** choose bait (Harbor Crumb / Brine Shrimp / Glow Moth), **W/S** choose depth layer
- **SPACE / click** the instant the bite alert flashes to hook
- **Hold** to reel in the tension duel, release on the surge
- **B** tackle shop (keys 5–8 or click to buy), **L** catch ledger, **O** order board, **R** new day

## Layout

- `game/` — the static game: `index.html`, `style.css`, and ES modules in
  `game/src/` (`species-and-tides.js`, `orders-and-shop.js`, `tension-duel.js`,
  `render-sea.js`, `render-panels.js`, `main.js`). All art is drawn in code;
  there are no image or audio assets and no external requests.
- `main.ts` — Node 22 hand-in program: copies `game/` + `screenshots/` to
  `/output` and writes `dossier.json` via `vendor/makefun-game.ts`.
- `screenshots/` — four real renders of the game (deterministic demo scenes:
  `?shot=duel|cast|ledger|shop&seed=7`, see `shots.json`).
- `STATUS.md` — mechanism notes and verification record.

MIT licensed (see `LICENSE`).
