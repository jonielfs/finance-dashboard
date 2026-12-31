import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { once } from "node:events";

test("HTTP contracts on disposable PostgreSQL", async (t) => {
  const container = process.env.FINANCE_TEST_CONTAINER;
  assert.ok(container && /^[a-f0-9]{64}$/.test(container));
  const sql = (query: string) =>
    execFileSync(
      "docker",
      ["exec", container, "psql", "-U", "postgres", "-Atc", query],
      { encoding: "utf8" },
    ).trim();
  const { default: app } = await import("../dist/app.js");
  const { default: prisma } = await import("../dist/prisma.js");
  t.after(async () => {
    await prisma.$disconnect();
  });
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => {
    server.close();
  });
  const addr = server.address();
  assert.ok(addr && typeof addr !== "string");
  const port = addr.port;
  let token = "";
  async function call(
    method: string,
    path: string,
    status: number,
    body?: object,
    headers: Record<string, string> = {},
  ) {
    const res = await fetch("http://127.0.0.1:" + port + path, {
      method,
      headers: {
        "Content-Type": "application/json",
        authorization: "Bearer " + token,
        ...headers,
      },
      body: JSON.stringify(body),
    });
    assert.equal(res.status, status, method + " " + path);
    if (path === "/auth/login" && status === 200)
      assert.match(
        res.headers.get("set-cookie") ?? "",
        /Max-Age=43200;.*HttpOnly; SameSite=Lax/,
      );
    if (path === "/auth/logout" && status === 200)
      assert.match(res.headers.get("set-cookie") ?? "", /token=;/);
    return res.headers.get("content-type")?.includes("json")
      ? res.json()
      : res.text();
  }
  assert.equal(await call("GET", "/", 200), "API rodando 🚀");
  const health = await fetch("http://127.0.0.1:" + port + "/", {
    headers: { origin: "http://127.0.0.1:43102" },
  });
  assert.equal(health.headers.get("access-control-allow-credentials"), "true");
  assert.equal(health.headers.get("x-content-type-options"), "nosniff");
  await call("GET", "/", 403, undefined, { origin: "https://invalid.example" });
  await call("GET", "/protected", 401);
  const account = {
    email: "a@example.test",
    password: "synthetic",
    registerKey: process.env.REGISTER_KEY,
  };
  const other = { ...account, email: "b@example.test" };
  await call("POST", "/auth/register", 403, {});
  const user = await call("POST", "/auth/register", 201, account);
  assert.deepEqual(Object.keys(user).sort(), ["email", "id"]);
  await call("POST", "/auth/register", 400, account);
  await call("POST", "/auth/register", 201, other);
  await call("POST", "/auth/register", 400, {
    registerKey: account.registerKey,
  });
  await call("POST", "/auth/register", 429, account);
  await call("POST", "/auth/login", 401, { ...account, password: "wrong" });
  token = (await call("POST", "/auth/login", 200, account)).token;
  const owner = token;
  const cookieOnly = await fetch("http://127.0.0.1:" + port + "/protected", {
    headers: { cookie: "token=" + token },
  });
  assert.equal(cookieOnly.status, 200);
  await call("POST", "/cards", 400, { name: "" });
  await call("POST", "/purchases", 400, {});
  await call("POST", "/invoices", 400, {});
  assert.equal((await call("GET", "/protected", 200)).userId, user.id);
  await call("GET", "/protected", 401, undefined, { cookie: "token=invalid" });
  assert.equal(await call("GET", "/goal", 200), null);
  const goal = await call("POST", "/goal", 201, { value: 0 });
  assert.equal((await call("POST", "/goal", 200, { value: 100 })).id, goal.id);
  await call("POST", "/goal", 400, { value: null });
  const card = await call("POST", "/cards", 201, { name: "Test" });
  assert.deepEqual(await call("GET", "/cards", 200), [card]);
  const purchase = await call("POST", "/purchases", 201, {
    cardId: card.id,
    description: "Test",
    installments: 3,
    totalAmount: 100,
    startMonth: "2026-12",
  });
  assert.deepEqual(
    purchase.installmentsList.map((i: { amount: number }) => i.amount),
    [33.33, 33.33, 33.34],
  );
  assert.equal(purchase.installmentsList[0].paid, false);
  assert.equal(
    purchase.installmentsList[2].dueDate,
    "2027-02-01T00:00:00.000Z",
  );
  assert.deepEqual(await call("GET", "/purchases", 200), [purchase]);
  await call("GET", "/invoices/suggested", 400);
  assert.equal(
    (await call("GET", "/invoices/suggested?year=2026&month=12", 200))
      .suggestedTotal,
    33.33,
  );
  const input = {
    cardId: card.id,
    referenceDate: "2026-12-01",
    totalAmount: 50,
  };
  const invoice = await call("POST", "/invoices", 201, input);
  assert.equal(invoice.status, "OPEN");
  await call("POST", "/invoices", 400, input);
  const route = "/invoices/" + invoice.id;
  await call("PUT", route, 400, { totalAmount: 50, status: "INVALID" });
  await call("PUT", route, 200, { totalAmount: 60, status: "PAID" });
  assert.equal((await call("GET", "/invoices", 200))[0].totalAmount, 60);
  assert.equal((await call("GET", "/dashboard", 200)).totalOpen, 100);
  const history = await call("GET", "/dashboard/history", 200);
  assert.equal(history.months.length, 13);
  assert.equal(history.openCommitments, 66.67);
  const remove = "/purchases/" + purchase.id;
  const cards = "/cards/" + card.id;
  await call("DELETE", cards, 500);
  token = (await call("POST", "/auth/login", 200, other)).token;
  await call("PUT", route, 404, { totalAmount: 500 });
  await call("POST", "/purchases", 404, {
    cardId: card.id,
    totalAmount: 1,
    installments: 1,
    description: "Other",
  });
  for (const path of [cards, route, remove]) await call("DELETE", path, 404);
  for (const path of ["/cards", "/invoices", "/purchases"])
    assert.deepEqual(await call("GET", path, 200), []);
  token = owner;
  if (process.env.TEST_RESTRICT === "1") {
    assert.deepEqual(await call("DELETE", remove, 500), {
      error: "Erro ao deletar compra",
    });
    assert.equal(sql('SELECT count(*) FROM "Installment"'), "3");
    assert.equal(sql('SELECT count(*) FROM "Purchase"'), "1");
    return;
  }
  assert.deepEqual(await call("DELETE", remove, 200), { success: true });
  assert.equal(sql('SELECT count(*) FROM "Installment"'), "0");
  await call("DELETE", route, 200);
  await call("DELETE", cards, 200);
  for (let n = 0; n < 17; n++) await call("POST", "/auth/logout", 200);
  await call("POST", "/auth/logout", 429);
});
