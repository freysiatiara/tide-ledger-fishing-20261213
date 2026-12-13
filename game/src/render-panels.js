// Tideledger Cove — the readable layer: tide-clock dial, order board, catch
// ledger, tackle shop, tension meter and catch cards. Big type and high
// contrast on purpose: the day's worth must read at a glance, even shrunk.

import { BAITS, DEPTH_LAYERS } from './species-and-tides.js';
import { SHOP_ITEMS } from './orders-and-shop.js';
import { drawFishShape, VIEW } from './render-sea.js';

const INK = '#f4fff8';
const DIM = '#bfe6da';
const GOLD = '#ffe98a';
const PANEL = 'rgba(6,34,46,0.88)';

function roundedPanel(ctx, x, y, w, h, r = 12) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  ctx.fillStyle = PANEL;
  ctx.fill();
  ctx.strokeStyle = 'rgba(159,216,210,0.5)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
}
function text(ctx, s, x, y, size, color = INK, bold = false, align = 'left') {
  ctx.fillStyle = color;
  ctx.font = (bold ? 'bold ' : '') + size + 'px Georgia, serif';
  ctx.textAlign = align;
  ctx.fillText(s, x, y);
}

export function drawTideClockDial(ctx, g) {
  const cx = 612, cy = 40, r = 27;
  roundedPanel(ctx, 246, 8, 704, 66);
  text(ctx, 'TIDELEDGER COVE', 264, 38, 26, GOLD, true);
  text(ctx, 'a tide-clock fishing day', 265, 60, 14, DIM);
  // dial: moon swings, tide height fills the bowl
  ctx.fillStyle = '#0d4258';
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke();
  const tideY = cy + 12 - g.tide.tideHeight * 15;
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r - 2, 0, 7); ctx.clip();
  ctx.fillStyle = 'rgba(64,190,205,0.85)';
  ctx.fillRect(cx - r, tideY, r * 2, r * 2);
  ctx.restore();
  const moonA = Math.PI * (0.15 + g.tide.dayFraction * 0.7);
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(cx + Math.cos(Math.PI - moonA) * 19, cy - Math.sin(moonA) * 19, 6, 0, 7);
  ctx.fill();
  text(ctx, g.tide.clockLabel(), cx + 44, cy - 2, 21, INK, true);
  text(ctx, g.tide.tideLabel.toUpperCase(), cx + 44, cy + 20, 12.5, '#8fe3d4', true);
}

export function drawCatchCounter(ctx, g) {
  text(ctx, 'CATCH COUNTED  ' + g.ledger.count, 934, 36, 21, INK, true, 'right');
  text(ctx, g.wallet.coins + ' coins · day worth ' + g.ledger.totalCoins, 934, 58, 13.5, GOLD, false, 'right');
}

function drawOrderBoardPanel(ctx, g, x, y, w) {
  text(ctx, "TODAY'S ORDER BOARD", x, y, 19, GOLD, true);
  text(ctx, 'premium for the named fish, at size', x, y + 19, 12.5, DIM);
  let oy = y + 34;
  for (const order of g.orders.orders) {
    const done = !!order.filledBy;
    ctx.fillStyle = done ? 'rgba(70,160,90,0.35)' : 'rgba(255,255,255,0.07)';
    ctx.beginPath(); ctx.roundRect(x, oy, w, 52, 8); ctx.fill();
    text(ctx, (order.legend ? '★ ' : '') + order.speciesName, x + 10, oy + 21, 16.5, done ? '#a9e8b8' : INK, true);
    text(ctx, 'at least ' + order.minCm + ' cm', x + 10, oy + 41, 13, DIM);
    text(ctx, done ? 'STAMPED ✓' : '+' + order.premium + ' coins', x + w - 10, oy + 32, 16, done ? '#a9e8b8' : GOLD, true, 'right');
    oy += 60;
  }
  text(ctx, 'Orders filled: ' + g.orders.filledCount + ' / ' + g.orders.orders.length, x, oy + 8, 14.5, INK, true);
}

