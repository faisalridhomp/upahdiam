import { planBatch, batchToCsv, batchToJson, formatUsdt } from "./planner.js";
import { createReceipt, verifyReceipt, encodeReceiptLink, decodeReceiptLink } from "./receipt.js";
import { merkleRoot, merkleProof } from "./merkle.js";
import { LEAKAGE_STEPS } from "./leakage.js";
import { DEMO } from "./demo.js";
import { generateWorkerIdentity, validatePayAddress, decodePayAddress, sendShielded } from "./sdk.js";

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// ---------- 1. Identity ----------
$("gen-identity").addEventListener("click", async () => {
  const out = $("identity-out");
  out.textContent = "Loading AnomaPay SDK (WASM) and generating keyring...";
  try {
    const { payAddress, valid } = await generateWorkerIdentity();
    out.innerHTML =
      `<p>Your Pay Address ${valid ? '<span class="ok">valid per SDK</span>' : '<span class="err">SDK says invalid</span>'}:</p>` +
      `<p class="mono">${esc(payAddress)}</p>` +
      `<p>Share this with your employer to receive shielded pay. It cannot spend your funds.</p>`;
    $("check-input").value = payAddress;
  } catch (e) {
    out.innerHTML = `<p class="err">SDK failed to load: ${esc(e.message)}</p>`;
  }
});

$("check-btn").addEventListener("click", async () => {
  const out = $("check-out");
  const addr = $("check-input").value.trim();
  if (!addr) { out.textContent = "Paste a Pay Address first."; return; }
  out.textContent = "Validating with SDK...";
  try {
    const valid = await validatePayAddress(addr);
    if (!valid) {
      out.innerHTML = `<p class="err">Invalid Pay Address: format or CRC32 checksum check failed. Do not send pay here.</p>`;
      return;
    }
    const keys = await decodePayAddress(addr);
    const rows = Object.entries(keys)
      .map(([name, k]) => `<tr><td>${esc(name)}</td><td>${k.byteLength} bytes</td><td class="mono">${esc(k.hex.slice(0, 32))}...</td></tr>`)
      .join("");
    out.innerHTML = `<p class="ok">Valid Pay Address. Decoded public keys (135 bytes total incl. 4-byte checksum):</p>
      <table><thead><tr><th>Key</th><th>Size</th><th>Hex (prefix)</th></tr></thead><tbody>${rows}</tbody></table>`;
  } catch (e) {
    out.innerHTML = `<p class="err">Decode failed: ${esc(e.message)}</p>`;
  }
});

// ---------- 2. Planner ----------
const tbody = document.querySelector("#batch-table tbody");
$("period").value = DEMO.period;
$("demo-label").innerHTML =
  `Synthetic demo: <strong>${esc(DEMO.cooperative)}</strong>. Pseudonyms only, fictional wages. ` +
  `Loading the demo generates a real SDK Pay Address per worker, in your browser.`;

function addRow({ alias = "", payAddress = "", amountUsdt = "" } = {}) {
  const tr = document.createElement("tr");
  tr.innerHTML =
    `<td><input class="alias" value="${esc(alias)}" placeholder="Picker-01" /></td>` +
    `<td class="addr"><input class="addr-input" value="${esc(payAddress)}" placeholder="Pay Address" /></td>` +
    `<td><input class="amount" type="number" step="0.01" min="0" value="${esc(amountUsdt)}" /></td>` +
    `<td><button class="ghost remove" type="button">Remove</button></td>`;
  tr.querySelector(".remove").addEventListener("click", () => { tr.remove(); refreshPlan(); });
  tr.addEventListener("input", refreshPlan);
  tbody.appendChild(tr);
}

function readRows() {
  return [...tbody.querySelectorAll("tr")].map((tr) => ({
    alias: tr.querySelector(".alias").value,
    payAddress: tr.querySelector(".addr-input").value,
    amountUsdt: Number(tr.querySelector(".amount").value),
  }));
}

