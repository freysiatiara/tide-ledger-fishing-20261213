// Tideledger Cove — game orchestration: cast, wait, hook, tension duel, land,
// count it in the ledger, fill the order board, spend at the tackle shop, and
// watch the tide clock move the fish between depth layers all day long.
// Keyboard AND mouse play the whole loop; ?shot=<scene>&seed=<n> freezes a
// deterministic demo scene (the maker's screenshots are taken that way).

import { BAITS, DEPTH_LAYERS, SPECIES, SeededRandom, TideClock, speciesById } from './species-and-tides.js';
import { CatchLedger, OrderBoard, SHOP_ITEMS, TackleShop } from './orders-and-shop.js';
import { TensionDuel } from './tension-duel.js';
import { drawSeaScene, VIEW } from './render-sea.js';
import {
  drawBiteAlert, drawBottomBar, drawCatchCard, drawCatchCounter,
  drawDaySummary, drawSidePanel, drawTideClockDial,
} from './render-panels.js';

class SoundBoard {
  constructor() { this.ctx = null; }
  blip(freq, dur = 0.12, type = 'sine', gain = 0.05) {
    try {
      if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = type; o.frequency.value = freq;
      g.gain.setValueAtTime(gain, this.ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + dur);
      o.connect(g).connect(this.ctx.destination);
      o.start(); o.stop(this.ctx.currentTime + dur);
    } catch { /* sound is a garnish, never a blocker */ }
  }
  cast() { this.blip(520, 0.18, 'triangle'); }
  splash() { this.blip(220, 0.2, 'sine', 0.07); }
  bite() { this.blip(880, 0.1, 'square', 0.04); this.blip(1174, 0.14, 'square', 0.04); }
  landed() { [523, 659, 784].forEach((f, i) => setTimeout(() => this.blip(f, 0.22, 'triangle', 0.06), i * 110)); }
  snapped() { this.blip(140, 0.3, 'sawtooth', 0.06); }
}

