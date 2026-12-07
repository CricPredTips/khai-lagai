# khai-lagai

The maths of **khai** and **lagai** for cricket betting, in one small JavaScript file with no dependencies.

- **Lagai** = back a side to win. **Khai** = lay it, which means betting against it.
- Indian rates are quoted in paise per rupee. A lagai rate of 45 means a ₹100 bet wins ₹45, which is decimal odds of 1.45.
- A **green book** (book set) means you back first and then lay the same side at lower odds, so you end with the same result
  whichever side wins.

The same maths runs the free calculator at
[cricketprediction.com/tools/khai-lagai-calculator](https://cricketprediction.com/tools/khai-lagai-calculator).

## Use

```js
import { rateToOdds, lagai, khai, liability, greenBook, formatINR, paise } from "./src/index.js";

rateToOdds(45);              // 1.45
lagai(100, 45);              // { risk: 100, win: 45 }   back ₹100 at 45 paise
khai(100, 47);               // { risk: 47, win: 100 }   lay to win ₹100 at 47 paise
liability(1000, 1.5);        // 500                      laying ₹1,000 at 1.50 risks ₹500

const t = greenBook({ backOdds: 2.0, backStake: 1000, layOdds: 1.8, commissionPct: 5 });
paise(t.layStake);           // 1111.11  lay this much at 1.80
paise(t.ifBackedSideWins);   // 105.56   the same result either way, after 5% commission
formatINR(1234567.5);        // "₹12,34,567.50"
```

| Function | What it gives |
|---|---|
| `rateToOdds(rate)` / `oddsToRate(odds)` | Paise rate ↔ decimal odds |
| `lagai(stake, rate)` | What a back bet risks and wins |
| `khai(win, rate)` | What a lay bet risks to win a given amount |
| `liability(layStake, layOdds)` | `layStake × (layOdds − 1)` |
| `greenBook({ backOdds, backStake, layOdds, commissionPct })` | Lay stake = `backStake × backOdds / layOdds`, the liability and the result on each side. Commission comes off net winnings only, never off a loss. |
| `formatINR(amount)` | Rupees in lakh/crore grouping |
| `paise(x)` | Rounds to two decimals for display |

Every function throws a `RangeError` on impossible input, such as odds of 1 or less or a stake of 0.

## Explain a trade with Grok

`examples/grok-explain.mjs` works out a trade with this library, then asks Grok (xAI API) to explain it in four plain
sentences. The figures always come from the library, and the prompt tells Grok never to change or add a number.

```sh
XAI_API_KEY=... node examples/grok-explain.mjs 2.0 1000 1.8 5
```

## Test

```sh
npm test    # node --test, no install needed (Node 18+)
```

## Licence

MIT. Made by [CricketPrediction.com](https://cricketprediction.com).
