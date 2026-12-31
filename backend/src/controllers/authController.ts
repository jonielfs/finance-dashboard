import { jwtSecret, registerKey as requiredKey } from "../config.js";
import { operation, textField } from "../http.js";
import prisma from "../prisma.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

async function findAuthUser(email: unknown) {
  const user = await prisma.user.findUnique({
    where: { email: textField(email) },
  });
  // Prisma 6 rejected this legacy row before either authentication flow.
  if (user?.createdAt === null) {
    throw new Error("Data de cadastro ausente");
  }
  return user;
}

export const register = operation("Erro ao criar usuário", async (req, res) => {
  const { email, password, registerKey } = req.body;

  // 🔐 Validação da chave
  if (registerKey !== requiredKey) {
    return res.status(403).json({ error: "Acesso negado" });
  }

  // Validação básica
  if (!email || !password) {
    return res.status(400).json({ error: "Email e senha são obrigatórios" });
  }

  // Verifica se já existe
  const userExists = await findAuthUser(email);

  if (userExists) {
    return res.status(400).json({ error: "Não foi possível criar usuário" });
  }

  // Criptografa senha
  const hashedPassword = await bcrypt.hash(textField(password), 10);

  // Cria usuário
  const user = await prisma.user.create({
    data: {
      email: textField(email),
      password: hashedPassword,
    },
  });

  res.status(201).json({
    id: user.id,
    email: user.email,
  });
});

export const login = operation("Erro no login", async (req, res) => {
  const { email, password } = req.body;

  const user = await findAuthUser(email);

  if (!user) {
    return res.status(401).json({ error: "Credenciais inválidas" });
  }

  const valid = await bcrypt.compare(textField(password), user.password);

  if (!valid) {
    return res.status(401).json({ error: "Credenciais inválidas" });
  }

  const token = jwt.sign({ userId: user.id }, jwtSecret, { expiresIn: "1d" });

  const isProduction =
    process.env.COOKIE_SECURE === "true" ||
    req.secure ||
    req.headers["x-forwarded-proto"] === "https";

  res.cookie("token", token, {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    maxAge: 1000 * 60 * 60 * 12,
  });

  res.json({
    message: "Login realizado com sucesso",
    token, // 👈 mantém temporariamente (compatibilidade)
  });
});

export const logout: import("express").RequestHandler = (_req, res) => {
  const isProduction = process.env.NODE_ENV === "production";

  res.clearCookie("token", {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
  });

  res.json({ message: "Logout realizado com sucesso" });
};
