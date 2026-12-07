import test from "node:test";
import assert from "node:assert/strict";
import { rateToOdds, oddsToRate, lagai, khai, liability, greenBook, formatINR, paise } from "../src/index.js";

test("rates and decimal odds convert both ways", () => {
  assert.equal(rateToOdds(45), 1.45);
  assert.equal(paise(oddsToRate(1.45)), 45);
  assert.equal(rateToOdds(100), 2);
  assert.throws(() => rateToOdds(0), RangeError);
  assert.throws(() => oddsToRate(1), RangeError);
});

test("lagai: ₹100 at 45 paise wins ₹45", () => {
  assert.deepEqual(lagai(100, 45), { risk: 100, win: 45 });
});

test("khai: to win ₹100 against a side at 47 paise you risk ₹47", () => {
  assert.deepEqual(khai(100, 47), { risk: 47, win: 100 });
});

test("liability: laying ₹1,000 at 1.50 risks ₹500", () => {
  assert.equal(liability(1000, 1.5), 500);
  assert.throws(() => liability(1000, 1), RangeError);
});

test("green book: back ₹1,000 at 2.00, lay at 1.80, no commission", () => {
  const r = greenBook({ backOdds: 2.0, backStake: 1000, layOdds: 1.8 });
  assert.equal(paise(r.layStake), 1111.11);
  assert.equal(paise(r.liability), 888.89);
  assert.equal(paise(r.ifBackedSideWins), 111.11);
  assert.equal(paise(r.ifBackedSideLoses), 111.11);
  assert.equal(paise(r.average), 111.11);
});

test("commission comes off winnings only, never off a loss", () => {
  const win = greenBook({ backOdds: 2.0, backStake: 1000, layOdds: 1.8, commissionPct: 5 });
  assert.equal(paise(win.ifBackedSideWins), 105.56);
  assert.equal(paise(win.ifBackedSideLoses), 105.56);
  // laying at HIGHER odds than you backed = a loss cut: the loss is not reduced by commission
  const cut = greenBook({ backOdds: 1.8, backStake: 1000, layOdds: 2.0, commissionPct: 5 });
  assert.equal(paise(cut.ifBackedSideWins), -100);
  assert.equal(paise(cut.ifBackedSideLoses), -100);
});

test("green book refuses bad input", () => {
  assert.throws(() => greenBook({ backOdds: 1, backStake: 100, layOdds: 1.5 }), RangeError);
  assert.throws(() => greenBook({ backOdds: 2, backStake: 0, layOdds: 1.5 }), RangeError);
  assert.throws(() => greenBook({ backOdds: 2, backStake: 100, layOdds: 1.5, commissionPct: 100 }), RangeError);
});

test("formatINR groups digits the Indian way", () => {
  assert.equal(formatINR(1234567.5), "₹12,34,567.50");
  assert.equal(formatINR(100000), "₹1,00,000");
  assert.equal(formatINR(999), "₹999");
  assert.equal(formatINR(-1500.25), "-₹1,500.25");
  assert.equal(formatINR(0), "₹0");
});
