import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { authRouter } from "./routes/auth.js";
import { drugProductsRouter } from "./routes/drug-products.js";
import { medicationsRouter } from "./routes/medications.js";
import { closeDb, initDb, pool } from "./db.js";

const app = express();
const port = Number(process.env.PORT ?? 4000);
const frontendUrl = process.env.FRONTEND_URL ?? "http://localhost:5173";

app.set("trust proxy", 1);

app.use(
  cors({
    origin: frontendUrl,
    credentials: true,
  }),
);
app.use(express.json());
app.use(cookieParser());

app.get("/health", async (_req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "ok", database: "postgresql" });
  } catch {
    res.status(503).json({ status: "error", database: "postgresql" });
  }
});

app.use("/auth", authRouter);
app.use("/drug-products", drugProductsRouter);
app.use("/medications", medicationsRouter);

async function main() {
  await initDb();
  app.listen(port, () => {
    console.log(`API running on http://localhost:${port}`);
  });
}

main().catch((error) => {
  console.error("Failed to start API:", error);
  process.exit(1);
});

async function shutdown() {
  await closeDb();
  process.exit(0);
}

process.on("SIGINT", () => {
  void shutdown();
});
process.on("SIGTERM", () => {
  void shutdown();
});