let currentPlan = null;
let sdkValidator = null; // set once the SDK has loaded; until then addresses are unchecked

async function refreshPlan() {
  const rows = readRows();
  if (!sdkValidator) {
    try {
      const { loadSdk } = await import("./sdk.js");
      const sdk = await loadSdk();
      sdkValidator = (a) => sdk.isValidPayAddress(a);
    } catch { /* keep unchecked, message below explains */ }
  }
  currentPlan = planBatch(rows, sdkValidator ?? (() => true));
  const out = $("plan-out");
  if (rows.length === 0) {
    out.innerHTML = "<p>No workers yet. Load the demo batch or add a worker.</p>";
  } else if (currentPlan.ok) {
    out.innerHTML = `<p class="ok">Batch valid: ${currentPlan.workerCount} workers, total ${currentPlan.totalUsdt} USDT.` +
      (sdkValidator ? " All Pay Addresses passed SDK validation." : " (SDK not loaded yet: address checks pending.)") + "</p>";
  } else {
    out.innerHTML = `<p class="err">Fix before sending:</p><ul>` +
      currentPlan.errors.map((e) => `<li>${esc(e)}</li>`).join("") + "</ul>";
  }
  renderAggregate();
}

$("add-row").addEventListener("click", () => { addRow(); refreshPlan(); });

$("load-demo").addEventListener("click", async () => {
  const btn = $("load-demo");
  btn.disabled = true;
  btn.textContent = "Generating real Pay Addresses via SDK...";
  try {
    tbody.innerHTML = "";
    for (const w of DEMO.workers) {
      const { payAddress } = await generateWorkerIdentity();
      addRow({ alias: w.alias, payAddress, amountUsdt: w.amountUsdt });
    }
    await refreshPlan();
  } catch (e) {
    $("plan-out").innerHTML = `<p class="err">Demo load failed: ${esc(e.message)}</p>`;
  } finally {
    btn.disabled = false;
    btn.textContent = "Load synthetic demo batch";
  }
});

function download(name, text, type) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name;
  a.click();
  URL.revokeObjectURL(a.href);
}

$("export-csv").addEventListener("click", () => {
  if (!currentPlan) return;
  download("upahdiam-batch.csv", batchToCsv(currentPlan, $("period").value), "text/csv");
});
$("export-json").addEventListener("click", () => {
  if (!currentPlan) return;
  download("upahdiam-batch.json", batchToJson(currentPlan, $("period").value), "application/json");
});

$("send-shielded").addEventListener("click", async () => {
  const out = $("send-out");
  if (!currentPlan?.ok) {
    out.innerHTML = `<p class="err">Batch is not valid yet. Fix the planner errors first; nothing was sent.</p>`;
    return;
  }
  const result = await sendShielded(currentPlan, $("period").value);
  out.innerHTML =
    `<p><strong>Status: ${esc(result.status)} (${esc(result.reason)}).</strong> ${esc(result.message)}</p>` +
    `<ol>${result.wiring.map((w) => `<li>${esc(w.replace(/^\d+\.\s*/, ""))}</li>`).join("")}</ol>` +
    `<p>No transaction was created and no hash is shown, because none exists yet.</p>`;
});

// ---------- 3. Aggregate ----------
function renderAggregate() {
  const el = $("aggregate-out");
  if (!currentPlan || currentPlan.workerCount === 0) {
    el.innerHTML = `<div class="card"><div class="big">-</div><div class="label">Load a batch to see the public view</div></div>`;
    return;
  }
  const status = currentPlan.ok ? "Ready to send (shielded)" : "Draft, has errors";
  el.innerHTML =
    `<div class="card"><div class="big">${esc(currentPlan.totalUsdt)} USDT</div><div class="label">Total payroll, ${esc($("period").value)}</div></div>` +
    `<div class="card"><div class="big">${currentPlan.workerCount}</div><div class="label">Workers paid</div></div>` +
    `<div class="card"><div class="big">${esc(status)}</div><div class="label">Batch status</div></div>` +
    `<div class="card"><div class="big">Hidden</div><div class="label">Individual wages (never in this view)</div></div>`;
}
$("period").addEventListener("input", renderAggregate);

