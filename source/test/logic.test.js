import test from "node:test";
import assert from "node:assert/strict";
import * as L from "../src/logic.js";

const base = () => {
  const s = L.defaultState();
  return { s, id: s.kids[0].id, kid: (x) => x.kids[0] };
};

test("award, spend and undo keep coins and lifetime total right", () => {
  let { s, id, kid } = base();
  s = L.award(id, L.DEEDS[2], 1)(s);
  s = L.redeem(id, { label: "Story", cost: 10, icon: "📕" }, 2)(s);
  assert.equal(kid(s).coins, 2);
  assert.equal(L.earnedOf(kid(s)), 12);
  assert.equal(kid(s).streak, 1);
  s = L.undo(id, 1)(s);
  assert.equal(L.earnedOf(kid(s)), 0);
});

test("a submission can only be approved once", () => {
  let { s, id, kid } = base();
  s = L.submitDeed(id, "Read a book", "📖", 10, 5)(s);
  s = L.approve(5, 10, 6)(s);
  s = L.approve(5, 10, 7)(s);
  assert.equal(kid(s).coins, 10);
});

test("a reward the kid cannot afford stays pending", () => {
  let { s, id } = base();
  s = L.requestReward(id, { id: "r1", label: "TV", cost: 15, icon: "📱" }, 8)(s);
  s = L.approveReward(8, 9)(s);
  assert.equal(s.submissions[0].status, "pending");
});

test("data saved by the old app (no earned field) still works", () => {
  const kid = { coins: 20, history: [{ coins: 30 }, { coins: -10 }, { coins: 50, undone: true }] };
  assert.equal(L.earnedOf(kid), 30);
});
