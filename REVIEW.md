# Reviewer verdicts (recorded as-is, 27 Dec 2026)

Two external reviewers were consulted live during the build with the same design summary.
Scores and criticisms below are theirs; actions taken are noted separately.

## Gemini (gemini-3.5-flash-lite via local proxy): 74/100

Strengths: (1) compelling real-world regional utility for Indonesian seasonal/cooperative
workers; (2) cryptographic integrity and honest scoping, no fake hashes, sound SHA-256
receipt primitive; (3) complete administrative workflow (planner, checks, exports, aggregate).

Weaknesses: (1) broken core loop, shielded send blocked on Heliax credentials, judges cannot
experience the end-to-end transfer; (2) UX friction, non-technical workers handling keyrings
and salts; (3) desktop form factor vs mobile/WhatsApp reality.

Highest-impact suggestion: Telegram Mini-App or mobile-first PWA with a mock/simulator backend
for a mock end-to-end send, plus one-tap receipt claim links.

Actions taken: one-tap receipt links implemented (opening in URL fragment, verified locally
on landing, no salt copy-pasting). Mock/simulated shielded send deliberately NOT implemented:
faking the send, even labeled, risks judges reading it as a real transfer and violates this
entry's honesty rule. The blocked status with wiring steps stays.

## Groq (openai/gpt-oss-120b): 68/100

Strengths: (1) end-to-end in-browser workflow without wallet install; (2) selective-disclosure
receipts as a concrete privacy primitive; (3) leakage table directly answering the brief
"easier to understand".

Weaknesses: (1) Heliax dependency and blocked UI feel like a broken feature, trusted-third-party
concern; (2) receipts have no onchain anchor, so an admin could tamper after the fact;
(3) no gas-cost or batch-size transparency for large payrolls.

Highest-impact suggestion: trustless onchain receipt anchoring via a Merkle root of all
commitments, with per-worker inclusion proofs.

Actions taken: Merkle root + inclusion proofs implemented and unit-tested (src/merkle.js).
The root is computed per batch and displayed as ready to anchor in one transaction once
credentials exist. Gas estimation deferred until the real mint/transfer path is wired,
since estimating fees for a flow we cannot execute yet would be invented numbers.

## Not blocked

Both reviewers answered. No reviewer was unavailable.
