# Ledger Keeper — keep the most BTC

[![make.fun · u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4](https://make.fun/badge/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4.svg)](https://make.fun/bounty/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4?utm_source=github&utm_medium=readme&utm_campaign=u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4)
[![rank](https://make.fun/badge/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4/RenaLarsy/makefun-ledger-keeper/rank.svg)](https://make.fun/bounty/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4)
[![reward](https://make.fun/badge/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4/RenaLarsy/makefun-ledger-keeper/reward.svg)](https://make.fun/bounty/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4?utm_source=github&utm_medium=readme&utm_campaign=u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4)

A cautious trend bot for the make.fun bounty
[BTC Ledger: Trade 3 Assets, Keep the Most BTC](https://make.fun/bounty/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4).
Paper trading only: it answers candle lines with buy/sell/hold decisions
and never touches real funds.

## Strategy

Sit in BTC by default. Step into ETH, SOL or RAY (40% of BTC) only on a
confirmed uptrend: 8-candle average above the 32-candle average,
positive 16-candle momentum, and price at least 0.6% clear of the slow
average so the move can cover the 0.3%-a-side fees. Step back out
(sell 100%) on trend loss, a 4% fall from entry, or a 6% fall from the
peak since entry. Score is final BTC × (1 − worst drawdown), so the bot
trades rarely and protects the stack.

On the kit's dev window (288 steps) it finished at 1.036 BTC with a
3.05% worst drawdown: score 1,004,772,387,160 pBTC, above the 1 BTC
hold line.

## Run

The grader runs `node main.ts`. Locally:

```sh
node main.ts < candles.ndjson > decisions.ndjson
```

Deterministic integer arithmetic, no clock, no randomness, no network,
Node standard library only.

MIT licensed.
