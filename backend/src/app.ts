import { errors, accessLog } from "./http.js";

import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";

import authRoutes from "./routes/authRoutes.js";
import authMiddleware from "./middlewares/authMiddleware.js";

import cardRoutes from "./routes/cardRoutes.js";
import invoiceRoutes from "./routes/invoiceRoutes.js";
import purchaseRoutes from "./routes/purchaseRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import goalRoutes from "./routes/goalRoutes.js";

const app = express();

app.set("trust proxy", 1);

// 🔐 Segurança
app.use(accessLog);
app.use(helmet());

// 🌐 CORS configurado corretamente
const allowedOrigins = process.env.CORS_ORIGINS
  ? process.env.CORS_ORIGINS.split(",").map((o) => o.trim())
  : [];

app.use(
  cors({
    origin: (origin, callback) => {
      // permite requests sem origin (Postman, mobile)
      if (!origin) return callback(null, true);

      // permite explicitamente configurados + localhost (dev)
      if (
        allowedOrigins.includes(origin) ||
        origin.startsWith("http://localhost") ||
        origin.startsWith("http://127.0.0.1")
      ) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  }),
);

// 📦 Body parser
app.use(express.json());

app.use(cookieParser());

// 🔓 Rotas públicas
app.use("/auth", authRoutes);

// 🔒 Rotas protegidas
app.use("/cards", cardRoutes);
app.use("/invoices", invoiceRoutes);
app.use("/purchases", purchaseRoutes);
app.use("/dashboard", dashboardRoutes);
app.use("/goal", goalRoutes);

// 🔐 Rota de teste protegida
app.get("/protected", authMiddleware, (req, res) => {
  res.json({
    message: "Acesso permitido",
    userId: req.userId,
  });
});

// 🩺 Health check
app.get("/", (req, res) => {
  res.send("API rodando 🚀");
});

app.use(errors);
export default app;
