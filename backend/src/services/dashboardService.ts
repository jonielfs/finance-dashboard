export const groupInstallmentsByMonth = (
  installments: { dueDate: Date; amount: number }[],
) => {
  const result: Record<string, number> = {};

  installments.forEach((inst) => {
    const date = new Date(inst.dueDate);

    const year = date.getUTCFullYear();
    const month = String(date.getUTCMonth() + 1).padStart(2, "0");

    const key = `${year}-${month}`;

    if (!result[key]) {
      result[key] = 0;
    }

    result[key] += inst.amount;
  });

  return result;
};
interface HistoryInvoice {
  referenceDate: Date;
  totalAmount: { toString(): string };
  status: string;
}
export function historySeries(
  now: Date,
  invoices: HistoryInvoice[],
  installments: { dueDate: Date; amount: number }[],
  goalValue: number,
) {
  const currentMonthKey = now.toISOString().slice(0, 7);
  const months = Array.from({ length: 13 }, (_, index) =>
    new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + index - 6, 1))
      .toISOString()
      .slice(0, 7),
  );
  // Somente os compromissos usam o último status lido, inclusive fora da janela.
  const invoiceMap: Record<string, number> = {};
  const invoiceStatusMap: Record<string, string> = {};
  const pendingMonths = new Set<string>();
  const paidMonths = new Set<string>();

  invoices.forEach((inv) => {
    const date = new Date(inv.referenceDate);
    const key = `${date.getUTCFullYear()}-${String(
      date.getUTCMonth() + 1,
    ).padStart(2, "0")}`;

    invoiceMap[key] = (invoiceMap[key] || 0) + Number(inv.totalAmount);

    invoiceStatusMap[key] = inv.status || "OPEN";
    if (inv.status === "OPEN" || inv.status === "CLOSED")
      pendingMonths.add(key);
    else if (inv.status === "PAID") paidMonths.add(key);
  });

  const activeMonthKey =
    months.find((key) => key >= currentMonthKey && pendingMonths.has(key)) ??
    [...months]
      .reverse()
      .find(
        (key) =>
          key <= currentMonthKey &&
          paidMonths.has(key) &&
          !pendingMonths.has(key),
      ) ??
    null;

  const installmentsByMonth = groupInstallmentsByMonth(installments);

  // 📊 totais reais
  const totals = months.map((m) => Number(invoiceMap[m] || 0));

  const validTotals = totals.filter((v) => v > 0);

  const avg =
    validTotals.length > 0
      ? validTotals.reduce((sum, v) => sum + v, 0) / validTotals.length
      : 0;

  const avgLine = months.map(() => avg);

  const commitments = months.map((m) => Number(installmentsByMonth[m] || 0));

  const openCommitments = Object.entries(installmentsByMonth).reduce(
    (sum, [month, amount]) => {
      const status = invoiceStatusMap[month] || "OPEN";

      if (status !== "PAID") {
        return sum + Number(amount);
      }

      return sum;
    },
    0,
  );

  const goalLine = months.map(() => goalValue);

  return {
    months,
    totals,
    commitments,
    openCommitments,
    goals: goalLine,
    avg: avgLine,
    currentMonthKey,
    activeMonthKey,
  };
}