export class TideledgerGame {
  constructor(seed = 7) {
    this.random = new SeededRandom(seed);
    this.sound = new SoundBoard();
    this.resetDay(seed);
  }
  resetDay(seed) {
    this.random = new SeededRandom(seed);
    this.tide = new TideClock();
    this.orders = new OrderBoard(this.random);
    this.ledger = new CatchLedger();
    this.shop = new TackleShop();
    this.wallet = { coins: 30 };
    this.panel = 'orders';
    this.phase = 'aim'; // aim | flying | waiting | bite | duel | landed | dayover
    this.baitIndex = 1;
    this.depthIndex = 1;
    this.castPower = 55;
    this.charging = false;
    this.chargeDir = 1;
    this.holding = false;
    this.lineEnd = null;
    this.hooked = null;
    this.duel = null;
    this.lastCatch = null;
    this.biteTimer = 0;
    this.biteWindow = 0;
    this.phaseTimer = 0;
    this.castTarget = null;
    this.pendingFish = null;
    this.prompt = 'Hold SPACE / mouse to charge the cast, release to throw!';
    this.school = [];
    const schoolSpecies = ['sardine', 'mackerel', 'perch', 'kelpling', 'sardine', 'ray', 'angler', 'eel', 'mackerel'];
    schoolSpecies.forEach((id, i) => {
      const sp = speciesById(id);
      this.school.push({
        species: sp,
        x: 320 + i * 72 + this.random.range(-18, 18),
        y: 300,
        dir: i % 2 ? -1 : 1,
        len: 44 + (sp.maxCm - 20) * 0.9,
        phase: this.random.range(0, 6),
        speed: this.random.range(9, 20),
      });
    });
  }
  layerCenterY(index) {
    const l = DEPTH_LAYERS[index];
    return (l.top + l.bottom) / 2;
  }
  chooseBitingFish() {
    const layerId = DEPTH_LAYERS[this.depthIndex].id;
    const bait = BAITS[this.baitIndex];
    const weights = SPECIES.map((sp) => {
      let w = sp.rare ? 0.05 : 1;
      if (this.tide.layerOf(sp) === layerId) w *= 3.2;
      else w *= 0.35;
      w *= bait.lure[layerId];
      return w;
    });
    let total = weights.reduce((a, b) => a + b, 0);
    let roll = this.random.next() * total;
    let sp = SPECIES[0];
    for (let i = 0; i < SPECIES.length; i++) {
      roll -= weights[i];
      if (roll <= 0) { sp = SPECIES[i]; break; }
    }
    const cm = this.random.range(sp.minCm, sp.maxCm);
    return { species: sp, cm, len: 52 + cm * 1.15 };
  }
  startCast() {
    const bait = BAITS[this.baitIndex];
    if (this.wallet.coins < bait.cost) {
      this.prompt = 'Not enough coins for ' + bait.label + ' — Harbor Crumb it is (key 1).';
      this.baitIndex = 0;
      return;
    }
    this.wallet.coins -= bait.cost;
    this.phase = 'flying';
    this.phaseTimer = 0;
    this.castTarget = {
      x: 400 + this.castPower * 4.9,
      y: this.layerCenterY(this.depthIndex),
    };
    this.sound.cast();
    this.prompt = 'Cast away — ' + bait.label + ' into the ' + DEPTH_LAYERS[this.depthIndex].label + '…';
  }
  hookFish() {
    const fish = this.pendingFish || this.chooseBitingFish();
    this.hooked = fish;
    this.duel = new TensionDuel(fish.species, fish.cm, this.shop);
    this.phase = 'duel';
    this.prompt = 'HOOKED! Hold to reel, release on the surge — keep tension in the green!';
    this.sound.splash();
  }
  finishDuel(outcome) {
    if (outcome === 'landed') {
      const entry = this.ledger.record(this.hooked.species.id, this.hooked.cm, this.orders, this.tide.clockLabel());
      entry.species = this.hooked.species;
      this.lastCatch = entry;
      this.wallet.coins += entry.value;
      this.panel = entry.stamp ? 'orders' : 'ledger';
      this.phase = 'landed';
      this.phaseTimer = 0;
      this.prompt = 'Counted in the ledger! SPACE / click to cast again.';
      this.sound.landed();
    } else {
      this.prompt = outcome === 'snapped'
        ? 'The line snapped! A stronger line from the shop (B) would hold.'
        : 'It shook the hook free. Less slack next time — keep some tension on.';
      this.phase = 'aim';
      this.sound.snapped();
    }
    this.hooked = null;
    this.duel = null;
    this.lineEnd = null;
    this.pendingFish = null;
    this.tide.advance(0.55);
    if (this.tide.isDayOver && this.phase !== 'landed') this.endDay();
  }
  endDay() {
    this.phase = 'dayover';
    this.panel = 'ledger';
    this.prompt = 'Dusk. The ledger is closed — press R for a new day.';
  }
  pressAction() {
    if (this.phase === 'aim') { this.charging = true; this.castPower = 8; this.chargeDir = 1; }
    else if (this.phase === 'bite') this.hookFish();
    else if (this.phase === 'duel') this.holding = true;
    else if (this.phase === 'landed') this.continueAfterCatch();
    else if (this.phase === 'dayover') this.resetDay(7 + Math.floor(Math.random() * 1000));
  }
  releaseAction() {
    if (this.phase === 'aim' && this.charging) {
      this.charging = false;
      this.startCast();
    }
    this.holding = false;
  }
  continueAfterCatch() {
    if (this.tide.isDayOver) { this.endDay(); return; }
    this.phase = 'aim';
    this.lastCatch = null;
    this.prompt = 'Hold SPACE / mouse to charge the cast, release to throw!';
  }
  update(dt, t) {
    // the school drifts to wherever the tide says its species hunt now
    for (const f of this.school) {
      const layer = DEPTH_LAYERS.find((l) => l.id === this.tide.layerOf(f.species));
      const targetY = (layer.top + layer.bottom) / 2 + Math.sin(t * 0.8 + f.phase) * 16;
      f.y += (targetY - f.y) * Math.min(1, dt * 0.7);
      f.x += f.dir * f.speed * dt;
      if (f.x > 930) f.dir = -1;
      if (f.x < 285) f.dir = 1;
    }
    if (this.phase === 'aim' && this.charging) {
      this.castPower += this.chargeDir * dt * 95;
      if (this.castPower >= 100) { this.castPower = 100; this.chargeDir = -1; }
      if (this.castPower <= 4) { this.castPower = 4; this.chargeDir = 1; }
    } else if (this.phase === 'flying') {
      this.phaseTimer += dt;
      const f = Math.min(1, this.phaseTimer / 0.75);
      const tip = this.rodTip || { x: 320, y: 40 };
      this.lineEnd = {
        x: tip.x + (this.castTarget.x - tip.x) * f,
        y: tip.y + (this.castTarget.y - tip.y) * f - Math.sin(f * Math.PI) * 110,
      };
      if (f >= 1) {
        this.phase = 'waiting';
        this.lineEnd = { x: this.castTarget.x, y: this.castTarget.y };
        this.pendingFish = this.chooseBitingFish();
        this.biteTimer = this.random.range(1.6, 5.2) / this.shop.biteSpeed;
        this.prompt = 'Bobber down in the ' + DEPTH_LAYERS[this.depthIndex].label + ' — watch for the bite…';
        this.sound.splash();
      }
    } else if (this.phase === 'waiting') {
      this.biteTimer -= dt;
      if (this.biteTimer <= 0) {
        this.phase = 'bite';
        this.biteWindow = 0.95;
        this.prompt = 'BITE! Hook it — SPACE / click, quick!';
        this.sound.bite();
      }
    } else if (this.phase === 'bite') {
      this.biteWindow -= dt;
      if (this.biteWindow <= 0) {
        this.phase = 'aim';
        this.lineEnd = null;
        this.pendingFish = null;
        this.tide.advance(0.3);
        this.prompt = 'Too slow — it stole the bait. Cast again!';
        if (this.tide.isDayOver) this.endDay();
      }
    } else if (this.phase === 'duel' && this.duel) {
      const outcome = this.duel.update(dt, this.holding);
      const d = this.duel;
      this.lineEnd = {
        x: 315 + d.distance * 5.4,
        y: this.layerCenterY(this.depthIndex) + Math.sin(t * 7) * 7 + d.surgeNow * 12,
      };
      if (outcome) this.finishDuel(outcome);
    } else if (this.phase === 'landed') {
      this.phaseTimer += dt;
      if (this.phaseTimer > 4.5) this.continueAfterCatch();
    }
  }
  draw(ctx, t) {
    ctx.clearRect(0, 0, VIEW.w, VIEW.h);
    drawSeaScene(ctx, this, t);
    drawTideClockDial(ctx, this);
    drawCatchCounter(ctx, this);
    drawSidePanel(ctx, this);
    drawBottomBar(ctx, this);
    if (this.phase === 'bite') drawBiteAlert(ctx, this, t);
    if (this.phase === 'landed') drawCatchCard(ctx, this, t);
    if (this.phase === 'dayover') drawDaySummary(ctx, this);
  }
}

