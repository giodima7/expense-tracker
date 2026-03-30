import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import router from "./routes/api.js";
import { PORT } from "./config/index.js";
import { refreshAccounts } from "./services/aggregatorService.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.join(__dirname, "public");

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api", router);
app.use(express.static(publicDir));

app.get("/", (req, res) => {
  res.sendFile(path.join(publicDir, "index.html"));
});

app.get("*", (req, res) => {
  res.status(404).json({ message: "Not found" });
});

refreshAccounts()
  .then(() => console.log("Initial aggregator sync complete"))
  .catch((err) => console.error("Aggregator sync failed", err));

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
