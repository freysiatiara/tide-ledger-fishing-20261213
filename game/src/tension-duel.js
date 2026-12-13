// Tideledger Cove — the tension duel: reeling is a fight, not a progress bar.
// Hold to reel and tension climbs; the fish surges in its species' named pattern.
// Keep tension inside the green band to gain line and drain stamina. Red-line it
// and the line snaps; let it go slack and the hook shakes free.

export const SURGE_PATTERNS = {
  flutter: { label: 'Flutter', describe: 'quick nervous tugs', wave: (t) => 0.45 + 0.4 * Math.abs(Math.sin(t * 5.2)) },
  zigzag: { label: 'Zigzag', describe: 'side-to-side dashes', wave: (t) => 0.5 + 0.5 * Math.sin(t * 2.6) * Math.sign(Math.sin(t * 1.3)) },
  bulldog: { label: 'Bulldog', describe: 'steady stubborn pull', wave: (t) => 0.72 + 0.18 * Math.sin(t * 1.1) },
  corkscrew: { label: 'Corkscrew', describe: 'spiralling runs', wave: (t) => 0.5 + 0.5 * Math.sin(t * 3.4 + Math.sin(t * 1.7)) },
  'glide-surge': { label: 'Glide-Surge', describe: 'calm, then a wing-beat surge', wave: (t) => (Math.sin(t * 0.9) > 0.55 ? 1 : 0.3) },
  'lunge-rest': { label: 'Lunge-Rest', describe: 'violent lunges, then rest', wave: (t) => (Math.sin(t * 1.5) > 0.35 ? 1.05 : 0.18) },
};

export class TensionDuel {
  constructor(species, cm, shop) {
    this.species = species;
    this.cm = cm;
    this.pattern = SURGE_PATTERNS[species.surge];
    this.distance = 100; // metres of line out, 0 = landed
    this.tension = 38;
    this.stamina = 100;
    this.snapLimit = shop.snapLimit;
    this.greenHalf = shop.greenBandWidth / 2;
    this.reelSpeed = shop.reelSpeed;
    this.time = 0;
    this.redTime = 0;
    this.slackTime = 0;
    this.outcome = null; // 'landed' | 'snapped' | 'escaped'
    this.surgeNow = 0;
  }
  get greenLow() { return 52 - this.greenHalf; }
  get greenHigh() { return 52 + this.greenHalf; }
  get inGreen() { return this.tension >= this.greenLow && this.tension <= this.greenHigh; }
  get isSurging() { return this.surgeNow > 0.78; }

  // holding: player is holding reel. dt in seconds.
  update(dt, holding) {
    if (this.outcome) return this.outcome;
    this.time += dt;
    const tired = 1 - (100 - this.stamina) / 220; // a tired fish surges softer
    this.surgeNow = Math.max(0, this.pattern.wave(this.time)) * this.species.strength * tired;

    if (holding) {
      this.tension += dt * (26 + this.surgeNow * 46);
      const gain = this.inGreen ? 13 : this.tension < this.greenLow ? 7 : 3.5;
      this.distance -= dt * gain * this.reelSpeed * (this.stamina < 25 ? 1.5 : 1);
    } else {
      this.tension -= dt * 34;
      this.distance += dt * this.surgeNow * 4.5; // it takes line back on a surge
    }
    this.tension = Math.max(0, Math.min(this.snapLimit + 30, this.tension));
    this.distance = Math.max(0, Math.min(112, this.distance));

    if (this.inGreen) this.stamina -= dt * (7 + this.surgeNow * 6);
    else if (holding) this.stamina -= dt * 2.5;
    this.stamina = Math.max(0, this.stamina);

    if (this.tension >= this.snapLimit) this.redTime += dt; else this.redTime = Math.max(0, this.redTime - dt * 2);
    if (this.tension <= 4 && this.distance > 12) this.slackTime += dt; else this.slackTime = 0;

    if (this.distance <= 0 || (this.stamina <= 0 && this.distance < 26)) this.outcome = 'landed';
    else if (this.redTime > 0.55) this.outcome = 'snapped';
    else if (this.slackTime > 1.6) this.outcome = 'escaped';
    return this.outcome;
  }
  statusLine() {
    if (this.outcome === 'landed') return 'LANDED!';
    if (this.outcome === 'snapped') return 'LINE SNAPPED!';
    if (this.outcome === 'escaped') return 'IT SHOOK FREE!';
    if (this.tension >= this.snapLimit - 12) return 'RED LINE — RELEASE!';
    if (this.isSurging) return this.pattern.label + ' surge — ease off!';
    if (this.inGreen) return 'In the green — keep reeling!';
    if (this.tension < this.greenLow) return 'Too slack — reel!';
    return 'Steady… watch the surge';
  }
}
