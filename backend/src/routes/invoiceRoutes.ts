import express from "express";
const router = express.Router();

import * as invoiceController from "../controllers/invoiceController.js";
import authMiddleware from "../middlewares/authMiddleware.js";

router.post("/", authMiddleware, invoiceController.createInvoice);
router.get("/", authMiddleware, invoiceController.getInvoices);
router.put("/:id", authMiddleware, invoiceController.updateInvoice);
router.get("/suggested", authMiddleware, invoiceController.getSuggestedInvoice);
router.delete("/:id", authMiddleware, invoiceController.deleteInvoice);

export default router;