// ---- deterministic demo scenes for the maker's screenshots (?shot=…) ----
// Each scene is a real, reachable game state, seeded and frozen mid-action.
function seedDemoDay(g) {
  g.tide.hour = 15.7;
  const catches = [
    ['sardine', 21, '07:10'], ['mackerel', 38, '08:35'], ['perch', 34, '10:20'],
    ['kelpling', 47, '12:05'], ['mackerel', 41, '13:40'], ['ray', 66, '14:55'],
  ];
  for (const [id, cm, at] of catches) g.ledger.record(id, cm, g.orders, at);
  g.wallet.coins = 30 + g.ledger.totalCoins - 26;
}
export function applyDemoScene(g, scene) {
  seedDemoDay(g);
  if (scene === 'cast') {
    g.tide.hour = 8.4;
    g.panel = 'orders';
    g.phase = 'waiting';
    g.depthIndex = 1;
    g.baitIndex = 1;
    g.lineEnd = { x: 690, y: g.layerCenterY(1) };
    g.prompt = 'Cast landed in the Kelp Midwater — Brine Shrimp down, watch the bobber…';
  } else if (scene === 'ledger') {
    g.panel = 'ledger';
    const entry = g.ledger.record('kelpling', 52, g.orders, '16:20');
    entry.species = speciesById('kelpling');
    g.lastCatch = entry;
    g.wallet.coins += entry.value;
    g.phase = 'landed';
    g.prompt = 'Counted in the ledger! SPACE / click to cast again.';
  } else if (scene === 'shop') {
    g.panel = 'shop';
    g.phase = 'aim';
    g.charging = true;
    g.castPower = 68;
    g.shop.levels = { line: 1, reel: 1, rod: 0, charm: 1 };
    g.shop.spent = 115;
    g.prompt = 'Spend the day’s earnings at the tackle shop:';
  } else { // 'duel' — the cover: a fish on the end of the line, mid-fight
    g.tide.hour = 16.6;
    g.panel = 'orders';
    g.depthIndex = 1;
    const sp = speciesById('kelpling');
    g.hooked = { species: sp, cm: 47, len: 106 };
    g.duel = new TensionDuel(sp, 47, g.shop);
    g.duel.tension = 57;
    g.duel.distance = 42;
    g.duel.stamina = 44;
    g.duel.time = 6.2;
    g.phase = 'duel';
    g.lineEnd = { x: 315 + 42 * 5.4, y: g.layerCenterY(1) + 6 };
    g.prompt = 'HOOKED! Hold to reel, release on the surge!';
  }
  // settle the school into its tide layers for a still frame (state stays frozen)
  for (const f of g.school) {
    const layer = DEPTH_LAYERS.find((l) => l.id === g.tide.layerOf(f.species));
    f.y = (layer.top + layer.bottom) / 2 + Math.sin(f.phase) * 14;
  }
}

