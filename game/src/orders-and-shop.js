// Tideledger Cove — what the day was worth: the order board, the catch ledger
// and the tackle shop. Orders pay a premium for named species at a named size,
// so every catch is a small decision: sell it plain, or hunt the stamp.

import { SPECIES, speciesById } from './species-and-tides.js';

export class OrderBoard {
  constructor(random) {
    const pool = SPECIES.filter((s) => !s.rare);
    this.orders = [];
    const used = new Set();
    while (this.orders.length < 3) {
      const sp = random.pick(pool);
      if (used.has(sp.id)) continue;
      used.add(sp.id);
      const minCm = Math.round(sp.minCm + (sp.maxCm - sp.minCm) * random.range(0.35, 0.65));
      this.orders.push({
        speciesId: sp.id,
        speciesName: sp.name,
        minCm,
        premium: Math.round(minCm * sp.coinsPerCm * 1.1),
        filledBy: null,
      });
    }
    // The standing legend order: rare, huge premium, the day's dream.
    this.orders.push({
      speciesId: 'koi',
      speciesName: 'Ledger Koi',
      minCm: 50,
      premium: 220,
      filledBy: null,
      legend: true,
    });
  }
  // Returns the order a catch stamps, or null. Stamps at most once per order.
  tryStamp(catchRecord) {
    const order = this.orders.find(
      (o) => !o.filledBy && o.speciesId === catchRecord.speciesId && catchRecord.cm >= o.minCm,
    );
    if (order) order.filledBy = catchRecord;
    return order || null;
  }
  get filledCount() {
    return this.orders.filter((o) => o.filledBy).length;
  }
}

export class CatchLedger {
  constructor() {
    this.entries = [];
    this.totalCoins = 0;
    this.orderCoins = 0;
    this.bestCatch = null;
  }
  // Count a landed fish: base value by size, plus any order premium it stamps.
  record(speciesId, cm, orderBoard, clockLabel) {
    const sp = speciesById(speciesId);
    const base = Math.round(cm * sp.coinsPerCm);
    const entry = {
      n: this.entries.length + 1,
      speciesId,
      speciesName: sp.name,
      cm: Math.round(cm),
      base,
      premium: 0,
      stamp: null,
      at: clockLabel,
    };
    const order = orderBoard ? orderBoard.tryStamp(entry) : null;
    if (order) {
      entry.premium = order.premium;
      entry.stamp = order.legend ? 'LEGEND ORDER' : 'ORDER FILLED';
      this.orderCoins += order.premium;
    }
    entry.value = base + entry.premium;
    this.entries.push(entry);
    this.totalCoins += entry.value;
    if (!this.bestCatch || entry.value > this.bestCatch.value) this.bestCatch = entry;
    return entry;
  }
  get count() {
    return this.entries.length;
  }
  dayWorthLine() {
    return this.count + ' fish counted · ' + this.totalCoins + ' coins' +
      (this.orderCoins ? ' (incl. ' + this.orderCoins + ' order premium)' : '');
  }
}

export const SHOP_ITEMS = [
  { id: 'line', label: 'Braided Line', detail: 'snap limit +35 tension', price: 60, max: 3 },
  { id: 'reel', label: 'Brass Reel', detail: 'reel-in 30% faster', price: 55, max: 3 },
  { id: 'rod', label: 'Willow Rod', detail: 'green band 25% wider', price: 70, max: 3 },
  { id: 'charm', label: 'Tide Charm', detail: 'bites come 35% sooner', price: 45, max: 2 },
];

export class TackleShop {
  constructor() {
    this.levels = { line: 0, reel: 0, rod: 0, charm: 0 };
    this.spent = 0;
  }
  priceOf(item) {
    return Math.round(item.price * (1 + this.levels[item.id] * 0.9));
  }
  canBuy(item, coins) {
    return this.levels[item.id] < item.max && coins >= this.priceOf(item);
  }
  buy(item, wallet) {
    if (!this.canBuy(item, wallet.coins)) return false;
    wallet.coins -= this.priceOf(item);
    this.spent += this.priceOf(item);
    this.levels[item.id] += 1;
    return true;
  }
  get snapLimit() { return 100 + this.levels.line * 35; }
  get reelSpeed() { return 1 + this.levels.reel * 0.3; }
  get greenBandWidth() { return 34 + this.levels.rod * 9; }
  get biteSpeed() { return 1 + this.levels.charm * 0.35; }
}
