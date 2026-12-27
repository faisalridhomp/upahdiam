// Privacy leakage checker data: what the public chain observer sees vs
// what stays hidden at each step of a shielded payroll run.
// Written for the brief "make onchain privacy easier to understand":
// honest about the edges (deposit and unshield amounts/timing are visible),
// clear about what the shielded middle actually protects.

export const LEAKAGE_STEPS = [
  {
    step: "1. Deposit (employer funds the pool)",
    publicSees: "Employer wallet, deposit amount (batch total), timestamp. Anyone can see the cooperative paid out roughly this much this period.",
    staysHidden: "How the total splits between workers. No worker address or individual wage appears.",
    risk: "If the batch total is unique (e.g. exactly one worker), the total equals that wage. Aggregate batches of many workers protect better.",
  },
  {
    step: "2. Shield (mint shielded notes)",
    publicSees: "That shielded notes were created inside the pool, linked to the deposit.",
    staysHidden: "Note owners, note values, and which note belongs to which worker.",
    risk: "Timing correlation: shielding right after deposit is expected; it reveals nothing about recipients.",
  },
  {
    step: "3. Send (shielded transfer to each Pay Address)",
    publicSees: "That shielded transfers happened. No sender, no recipient, no amount per transfer.",
    staysHidden: "Every individual wage, every worker's Pay Address link to their pay, and who was paid at all.",
    risk: "This is the step plain onchain payroll gets wrong: a normal USDT transfer publishes recipient + exact wage forever.",
  },
  {
    step: "4. Unshield (worker cashes out)",
    publicSees: "A withdrawal amount and destination wallet at cash-out time, if the worker unshields to a public address.",
    staysHidden: "The link back to the employer and to the original payroll batch, as long as the worker does not reuse an identified address.",
    risk: "Cashing out the exact wage amount immediately, to a known wallet, can re-link identity and amount. Waiting and varying amounts reduces this.",
  },
  {
    step: "5. Receipt (selective disclosure, offchain)",
    publicSees: "Only a SHA-256 commitment if the employer publishes it. A hash reveals nothing about the wage.",
    staysHidden: "Amount, period and salt stay with the worker until they choose to open the receipt.",
    risk: "Whoever the worker shows the opening to (bank, cooperative) learns that one wage. Nobody else's wage is exposed.",
  },
];
