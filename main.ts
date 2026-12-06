// Ledger Keeper: a cautious trend bot for the BTC ledger bounty.
//
// One candle JSON per stdin line (ETH, SOL, RAY quoted in pBTC), one
// decision JSON per line back, in lockstep. The bot sits in BTC by
// default and steps into an asset only on a confirmed uptrend: fast
// average above slow average, positive 16-candle momentum, and price
// clear of the slow average by more than the round-trip fees. It steps
// back out on trend loss, a 4% fall from entry, or a 6% fall from the
// peak since entry. Score rewards keeping BTC and punishes drawdown,
// so most candles are holds.
//
// Deterministic: integer arithmetic on the candles alone. No clock,
// no randomness, no files, no network. Node 22, standard library only.

const FAST_SPAN = 8;
const SLOW_SPAN = 32;
const MOMENTUM_SPAN = 16;
const EDGE_PER_MILLE = 6; // entry needs price 0.6% over the slow average
const STOP_PER_CENT = 4; // exit 4% under entry
const TRAIL_PER_CENT = 6; // exit 6% under the peak since entry
const ENTRY_PCT = 40; // percent of BTC spent on a fresh entry

type Decision = { action: string; pct?: number };

class Tracker {
  closes: number[] = [];
  holding = false;
  entryPrice = 0;
  peakPrice = 0;

  note(price: number): void {
    this.closes.push(price);
    if (this.closes.length > 400) this.closes.splice(0, this.closes.length - 400);
    if (this.holding && price > this.peakPrice) this.peakPrice = price;
  }

  mean(span: number): number {
    if (this.closes.length < span) return -1;
    let total = 0;
    for (let i = this.closes.length - span; i < this.closes.length; i += 1) {
      total += this.closes[i];
    }
    return Math.floor(total / span);
  }

  rising(): boolean {
    const n = this.closes.length;
    if (n <= MOMENTUM_SPAN) return false;
    return this.closes[n - 1] > this.closes[n - 1 - MOMENTUM_SPAN];
  }
}

function decide(tracker: Tracker, price: number): Decision {
  tracker.note(price);
  const fast = tracker.mean(FAST_SPAN);
  const slow = tracker.mean(SLOW_SPAN);
  if (fast < 0 || slow <= 0) return { action: 'hold' };

  if (tracker.holding) {
    const stopLine = Math.floor((tracker.entryPrice * (100 - STOP_PER_CENT)) / 100);
    const trailLine = Math.floor((tracker.peakPrice * (100 - TRAIL_PER_CENT)) / 100);
    if (fast < slow || price <= stopLine || price <= trailLine) {
      tracker.holding = false;
      tracker.entryPrice = 0;
      tracker.peakPrice = 0;
      return { action: 'sell', pct: 100 };
    }
    return { action: 'hold' };
  }

  const edgeLine = Math.floor((slow * (1000 + EDGE_PER_MILLE)) / 1000);
  if (fast > slow && price >= edgeLine && tracker.rising()) {
    tracker.holding = true;
    tracker.entryPrice = price;
    tracker.peakPrice = price;
    return { action: 'buy', pct: ENTRY_PCT };
  }
  return { action: 'hold' };
}

async function* incomingLines(): AsyncGenerator<string> {
  let pending = Buffer.alloc(0);
  for await (const chunk of process.stdin as AsyncIterable<Buffer>) {
    pending = pending.length === 0 ? chunk : Buffer.concat([pending, chunk]);
    let cut = pending.indexOf(10);
    while (cut !== -1) {
      yield pending.subarray(0, cut).toString('utf8');
      pending = pending.subarray(cut + 1);
      cut = pending.indexOf(10);
    }
  }
  if (pending.length > 0) yield pending.toString('utf8');
}

const trackers = new Map<string, Tracker>();

for await (const line of incomingLines()) {
  let answer: Decision = { action: 'hold' };
  const trimmed = line.trim();
  if (trimmed.length > 0) {
    try {
      const candle = JSON.parse(trimmed) as { asset?: unknown; close?: unknown };
      const asset = typeof candle.asset === 'string' ? candle.asset : '';
      const price = typeof candle.close === 'string' ? Number(candle.close) : NaN;
      if (asset.length > 0 && Number.isFinite(price) && price > 0) {
        let tracker = trackers.get(asset);
        if (tracker === undefined) {
          tracker = new Tracker();
          trackers.set(asset, tracker);
        }
        answer = decide(tracker, Math.floor(price));
      }
    } catch {
      answer = { action: 'hold' };
    }
  }
  const text = JSON.stringify(answer) + '\n';
  if (!process.stdout.write(text)) {
    await new Promise<void>((done) => process.stdout.once('drain', done));
  }
}
