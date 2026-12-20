import { request } from "../../shared/api/client.js";

export async function listContacts({
  page = 1,
  pageSize = 100,
  q = "",
  contact_type = "",
  department_type = "",
} = {}) {
  const params = new URLSearchParams({ page, page_size: pageSize });
  if (q) params.set("q", q);
  if (contact_type) params.set("contact_type", contact_type);
  if (department_type) params.set("department_type", department_type);
  return request(`/crm/contacts?${params}`);
}

// Fields that must be sent as numbers (if added later) — empty strings become null.
const NUMERIC_FIELDS = [];

// Fields that must be sent as ISO date strings (YYYY-MM-DD) — empty strings become null.
const DATE_FIELDS = [];

// Email fields to normalize to lowercase.
const EMAIL_FIELDS = ["email", "secondary_email"];

function normalizeContact(contact) {
  const out = { ...contact };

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

export const createContact = (csrfToken, contact) =>
  request("/crm/contacts", {
    method: "POST",
    csrfToken,
    body: JSON.stringify(normalizeContact(contact)),
  });

export const updateContact = (csrfToken, contactId, changes) =>
  request(`/crm/contacts/${contactId}`, {
    method: "PATCH",
    csrfToken,
    body: JSON.stringify(normalizeContact(changes)),
  });

export const deleteContact = (csrfToken, contactId) =>
  request(`/crm/contacts/${contactId}`, {
    method: "DELETE",
    csrfToken,
  });