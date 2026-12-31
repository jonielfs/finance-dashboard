import express from "express";
const router = express.Router();

import * as cardController from "../controllers/cardController.js";
import authMiddleware from "../middlewares/authMiddleware.js";

router.post("/", authMiddleware, cardController.createCard);
router.get("/", authMiddleware, cardController.getCards);
router.delete("/:id", authMiddleware, cardController.deleteCard);

export default router;
