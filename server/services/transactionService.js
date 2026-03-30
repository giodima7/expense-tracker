import db from "../data/db.js";
import { categorizeTransaction } from "../categories/ruleBook.js";

const upsertAccountStmt = db.prepare(`
  INSERT INTO accounts (id, name, institution, balance, currency, updated_at)
  VALUES (@id, @name, @institution, @balance, @currency, CURRENT_TIMESTAMP)
  ON CONFLICT(id) DO UPDATE SET
    name = excluded.name,
    institution = excluded.institution,
    balance = excluded.balance,
    currency = excluded.currency,
    updated_at = CURRENT_TIMESTAMP
`);

const insertTransactionStmt = db.prepare(`
  INSERT OR REPLACE INTO transactions
    (id, account_id, amount, currency, booking_date, description, merchant, category, raw_payload)
  VALUES (@id, @account_id, @amount, @currency, @booking_date, @description, @merchant, @category, @raw_payload)
`);

const insertManyTransactions = db.transaction((transactions) => {
  for (const txn of transactions) {
    insertTransactionStmt.run(txn);
  }
});

export const saveAccountWithTransactions = (accountMeta, transactions = []) => {
  upsertAccountStmt.run({
    id: accountMeta.id,
    name: accountMeta.name,
    institution: accountMeta.institution,
    balance: accountMeta.balance ?? 0,
    currency: accountMeta.currency ?? "EUR"
  });

  const payload = transactions.map((txn) => {
    const category = categorizeTransaction(txn.description, txn.merchant);
    return {
      id: txn.id,
      account_id: accountMeta.id,
      amount: txn.amount,
      currency: txn.currency ?? accountMeta.currency ?? "EUR",
      booking_date: txn.booking_date ?? txn.bookingDate ?? txn.date,
      description: txn.description ?? txn.remittanceInformation ?? txn.narrative ?? "",
      merchant: txn.merchant ?? txn.counterpartyName ?? txn.merchantName ?? "",
      category,
      raw_payload: JSON.stringify(txn)
    };
  });

  insertManyTransactions(payload);
};

export const listTransactions = (limit = 50) => {
  return db
    .prepare(
      `SELECT t.id, t.account_id, t.amount, t.currency, t.booking_date, t.description, t.merchant, t.category, a.name as account_name
       FROM transactions t
       LEFT JOIN accounts a ON a.id = t.account_id
       ORDER BY booking_date DESC, created_at DESC
       LIMIT ?`
    )
    .all(limit);
};

export const getCategorySummary = () => {
  return db
    .prepare(
      `SELECT category, ROUND(ABS(SUM(amount)) , 2) as total
       FROM transactions
       GROUP BY category
       ORDER BY total DESC`
    )
    .all();
};

export const getBalanceSnapshot = () => {
  return db
    .prepare(`SELECT id, name, institution, balance, currency, updated_at FROM accounts ORDER BY updated_at DESC`)
    .all();
};

export const getTotalSpend = () => {
  const row = db
    .prepare(
      `SELECT ROUND(ABS(SUM(amount)), 2) as total
       FROM transactions
       WHERE amount < 0`
    )
    .get();
  return row?.total ?? 0;
};
