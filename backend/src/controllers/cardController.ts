import { operation, textField } from "../http.js";
import prisma from "../prisma.js";

// Criar cartão
export const createCard = operation(
  "Erro ao criar cartão",
  async (req, res) => {
    const { name } = req.body;

    if (!name) {
      return res.status(400).json({ error: "Nome é obrigatório" });
    }

    const card = await prisma.creditCard.create({
      data: {
        name: textField(name),
        userId: req.userId,
      },
    });

    res.status(201).json(card);
  },
);

// Listar cartões do usuário
export const getCards = operation(
  "Erro ao buscar cartões",
  async (req, res) => {
    const cards = await prisma.creditCard.findMany({
      where: {
        userId: req.userId,
      },
    });

    res.json(cards);
  },
);

export const deleteCard = operation(
  "Erro ao deletar cartão",
  async (req, res) => {
    const { id } = req.params;

    const card = await prisma.creditCard.findFirst({
      where: {
        id: Number(id),
        userId: req.userId,
      },
    });

    if (!card) {
      return res.status(404).json({ error: "Cartão não encontrado" });
    }

    await prisma.creditCard.delete({
      where: { id: Number(id) },
    });

    res.json({ message: "Cartão deletado com sucesso" });
  },
);
