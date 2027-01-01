import type { Reads } from "../contracts";

type Check = (value: unknown) => boolean;
const record = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);
const id = Number.isSafeInteger;
const numeric = Number.isFinite;
const text = (v: unknown) => typeof v === "string";
const date = (v: unknown) =>
  typeof v === "string" &&
  numeric(Date.parse(v)) &&
  new Date(v).toISOString() === v;
const month = (v: unknown) =>
  typeof v === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(v);
const list =
  (check: Check): Check =>
  (v) =>
    Array.isArray(v) && v.every(check);
const installment: Check = (v) =>
  record(v) &&
  numeric(v.amount) &&
  id(v.number) &&
  date(v.dueDate) &&
  typeof v.paid === "boolean";

const checks: Record<keyof Reads | "/auth/login", Check> = {
  "/auth/login": (v) =>
    record(v) && text(v.message) && text(v.token) && !!v.token,
  "/protected": (v) => record(v) && text(v.message) && id(v.userId),
  "/goal": (v) => v === null || (record(v) && numeric(v.value)),
  "/cards": list((v) => record(v) && id(v.id) && text(v.name) && id(v.userId)),
  "/invoices": list(
    (v) =>
      record(v) &&
      id(v.id) &&
      id(v.cardId) &&
      date(v.referenceDate) &&
      numeric(v.totalAmount) &&
      (v.status === "OPEN" || v.status === "CLOSED" || v.status === "PAID"),
  ),
  "/purchases": list(
    (v) =>
      record(v) &&
      id(v.id) &&
      id(v.cardId) &&
      text(v.description) &&
      numeric(v.totalAmount) &&
      date(v.startMonth) &&
      id(v.installments) &&
      list(installment)(v.installmentsList),
  ),
  "/dashboard/history": (v) =>
    record(v) &&
    Array.isArray(v.months) &&
    v.months.length === 13 &&
    v.months.every(month) &&
    v.currentMonthKey === v.months[6] &&
    (v.activeMonthKey === null || v.months.includes(v.activeMonthKey)) &&
    numeric(v.openCommitments) &&
    [v.totals, v.commitments, v.goals, v.avg].every(
      (line) =>
        Array.isArray(line) && line.length === 13 && line.every(numeric),
    ),
};

export function validateResponse(endpoint: string, data: unknown) {
  const check = checks[endpoint as keyof typeof checks];
  if (!check || !check(data)) throw new Error("Resposta inválida da API");
}