// ---- boot, input (keyboard + mouse), main loop ----
const canvas = document.getElementById('sea-canvas');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7);
const game = new TideledgerGame(seed);
const shot = params.get('shot');
if (shot) applyDemoScene(game, shot);
window.tideledger = game; // handy for play-testing in the console

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * VIEW.w / rect.width,
    y: (event.clientY - rect.top) * VIEW.h / rect.height,
  };
}
function panelClick(p) {
  const tabs = ['orders', 'ledger', 'shop'];
  for (let i = 0; i < 3; i++) {
    if (p.x > VIEW.panelX + 12 + i * 100 && p.x < VIEW.panelX + 104 + i * 100 && p.y > 18 && p.y < 44) {
      game.panel = tabs[i];
      return true;
    }
  }
  if (game.panel === 'shop' && p.x > VIEW.panelX) {
    SHOP_ITEMS.forEach((item, i) => {
      const oy = 106 + i * 62;
      if (p.y > oy && p.y < oy + 54 && game.shop.buy(item, game.wallet)) {
        game.prompt = item.label + ' upgraded to level ' + game.shop.levels[item.id] + '!';
        game.sound.landed();
      }
    });
    return true;
  }
  return p.x > VIEW.panelX;
}
canvas.addEventListener('pointerdown', (event) => {
  const p = canvasPoint(event);
  if (panelClick(p)) return;
  game.pressAction();
});
window.addEventListener('pointerup', () => game.releaseAction());
window.addEventListener('keydown', (event) => {
  if (event.repeat) return;
  const k = event.key.toLowerCase();
  if (k === ' ') { event.preventDefault(); game.pressAction(); }
  else if (k >= '1' && k <= '3') game.baitIndex = Number(k) - 1;
  else if (k === 'w' || k === 'arrowup') game.depthIndex = Math.max(0, game.depthIndex - 1);
  else if (k === 's' || k === 'arrowdown') game.depthIndex = Math.min(2, game.depthIndex + 1);
  else if (k === 'b') game.panel = game.panel === 'shop' ? 'orders' : 'shop';
  else if (k === 'l') game.panel = game.panel === 'ledger' ? 'orders' : 'ledger';
  else if (k === 'o') game.panel = 'orders';
  else if (k >= '5' && k <= '8' && game.panel === 'shop') {
    const item = SHOP_ITEMS[Number(k) - 5];
    if (item && game.shop.buy(item, game.wallet)) game.prompt = item.label + ' upgraded!';
  } else if (k === 'r') game.resetDay(7 + Math.floor(Math.random() * 1000));
});
window.addEventListener('keyup', (event) => {
  if (event.key === ' ') game.releaseAction();
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) game.update(dt, now / 1000);
  else { // frozen demo: only the water breathes, the state holds still
    for (const f of game.school) f.x += f.dir * f.speed * dt * 0.35;
  }
  game.draw(ctx, now / 1000);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
