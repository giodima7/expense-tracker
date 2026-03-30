import fetch from "node-fetch";
import { NORDIGEN_SECRET_ID, NORDIGEN_SECRET_KEY } from "../config/index.js";

const BASE_URL = "https://ob.nordigen.com/api/v2";

class NordigenClient {
  token = null;
  tokenExpiresAt = null;

  async request(path, options = {}) {
    await this.ensureToken();
    const url = `${BASE_URL}${path}`;
    const response = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.token}`,
        ...(options.headers ?? {})
      }
    });

    if (!response.ok) {
      const payload = await response.text();
      throw new Error(`Nordigen API error (${response.status}): ${payload}`);
    }

    return response.json();
  }

  async ensureToken() {
    const hasValidToken = this.token && this.tokenExpiresAt && Date.now() < this.tokenExpiresAt;
    if (hasValidToken) {
      return;
    }

    const body = {
      secret_id: NORDIGEN_SECRET_ID,
      secret_key: NORDIGEN_SECRET_KEY
    };

    const res = await fetch(`${BASE_URL}/token/new/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(body)
    });

    if (!res.ok) {
      const errBody = await res.text();
      throw new Error(`Unable to fetch Nordigen token (${res.status}): ${errBody}`);
    }

    const data = await res.json();
    this.token = data.access;
    this.tokenExpiresAt = Date.now() + 14 * 60 * 1000;
  }

  async fetchTransactions(accountId, params = {}) {
    const query = new URLSearchParams(params).toString();
    const path = `/accounts/${accountId}/transactions/` + (query ? `?${query}` : "");
    return this.request(path);
  }

  async fetchAccountBalances(accountId) {
    return this.request(`/accounts/${accountId}/balances/`);
  }
}

export default new NordigenClient();
