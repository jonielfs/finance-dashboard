import { jwtSecret } from "../config.js";
import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";

const auth: RequestHandler = (req, res, next) => {
  const token = req.cookies?.token || req.headers.authorization?.split(" ")[1];

  if (typeof token !== "string" || !token) return res.sendStatus(401);

  try {
    const decoded = jwt.verify(token, jwtSecret);
    if (typeof decoded === "string" || !Number.isSafeInteger(decoded.userId))
      return res.sendStatus(401);
    req.userId = decoded.userId;

    next();
  } catch {
    return res.sendStatus(401);
  }
};
export default auth;
