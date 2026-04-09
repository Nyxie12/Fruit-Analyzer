import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import express from "express";
import cors from "cors";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const { analyzeFruit, detectFruit } = await import("./claude.js");

const app = express();
app.use(cors());
app.use(express.json({ limit: "10mb" }));

if (!process.env.ANTHROPIC_API_KEY) {
  console.warn("[server] WARNING: ANTHROPIC_API_KEY is not set. API calls will fail.");
}

app.post("/api/detect", async (req, res) => {
  const { imageBase64 } = req.body ?? {};
  if (typeof imageBase64 !== "string" || !imageBase64) {
    return res.status(400).json({ error: "imageBase64 is required" });
  }
  try {
    const fruitPresent = await detectFruit(imageBase64);
    res.json({ fruitPresent });
  } catch (err) {
    console.error("[detect]", err);
    res.status(500).json({ error: err instanceof Error ? err.message : "unknown error" });
  }
});

app.post("/api/analyze", async (req, res) => {
  const { imageBase64 } = req.body ?? {};
  if (typeof imageBase64 !== "string" || !imageBase64) {
    return res.status(400).json({ error: "imageBase64 is required" });
  }
  try {
    const result = await analyzeFruit(imageBase64);
    res.json(result);
  } catch (err) {
    console.error("[analyze]", err);
    res.status(500).json({ error: err instanceof Error ? err.message : "unknown error" });
  }
});

// In production, serve the built web app.
const webDist = path.resolve(__dirname, "../../web/dist");
app.use(express.static(webDist));

const PORT = Number(process.env.PORT ?? 3000);
app.listen(PORT, () => {
  console.log(`[server] listening on http://localhost:${PORT}`);
});
