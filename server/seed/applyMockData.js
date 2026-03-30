import { refreshAccounts } from "../services/aggregatorService.js";

refreshAccounts()
  .then(() => {
    console.log("Seed complete (mock/fallback data applied)");
  })
  .catch((err) => {
    console.error("Seed failed", err);
    process.exit(1);
  });
