const ruleBook = [
  { category: "Groceries", keywords: ["supermarket", "market", "coop", "grocery", "esselunga", "carrefour"] },
  { category: "Transport", keywords: ["uber", "taxi", "train", "bus", "recharge"] },
  { category: "Bills", keywords: ["subscription", "spotify", "netflix", "apple.com", "amazon"] },
  { category: "Eating Out", keywords: ["restaurant", "cafe", "bar", "ristorante"] },
  { category: "Travel", keywords: ["hotel", "airbnb", "flight", "booking"] },
  { category: "Health", keywords: ["pharmacy", "farmacia", "clinic", "hmo"] }
];

const normalize = (value = "") => value.toLowerCase();

export const categorizeTransaction = (description = "", merchant = "") => {
  const haystack = `${description} ${merchant}`.toLowerCase();
  for (const rule of ruleBook) {
    if (rule.keywords.some((keyword) => haystack.includes(keyword))) {
      return rule.category;
    }
  }
  return "Uncategorized";
};
