import test from "node:test";
import assert from "node:assert/strict";
import { calculateReputation } from "./reputation.js";

test("reputation is not assigned before completed orders", () => {
  assert.equal(calculateReputation(0, 0, 0), null);
});

test("reputation weights ratings at 60 percent and punctuality at 40 percent", () => {
  assert.equal(calculateReputation(4, 0.5, 2), 68);
});
