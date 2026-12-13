// Tideledger Cove — painting the cove: sky that follows the tide clock, layered
// water with named depth bands, god rays, a silhouetted pier and angler, and
// every species drawn from its own shape, colours and pattern. No image assets:
// the whole scene is code, so screenshots are renders of this file at work.

import { DEPTH_LAYERS } from './species-and-tides.js';

export const VIEW = { w: 1280, h: 480, waterline: 196, panelX: 962 };

function lerp(a, b, f) { return a + (b - a) * f; }
function mixColor(c1, c2, f) {
  return 'rgb(' + c1.map((v, i) => Math.round(lerp(v, c2[i], f))).join(',') + ')';
}
// Dawn gold -> noon teal-blue -> dusk violet, driven by the tide clock.
export function skyPalette(dayFraction) {
  const dawn = [[255, 183, 110], [255, 226, 170]];
  const noon = [[94, 180, 214], [205, 240, 238]];
  const dusk = [[84, 62, 140], [244, 150, 110]];
  const f = dayFraction;
  if (f < 0.5) return [mixColor(dawn[0], noon[0], f * 2), mixColor(dawn[1], noon[1], f * 2)];
  return [mixColor(noon[0], dusk[0], (f - 0.5) * 2), mixColor(noon[1], dusk[1], (f - 0.5) * 2)];
}

