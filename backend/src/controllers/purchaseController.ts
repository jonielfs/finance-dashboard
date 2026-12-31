import { operation, textField } from "../http.js";
import prisma from "../prisma.js";
import { generateInstallments } from "../services/installmentService.js";

function parseStartMonth(startMonthStr: unknown) {
  if (!startMonthStr) return new Date(); // fallback (segurança)

  const [year, month] = textField(startMonthStr).split("-");
  return new Date(Number(year), Number(month) - 1, 1);
}

export const createPurchase = operation(
  "Erro ao criar compra",
  async (req, res) => {
    const { description, totalAmount, installments, startMonth, cardId } =
      req.body;

    if (!description || !totalAmount || !installments || !cardId) {
      return res.status(400).json({ error: "Dados obrigatórios" });
    }

    const card = await prisma.creditCard.findFirst({
      where: {
        id: Number(cardId),
        userId: req.userId,
      },
    });

    if (!card) {
      return res.status(404).json({ error: "Cartão não encontrado" });
    }

    const parsedStartMonth = parseStartMonth(startMonth);

    const installmentsData = generateInstallments(
      Number(totalAmount),
      Number(installments),
      parsedStartMonth,
    );

    const purchase = await prisma.purchase.create({
      data: {
        description: textField(description),
        totalAmount: Number(totalAmount),
        installments: Number(installments),
        startMonth: parsedStartMonth,
        cardId: Number(cardId),
        installmentsList: {
          create: installmentsData,
        },
      },
      include: {
        installmentsList: true,
      },
    });

    res.status(201).json({
      ...purchase,
      totalAmount: Number(purchase.totalAmount),
      installmentsList: purchase.installmentsList.map((i) => ({
        ...i,
        amount: Number(i.amount),
      })),
    });
  },
);

export const getPurchases = operation(
  "Erro ao buscar compras",
  async (req, res) => {
    const purchases = await prisma.purchase.findMany({
      where: {
        card: {
          userId: req.userId,
        },
      },
      include: {
        installmentsList: true,
      },
      orderBy: {
        startMonth: "desc", // 👈 importante (mais recente primeiro)
      },
    });

    res.json(
      purchases.map((p) => ({
        ...p,
        totalAmount: Number(p.totalAmount),
        installmentsList: p.installmentsList.map((i) => ({
          ...i,
          amount: Number(i.amount),
        })),
      })),
    );
  },
);

export const deletePurchase = operation(
  "Erro ao deletar compra",
  async (req, res) => {
    const { id } = req.params;

    const purchase = await prisma.purchase.findFirst({
      where: {
        id: Number(id),
        card: {
          userId: req.userId,
        },
      },
    });

    if (!purchase) {
      return res.status(404).json({ error: "Compra não encontrada" });
    }

    await prisma.purchase.delete({
      where: { id: Number(id) },
    });

    res.json({ success: true });
  },
);
