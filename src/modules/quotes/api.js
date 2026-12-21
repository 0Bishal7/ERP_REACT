import { request } from "../../shared/api/client.js";

export async function listQuotes({
  page = 1,
  pageSize = 100,
  q = "",
  quote_stage = "",
  customer_name = "",
} = {}) {
  const params = new URLSearchParams({ page, page_size: pageSize });
  if (q) params.set("q", q);
  if (quote_stage) params.set("quote_stage", quote_stage);
  if (customer_name) params.set("customer_name", customer_name);
  return request(`/crm/quotes?${params}`);
}

// Fields that must be sent as numbers — empty strings become null.
const NUMERIC_FIELDS = [
  "total_quoted_qty",
  "sub_total",
  "total_tax",
  "grand_total",
  "freight_charge",
  "miscellaneous_charges",
  "total",
  "size",
  "qty",
  "price",
  "amount",
  "delivery_address_latitude",
  "delivery_address_longitude",
];

// Fields that must be sent as ISO date strings (YYYY-MM-DD) — empty strings become null.
const DATE_FIELDS = [
  "quote_valid_till",
  "rate_approval_date",
  "chaseup1",
  "chaseup2",
];

// Email fields to normalize to lowercase.
const EMAIL_FIELDS = [];

function normalizeQuote(quote) {
  const out = { ...quote };

  // 1. Blank strings → null for nullable text fields so the API doesn't store "".
  for (const key of Object.keys(out)) {
    if (typeof out[key] === "string" && out[key].trim() === "") out[key] = null;
  }

  // 2. Numeric coercion — strip commas/currency symbols, fall back to null.
  for (const key of NUMERIC_FIELDS) {
    if (out[key] == null || out[key] === "") {
      out[key] = null;
      continue;
    }
    const n = Number(String(out[key]).replace(/[₹,\s]/g, ""));
    out[key] = Number.isFinite(n) ? n : null;
  }

  // 3. Date normalization — accept Date objects or ISO input values; blanks → null.
  for (const key of DATE_FIELDS) {
    const v = out[key];
    if (v == null || v === "") {
      out[key] = null;
      continue;
    }
    if (v instanceof Date && !isNaN(v)) out[key] = v.toISOString().slice(0, 10);
  }

  // 4. Boolean coercion for checkbox/radio fields.
  if ("convertible_to_so" in out) {
    out.convertible_to_so = Boolean(out.convertible_to_so);
  }

  return out;
}

export const createQuote = (csrfToken, quote) =>
  request("/crm/quotes", {
    method: "POST",
    csrfToken,
    body: JSON.stringify(normalizeQuote(quote)),
  });

export const updateQuote = (csrfToken, quoteId, changes) =>
  request(`/crm/quotes/${quoteId}`, {
    method: "PATCH",
    csrfToken,
    body: JSON.stringify(normalizeQuote(changes)),
  });

export const deleteQuote = (csrfToken, quoteId) =>
  request(`/crm/quotes/${quoteId}`, {
    method: "DELETE",
    csrfToken,
  });