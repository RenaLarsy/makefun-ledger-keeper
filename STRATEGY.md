# Ledger Keeper strategy note

## Goal

Keep the most BTC. The score is final equity in pBTC multiplied by
(1 − worst drawdown), so a bot that trades often and swings hard can
lose to a quiet bot even with a higher final balance. Every trade also
pays 0.3%, so small edges are eaten by fees.

## Rules

- Default state: hold BTC. Most candles get a hold.
- Entry (buy 40% of BTC), per asset independently, only when all hold:
  - 8-candle average above the 32-candle average (uptrend),
  - close above the close 16 candles ago (momentum),
  - price at least 0.6% above the slow average (clear of fees).
- Exit (sell 100% of that asset) when any holds:
  - fast average falls below the slow average (trend lost),
  - price falls 4% below entry (stop),
  - price falls 6% below the highest close since entry (trailing stop).
- One position per asset at a time; no leverage, no shorts, no
  averaging down.

## Why these numbers

15-minute candles make 32 candles about 8 hours: long enough to skip
noise, short enough to catch a day move. The 0.6% entry edge is twice
the one-side fee, so a flat exit after entry roughly breaks even
before slippage. The 4%/6% exits cap the drawdown term that
multiplies the whole score.

## Dev-window result

Kit dev dataset (288 steps, ETH/SOL/RAY vs BTC): 14 filled trades,
final 1.036 BTC, worst drawdown 3.05%, score 1,004,772,387,160 pBTC —
above the 1 BTC hold line, with the trades bar met. Two executions
reproduce byte for byte.

## Risks

- A fast V-shaped reversal can stop the bot out near the bottom.
- A slow bleed under the slow average keeps the bot in BTC (intended).
- The final window is a different 3 days; parameters were not tuned
  per-asset, to avoid overfitting the dev window.
