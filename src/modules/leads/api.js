

import { request } from "../../shared/api/client.js";
import { createContact } from "../contacts/api.js";
import { createDeal } from "../deals/api.js";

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

function numericOrNull(value) {
  if (value == null || value === "") return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function buildContactFromCustomer(customer) {
  const name = customer.customer_name || "New customer";

  return {
    first_name: name,
    last_name: "Primary contact",
    customer_name: name,
    email: customer.email,
    mobile_1: customer.mobile,
    landline_no: customer.landline_phone,
    account_level: customer.account_level,
    contact_type: "Customer",
    department_type: "Sales/Marketing",
    gupshup_whatsapp_opt_in: customer.gupshup_whatsapp_opt_in,
    mailing_country_region: customer.registered_country_region,
    mailing_flat_no: customer.registered_flat_no,
    mailing_street_address: customer.registered_street_address,
    mailing_city: customer.registered_city,
    mailing_state_province: customer.registered_state_province,
    mailing_zip_postal_code: customer.registered_zip_postal_code,
    mailing_latitude: numericOrNull(customer.registered_latitude),
    mailing_longitude: numericOrNull(customer.registered_longitude),
    other_country_region: customer.corporate_country_region,
    other_flat_no: customer.corporate_flat_no,
    other_street_address: customer.corporate_street_address,
    other_city: customer.corporate_city,
    other_state_province: customer.corporate_state_province,
    other_zip_postal_code: customer.corporate_zip_postal_code,
    other_latitude: numericOrNull(customer.corporate_latitude),
    other_longitude: numericOrNull(customer.corporate_longitude),
    description: customer.description,
  };
}

function buildDealFromCustomer(customer) {
  const name = customer.customer_name || "New customer";
  const customerLevel = {
    A: "Level 1",
    B: "Level 2",
    C: "Level 3",
  }[customer.account_level] || "";

  return {
    deal_name: name,
    contact_name: name,
    group: customer.group || "None",
    customer_level: customerLevel,
    gstin: customer.gstin,
    pan: customer.pan,
    contact_number: customer.mobile || customer.landline_phone,
    gupshup_whatsapp_opt_in: customer.gupshup_whatsapp_opt_in,
    stage: "Enquiry",
    pipeline: "Standard (Standard)",
    payment_terms: "Immediate Pay",
    leads_subject: `New customer enquiry - ${name}`,
  };
}

export async function createLeadRelations(
  csrfToken,
  customer,
  { createContactRecord = true, createDealRecord = true } = {}
) {
  const writes = [];
  if (createContactRecord) writes.push(createContact(csrfToken, buildContactFromCustomer(customer)));
  if (createDealRecord) writes.push(createDeal(csrfToken, buildDealFromCustomer(customer)));
  return Promise.all(writes);
}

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
