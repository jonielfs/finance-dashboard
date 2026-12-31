import express from "express";
const router = express.Router();

import * as dashboardController from "../controllers/dashboardController.js";
import authMiddleware from "../middlewares/authMiddleware.js";

router.get("/", authMiddleware, dashboardController.getDashboard);
router.get("/history", authMiddleware, dashboardController.getHistory);

export default router;
