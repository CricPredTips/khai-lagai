// Explain a khai-lagai trade in plain words with Grok (xAI API).
//
// The numbers come from this library, never from the model: Grok only turns them into a short explanation, and the prompt tells
// it not to change or add any figure.
//
//   XAI_API_KEY=... node examples/grok-explain.mjs 2.0 1000 1.8 5
//   (back odds, back stake in rupees, lay odds, commission %)
//
// API: POST https://api.x.ai/v1/responses (docs.grok.com, "Text"). Set XAI_MODEL to use another Grok model.
import { greenBook, formatINR, oddsToRate, paise } from "../src/index.js";

const [backOdds, backStake, layOdds, commissionPct = "0"] = process.argv.slice(2).map(Number);
if (![backOdds, backStake, layOdds].every(Number.isFinite)) {
  console.error("usage: node examples/grok-explain.mjs <back odds> <back stake> <lay odds> [commission %]");
  process.exit(64);
}
const key = process.env.XAI_API_KEY;
if (!key) {
  console.error("set XAI_API_KEY (console.x.ai)");
  process.exit(64);
}

const t = greenBook({ backOdds, backStake, layOdds, commissionPct });
const facts = [
  `Backed: ${formatINR(backStake)} at ${backOdds} (lagai rate ${paise(oddsToRate(backOdds))} paise)`,
  `Laid: ${formatINR(paise(t.layStake))} at ${layOdds} (khai rate ${paise(oddsToRate(layOdds))} paise)`,
  `Liability on the lay: ${formatINR(paise(t.liability))}`,
  `Result if the backed side wins: ${formatINR(paise(t.ifBackedSideWins))}`,
  `Result if the backed side loses: ${formatINR(paise(t.ifBackedSideLoses))}`,
  `Commission: ${commissionPct}% of net winnings`,
];
console.log(facts.join("\n"));

const res = await fetch("https://api.x.ai/v1/responses", {
  method: "POST",
  headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
  body: JSON.stringify({
    model: process.env.XAI_MODEL || "grok-4.7",
    input: [
      {
        role: "system",
        content:
          "You explain cricket betting trades to a beginner in India, in four short sentences of plain English. Use only the figures " +
          "given; never change, round or add a number. Say whether this is a green book (the same result either way) or a loss cut.",
      },
      { role: "user", content: facts.join("\n") },
    ],
  }),
});
if (!res.ok) {
  console.error(`xAI API ${res.status}: ${(await res.text()).slice(0, 300)}`);
  process.exit(1);
}
const body = await res.json();
const text = (body.output ?? [])
  .filter((item) => item.type === "message")
  .flatMap((item) => item.content ?? [])
  .filter((c) => c.type === "output_text")
  .map((c) => c.text)
  .join("\n");
console.log("\n" + (text || JSON.stringify(body).slice(0, 500)));
