import express from "express";
const router = express.Router();

import * as goalController from "../controllers/goalController.js";
import authMiddleware from "../middlewares/authMiddleware.js";

router.post("/", authMiddleware, goalController.setGoal);
router.get("/", authMiddleware, goalController.getGoal);

export default router;
