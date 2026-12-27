# UpahDiam video pitch (90 seconds)

Format: screen recording of the live app + voiceover (English). No slides-only segment;
every claim is shown working. Synthetic demo data is labeled on screen throughout.

## Script with storyboard

**Scene 1 (0:00-0:12) The problem**
- Visual: landing header, then a mock public explorer line: "Picker-01 received 62.50 USDT"
  highlighted, with the caption "public forever".
- VO: "Pay seasonal workers on a public chain, and every wage becomes public forever.
  Coworkers, middlemen, lenders: everyone knows exactly what each picker earned.
  That is why cooperatives avoid onchain payroll."

**Scene 2 (0:12-0:30) A real Pay Address**
- Visual: click "Generate my Pay Address". Address appears, "valid per SDK".
  Paste into checker, decode table shows four public keys.
- VO: "UpahDiam means quiet wages. A worker generates a real AnomaPay Pay Address
  in the browser, with the official SDK. It can receive shielded pay. It cannot spend.
  Anyone can validate and decode it before sending."

**Scene 3 (0:30-0:48) The batch**
- Visual: "Load synthetic demo batch": six pseudonymous workers, real Pay Addresses,
  total 440.75 USDT. Corrupt one character in an address; planner rejects the batch.
  Fix it; batch valid.
- VO: "The cooperative treasurer plans the whole batch: pseudonyms, wages, duplicate and
  invalid address checks. One typo and the batch refuses to proceed. No worker gets paid
  to a broken address."

**Scene 4 (0:48-1:02) What the public sees**
- Visual: scroll to aggregate cards: total, headcount, status, "Individual wages: Hidden".
  Then leakage checker table, highlight the Send row.
- VO: "The public sees the total and the headcount. Accountability without exposure.
  Our leakage checker shows, step by step, what stays hidden and where the honest
  edges are, like cashing out too fast to a known wallet."

**Scene 5 (1:02-1:20) Proof of income, selectively**
- Visual: "Create receipt commitments": commitments + Merkle root. Click Picker-01's
  one-tap link; verified income screen. Edit the amount in the verify box; verification fails.
- VO: "Each worker keeps a receipt they can open selectively: prove income to a bank,
  reveal nobody else's wage. Commitments roll into one Merkle root per batch,
  ready to anchor onchain. Tamper with the amount, and verification fails."

**Scene 6 (1:20-1:30) Honest close**
- Visual: click "Send shielded batch": blocked status + five wiring steps.
- VO: "The shielded send needs Heliax backend credentials, so we show that honestly.
  No fake transaction hash. The planner, receipts and privacy education are real today.
  UpahDiam: payroll the village cannot read."

## Production notes

- Record at 1080p, browser zoom 110%, cursor visible, clicks deliberate.
- Keep the "Demo data is synthetic" badge in frame in scenes 3-5.
- Captions burned in (judges often watch muted). English VO, Indonesian terms glossed once.
- End card (2s): UpahDiam, app URL, repo URL, "Built on AnomaPay".
- Total runtime target 90s, hard cap 2 minutes.
