import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import { once } from "node:events";
import { createInterface } from "node:readline";
import { setTimeout as delay } from "node:timers/promises";
import { test } from "node:test";
import jwt from "jsonwebtoken";

for (const limit of [5, 1])
  test(
    `API verifies TLS, bounds its pool at ${limit} and drains on SIGTERM`,
    { timeout: 30000 },
    async (t) => {
      const container = process.env.FINANCE_TEST_CONTAINER;
      assert.ok(container && /^[a-f0-9]{64}$/.test(container));
      const sql = (query: string) =>
        execFileSync(
          "docker",
          ["exec", container, "psql", "-U", "postgres", "-Atc", query],
          { encoding: "utf8" },
        ).trim();
      const schema = () =>
        execFileSync(
          "docker",
          ["exec", container, "pg_dump", "-U", "postgres", "-s", "postgres"],
          { encoding: "utf8" },
        )
          .split("\n")
          .filter((line) => !line.startsWith("\\"))
          .join("\n");
      const before = schema();
      const url = new URL(process.env.DATABASE_URL!);
      assert.equal(url.hostname, "127.0.0.1");
      if (limit === 1) {
        url.searchParams.set("pgbouncer", "true");
        url.searchParams.set("connection_limit", "1");
      }
      const expected = `${limit}|${limit}`;
      const authorization =
        "Bearer " + jwt.sign({ userId: 1 }, process.env.JWT_SECRET!);
      async function launch() {
        const child = spawn(process.execPath, ["dist/server.js"], {
          env: { ...process.env, PORT: "0", DATABASE_URL: url.href },
        });
        t.after(() => {
          if (child.exitCode === null) child.kill("SIGKILL");
        });
        const lines = createInterface({ input: child.stdout });
        const [line] = await once(lines, "line");
        const port = JSON.parse(line).address.port;
        return {
          cards: () =>
            fetch("http://127.0.0.1:" + port + "/cards", {
              headers: { authorization },
            }),
          stop: async () => {
            const done = once(child, "exit");
            child.kill("SIGTERM");
            assert.deepEqual(await done, [0, null]);
          },
        };
      }
      const untrusted = await launch();
      assert.equal((await untrusted.cards()).status, 500);
      await untrusted.stop();
      url.searchParams.set("sslrootcert", process.env.TEST_CA!);
      const api = await launch();
      assert.equal((await api.cards()).status, 200);
      const sessions = `FROM pg_stat_activity a JOIN pg_stat_ssl s USING(pid) WHERE a.application_name='runtime_test'`;
      const lock = spawn("docker", [
        "exec",
        "-i",
        container,
        "psql",
        "-U",
        "postgres",
        "-Atq",
      ]);
      t.after(() => {
        lock.stdin.end();
      });
      const ready = once(lock.stdout, "data");
      lock.stdin.write(
        'BEGIN; LOCK TABLE "CreditCard" IN ACCESS EXCLUSIVE MODE; SELECT 1;\n',
      );
      await ready;
      const requests = Promise.all(
        Array.from({ length: 10 }, () => api.cards()),
      );
      let counts = "";
      for (let i = 0; i < 25; i++) {
        counts = sql(
          "SELECT count(*),count(*) FILTER(WHERE ssl AND wait_event_type='Lock') " +
            sessions,
        );
        if (counts === expected) break;
        await delay(50);
      }
      // Allow queued connections time to appear before checking the upper bound.
      await delay(200);
      const peak = sql("SELECT count(*) " + sessions);
      const stopped = api.stop();
      lock.stdin.end("ROLLBACK;\n");
      for (const res of await requests) assert.equal(res.status, 200);
      await stopped;
      assert.equal(peak, String(limit));
      assert.equal(counts, expected);
      assert.equal(sql("SELECT count(*) " + sessions), "0");
      assert.ok(schema() === before, "schema changed during runtime");
    },
  );
