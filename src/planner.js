// Batch payroll planner: pure logic, no SDK, fully unit-tested.
// Amounts are handled in integer cents to avoid float drift in totals.

export function toCents(usdt) {
  if (typeof usdt !== "number" || !Number.isFinite(usdt)) return null;
  const cents = Math.round(usdt * 100);
  if (Math.abs(usdt * 100 - cents) > 1e-6) return null; // more than 2 decimals
  return cents;
}

export function formatUsdt(cents) {
  return (cents / 100).toFixed(2);
}

/**
 * Validate a payroll batch.
 * rows: [{ alias, payAddress, amountUsdt }]
 * isValidPayAddress: injected validator (the real SDK function in the app,
 * a stub in unit tests) so this module never imports the SDK itself.
 */
export function planBatch(rows, isValidPayAddress) {
  const errors = [];
  const seenAddresses = new Map();
  const seenAliases = new Map();
  let totalCents = 0;

  if (!Array.isArray(rows) || rows.length === 0) {
    return { ok: false, errors: ["Batch is empty: add at least one worker."], totalCents: 0, workerCount: 0, rows: [] };
  }

  const planned = rows.map((row, i) => {
    const alias = String(row.alias ?? "").trim();
    const payAddress = String(row.payAddress ?? "").trim();
    const cents = toCents(row.amountUsdt);
    const rowErrors = [];

    if (!alias) rowErrors.push(`Row ${i + 1}: alias is empty. Use a pseudonym, never a real name in public views.`);
    if (alias && seenAliases.has(alias.toLowerCase())) {
      rowErrors.push(`Row ${i + 1}: duplicate alias "${alias}" (also row ${seenAliases.get(alias.toLowerCase()) + 1}).`);
    } else if (alias) seenAliases.set(alias.toLowerCase(), i);

    if (!payAddress) rowErrors.push(`Row ${i + 1} (${alias || "?"}): Pay Address is empty.`);
    else if (!isValidPayAddress(payAddress)) {
      rowErrors.push(`Row ${i + 1} (${alias || "?"}): Pay Address failed SDK validation (format/checksum).`);
    } else if (seenAddresses.has(payAddress)) {
      rowErrors.push(`Row ${i + 1} (${alias || "?"}): duplicate Pay Address, already used in row ${seenAddresses.get(payAddress) + 1}. Two workers sharing one address breaks per-worker privacy.`);
    } else seenAddresses.set(payAddress, i);

    if (cents === null) rowErrors.push(`Row ${i + 1} (${alias || "?"}): amount must be a number with at most 2 decimals.`);
    else if (cents <= 0) rowErrors.push(`Row ${i + 1} (${alias || "?"}): amount must be greater than 0 USDT.`);
    else totalCents += cents;

    errors.push(...rowErrors);
    return { alias, payAddress, amountCents: cents ?? 0, errors: rowErrors };
  });

  return {
    ok: errors.length === 0,
    errors,
    totalCents,
    totalUsdt: formatUsdt(totalCents),
    workerCount: planned.length,
    rows: planned,
  };
}

export function batchToCsv(plan, period) {
  const lines = ["period,alias,pay_address,amount_usdt"];
  for (const r of plan.rows) {
    lines.push([period, csvCell(r.alias), r.payAddress, formatUsdt(r.amountCents)].join(","));
  }
  lines.push([period, "TOTAL", "", plan.totalUsdt].join(","));
  return lines.join("\n") + "\n";
}

function csvCell(v) {
  return /[",\n]/.test(v) ? `"${v.replaceAll('"', '""')}"` : v;
}

export function batchToJson(plan, period) {
  return JSON.stringify(
    {
      app: "UpahDiam",
      period,
      workerCount: plan.workerCount,
      totalUsdt: plan.totalUsdt,
      note: "Employer-side planning export. Keep private: it contains per-worker amounts. The public aggregate view shows only total and worker count.",
      rows: plan.rows.map((r) => ({ alias: r.alias, payAddress: r.payAddress, amountUsdt: formatUsdt(r.amountCents) })),
    },
    null,
    2,
  );
}