function drawLedgerPanel(ctx, g, x, y, w) {
  text(ctx, 'CATCH LEDGER', x, y, 19, GOLD, true);
  text(ctx, 'every fish, counted and priced', x, y + 19, 12.5, DIM);
  let oy = y + 42;
  const recent = g.ledger.entries.slice(-6);
  if (!recent.length) text(ctx, 'No fish yet — the page is blank.', x, oy, 14, DIM);
  for (const e of recent) {
    text(ctx, '#' + e.n + '  ' + e.speciesName, x, oy, 15, INK, true);
    text(ctx, e.cm + ' cm · ' + e.at, x, oy + 17, 12.5, DIM);
    text(ctx, e.value + 'c', x + w, oy + 8, 16, GOLD, true, 'right');
    if (e.stamp) text(ctx, e.stamp, x + w, oy + 24, 11, '#a9e8b8', true, 'right');
    oy += 38;
  }
  ctx.strokeStyle = 'rgba(159,216,210,0.5)';
  ctx.beginPath(); ctx.moveTo(x, oy - 6); ctx.lineTo(x + w, oy - 6); ctx.stroke();
  text(ctx, 'DAY WORTH: ' + g.ledger.totalCoins + ' coins', x, oy + 18, 17, GOLD, true);
  if (g.ledger.bestCatch) {
    text(ctx, 'Best: ' + g.ledger.bestCatch.speciesName + ' ' + g.ledger.bestCatch.cm +
      ' cm (' + g.ledger.bestCatch.value + 'c)', x, oy + 40, 13, DIM);
  }
}

function drawShopPanel(ctx, g, x, y, w) {
  text(ctx, 'TACKLE SHOP', x, y, 19, GOLD, true);
  text(ctx, 'purse: ' + g.wallet.coins + ' coins · keys 5-8 or click', x, y + 19, 12.5, DIM);
  let oy = y + 34;
  SHOP_ITEMS.forEach((item, i) => {
    const lvl = g.shop.levels[item.id];
    const afford = g.shop.canBuy(item, g.wallet.coins);
    ctx.fillStyle = afford ? 'rgba(255,233,138,0.14)' : 'rgba(255,255,255,0.06)';
    ctx.beginPath(); ctx.roundRect(x, oy, w, 54, 8); ctx.fill();
    text(ctx, (5 + i) + ' · ' + item.label, x + 10, oy + 21, 16, INK, true);
    text(ctx, item.detail, x + 10, oy + 41, 12.5, DIM);
    const pips = '●'.repeat(lvl) + '○'.repeat(item.max - lvl);
    text(ctx, pips, x + w - 10, oy + 21, 13, GOLD, false, 'right');
    text(ctx, lvl >= item.max ? 'MAX' : g.shop.priceOf(item) + 'c', x + w - 10, oy + 41, 15,
      afford ? GOLD : '#e88a7a', true, 'right');
    oy += 62;
  });
  text(ctx, 'Spent on tackle: ' + g.shop.spent + ' coins', x, oy + 6, 13.5, DIM);
}

export function drawSidePanel(ctx, g) {
  const x = VIEW.panelX, w = VIEW.w - x - 10;
  roundedPanel(ctx, x, 8, w, 400);
  const tabs = [['orders', 'ORDERS'], ['ledger', 'LEDGER'], ['shop', 'SHOP']];
  tabs.forEach(([id, label], i) => {
    const tx = x + 12 + i * 100;
    ctx.fillStyle = g.panel === id ? GOLD : 'rgba(255,255,255,0.12)';
    ctx.beginPath(); ctx.roundRect(tx, 18, 92, 26, 7); ctx.fill();
    text(ctx, label, tx + 46, 36, 14, g.panel === id ? '#17303e' : INK, true, 'center');
  });
  if (g.panel === 'ledger') drawLedgerPanel(ctx, g, x + 14, 72, w - 28);
  else if (g.panel === 'shop') drawShopPanel(ctx, g, x + 14, 72, w - 28);
  else drawOrderBoardPanel(ctx, g, x + 14, 72, w - 28);
}

export function drawTensionMeter(ctx, g) {
  const d = g.duel;
  const x = 250, y = 418, w = 560, h = 20;
  roundedPanel(ctx, x - 14, y - 34, w + 156, 74);
  text(ctx, 'LINE TENSION — keep it in the green', x, y - 12, 15, INK, true);
  text(ctx, d.statusLine(), x + w, y - 12, 15, d.isSurging ? '#ffb08a' : '#a9e8b8', true, 'right');
  const scale = (v) => x + (v / (d.snapLimit + 20)) * w;
  ctx.fillStyle = '#274b5c'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 6); ctx.fill();
  ctx.fillStyle = 'rgba(90,220,130,0.85)';
  ctx.fillRect(scale(d.greenLow), y, scale(d.greenHigh) - scale(d.greenLow), h);
  ctx.fillStyle = 'rgba(255,90,60,0.9)';
  ctx.fillRect(scale(d.snapLimit), y, scale(d.snapLimit + 20) - scale(d.snapLimit), h);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(scale(d.tension) - 3, y - 5, 6, h + 10);
  text(ctx, 'SLACK', x, y + 36, 11.5, DIM, true);
  text(ctx, 'GREEN = GAIN LINE', (scale(d.greenLow) + scale(d.greenHigh)) / 2, y + 36, 11.5, '#a9e8b8', true, 'center');
  text(ctx, 'SNAP!', x + w, y + 36, 11.5, '#ff9a7a', true, 'right');
  // stamina + distance, right of the meter
  const sx = 842;
  text(ctx, 'FISH STAMINA', sx, y - 12, 13, DIM, true);
  ctx.fillStyle = '#274b5c'; ctx.beginPath(); ctx.roundRect(sx, y - 4, 104, 12, 5); ctx.fill();
  ctx.fillStyle = '#ffb84a'; ctx.fillRect(sx, y - 4, 104 * d.stamina / 100, 12);
  text(ctx, Math.ceil(d.distance) + ' m of line out', sx, y + 26, 14, INK, true);
  text(ctx, d.species.name + ' · ' + Math.round(d.cm) + ' cm', sx, y + 44, 12.5, DIM);
}

