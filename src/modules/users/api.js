import { request } from "../../shared/api/client.js";

export async function listCustomers({
  page = 1,
  pageSize = 100,
  q = "",
  company_status = "",
  customer_type = "",
} = {}) {
  const params = new URLSearchParams({ page, page_size: pageSize });
  if (q) params.set("q", q);
  if (company_status) params.set("company_status", company_status);
  if (customer_type) params.set("customer_type", customer_type);
  return request(`/crm/customers?${params}`);
}

// Fields that must be sent as numbers (Decimal / int) — empty strings become null.
const NUMERIC_FIELDS = [
  "registered_latitude",
  "registered_longitude",
  "corporate_latitude",
  "corporate_longitude",
];

// Fields that must be sent as ISO date strings (YYYY-MM-DD) — empty strings become null.
const DATE_FIELDS = [];

// Email fields to normalize to lowercase.
const EMAIL_FIELDS = ["email"];

function normalizeCustomer(customer) {
  const out = { ...customer };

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

  // 4. Lowercase email fields.
  for (const key of EMAIL_FIELDS) {
    if (typeof out[key] === "string") out[key] = out[key].trim().toLowerCase();
  }

  // 5. Boolean coercion for checkbox fields.
  if ("gupshup_whatsapp_opt_in" in out) {
    out.gupshup_whatsapp_opt_in = Boolean(out.gupshup_whatsapp_opt_in);
  }

  return out;
}

export const createCustomer = (csrfToken, customer) =>
  request("/crm/customers", {
    method: "POST",
    csrfToken,
    body: JSON.stringify(normalizeCustomer(customer)),
  });

export const updateCustomer = (csrfToken, customerId, changes) =>
  request(`/crm/customers/${customerId}`, {
    method: "PATCH",
    csrfToken,
    body: JSON.stringify(normalizeCustomer(changes)),
  });

export const deleteCustomer = (csrfToken, customerId) =>
  request(`/crm/customers/${customerId}`, {
    method: "DELETE",
    csrfToken,
  });

export const listUsers = () => request("/users");
export const listRoles = () => request("/roles");
export const createUser = (csrfToken, user) => request("/users", {
  method: "POST",
  csrfToken,
  body: JSON.stringify(user),
});
export const updateUser = (csrfToken, userId, changes) => request(`/users/${userId}`, {
  method: "PATCH",
  csrfToken,
  body: JSON.stringify(changes),
});
export const resetUserPassword = (csrfToken, userId, password) => request(`/users/${userId}/password`, {
  method: "POST",
  csrfToken,
  body: JSON.stringify({ password }),
});
