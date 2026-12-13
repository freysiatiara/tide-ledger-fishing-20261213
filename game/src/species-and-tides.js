// Tideledger Cove — the living water: species, baits, depth layers and the tide clock.
// The tide is the game's clock and its ecology at once: as the moon swings, whole
// species rise or sink between depth layers, so where you drop the hook at dawn is
// not where the money swims at dusk.

export const DEPTH_LAYERS = [
  { id: 'surface', label: 'Sunlit Surface', top: 196, bottom: 262, tint: 'rgba(120,220,210,0.10)' },
  { id: 'midwater', label: 'Kelp Midwater', top: 262, bottom: 356, tint: 'rgba(40,140,160,0.12)' },
  { id: 'deep', label: 'Lantern Deep', top: 356, bottom: 452, tint: 'rgba(10,40,90,0.20)' },
];

export const BAITS = [
  { id: 'crumb', label: '1 · Harbor Crumb', cost: 0, lure: { surface: 1.5, midwater: 0.8, deep: 0.4 }, note: 'surface shoals love it' },
  { id: 'shrimp', label: '2 · Brine Shrimp', cost: 4, lure: { surface: 0.8, midwater: 1.6, deep: 0.9 }, note: 'kelp hunters strike' },
  { id: 'glow', label: '3 · Glow Moth', cost: 9, lure: { surface: 0.4, midwater: 0.9, deep: 1.8 }, note: 'deep lanterns rise' },
];

// surge: the named pattern a hooked fish fights with in the tension duel.
// home: the layer it prefers at slack tide; tideShift: layers it moves at high tide.
export const SPECIES = [
  { id: 'sardine', name: 'Copper Sardine', home: 'surface', tideShift: 0, minCm: 14, maxCm: 24, coinsPerCm: 0.55, strength: 0.35, surge: 'flutter', body: '#e8a24a', belly: '#ffe3ae', fin: '#b96a1e', pattern: 'stripe' },
  { id: 'mackerel', name: 'Velvet Mackerel', home: 'surface', tideShift: 1, minCm: 26, maxCm: 44, coinsPerCm: 0.8, strength: 0.55, surge: 'zigzag', body: '#3f7fbf', belly: '#cfe8ff', fin: '#274e7d', pattern: 'bars' },
  { id: 'perch', name: 'Ember Perch', home: 'midwater', tideShift: -1, minCm: 22, maxCm: 40, coinsPerCm: 0.95, strength: 0.6, surge: 'bulldog', body: '#d95f43', belly: '#ffd9b0', fin: '#8f3120', pattern: 'bars' },
  { id: 'kelpling', name: 'Kelp Dragonet', home: 'midwater', tideShift: 0, minCm: 30, maxCm: 55, coinsPerCm: 1.25, strength: 0.75, surge: 'corkscrew', body: '#4da65a', belly: '#d8f3c0', fin: '#2c6e3a', pattern: 'spots' },
  { id: 'ray', name: 'Moonveil Ray', home: 'midwater', tideShift: 1, minCm: 48, maxCm: 85, coinsPerCm: 1.5, strength: 0.95, surge: 'glide-surge', body: '#7a6fd0', belly: '#e4defc', fin: '#4b3f96', pattern: 'moons', flat: true },
  { id: 'angler', name: 'Lantern Angler', home: 'deep', tideShift: -1, minCm: 34, maxCm: 62, coinsPerCm: 1.9, strength: 0.9, surge: 'lunge-rest', body: '#37506e', belly: '#9db8cc', fin: '#1d2f45', pattern: 'glowdots', lantern: true },
  { id: 'eel', name: 'Ribbon Eel', home: 'deep', tideShift: 0, minCm: 60, maxCm: 110, coinsPerCm: 1.7, strength: 1.05, surge: 'corkscrew', body: '#c94f7c', belly: '#ffd3e2', fin: '#8a2a50', pattern: 'ribbon', eel: true },
  { id: 'koi', name: 'Ledger Koi', home: 'deep', tideShift: -2, minCm: 40, maxCm: 70, coinsPerCm: 3.4, strength: 1.15, surge: 'zigzag', body: '#f4f0e6', belly: '#ffffff', fin: '#d94f30', pattern: 'koi', rare: true },
];

export function speciesById(id) {
  return SPECIES.find((s) => s.id === id) || SPECIES[0];
}

export function layerIndex(id) {
  return DEPTH_LAYERS.findIndex((l) => l.id === id);
}

// One fishing day, 06:00 to 19:00. The tide height follows the moon; species
// drift between layers with it, which the HUD tide clock makes readable.
export class TideClock {
  constructor() {
    this.hour = 6.2; // decimal hour of day
    this.dayLengthHours = 13;
  }
  advance(hours) {
    this.hour = Math.min(19, this.hour + hours);
  }
  get dayFraction() {
    return (this.hour - 6) / this.dayLengthHours;
  }
  get isDayOver() {
    return this.hour >= 19;
  }
  // -1 low tide .. +1 high tide, two swings across the day.
  get tideHeight() {
    return Math.sin(this.dayFraction * Math.PI * 2 - Math.PI / 2);
  }
  get tideLabel() {
    const h = this.tideHeight;
    const rising = Math.cos(this.dayFraction * Math.PI * 2 - Math.PI / 2) > 0;
    if (h > 0.72) return 'HIGH TIDE';
    if (h < -0.72) return 'LOW TIDE';
    return rising ? 'Flood tide rising' : 'Ebb tide falling';
  }
  clockLabel() {
    const hh = Math.floor(this.hour);
    const mm = Math.floor((this.hour - hh) * 60);
    return String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0');
  }
  // Which layer a species is hunting in right now.
  layerOf(species) {
    const shift = Math.round(species.tideShift * Math.max(0, this.tideHeight));
    const idx = Math.max(0, Math.min(2, layerIndex(species.home) + shift));
    return DEPTH_LAYERS[idx].id;
  }
  // Sun arc position for the sky: dawn left, noon high, dusk right.
  sunPosition(width, horizonY) {
    const f = this.dayFraction;
    return { x: 90 + f * (width - 420), y: horizonY - 26 - Math.sin(f * Math.PI) * 96 };
  }
}

// Deterministic seeded randomness so demo scenes and replays are stable.
export class SeededRandom {
  constructor(seed) {
    this.state = (seed >>> 0) || 1;
  }
  next() {
    this.state = (this.state * 1664525 + 1013904223) >>> 0;
    return this.state / 4294967296;
  }
  range(lo, hi) {
    return lo + this.next() * (hi - lo);
  }
  pick(list) {
    return list[Math.floor(this.next() * list.length)];
  }
}
