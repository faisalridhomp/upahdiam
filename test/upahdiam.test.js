import { test } from "node:test";
import assert from "node:assert/strict";
import { planBatch, batchToCsv, batchToJson, toCents } from "../src/planner.js";
import { createReceipt, verifyReceipt, encodeReceiptLink, decodeReceiptLink } from "../src/receipt.js";
import { merkleRoot, merkleProof, verifyMerkleProof } from "../src/merkle.js";
import { LEAKAGE_STEPS } from "../src/leakage.js";
import { sendShielded } from "../src/sdk.js";

// Stub validator for planner unit tests. The real check is the SDK's
// isValidPayAddress, injected by the app; here "ADDR-" prefix stands in.
const stubValid = (a) => a.startsWith("ADDR-") && a.length > 10;

const goodRows = [
  { alias: "Picker-01", payAddress: "ADDR-aaaaaaaaaaaa", amountUsdt: 62.5 },
  { alias: "Picker-02", payAddress: "ADDR-bbbbbbbbbbbb", amountUsdt: 58 },
  { alias: "Foreman-01", payAddress: "ADDR-cccccccccccc", amountUsdt: 110 },
];

test("planner: valid batch totals in integer cents", () => {
  const plan = planBatch(goodRows, stubValid);
  assert.equal(plan.ok, true);
  assert.equal(plan.workerCount, 3);
  assert.equal(plan.totalCents, 23050);
  assert.equal(plan.totalUsdt, "230.50");
});

test("planner: duplicate Pay Address is rejected", () => {
  const rows = [goodRows[0], { ...goodRows[1], payAddress: goodRows[0].payAddress }];
  const plan = planBatch(rows, stubValid);
  assert.equal(plan.ok, false);
  assert.match(plan.errors.join(" "), /duplicate Pay Address/);
});

test("planner: invalid Pay Address is rejected", () => {
  const plan = planBatch([{ alias: "X-01", payAddress: "not-an-address", amountUsdt: 10 }], stubValid);
  assert.equal(plan.ok, false);
  assert.match(plan.errors.join(" "), /failed SDK validation/);
});

test("planner: duplicate alias, empty alias, bad amounts rejected", () => {
  assert.equal(planBatch([goodRows[0], { ...goodRows[1], alias: "picker-01" }], stubValid).ok, false);
  assert.equal(planBatch([{ alias: " ", payAddress: "ADDR-aaaaaaaaaaaa", amountUsdt: 10 }], stubValid).ok, false);
  assert.equal(planBatch([{ alias: "A", payAddress: "ADDR-aaaaaaaaaaaa", amountUsdt: 0 }], stubValid).ok, false);
  assert.equal(planBatch([{ alias: "A", payAddress: "ADDR-aaaaaaaaaaaa", amountUsdt: -5 }], stubValid).ok, false);
  assert.equal(planBatch([{ alias: "A", payAddress: "ADDR-aaaaaaaaaaaa", amountUsdt: 10.999 }], stubValid).ok, false);
  assert.equal(planBatch([], stubValid).ok, false);
});

test("planner: exports carry total and rows", () => {
  const plan = planBatch(goodRows, stubValid);
  const csv = batchToCsv(plan, "2026-12 week 3");
  assert.match(csv, /Picker-01,ADDR-aaaaaaaaaaaa,62\.50/);
  assert.match(csv, /TOTAL,,230\.50/);
  const json = JSON.parse(batchToJson(plan, "2026-12 week 3"));
  assert.equal(json.totalUsdt, "230.50");
  assert.equal(json.rows.length, 3);
});

test("toCents rejects >2 decimals and non-numbers", () => {
  assert.equal(toCents(1.005), null);
  assert.equal(toCents("10"), null);
  assert.equal(toCents(0.1 + 0.2), 30);
});

test("receipt: opening verifies, tampering fails, salts differ", async () => {
  const a = await createReceipt({ alias: "Picker-01", amountCents: 6250, period: "2026-12 week 3" });
  const b = await createReceipt({ alias: "Picker-01", amountCents: 6250, period: "2026-12 week 3" });
  assert.match(a.commitment, /^[0-9a-f]{64}$/);
  assert.notEqual(a.commitment, b.commitment); // random salt
  assert.equal(await verifyReceipt(a.commitment, a.opening), true);
  assert.equal(await verifyReceipt(a.commitment, { ...a.opening, amountCents: 99900 }), false);
  assert.equal(await verifyReceipt(a.commitment, { ...a.opening, alias: "Picker-02" }), false);
  assert.equal(await verifyReceipt(a.commitment, b.opening), false);
  assert.equal(await verifyReceipt("", a.opening), false);
});

test("leakage checker covers deposit, shield, send, unshield, receipt", () => {
  assert.equal(LEAKAGE_STEPS.length, 5);
  const text = LEAKAGE_STEPS.map((s) => s.step).join(" ");
  for (const k of ["Deposit", "Shield", "Send", "Unshield", "Receipt"]) assert.match(text, new RegExp(k));
  for (const s of LEAKAGE_STEPS) {
    assert.ok(s.publicSees.length > 20 && s.staysHidden.length > 20 && s.risk.length > 20);
  }
});

test("sendShielded is honest: blocked, needs Heliax credentials, no fake hash", async () => {
  const plan = planBatch(goodRows, stubValid);
  const res = await sendShielded(plan, "2026-12 week 3");
  assert.equal(res.status, "blocked");
  assert.equal(res.reason, "butuh kredensial Heliax");
  assert.equal(res.batchSummary.totalUsdt, "230.50");
  assert.ok(!("txHash" in res) && !("hash" in res));
  assert.match(res.wiring.join(" "), /Mint/);
  assert.match(res.wiring.join(" "), /Transfer/);
  assert.match(res.wiring.join(" "), /Burn/);
});

test("merkle: root + inclusion proofs verify for every worker, tampering fails", async () => {
  const receipts = [];
  for (const alias of ["Picker-01", "Picker-02", "Picker-03", "Sorter-01", "Driver-01", "Foreman-01"]) {
    receipts.push(await createReceipt({ alias, amountCents: 5000, period: "2026-12 week 3" }));
  }
  const commitments = receipts.map((r) => r.commitment);
  const root = await merkleRoot(commitments);
  assert.match(root, /^[0-9a-f]{64}$/);
  for (let i = 0; i < commitments.length; i++) {
    const proof = await merkleProof(commitments, i);
    assert.equal(await verifyMerkleProof(commitments[i], proof, root), true, `worker ${i}`);
    assert.equal(await verifyMerkleProof("0".repeat(64), proof, root), false, `tampered ${i}`);
  }
  assert.equal(await merkleRoot([]), null);
  assert.equal(await merkleProof(commitments, 99), null);
});

test("receipt link: fragment round-trips and verifies, garbage rejected", async () => {
  const { commitment, opening } = await createReceipt({ alias: "Picker-03", amountCents: 7125, period: "2026-12 week 3" });
  const link = encodeReceiptLink(commitment, opening, "https://example.com/upahdiam#old");
  assert.ok(link.startsWith("https://example.com/upahdiam#receipt="));
  const payload = decodeReceiptLink(new URL(link).hash);
  assert.equal(payload.commitment, commitment);
  assert.deepEqual(payload.opening, opening);
  assert.equal(await verifyReceipt(payload.commitment, payload.opening), true);
  assert.equal(decodeReceiptLink("#receipt=!!!"), null);
  assert.equal(decodeReceiptLink("#other"), null);
});
