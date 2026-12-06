import { request } from "../../shared/api/client.js";

export async function listDeals({ page = 1, pageSize = 100, q = "", stage = "" } = {}) {
  const params = new URLSearchParams({ page, page_size: pageSize });
  if (q) params.set("q", q);
  if (stage) params.set("stage", stage);
  return request(`/crm/deals?${params}`);
}

// Fields that must be sent as numbers (Decimal) — empty strings become null.
const NUMERIC_FIELDS = [
  "amount", "quantity_tolerance", "total_payments_received",
];

// Fields that must be sent as ISO date-time strings — empty strings become null.
const DATETIME_FIELDS = ["order_won_date", "next_follow_up_date_time", "lead_receive_date_time"];

function normalizeDeal(deal) {
  const out = { ...deal };

  // 1. Blank strings → null for nullable text fields so the API doesn't store "".
  for (const key of Object.keys(out)) {
    if (typeof out[key] === "string" && out[key].trim() === "") out[key] = null;
  }

  // 2. Numeric coercion — strip commas/currency symbols, fall back to null.
  for (const key of NUMERIC_FIELDS) {
    if (out[key] == null || out[key] === "") { out[key] = null; continue; }
    const n = Number(String(out[key]).replace(/[₹,\s]/g, ""));
    out[key] = Number.isFinite(n) ? n : null;
  }

  // 3. Date-time normalization — accept Date objects or ISO input values; blanks → null.
  for (const key of DATETIME_FIELDS) {
    const v = out[key];
    if (v == null || v === "") { out[key] = null; continue; }
    if (v instanceof Date && !isNaN(v)) out[key] = v.toISOString();
    // else: assume already an ISO string from <input type="datetime-local"> or API payload.
  }

  // 4. Boolean coercion for checkbox fields.
  if ("gupshup_whatsapp_opt_in" in out) out.gupshup_whatsapp_opt_in = Boolean(out.gupshup_whatsapp_opt_in);

  return out;
}

export const createDeal = (csrfToken, deal) => request("/crm/deals", {
  method: "POST", csrfToken, body: JSON.stringify(normalizeDeal(deal)),
});

export const updateDeal = (csrfToken, dealId, changes) => request(`/crm/deals/${dealId}`, {
  method: "PATCH", csrfToken, body: JSON.stringify(normalizeDeal(changes)),
});

export const deleteDeal = (csrfToken, dealId) => request(`/crm/deals/${dealId}`, {
  method: "DELETE", csrfToken,
});