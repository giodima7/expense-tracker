import express from "express";
import {
  getBalanceSnapshot,
  getCategorySummary,
  getTotalSpend,
  listTransactions
} from "../services/transactionService.js";
import { refreshAccounts } from "../services/aggregatorService.js";

const router = express.Router();

router.get("/health", (_req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

router.get("/transactions", (req, res) => {
  const limit = Number(req.query.limit ?? 50);
  const transactions = listTransactions(limit);
  res.json({ transactions });
});

router.get("/summary", (req, res) => {
  const summary = {
    totalSpend: getTotalSpend(),
    categories: getCategorySummary(),
    balances: getBalanceSnapshot()
  };
  res.json(summary);
});

router.post("/sync", async (req, res) => {
  try {
    await refreshAccounts();
    res.status(200).json({ message: "Fetcher triggered" });
  } catch (err) {
    res.status(500).json({ message: "Sync failed", detail: err.message });
  }
});

export default router;
