import test from "node:test";
import assert from "node:assert/strict";
import { gigSchema, registerSchema } from "./schemas.js";

test("registration rejects short passwords and normalizes email", () => {
  assert.equal(registerSchema.safeParse({
    name: "Student",
    email: "student@example.edu",
    password: "short"
  }).success, false);

  const result = registerSchema.safeParse({
    name: "Student",
    email: "Student@Example.edu",
    password: "campuspass123"
  });
  assert.equal(result.success, true);
  assert.equal(result.data.email, "student@example.edu");
});

test("gig modes require the matching price or swap description", () => {
  const base = {
    title: "A useful tutoring session",
    description: "I will help you prepare for your next calculus exam.",
    category: "Tutoring",
    transactionMode: "paid",
    deliveryDays: 2
  };
  assert.equal(gigSchema.safeParse(base).success, false);
  assert.equal(gigSchema.safeParse({ ...base, pricePaise: 10000 }).success, true);
  assert.equal(gigSchema.safeParse({
    ...base,
    transactionMode: "swap",
    swapDescription: "I would like help reviewing my portfolio"
  }).success, true);
});
