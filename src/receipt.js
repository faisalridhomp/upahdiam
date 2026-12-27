// Selective-disclosure receipts.
// Commitment = SHA-256 over a canonical JSON of {alias, amountCents, period, salt}.
// The employer publishes/stores only the commitment plus the batch total.
// The worker keeps {amount, period, salt} and can open (reveal + verify)
// their own receipt to a bank or cooperative without exposing anyone else.
// Uses WebCrypto, available in browsers and Node >= 19 as globalThis.crypto.

const enc = new TextEncoder();

export function canonicalReceipt({ alias, amountCents, period, salt }) {
  // Fixed key order + integer cents: the same receipt always hashes identically.
  return JSON.stringify({ alias, amountCents, period, salt });
}

export async function sha256Hex(text) {
  const digest = await globalThis.crypto.subtle.digest("SHA-256", enc.encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function newSalt() {
  const bytes = new Uint8Array(16);
  globalThis.crypto.getRandomValues(bytes);
  return [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** Create a receipt: returns the public commitment and the worker's private opening. */
export async function createReceipt({ alias, amountCents, period }) {
  const salt = newSalt();
  const commitment = await sha256Hex(canonicalReceipt({ alias, amountCents, period, salt }));
  return {
    commitment,
    opening: { alias, amountCents, period, salt },
  };
}

/**
 * One-tap receipt link: the opening rides in the URL fragment, which browsers
 * never send to a server. A worker taps the link (e.g. from WhatsApp), the
 * page verifies locally. No salt copy-pasting for non-technical workers.
 */
export function encodeReceiptLink(commitment, opening, baseUrl) {
  const payload = btoa(unescape(encodeURIComponent(JSON.stringify({ commitment, opening }))))
    .replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
  return `${baseUrl.split("#")[0]}#receipt=${payload}`;
}

export function decodeReceiptLink(hash) {
  const match = String(hash).match(/#receipt=([A-Za-z0-9_-]+)/);
  if (!match) return null;
  try {
    const b64 = match[1].replaceAll("-", "+").replaceAll("_", "/");
    return JSON.parse(decodeURIComponent(escape(atob(b64))));
  } catch {
    return null;
  }
}

/** Verify an opening against a commitment. Any tampered field fails. */
export async function verifyReceipt(commitment, opening) {
  if (!commitment || !opening) return false;
  const recomputed = await sha256Hex(canonicalReceipt(opening));
  // Constant-time-ish compare to avoid leaking prefix matches.
  if (recomputed.length !== commitment.length) return false;
  let diff = 0;
  for (let i = 0; i < recomputed.length; i++) diff |= recomputed.charCodeAt(i) ^ commitment.charCodeAt(i);
  return diff === 0;
}