export function drawBottomBar(ctx, g) {
  if (g.duel && (g.phase === 'duel')) { drawTensionMeter(ctx, g); return; }
  roundedPanel(ctx, 10, 414, 936, 58);
  text(ctx, g.prompt, 26, 442, 19, INK, true);
  const bait = BAITS[g.baitIndex];
  const layer = DEPTH_LAYERS[g.depthIndex];
  text(ctx, 'Bait: ' + bait.label + ' (' + bait.note + ')   ·   Depth: ' + layer.label +
    '  [W/S]   ·   B shop · L ledger', 26, 464, 13.5, DIM);
  if (g.phase === 'aim' && g.charging) {
    const x = 640, w = 280;
    ctx.fillStyle = '#274b5c'; ctx.beginPath(); ctx.roundRect(x, 424, w, 16, 6); ctx.fill();
    ctx.fillStyle = GOLD; ctx.fillRect(x, 424, w * g.castPower / 100, 16);
    text(ctx, 'CAST POWER ' + Math.round(g.castPower), x + w / 2, 457, 13, GOLD, true, 'center');
  }
}

export function drawCatchCard(ctx, g, t) {
  const e = g.lastCatch;
  if (!e) return;
  const x = 300, y = 96, w = 400, h = 218;
  roundedPanel(ctx, x, y, w, h, 16);
  text(ctx, 'CATCH #' + e.n + ' COUNTED!', x + w / 2, y + 38, 26, GOLD, true, 'center');
  drawFishShape(ctx, e.species, x + w / 2, y + 104, 190, 1, t, { phase: 0.5 });
  text(ctx, e.speciesName + ' — ' + e.cm + ' cm', x + w / 2, y + 168, 21, INK, true, 'center');
  text(ctx, '+' + e.value + ' coins' + (e.stamp ? '  ·  ' + e.stamp + ' +' + e.premium : ''),
    x + w / 2, y + 196, 17, e.stamp ? '#a9e8b8' : GOLD, true, 'center');
}

export function drawDaySummary(ctx, g) {
  const x = 250, y = 70, w = 500, h = 320;
  roundedPanel(ctx, x, y, w, h, 16);
  text(ctx, 'THE DAY IS DONE', x + w / 2, y + 46, 30, GOLD, true, 'center');
  text(ctx, 'what the tide gave, written in the ledger', x + w / 2, y + 72, 14.5, DIM, false, 'center');
  const lines = [
    ['Fish counted', String(g.ledger.count)],
    ['Day worth (gross)', g.ledger.totalCoins + ' coins'],
    ['Order premiums', g.ledger.orderCoins + ' coins'],
    ['Orders filled', g.orders.filledCount + ' / ' + g.orders.orders.length],
    ['Tackle bought', g.shop.spent + ' coins'],
    ['Purse at dusk', g.wallet.coins + ' coins'],
  ];
  let oy = y + 112;
  for (const [k, v] of lines) {
    text(ctx, k, x + 44, oy, 17, DIM);
    text(ctx, v, x + w - 44, oy, 17, INK, true, 'right');
    oy += 32;
  }
  if (g.ledger.bestCatch) {
    text(ctx, 'Best fish: ' + g.ledger.bestCatch.speciesName + ' ' + g.ledger.bestCatch.cm + ' cm',
      x + w / 2, oy + 6, 16, GOLD, true, 'center');
  }
  text(ctx, 'Press R to fish a new day', x + w / 2, y + h - 22, 16, INK, true, 'center');
}

export function drawBiteAlert(ctx, g, t) {
  const end = g.lineEnd;
  if (!end) return;
  const bounce = Math.abs(Math.sin(t * 9)) * 10;
  ctx.fillStyle = '#e84a30';
  ctx.beginPath(); ctx.arc(end.x, 150 - bounce, 21, 0, 7); ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(end.x, 150 - bounce, 21, 0, 7); ctx.stroke();
  text(ctx, '!', end.x, 160 - bounce, 30, '#ffffff', true, 'center');
  text(ctx, 'HOOK IT — SPACE / CLICK!', end.x, 196 - bounce, 17, GOLD, true, 'center');
}
