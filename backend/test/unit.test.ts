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

import express from "express";
import { once } from "node:events";
import { accessLog, errors, operation } from "../dist/http.js";
import { Prisma } from "../dist/generated/prisma/client.js";

test("records only a safe failure classification in each access event", async (t) => {
  const logs: string[] = [];
  t.mock.method(console, "info", (line: string) => logs.push(line));
  const secret =
    "SELECT private FROM ledger postgres://user:password@host token=abc 123.45";
  const app = express();
  app.use(accessLog);
  app.get(
    "/failure/:id",
    operation("Erro ao criar cartão", (req) => {
      if (req.params.id === "1")
        throw new Prisma.PrismaClientKnownRequestError(secret, {
          code: "P2003",
          clientVersion: "test",
        });
      throw Object.assign(new Error(secret), { code: secret });
    }),
  );
  app.use(errors);
  const server = app.listen(0, "127.0.0.1");
  t.after(() => {
    server.close();
  });
  await once(server, "listening");
  const addr = server.address();
  assert.ok(addr && typeof addr !== "string");
  for (const n of [1, 2]) {
    const res: Response = await fetch(
      "http://127.0.0.1:" + addr.port + "/failure/" + n + "?token=abc",
      { headers: { authorization: "Bearer abc" } },
    );
    assert.equal(res.status, 500);
    assert.deepEqual(await res.json(), { error: "Erro ao criar cartão" });
  }
  assert.equal(logs.length, 2);
  const ids = new Set();
  for (const [index, line] of logs.entries()) {
    const event = JSON.parse(line);
    assert.match(event.id, /^[a-f0-9-]{36}$/);
    ids.add(event.id);
    assert.equal(typeof event.durationMs, "number");
    assert.deepEqual(event, {
      id: event.id,
      durationMs: event.durationMs,
      method: "GET",
      route: "/failure/:id",
      status: 500,
      failure: index === 0 ? "P2003" : "UNKNOWN",
    });
  }
  assert.equal(ids.size, 2);
});

test("active month follows pending invoices across the UTC year boundary", () => {
  const now = new Date("2026-12-31T23:59:59Z");
  const dec = { referenceDate: now, totalAmount: 300, status: "PAID" };
  const jan = {
    referenceDate: new Date("2027-01-01Z"),
    totalAmount: 200,
    status: "CLOSED",
  };
  const feb = {
    referenceDate: new Date("2027-02-01Z"),
    totalAmount: 100,
    status: "OPEN",
  };
  const paidJan = { ...jan, status: "PAID" };
  const history = historySeries(now, [dec, feb, jan], [], 410);
  assert.equal(history.activeMonthKey, "2027-01");
  assert.deepEqual(history.totals.slice(6, 9), [300, 200, 100]);
  assert.equal(
    historySeries(jan.referenceDate, [paidJan, feb], [], 0).activeMonthKey,
    "2027-02",
  );
  assert.equal(
    historySeries(now, [dec, paidJan], [], 0).activeMonthKey,
    "2026-12",
  );
  assert.equal(
    historySeries(jan.referenceDate, [dec], [], 0).activeMonthKey,
    "2026-12",
  );
  const outside = { ...feb, referenceDate: new Date("2027-07-01Z") };
  for (const invoices of [[], [paidJan], [outside]]) {
    assert.equal(historySeries(now, invoices, [], 0).activeMonthKey, null);
  }
});

test("mixed cards count once each regardless of status order", () => {
  const now = new Date("2027-01-10Z");
  const cards = ["OPEN", "CLOSED", "PAID"].map((status, index) => ({
    referenceDate: now,
    totalAmount: (index + 1) * 100,
    status,
  }));
  for (const invoices of [cards, [...cards].reverse()]) {
    const history = historySeries(now, invoices, [], 0);
    assert.equal(history.activeMonthKey, "2027-01");
    assert.equal(history.totals[6], 600);
    assert.equal(
      historySeries(new Date("2027-02-01Z"), invoices, [], 0).activeMonthKey,
      null,
    );
  }
});
