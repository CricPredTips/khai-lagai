// khai-lagai: the maths of khai and lagai (lay and back) for cricket betting, with no dependencies.
//
// Lagai = back a side to win. Khai = lay it (bet against it). Indian rates are quoted in paise per rupee: a lagai rate of 45
// means a ₹100 bet wins ₹45, which is decimal odds of 1.45. The green-book maths is the same as on the calculator at
// https://cricketprediction.com/tools/khai-lagai-calculator.

/** @param {unknown} x @param {string} name */
function positive(x, name) {
  if (typeof x !== "number" || !Number.isFinite(x) || x <= 0) throw new RangeError(`${name} must be a positive number`);
  return x;
}

/** @param {unknown} x @param {string} name */
function odds(x, name) {
  if (typeof x !== "number" || !Number.isFinite(x) || x <= 1) throw new RangeError(`${name} must be decimal odds above 1`);
  return x;
}

/** Round to paise (two decimals) for display; the maths itself stays unrounded. @param {number} x */
export function paise(x) {
  return Math.round((x + Number.EPSILON) * 100) / 100;
}

/** A paise rate (45) as decimal odds (1.45). @param {number} rate */
export function rateToOdds(rate) {
  return 1 + positive(rate, "rate") / 100;
}

/** Decimal odds (1.45) as a paise rate (45). @param {number} decimalOdds */
export function oddsToRate(decimalOdds) {
  return (odds(decimalOdds, "odds") - 1) * 100;
}

/**
 * Lagai (back): you stake `stake` at `rate` paise and win stake × rate / 100 if your side wins.
 * @param {number} stake @param {number} rate
 * @returns {{ risk: number, win: number }}
 */
export function lagai(stake, rate) {
  positive(stake, "stake");
  return { risk: stake, win: (stake * positive(rate, "rate")) / 100 };
}

/**
 * Khai (lay): to win `win` against a side quoted at `rate` paise, you risk win × rate / 100 if that side wins.
 * @param {number} win @param {number} rate
 * @returns {{ risk: number, win: number }}
 */
export function khai(win, rate) {
  positive(win, "win");
  return { risk: (win * positive(rate, "rate")) / 100, win };
}

/** What a lay of `layStake` at `layOdds` puts at risk: layStake × (layOdds − 1). @param {number} layStake @param {number} layOdds */
export function liability(layStake, layOdds) {
  return positive(layStake, "layStake") * (odds(layOdds, "layOdds") - 1);
}

/**
 * Green book (book set): back first, then lay the same side at lower odds so the result is the same whichever side wins.
 * Lay stake = back stake × back odds / lay odds. Commission (a percentage) comes off net winnings only, never off a loss.
 * @param {{ backOdds: number, backStake: number, layOdds: number, commissionPct?: number }} trade
 * @returns {{ layStake: number, liability: number, ifBackedSideWins: number, ifBackedSideLoses: number, average: number }}
 */
export function greenBook({ backOdds, backStake, layOdds, commissionPct = 0 }) {
  odds(backOdds, "backOdds");
  positive(backStake, "backStake");
  odds(layOdds, "layOdds");
  if (typeof commissionPct !== "number" || !Number.isFinite(commissionPct) || commissionPct < 0 || commissionPct >= 100) {
    throw new RangeError("commissionPct must be a percentage from 0 up to 100");
  }
  const layStake = (backOdds * backStake) / layOdds;
  const risk = layStake * (layOdds - 1);
  const net = (gross) => (gross > 0 ? gross * (1 - commissionPct / 100) : gross);
  const ifBackedSideWins = net(backStake * (backOdds - 1) - risk);
  const ifBackedSideLoses = net(layStake - backStake);
  return { layStake, liability: risk, ifBackedSideWins, ifBackedSideLoses, average: (ifBackedSideWins + ifBackedSideLoses) / 2 };
}

/**
 * Rupees in Indian digit grouping: 1234567.5 -> "₹12,34,567.50". Whole rupees print without decimals.
 * @param {number} amount
 */
export function formatINR(amount) {
  if (typeof amount !== "number" || !Number.isFinite(amount)) throw new RangeError("amount must be a finite number");
  const sign = amount < 0 ? "-" : "";
  const [whole, frac] = Math.abs(paise(amount)).toFixed(2).split(".");
  const last3 = whole.slice(-3);
  const rest = whole.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ",");
  const grouped = rest ? `${rest},${last3}` : last3;
  return `${sign}₹${grouped}${frac === "00" ? "" : `.${frac}`}`;
}
