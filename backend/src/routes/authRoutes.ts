import express from "express";
const router = express.Router();

import { register, login, logout } from "../controllers/authController.js";
import { registerLimiter, loginLimiter } from "../middlewares/rateLimit.js";

router.post("/register", registerLimiter, register);
router.post("/login", loginLimiter, login);
router.post("/logout", loginLimiter, logout);

export default router;
