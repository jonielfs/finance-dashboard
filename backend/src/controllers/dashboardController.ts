import { operation } from "../http.js";
import prisma from "../prisma.js";
import {
  groupInstallmentsByMonth,
  historySeries,
} from "../services/dashboardService.js";

export const getDashboard = operation("Erro no dashboard", async (req, res) => {
  const userId = req.userId;

  const now = new Date();
  const currentMonthStart = new Date(
    Date.UTC(now.getFullYear(), now.getMonth(), 1),
  );
  const nextMonthStart = new Date(
    Date.UTC(now.getFullYear(), now.getMonth() + 1, 1),
  );

  // 📄 Faturas do mês atual
  const invoices = await prisma.invoice.findMany({
    where: {
      card: { userId },
      referenceDate: {
        gte: currentMonthStart,
        lt: nextMonthStart,
      },
    },
  });

  const totalMonth = invoices.reduce(
    (sum, i) => sum + Number(i.totalAmount),
    0,
  );

  // 📦 Parcelas
  const installments = await prisma.installment.findMany({
    where: {
      purchase: {
        card: { userId },
      },
    },
  });

  const installmentsByMonth = groupInstallmentsByMonth(installments);

  const totalOpen = installments
    .filter((i) => !i.paid)
    .reduce((sum, i) => sum + Number(i.amount), 0);

  // 📊 Média mensal (últimos 12 meses)
  const lastYear = new Date();
  lastYear.setMonth(lastYear.getMonth() - 12);

  const lastInvoices = await prisma.invoice.findMany({
    where: {
      card: { userId },
      referenceDate: { gte: lastYear },
    },
  });

  const avgMonthly =
    lastInvoices.length > 0
      ? lastInvoices.reduce((sum, i) => sum + Number(i.totalAmount), 0) /
        lastInvoices.length
      : 0;

  // 📆 Média diária
  const today = now.getDate();
  const avgDaily = today > 0 ? totalMonth / today : 0;

  // 🎯 Meta (única)
  const goal = await prisma.goal.findUnique({
    where: { userId },
  });

  const goalValue = goal ? Number(goal.value) : null;

  const comparison = goalValue !== null ? totalMonth - goalValue : null;

  res.json({
    totalMonth,
    avgDaily,
    avgMonthly,
    totalOpen,
    goal: goalValue,
    comparison,
    installmentsByMonth,
  });
});

export const getHistory = operation("Erro no histórico", async (req, res) => {
  const userId = req.userId;
  const now = new Date();

  // 📄 invoices
  const invoices = await prisma.invoice.findMany({
    where: {
      card: { userId },
    },
  });

  // 📦 parcelas
  const installments = await prisma.installment.findMany({
    where: {
      purchase: {
        card: { userId },
      },
    },
  });

  // 🎯 meta única
  const goal = await prisma.goal.findUnique({
    where: { userId },
  });

  const goalValue = goal ? Number(goal.value) : 0;

  res.json(historySeries(now, invoices, installments, goalValue));
});