export function drawFishShape(ctx, sp, x, y, len, dir, t, opts = {}) {
  const hgt = sp.flat ? len * 0.34 : sp.eel ? len * 0.2 : len * 0.42;
  const wag = Math.sin(t * (opts.thrash ? 14 : 5) + (opts.phase || 0)) * (opts.thrash ? 0.5 : 0.22);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.rotate(opts.tilt || 0);
  // tail
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.42, 0);
  ctx.lineTo(-len * 0.68, -hgt * (0.75 + wag * 0.5));
  ctx.lineTo(-len * 0.6, 0);
  ctx.lineTo(-len * 0.68, hgt * (0.75 - wag * 0.5));
  ctx.closePath();
  ctx.fill();
  // body
  const grad = ctx.createLinearGradient(0, -hgt / 2, 0, hgt / 2);
  grad.addColorStop(0, sp.body);
  grad.addColorStop(0.75, sp.belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  if (sp.eel) {
    ctx.moveTo(-len * 0.55, Math.sin(t * 6) * 4);
    ctx.quadraticCurveTo(0, -hgt, len * 0.5, 0);
    ctx.quadraticCurveTo(0, hgt, -len * 0.55, Math.sin(t * 6 + 1) * 4);
  } else {
    ctx.moveTo(-len * 0.48, 0);
    ctx.quadraticCurveTo(-len * 0.1, -hgt * 0.72, len * 0.34, -hgt * 0.34);
    ctx.quadraticCurveTo(len * 0.55, 0, len * 0.34, hgt * 0.34);
    ctx.quadraticCurveTo(-len * 0.1, hgt * 0.72, -len * 0.48, 0);
  }
  ctx.closePath();
  ctx.fill();
  // pattern, clipped to the body
  ctx.save();
  ctx.clip();
  ctx.fillStyle = sp.fin;
  ctx.globalAlpha = 0.55;
  if (sp.pattern === 'bars' || sp.pattern === 'stripe') {
    for (let i = 0; i < 4; i++) ctx.fillRect(-len * 0.3 + i * len * 0.18, -hgt, len * 0.07, hgt * 2);
  } else if (sp.pattern === 'spots' || sp.pattern === 'glowdots' || sp.pattern === 'moons') {
    ctx.fillStyle = sp.pattern === 'glowdots' ? '#ffe98a' : sp.belly;
    for (let i = 0; i < 7; i++) {
      ctx.beginPath();
      ctx.arc(-len * 0.32 + (i % 4) * len * 0.2, -hgt * 0.25 + Math.floor(i / 4) * hgt * 0.5, len * 0.045, 0, 7);
      ctx.fill();
    }
  } else if (sp.pattern === 'koi') {
    ctx.fillStyle = '#d94f30';
    ctx.beginPath(); ctx.ellipse(-len * 0.12, -hgt * 0.18, len * 0.17, hgt * 0.3, 0.4, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(len * 0.22, hgt * 0.16, len * 0.12, hgt * 0.24, -0.3, 0, 7); ctx.fill();
  } else if (sp.pattern === 'ribbon') {
    ctx.fillStyle = sp.belly;
    ctx.fillRect(-len * 0.55, -hgt * 0.16, len * 1.1, hgt * 0.32);
  }
  ctx.restore();
  ctx.globalAlpha = 1;
  // dorsal fin + eye + mouth
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.08, -hgt * 0.5);
  ctx.quadraticCurveTo(len * 0.08, -hgt * 0.95, len * 0.24, -hgt * 0.42);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#10222e';
  ctx.beginPath(); ctx.arc(len * 0.36, -hgt * 0.12, Math.max(2, len * 0.045), 0, 7); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(len * 0.38, -hgt * 0.16, Math.max(1, len * 0.018), 0, 7); ctx.fill();
  if (sp.lantern) {
    ctx.strokeStyle = sp.fin; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(len * 0.3, -hgt * 0.4);
    ctx.quadraticCurveTo(len * 0.55, -hgt * 0.9, len * 0.62, -hgt * 0.45); ctx.stroke();
    const glow = ctx.createRadialGradient(len * 0.62, -hgt * 0.42, 1, len * 0.62, -hgt * 0.42, len * 0.3);
    glow.addColorStop(0, 'rgba(255,240,160,0.95)');
    glow.addColorStop(1, 'rgba(255,240,160,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(len * 0.62, -hgt * 0.42, len * 0.3, 0, 7); ctx.fill();
  }
  ctx.restore();
}

function drawPierAndAngler(ctx, g, t) {
  const bend = g.duel ? Math.min(1, g.duel.tension / g.duel.snapLimit) : 0.12;
  // pier deck + posts + crates + lantern
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(0, 176, 238, 12);
  ctx.fillStyle = '#5d4028';
  for (let x = 6; x < 238; x += 30) ctx.fillRect(x, 176, 26, 4);
  ctx.fillStyle = '#3a2716';
  for (const px of [24, 96, 168, 224]) ctx.fillRect(px, 188, 12, 120);
  ctx.fillStyle = '#6e4f2e';
  ctx.fillRect(18, 146, 40, 30);
  ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 3; ctx.strokeRect(18, 146, 40, 30);
  ctx.fillStyle = '#7d5a34'; ctx.fillRect(64, 156, 30, 20); ctx.strokeRect(64, 156, 30, 20);
  // creel bucket with counted fish tails
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath(); ctx.moveTo(196, 176); ctx.lineTo(202, 148); ctx.lineTo(230, 148); ctx.lineTo(234, 176); ctx.closePath(); ctx.fill();
  if (g.ledger.count > 0) {
    ctx.fillStyle = '#e8a24a';
    ctx.beginPath(); ctx.moveTo(208, 150); ctx.lineTo(200, 132); ctx.lineTo(216, 138); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#3f7fbf';
    ctx.beginPath(); ctx.moveTo(222, 150); ctx.lineTo(224, 130); ctx.lineTo(234, 142); ctx.closePath(); ctx.fill();
  }
  // angler silhouette: coat, hat, legs, arms to the rod
  const ax = 152, ay = 176;
  ctx.fillStyle = '#17303e';
  ctx.fillRect(ax - 13, ay - 52, 10, 52); // back leg
  ctx.fillRect(ax + 5, ay - 52, 10, 52); // front leg
  ctx.beginPath(); // coat
  ctx.moveTo(ax - 17, ay - 46); ctx.lineTo(ax - 12, ay - 104); ctx.lineTo(ax + 14, ay - 104);
  ctx.lineTo(ax + 20, ay - 46); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath(); ctx.arc(ax + 2, ay - 116, 11, 0, 7); ctx.fill(); // head
  ctx.fillStyle = '#c94f30';
  ctx.beginPath(); ctx.ellipse(ax + 2, ay - 124, 19, 5, 0, 0, 7); ctx.fill(); // hat brim
  ctx.fillRect(ax - 9, ay - 138, 22, 15); // hat crown
  ctx.strokeStyle = '#17303e'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(ax + 10, ay - 96); ctx.lineTo(ax + 42, ay - 78); ctx.stroke(); // arm
  // rod, bending with tension; tip is where the line begins
  const grip = { x: ax + 40, y: ay - 80 };
  const tip = { x: ax + 168 - bend * 34, y: ay - 158 + bend * 52 };
  ctx.strokeStyle = '#2c1c10'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(grip.x - 22, grip.y + 14);
  ctx.quadraticCurveTo(ax + 110, ay - 150 + bend * 30, tip.x, tip.y); ctx.stroke();
  ctx.fillStyle = '#d9a441';
  ctx.beginPath(); ctx.arc(grip.x, grip.y, 7, 0, 7); ctx.fill(); // brass reel
  return tip;
}

export function drawSeaScene(ctx, g, t) {
  const { w, waterline } = VIEW;
  const tide = g.tide;
  const [skyTop, skyLow] = skyPalette(tide.dayFraction);
  const sky = ctx.createLinearGradient(0, 0, 0, waterline);
  sky.addColorStop(0, skyTop); sky.addColorStop(1, skyLow);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, w, waterline);
  // sun + clouds
  const sun = tide.sunPosition(w, waterline);
  const sunGlow = ctx.createRadialGradient(sun.x, sun.y, 4, sun.x, sun.y, 90);
  sunGlow.addColorStop(0, 'rgba(255,246,200,0.95)'); sunGlow.addColorStop(1, 'rgba(255,246,200,0)');
  ctx.fillStyle = sunGlow; ctx.beginPath(); ctx.arc(sun.x, sun.y, 90, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(sun.x, sun.y, 24, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (const [cx, cy, s] of [[300, 52, 1], [560, 34, 0.7], [760, 66, 0.85]]) {
    const drift = ((t * 4 + cx) % 1100) - 60;
    ctx.beginPath();
    ctx.ellipse(drift, cy, 52 * s, 13 * s, 0, 0, 7);
    ctx.ellipse(drift + 34 * s, cy + 5, 38 * s, 10 * s, 0, 0, 7);
    ctx.fill();
  }
  // distant headland + lighthouse
  ctx.fillStyle = 'rgba(38,84,96,0.55)';
  ctx.beginPath(); ctx.moveTo(430, waterline);
  ctx.quadraticCurveTo(620, 118, 800, waterline); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(24,60,74,0.8)';
  ctx.beginPath(); ctx.moveTo(700, waterline);
  ctx.quadraticCurveTo(850, 132, 962, waterline); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2ead8'; ctx.fillRect(878, 96, 20, 74);
  ctx.fillStyle = '#c94f30';
  ctx.fillRect(878, 112, 20, 13); ctx.fillRect(878, 140, 20, 13);
  ctx.fillRect(874, 86, 28, 11);
  ctx.fillStyle = '#ffe98a'; ctx.fillRect(884, 90, 8, 7);
  // gulls
  ctx.strokeStyle = 'rgba(20,50,66,0.7)'; ctx.lineWidth = 2;
  for (const [gx, gy, ph] of [[420, 60, 0], [478, 44, 2], [660, 78, 4]]) {
    const flap = Math.sin(t * 6 + ph) * 5;
    ctx.beginPath();
    ctx.moveTo(gx - 11, gy + flap); ctx.quadraticCurveTo(gx, gy - 4, gx + 1, gy);
    ctx.quadraticCurveTo(gx + 4, gy - 4, gx + 13, gy + flap); ctx.stroke();
  }
  // water body
  const sea = ctx.createLinearGradient(0, waterline, 0, VIEW.h);
  sea.addColorStop(0, '#2e9db4'); sea.addColorStop(0.45, '#17708c'); sea.addColorStop(1, '#0a3a5c');
  ctx.fillStyle = sea; ctx.fillRect(0, waterline, w, VIEW.h - waterline);
  // god rays
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 5; i++) {
    const rx = 330 + i * 140 + Math.sin(t * 0.4 + i) * 14;
    const ray = ctx.createLinearGradient(rx, waterline, rx + 70, VIEW.h);
    ray.addColorStop(0, 'rgba(190,240,225,0.20)'); ray.addColorStop(1, 'rgba(190,240,225,0)');
    ctx.fillStyle = ray;
    ctx.beginPath(); ctx.moveTo(rx, waterline); ctx.lineTo(rx + 44, waterline);
    ctx.lineTo(rx + 130, VIEW.h); ctx.lineTo(rx + 40, VIEW.h); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  // named depth layers
  for (const layer of DEPTH_LAYERS) {
    ctx.fillStyle = layer.tint;
    ctx.fillRect(0, layer.top, VIEW.panelX, layer.bottom - layer.top);
    ctx.strokeStyle = 'rgba(220,250,245,0.28)'; ctx.lineWidth = 1;
    ctx.setLineDash([7, 7]);
    ctx.beginPath(); ctx.moveTo(244, layer.bottom); ctx.lineTo(VIEW.panelX, layer.bottom); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(235,255,250,0.85)';
    ctx.font = 'bold 13px Georgia, serif'; ctx.textAlign = 'left';
    ctx.fillText(layer.label.toUpperCase(), 250, layer.top + 18);
  }
  // chosen depth marker
  const chosen = DEPTH_LAYERS[g.depthIndex];
  ctx.strokeStyle = '#ffe98a'; ctx.lineWidth = 2.5;
  ctx.strokeRect(246, chosen.top + 2, VIEW.panelX - 250, chosen.bottom - chosen.top - 4);
  // kelp, rocks, bubbles, sand
  ctx.fillStyle = '#c9b183'; ctx.fillRect(0, 452, w, 28);
  ctx.fillStyle = 'rgba(90,110,110,0.8)';
  for (const [rx, rw] of [[330, 70], [560, 96], [800, 64]]) {
    ctx.beginPath(); ctx.ellipse(rx, 458, rw / 2, 17, 0, Math.PI, 0); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(46,150,90,0.85)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const kx = 300 + i * 78;
    ctx.beginPath(); ctx.moveTo(kx, 456);
    ctx.quadraticCurveTo(kx + Math.sin(t * 1.3 + i) * 13, 396, kx + Math.sin(t + i * 2) * 20, 348 - (i % 3) * 26);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(230,255,250,0.5)';
  for (let i = 0; i < 22; i++) {
    const bx = 280 + ((i * 137) % 640);
    const by = 452 - ((t * (14 + (i % 5) * 5) + i * 53) % 240);
    ctx.beginPath(); ctx.arc(bx, by, 2 + (i % 3), 0, 7); ctx.fill();
  }
  // the swimming school (species sit in the layer the tide puts them in)
  for (const f of g.school) {
    drawFishShape(ctx, f.species, f.x, f.y, f.len, f.dir, t, { phase: f.phase });
  }
  // surface sparkle + waves
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let x = 0; x <= VIEW.panelX; x += 16) {
    const y = waterline + Math.sin(x * 0.045 + t * 2.4) * 2.6;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  // pier + angler, returns rod tip
  const tip = drawPierAndAngler(ctx, g, t);
  g.rodTip = tip;
  // the line: to the bobber, the hook, or the fish on the end of it
  if (g.lineEnd) {
    const end = g.lineEnd;
    const sag = g.duel ? Math.max(0, 26 - g.duel.tension * 0.22) : 30;
    ctx.strokeStyle = g.duel && g.duel.tension > g.duel.snapLimit - 14 ? '#ff6b4a' : 'rgba(255,252,235,0.95)';
    ctx.lineWidth = g.duel ? 2.4 : 1.8;
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + end.x) / 2, Math.max(tip.y, end.y) + sag, end.x, end.y);
    ctx.stroke();
    if (g.phase === 'waiting' || g.phase === 'bite') {
      // bobber riding the surface, hook + bait below it
      ctx.fillStyle = '#e84a30';
      ctx.beginPath(); ctx.arc(end.x, waterline - 3 + Math.sin(t * 3) * 2, 8, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#fff6e0';
      ctx.beginPath(); ctx.arc(end.x, waterline - 3 + Math.sin(t * 3) * 2, 8, 0, Math.PI); ctx.fill();
      ctx.strokeStyle = 'rgba(255,252,235,0.8)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(end.x, waterline); ctx.lineTo(end.x, end.y); ctx.stroke();
      ctx.fillStyle = '#ffe98a';
      ctx.beginPath(); ctx.arc(end.x, end.y, 5, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.55)';
      ctx.beginPath(); ctx.ellipse(end.x, waterline + 4, 20 + Math.sin(t * 2.2) * 5, 4.5, 0, 0, 7); ctx.stroke();
    }
    if (g.hooked) {
      const hf = g.hooked;
      drawFishShape(ctx, hf.species, end.x + 26, end.y + 8, hf.len, -1, t,
        { thrash: true, phase: 1.7, tilt: Math.sin(t * 9) * 0.16 });
      // splash + strain bubbles around the hooked fish
      ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.ellipse(end.x + 26, Math.min(end.y + 26, 448), 30 + i * 17 + Math.sin(t * 7 + i) * 4, 6 + i * 2, 0, 0, 7);
        ctx.stroke();
      }
    }
  }
  // aim guide while choosing the cast
  if (g.phase === 'aim') {
    ctx.strokeStyle = 'rgba(255,233,138,0.85)'; ctx.lineWidth = 2; ctx.setLineDash([4, 7]);
    ctx.beginPath();
    const power = g.castPower;
    for (let i = 0; i <= 24; i++) {
      const f = i / 24;
      const x = tip.x + f * (180 + power * 4.4);
      const y = tip.y - Math.sin(f * Math.PI) * (60 + power * 0.9) + f * f * 150;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke(); ctx.setLineDash([]);
  }
}
