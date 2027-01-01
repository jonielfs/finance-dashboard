// @vitest-environment jsdom
import { it, expect, vi, afterEach } from "vitest";
import {
  renderHook,
  render,
  screen,
  cleanup,
  act,
  fireEvent,
} from "@testing-library/react";
import { chartPoints, indicators } from "../src/utils/history";
import { validateResponse } from "../src/services/responses";
import { apiFetch } from "../src/services/api";
import { useRequestLoading } from "../src/useRequestLoading";
import MetricCard from "../src/components/MetricCard";
import { formatMonth } from "../src/utils/format";
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});
it("keeps zero gaps and uses the active month instead of future totals", () => {
  const history = {
    months: ["2026-12", "2027-01", "2027-02"],
    totals: [100, 0, 300],
    goals: [400, 400, 400],
    commitments: [],
    avg: [],
    openCommitments: 0,
    currentMonthKey: "2026-12",
    activeMonthKey: "2026-12",
  };
  const points = chartPoints(history);
  expect(points[1].totals).toBeNull();
  expect(points[2].avg).toBe(200);
  expect(indicators(history, new Date(2026, 11, 31))).toEqual({
    currentMonth: 100,
    goal: 400,
    avgDaily: 100 / 31,
    idealDaily: 300,
  });
  expect(indicators({ ...history, activeMonthKey: "2027-01" }).goal).toBe(0);
  expect(indicators({ ...history, activeMonthKey: null })).toEqual({
    currentMonth: 0,
    goal: 0,
    avgDaily: 0,
    idealDaily: 0,
  });
  expect(
    indicators(
      {
        ...history,
        activeMonthKey: "2027-01",
        totals: [300, 200, 100],
        goals: [410, 410, 410],
      },
      new Date(2026, 11, 10),
    ),
  ).toEqual({ currentMonth: 200, goal: 410, avgDaily: 20, idealDaily: 10 });
  expect(formatMonth("2027-01-01T00:00:00Z")).toBe("01/2027");
});
it("shows metric explanation on hover", () => {
  render(<MetricCard title="Meta" value={10} color="red" tooltip="Limite" />);
  fireEvent.mouseEnter(screen.getByText("Meta"));
  expect(screen.getByText("Limite")).toBeTruthy();
});
it("tracks overlapping requests through failure and expires only outside login", async () => {
  const expired = vi.fn();
  window.addEventListener("auth-expired", expired);
  const { result, unmount } = renderHook(useRequestLoading);
  const pending = Promise.withResolvers<Response>();
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockReturnValueOnce(pending.promise)
      .mockResolvedValueOnce(new Response("bad", { status: 401 })),
  );
  let first: Promise<unknown>;
  await act(async () => {
    first = apiFetch("/protected");
    await expect(apiFetch("/auth/login", { method: "POST" })).rejects.toThrow(
      "Sessão expirada",
    );
  });
  expect(result.current).toBe(true);
  expect(expired).not.toHaveBeenCalled();
  await act(async () => {
    pending.resolve(new Response("Unauthorized", { status: 401 }));
    await expect(first).rejects.toThrow();
  });
  expect(result.current).toBe(false);
  expect(expired).toHaveBeenCalledTimes(1);
  unmount();
  window.removeEventListener("auth-expired", expired);
});

import App from "../src/App";
it("delays the slow-server notice and removes the request listener on unmount", async () => {
  vi.useFakeTimers();
  const pending = Promise.withResolvers<Response>();
  vi.stubGlobal("fetch", () => pending.promise);
  const remove = vi.spyOn(window, "removeEventListener");
  const { unmount } = render(<App />);
  act(() => vi.advanceTimersByTime(29999));
  expect(screen.queryByText(/Demorando/)).toBeNull();
  act(() => vi.advanceTimersByTime(1));
  expect(screen.getByText(/Demorando/)).toBeTruthy();
  unmount();
  expect(remove).toHaveBeenCalledWith("request-change", expect.any(Function));
  remove.mockRestore();
  await act(async () => {
    pending.resolve(new Response("", { status: 401 }));
  });
});

import examples from "../../fixtures/responses.json";
it("checks consumed successes without masking HTTP errors", async () => {
  const request = vi.fn();
  vi.stubGlobal("fetch", request);
  for (const endpoint of ["/cards", "/protected", "/goal"] as const) {
    request.mockResolvedValueOnce(Response.json(examples[endpoint]));
    await expect(apiFetch(endpoint)).resolves.toEqual(examples[endpoint]);
  }
  for (const [endpoint, payload] of [
    ["/cards", [{ ...examples["/cards"][0], id: "1" }]],
    ["/goal", { value: "100" }],
    ["/protected", { message: "ok" }],
    [
      "/invoices",
      [
        {
          id: 1,
          cardId: 1,
          totalAmount: 10,
          referenceDate: new Date().toISOString(),
          status: "BAD",
        },
      ],
    ],
    [
      "/purchases",
      [
        {
          id: 1,
          cardId: 1,
          totalAmount: 10,
          description: "A",
          startMonth: new Date().toISOString(),
          installments: 1,
          installmentsList: [null],
        },
      ],
    ],
    ["/dashboard/history", { months: [] }],
  ] as const) {
    request.mockResolvedValueOnce(Response.json(payload));
    await expect(apiFetch(endpoint)).rejects.toThrow("Resposta inválida");
  }
  request
    .mockResolvedValueOnce(Response.json({ message: "ok" }))
    .mockResolvedValueOnce(new Response("bad"))
    .mockResolvedValueOnce(new Response("bad", { status: 502 }));
  await expect(apiFetch("/auth/login", { method: "POST" })).rejects.toThrow(
    "Resposta inválida",
  );
  await expect(apiFetch("/goal")).rejects.toThrow("Resposta inválida");
  await expect(apiFetch("/goal")).rejects.toThrow("Erro 502");
});

it("accepts only an active month in the history window or null", () => {
  const months = Array.from({ length: 13 }, (_, i) =>
    new Date(Date.UTC(2026, 5 + i, 1)).toISOString().slice(0, 7),
  );
  const zeros = months.map(() => 0);
  const validate = (activeMonthKey: unknown) =>
    validateResponse("/dashboard/history", {
      months,
      currentMonthKey: months[6],
      activeMonthKey,
      totals: zeros,
      goals: zeros,
      commitments: zeros,
      avg: zeros,
      openCommitments: 0,
    });
  expect(() => validate(months[7])).not.toThrow();
  expect(() => validate(null)).not.toThrow();
  expect(() => validate("2028-01")).toThrow();
  expect(() => validate(undefined)).toThrow();
});
