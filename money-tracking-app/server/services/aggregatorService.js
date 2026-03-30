import aggregatorClient from "../aggregator/nordigenClient.js";
import { NORDIGEN_ACCOUNT_IDS } from "../config/index.js";
import mockData from "../seed/mockTransactions.json" assert { type: "json" };
import { saveAccountWithTransactions } from "./transactionService.js";

const adaptNordigenTransactions = (payload) => {
  const booked = payload?.transactions?.booked ?? [];
  return booked.map((txn) => ({
    id: txn?.transactionId ?? txn?.id ?? `${payload?.accountId ?? "unknown"}-${txn?.bookingDate ?? txn?.date ?? ""}`,
    amount: Number(txn?.transactionAmount?.amount ?? txn?.amount?.amount ?? 0),
    currency: txn?.transactionAmount?.currency ?? txn?.amount?.currency ?? "EUR",
    booking_date: txn?.bookingDate ?? txn?.valueDate ?? txn?.date,
    description: txn?.remittanceInformationStructured ?? txn?.remittanceInformationUnstructured ?? txn?.description ?? "",
    merchant: txn?.counterpartyName ?? txn?.merchantName ?? txn?.description ?? ""
  }));
};

const adaptBalances = (payload) => {
  const balance = payload?.balances?.[0];
  return {
    balance: Number(balance?.balance ?? 0),
    currency: balance?.currency ?? "EUR"
  };
};

const fetchAggregatedAccounts = async () => {
  if (NORDIGEN_ACCOUNT_IDS.length === 0) {
    throw new Error("No Nordigen account IDs configured.");
  }

  const accounts = [];
  const today = new Date().toISOString().slice(0, 10);
  const fromDate = "2026-01-01";

  for (const accountId of NORDIGEN_ACCOUNT_IDS) {
    const transactionsPayload = await aggregatorClient.fetchTransactions(accountId, { date_from: fromDate, date_to: today });
    const balancesPayload = await aggregatorClient.fetchAccountBalances(accountId);
    const adaptedTransactions = adaptNordigenTransactions(transactionsPayload);
    const { balance, currency } = adaptBalances(balancesPayload);

    accounts.push({
      accountId,
      name: `Nordigen account ${accountId}`,
      institution: "Nordigen-linked",
      currency,
      balance,
      transactions: adaptedTransactions
    });
  }

  return accounts;
};

export const refreshAccounts = async () => {
  let accounts;
  try {
    accounts = await fetchAggregatedAccounts();
  } catch (err) {
    console.warn("Aggregator sync failed, falling back to mock data:", err.message);
    accounts = mockData;
  }

  for (const account of accounts) {
    saveAccountWithTransactions(
      {
        id: account.accountId,
        name: account.name,
        institution: account.institution,
        balance: account.balance,
        currency: account.currency
      },
      account.transactions
    );
  }
};
