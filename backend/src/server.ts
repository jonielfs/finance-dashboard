import "./config.js";
import app from "./app.js";
import prisma from "./prisma.js";
const server = app.listen(Number(process.env.PORT || 3001), () =>
  console.info(
    JSON.stringify({ event: "listening", address: server.address() }),
  ),
);
for (const signal of ["SIGTERM", "SIGINT"] as const) {
  process.once(signal, () =>
    server.close(() => {
      void prisma.$disconnect();
    }),
  );
}
