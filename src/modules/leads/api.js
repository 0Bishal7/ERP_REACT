

// import { request } from "../../shared/api/client.js";

// export async function listLeads({ page = 1, pageSize = 100, q = "", status = "" } = {}) {
//   const params = new URLSearchParams({ page, page_size: pageSize });
//   if (q) params.set("q", q);
//   if (status) params.set("status", status);
//   return request(`/crm/leads?${params}`);
// }

// // Fields that must be sent as numbers (Decimal / int) — empty strings become null.
// const NUMERIC_FIELDS = [
//   "bg_amount", "emd_amount", "annual_revenue", "no_of_employees",
//   "enquiry_quantity", "total_enquiry_qty", "tolerance_qty",
// ];

// // Fields that must be sent as ISO date strings (YYYY-MM-DD) — empty strings become null.
// const DATE_FIELDS = ["bg_validity_date", "emd_validity_date"];

// function normalizeLead(lead) {
//   const out = { ...lead };

//   // 1. Blank strings → null for nullable text fields so the API doesn't store "".
//   for (const key of Object.keys(out)) {
//     if (typeof out[key] === "string" && out[key].trim() === "") out[key] = null;
//   }

//   // 2. Numeric coercion — strip commas/currency symbols, fall back to null.
//   for (const key of NUMERIC_FIELDS) {
//     if (out[key] == null || out[key] === "") { out[key] = null; continue; }
//     const n = Number(String(out[key]).replace(/[₹,\s]/g, ""));
//     out[key] = Number.isFinite(n) ? n : null;
//   }

//   // 3. Date normalization — accept Date objects or ISO input values; blanks → null.
//   for (const key of DATE_FIELDS) {
//     const v = out[key];
//     if (v == null || v === "") { out[key] = null; continue; }
//     if (v instanceof Date && !isNaN(v)) out[key] = v.toISOString().slice(0, 10);
//     // else: assume already "YYYY-MM-DD" from <input type="date">
//   }

//   // 4. Boolean coercion for checkbox fields.
//   if ("email_opt_out" in out) out.email_opt_out = Boolean(out.email_opt_out);

//   return out;
// }

// export const createLead = (csrfToken, lead) => request("/crm/leads", {
//   method: "POST", csrfToken, body: JSON.stringify(normalizeLead(lead)),
// });

// export const updateLead = (csrfToken, leadId, changes) => request(`/crm/leads/${leadId}`, {
//   method: "PATCH", csrfToken, body: JSON.stringify(normalizeLead(changes)),
// });

// export const deleteLead = (csrfToken, leadId) => request(`/crm/leads/${leadId}`, {
//   method: "DELETE", csrfToken,
// });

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
    // else: assume already "YYYY-MM-DD" from <input type="date">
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