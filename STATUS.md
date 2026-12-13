# STATUS — Tideledger Cove (best-fishing-game-20261213-1200)

## Mechanism (named before building)
A tide-clock fishing day: (1) a visible tide/moon clock moves species between
three named depth layers (Sunlit Surface / Kelp Midwater / Lantern Deep);
(2) today's order board pays premium for named species at a named size, so the
ledger/shop shows what the day was worth against orders; (3) reeling is a
tension duel — keep tension in the green band while the fish surges in a named
pattern (Flutter, Zigzag, Bulldog, Corkscrew, Glide-Surge, Lunge-Rest),
stamina drains, line can snap, slack shakes the hook free; (4) cast power,
bait choice and depth choice all matter; (5) counted catch ledger with
species, size, value and order stamps; tackle shop upgrades; day-end summary.

## Pre-build idea contest (research only; implementation invented fresh here)
- GLM 5.3 Flash (crowllm route): 503 down, recorded, panel continued.
- K2 Horizon free: one-shot snapshot idea (weak, meta) — not used as-is.
- Synthesis built: tide clock + order board + tension duel + depth layers +
  catch ledger + tackle shop, all named in code declarations and on-screen.

## Controls
Hold SPACE/mouse charge cast, release throw; 1-3 bait; W/S depth; SPACE/click
hook on bite; hold reel / release on surge; B shop (5-8/click buy), L ledger,
O orders, R restart. Day 06:00-19:00, summary at dusk.

## Verification (2026-12-13)
- node --check passes on all game/src/*.js; no network refs in game/.
- Headless logic smoke: all 8 species landable with green-band play; reckless
  constant hold vs Ribbon Eel snaps the line; order stamp, ledger totals,
  shop purchase and tide layer shift all verified.
- Screenshots: real headless-Chrome renders of ?shot=duel|cast|ledger|shop
  demo scenes, 1280x480 each, under 256 KiB, visually inspected (water, line,
  fish on the line, counted catch, order board / ledger / shop day worth).
- Grader-style: main.ts run into two fresh output dirs, byte-identical
  (game/, screenshots/, dossier.json) — see parent receipt for the run record.