// ---------- 4. Receipts ----------
$("make-receipts").addEventListener("click", async () => {
  const out = $("receipts-out");
  if (!currentPlan?.ok) {
    out.innerHTML = `<p class="err">Load a valid batch first.</p>`;
    return;
  }
  const period = $("period").value;
  const items = [];
  for (const r of currentPlan.rows) {
    const { commitment, opening } = await createReceipt({ alias: r.alias, amountCents: r.amountCents, period });
    items.push({ r, commitment, opening });
  }
  const commitments = items.map((i) => i.commitment);
  const root = await merkleRoot(commitments);
  const proofs = await Promise.all(items.map((_, i) => merkleProof(commitments, i)));
  out.innerHTML =
    `<p>Employer stores only the commitments and publishes one Merkle root for the whole batch ` +
    `(ready to anchor onchain in a single transaction). Each worker privately keeps a one-tap receipt link ` +
    `(opening in the URL fragment, never sent to a server) plus a Merkle inclusion proof. ` +
    `In this demo everything is shown so you can test verification; in production openings never touch the public view.</p>` +
    `<p><strong>Batch Merkle root:</strong> <span class="mono">${root}</span></p>` +
    items.map(({ r, commitment, opening }, i) =>
      `<p><strong>${esc(r.alias)}</strong> (${formatUsdt(r.amountCents)} USDT)<br>` +
      `Commitment: <span class="mono">${commitment}</span><br>` +
      `Merkle proof (${proofs[i].length} hashes): <span class="mono">${esc(JSON.stringify(proofs[i]))}</span><br>` +
      `One-tap worker link: <a href="${esc(encodeReceiptLink(commitment, opening, location.href))}">open my receipt</a></p>`).join("");
  if (items[0]) {
    $("verify-commitment").value = items[0].commitment;
    $("verify-opening").value = JSON.stringify(items[0].opening);
  }
});

$("verify-btn").addEventListener("click", async () => {
  const out = $("verify-out");
  try {
    const opening = JSON.parse($("verify-opening").value);
    const ok = await verifyReceipt($("verify-commitment").value.trim(), opening);
    out.innerHTML = ok
      ? `<p class="ok">Receipt verified: ${esc(opening.alias)} earned ${formatUsdt(opening.amountCents)} USDT in ${esc(opening.period)}. No other worker's wage was revealed.</p>`
      : `<p class="err">Verification failed: the opening does not match the commitment (tampered or wrong receipt).</p>`;
  } catch {
    out.innerHTML = `<p class="err">Opening is not valid JSON.</p>`;
  }
});

// ---------- 5. Leakage ----------
document.querySelector("#leakage-table tbody").innerHTML = LEAKAGE_STEPS.map((s) =>
  `<tr><td><strong>${esc(s.step)}</strong></td><td>${esc(s.publicSees)}</td><td>${esc(s.staysHidden)}</td><td>${esc(s.risk)}</td></tr>`,
).join("");

// One-tap receipt link landing: verify locally, show only this worker's wage.
(async () => {
  const payload = decodeReceiptLink(location.hash);
  if (!payload) return;
  const ok = await verifyReceipt(payload.commitment, payload.opening);
  $("verify-out").innerHTML = ok
    ? `<p class="ok">Your receipt verified: ${esc(payload.opening.alias)} earned ${formatUsdt(payload.opening.amountCents)} USDT in ${esc(payload.opening.period)}. Show this screen to your bank or cooperative as income proof.</p>`
    : `<p class="err">This receipt link does not verify. Ask your employer to reissue it.</p>`;
  document.getElementById("receipts").scrollIntoView();
})();

refreshPlan();
