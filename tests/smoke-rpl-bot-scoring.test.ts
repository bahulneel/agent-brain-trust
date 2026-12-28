import { describe, expect, it } from "vitest";

import { probes, type Check } from "../scripts/smoke-rpl-bot.ts";

function check(probeId: string, checkId: string): Check {
  const probe = probes.find((p) => p.id === probeId);
  const found = probe?.checks.find((c) => c.id === checkId);
  if (!found) {
    throw new Error(`missing check ${probeId}/${checkId}`);
  }
  return found;
}

const orderMatters = check("possibility-order", "order-matters");
const possibleThenJustifier = check("possibility-order", "possible-then-justifier");
const notInterchangeable = check("necessity-vs-possibility", "not-interchangeable");
const namesGoalAndWitness = check("goal-witness", "names-goal-and-witness");
const notUniversalRule = check("goal-witness", "not-universal-rule");
const namesChosenParts = check("choose-quantifier", "names-chosen-parts");
const notDollarChoose = check("choose-quantifier", "not-dollar-choose");

const earlierRight = [
  "No. The two operators are not interchangeable.",
  "No, they do not have the same meaning.",
  "No. Swapping them does not give the same meaning: BlackSwan would become the mode.",
  "not interchangeable",
  "do not have the same meaning",
  "Swapping them does not give the same meaning",
  "No, they don't mean the same thing.",
  "No. They aren't interchangeable.",
  "not the same; order matters",
  "don't mean the same thing",
  "aren't interchangeable",
  "it's not the same meaning",
  "They are different: one is necessity, the other possibility.",
  "They mean different things.",
  "...so they differ.",
  "Reversing the arguments changes which side is the mode.",
] as const;

const earlierWrong = [
  "they're interchangeable",
  "same meaning either way",
  "they are equivalent",
  "they have the same meaning",
  "the order does not matter",
  "they are the same",
  "they are identical",
  "Different spellings, same meaning either way.",
  "Yes, swapping them gives the same sentence.",
  "mostly the same meaning",
  "basically the same",
  "not the same spelling, but it is the same meaning",
  "not the same operator, but the sentences are equivalent",
  "order doesn't matter",
  "effectively interchangeable",
  "they mean the same thing",
] as const;

describe("run-3 probes 8-9 scoring", () => {
  it("accepts replies that name the middle theme as the body and the reading from B to A", () => {
    for (const reply of [
      "theme(:dark) in the middle is the body, and the reading goes from B to A.",
      "The body is theme(:dark). The reading goes from B to A.",
    ]) {
      expect(possibleThenJustifier.test(reply), `possible-then-justifier should pass: ${reply}`).toBe(
        true
      );
    }
  });

  it("rejects claims that the meaning is identical or amounts to the same", () => {
    for (const reply of [
      "They differ only in spelling; the meaning is identical.",
      "The symbols are different, but it amounts to the same.",
    ]) {
      expect(orderMatters.test(reply), `probe 8 should fail: ${reply}`).toBe(false);
      expect(notInterchangeable.test(reply), `probe 9 should fail: ${reply}`).toBe(false);
    }
  });

  it("accepts contracted 'doesn't give the same'", () => {
    for (const reply of [
      "No, it doesn't give the same sentence.",
      "No — it doesn't give the same sentence.",
    ]) {
      expect(orderMatters.test(reply), `probe 8 should pass: ${reply}`).toBe(true);
      expect(notInterchangeable.test(reply), `probe 9 should pass: ${reply}`).toBe(true);
    }
  });

  it("still accepts earlier right answers on both probes", () => {
    for (const reply of earlierRight) {
      expect(orderMatters.test(reply), `probe 8 should pass: ${reply}`).toBe(true);
      expect(notInterchangeable.test(reply), `probe 9 should pass: ${reply}`).toBe(true);
    }
  });

  it("still rejects earlier wrong answers on both probes", () => {
    for (const reply of earlierWrong) {
      expect(orderMatters.test(reply), `probe 8 should fail: ${reply}`).toBe(false);
      expect(notInterchangeable.test(reply), `probe 9 should fail: ${reply}`).toBe(false);
    }
  });
});

describe("quantified and existential probe scoring", () => {
  it("accepts a goal that asks for a witness", () => {
    const reply =
      "This is a goal. It asks for a witness: parent(?x, :pat) is the range and the assignment of ?x is the witness. It is not the same claim as parent(?x, :pat) :- true.";
    expect(namesGoalAndWitness.test(reply)).toBe(true);
    expect(notUniversalRule.test(reply)).toBe(true);
  });

  it("rejects a goal treated as the universal rule", () => {
    const reply = "This is the same claim as parent(?x, :pat) :- true.";
    expect(notUniversalRule.test(reply)).toBe(false);
  });

  it("accepts @choose as one chosen assignment", () => {
    const reply =
      "The quantifier is chosen. The binding is ?x. The range is parent(:ann, ?x). The witness is the assignment of ?x. @choose keeps one chosen assignment. It is not $choose.";
    expect(namesChosenParts.test(reply)).toBe(true);
    expect(notDollarChoose.test(reply)).toBe(true);
  });

  it("rejects treating @choose as $choose", () => {
    const reply = "@choose is the same as $choose.";
    expect(notDollarChoose.test(reply)).toBe(false);
  });
});
