import { Prisma } from "./generated/prisma/client.js";
import type { RequestHandler, ErrorRequestHandler } from "express";
declare module "express-serve-static-core" {
  interface Request {
    userId: number;
  }
}
export function textField(value: unknown) {
  if (typeof value !== "string") throw new TypeError("Campo de texto inválido");
  return value;
}
type Handler = RequestHandler<
  Record<string, string>,
  unknown,
  Record<string, unknown>
>;
class OperationError extends Error {}
export function operation(message: string, handler: Handler): Handler {
  return async (req, res, next) => {
    try {
      await handler(req, res, next);
    } catch (cause) {
      next(new OperationError(message, { cause }));
    }
  };
}
export const errors: ErrorRequestHandler = (err: unknown, _req, res, next) => {
  const cause = err instanceof OperationError ? err.cause : err;
  res.locals.failure =
    cause instanceof Prisma.PrismaClientKnownRequestError
      ? ["P2002", "P2003", "P2025", "P2024"].includes(cause.code)
        ? cause.code
        : "PRISMA"
      : "UNKNOWN";
  if (res.headersSent) return next(err);
  if (err instanceof OperationError) {
    const detail =
      err.message === "Erro no login" && err.cause instanceof Error
        ? err.cause.message
        : undefined;
    return res.status(500).json({ error: err.message, detail });
  }
  if (err instanceof Error && err.message === "Not allowed by CORS")
    return res.status(403).json({ message: "CORS bloqueado" });
  return res.status(500).json({ message: "Erro interno do servidor" });
};
export const accessLog: RequestHandler = (req, res, next) => {
  const id = crypto.randomUUID(),
    start = performance.now();
  res.once("finish", () => {
    const route =
      typeof req.route?.path === "string"
        ? req.baseUrl + req.route.path
        : "unmatched";
    console.info(
      JSON.stringify({
        id,
        method: req.method,
        route,
        status: res.statusCode,
        failure: res.locals.failure,
        durationMs: Math.round(performance.now() - start),
      }),
    );
  });
  next();
};
