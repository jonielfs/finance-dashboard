import { test } from "node:test";
import assert from "node:assert/strict";
import { generateInstallments } from "../dist/services/installmentService.js";
import { groupInstallmentsByMonth } from "../dist/services/dashboardService.js";

test("rounding residue belongs to last payment across year boundary", () => {
  const parts = generateInstallments(100, 3, new Date("2026-12-31T23:59:59Z"));
  assert.deepEqual(groupInstallmentsByMonth(parts), {
    "2026-12": 33.33,
    "2027-01": 33.33,
    "2027-02": 33.34,
  });
  assert.deepEqual(
    parts.map((p) => [p.number, p.dueDate.getUTCDate()]),
    [
      [1, 1],
      [2, 1],
      [3, 1],
    ],
  );
});

import { historySeries } from "../dist/services/dashboardService.js";
test("last invoice status governs each month; commitments include dates beyond chart", () => {
  const now = new Date("2026-12-31T23:59Z");
  const paid = { referenceDate: now, totalAmount: 100, status: "PAID" };
  const open = { ...paid, status: "OPEN" };
  const installments = [
    { dueDate: now, amount: 50 },
    { dueDate: new Date("2028-02-01Z"), amount: 30 },
  ];
  const history = historySeries(now, [open, paid], installments, 250);
  assert.equal(history.openCommitments, 30);
  assert.equal(history.commitments[6], 50);
  assert.equal(history.months[6], "2026-12");
  assert.equal(history.avg[0], 200);
  assert.equal(
    historySeries(now, [paid, open], installments, 250).openCommitments,
    80,
  );
});
