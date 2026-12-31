import express from "express";
const router = express.Router();

import * as purchaseController from "../controllers/purchaseController.js";
import authMiddleware from "../middlewares/authMiddleware.js";

router.post("/", authMiddleware, purchaseController.createPurchase);
router.get("/", authMiddleware, purchaseController.getPurchases); // 👈 ESSENCIAL
router.delete("/:id", authMiddleware, purchaseController.deletePurchase);

export default router;
