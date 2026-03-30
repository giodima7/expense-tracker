const { useState, useEffect, createElement: h } = React;
const { createRoot } = ReactDOM;

const formatCurrency = (value, currency = "EUR") => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency
  }).format(value);
};

const SummaryCard = ({ title, value }) =>
  h(
    "div",
    { className: "card" },
    h("h3", null, title),
    h("p", null, value)
  );

const TransactionRow = ({ transaction }) =>
  h(
    "tr",
    null,
    h("td", null, transaction.booking_date),
    h("td", null, transaction.description || "—"),
    h("td", null, h("span", { className: "tag" }, transaction.category)),
    h("td", null, transaction.account_name ?? transaction.account_id),
    h("td", null, formatCurrency(transaction.amount, transaction.currency))
  );

const App = () => {
  const [summary, setSummary] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    const results = [];
    fetch("/api/summary")
      .then((res) => res.json())
      .then((body) => {
        results[0] = body;
        return fetch("/api/transactions?limit=15");
      })
      .then((res) => res.json())
      .then((body) => {
        results[1] = body;
      })
      .then(() => {
        setSummary(results[0]);
        setTransactions(results[1]?.transactions ?? []);
        setStatus("ready");
      })
      .catch((err) => {
        setStatus("error");
        console.error(err);
      });
  }, []);

  return h(
    "main",
    { className: "app-shell" },
    h(
      "header",
      { className: "header" },
      h("h1", null, "Expense Tracker"),
      h("p", { className: "muted" }, "Aggregated view across your bank feeds")
    ),
    summary &&
      h(
        "section",
        { className: "cards" },
        h(SummaryCard, {
          title: "Total spend",
          value: formatCurrency(summary.totalSpend, summary.balances?.[0]?.currency ?? "EUR")
        }),
        h(SummaryCard, {
          title: "Linked accounts",
          value: summary.balances?.length ?? 0
        })
      ),
    h(
      "section",
      { className: "card" },
      h("h3", null, "Category breakdown"),
      summary &&
        h(
          "ul",
          null,
          summary.categories.map((category) =>
            h(
              "li",
              { key: category.category },
              `${category.category}: ${formatCurrency(category.total)}`
            )
          )
        )
    ),
    h(
      "section",
      { className: "transactions" },
      h("h3", null, "Recent transactions"),
      status === "error" &&
        h("p", { className: "muted" }, "Unable to load transactions right now."),
      h(
        "table",
        null,
        h(
          "thead",
          null,
          h(
            "tr",
            null,
            h("th", null, "Date"),
            h("th", null, "Description"),
            h("th", null, "Category"),
            h("th", null, "Account"),
            h("th", null, "Amount")
          )
        ),
        h(
          "tbody",
          null,
          transactions.map((txn) =>
            h(TransactionRow, { key: txn.id, transaction: txn })
          )
        )
      )
    )
  );
};

createRoot(document.getElementById("root")).render(h(App));
