// Merkle tree over receipt commitments.
// The employer publishes one root per batch (ready to anchor onchain in a
// single cheap transaction once credentials exist). Each worker gets an
// inclusion proof for their own commitment and can prove "my receipt is in
// this payroll batch" without revealing any other worker's commitment amount
// (commitments themselves reveal nothing; proofs reveal only sibling hashes).
import { sha256Hex } from "./receipt.js";

async function hashPair(left, right) {
  return sha256Hex(left + right);
}

/** Build levels bottom-up. Odd leaf is promoted unchanged (documented choice). */
export async function merkleRoot(commitments) {
  if (commitments.length === 0) return null;
  let level = [...commitments];
  while (level.length > 1) {
    const next = [];
    for (let i = 0; i < level.length; i += 2) {
      next.push(i + 1 < level.length ? await hashPair(level[i], level[i + 1]) : level[i]);
    }
    level = next;
  }
  return level[0];
}

/** Inclusion proof: [{hash, side}] where side is where the sibling sits. */
export async function merkleProof(commitments, index) {
  if (index < 0 || index >= commitments.length) return null;
  const proof = [];
  let level = [...commitments];
  let idx = index;
  while (level.length > 1) {
    const sibling = idx % 2 === 0 ? idx + 1 : idx - 1;
    if (sibling < level.length) {
      proof.push({ hash: level[sibling], side: sibling < idx ? "left" : "right" });
    }
    const next = [];
    for (let i = 0; i < level.length; i += 2) {
      next.push(i + 1 < level.length ? await hashPair(level[i], level[i + 1]) : level[i]);
    }
    idx = Math.floor(idx / 2);
    level = next;
  }
  return proof;
}

export async function verifyMerkleProof(commitment, proof, root) {
  let current = commitment;
  for (const step of proof) {
    current = step.side === "left" ? await hashPair(step.hash, current) : await hashPair(current, step.hash);
  }
  return current === root;
}
