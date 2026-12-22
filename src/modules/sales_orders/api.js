import { request } from "../../shared/api/client.js";

export async function listSalesOrders({
  page = 1,
  pageSize = 100,
  q = "",
  order_status = "",
  customer_name = "",
  quote_name = "",
} = {}) {
  const params = new URLSearchParams({ page, page_size: pageSize });
  if (q) params.set("q", q);
  if (order_status) params.set("order_status", order_status);
  if (customer_name) params.set("customer_name", customer_name);
  if (quote_name) params.set("quote_name", quote_name);
  return request(`/crm/sales-orders?${params}`);
}

const NUMERIC_FIELDS = [
  "total_enquired_qty",
  "total_dispatches_done",
  "excise_duty",
  "sales_commission",
  "claim_submission_window_days",
  "product_size",
  "product_qty",
  "qty_tolerance",
  "list_price",
  "amount",
  "sub_total",
  "total_tax",
  "grand_total",
  "billing_latitude",
  "billing_longitude",
  "shipping_latitude",
  "shipping_longitude",
  "delivery_latitude",
  "delivery_longitude",
];

const DATE_FIELDS = [
  "purchase_order_date",
  "sales_order_date",
  "quote_valid_till",
];

const EMAIL_FIELDS = [
  "party_email_to",
  "party_email_cc",
  "party_email_bcc",
  "sales_person_email",
];

function normalizeSalesOrder(order) {
  const out = { ...order };

  for (const key of Object.keys(out)) {
    if (typeof out[key] === "string" && out[key].trim() === "") out[key] = null;
  }

  for (const key of NUMERIC_FIELDS) {
    if (out[key] == null || out[key] === "") {
      out[key] = null;
      continue;
    }
    const n = Number(String(out[key]).replace(/[₹,\s]/g, ""));
    out[key] = Number.isFinite(n) ? n : null;
  }

  for (const key of DATE_FIELDS) {
    const v = out[key];
    if (v == null || v === "") {
      out[key] = null;
      continue;
    }
    if (v instanceof Date && !isNaN(v)) out[key] = v.toISOString().slice(0, 10);
  }

  for (const key of EMAIL_FIELDS) {
    if (typeof out[key] === "string") out[key] = out[key].trim().toLowerCase();
  }

  return out;
}

export const createSalesOrder = (csrfToken, order) =>
  request("/crm/sales-orders", {
    method: "POST",
    csrfToken,
    body: JSON.stringify(normalizeSalesOrder(order)),
  });

export const updateSalesOrder = (csrfToken, orderId, changes) =>
  request(`/crm/sales-orders/${orderId}`, {
    method: "PATCH",
    csrfToken,
    body: JSON.stringify(normalizeSalesOrder(changes)),
  });

export const deleteSalesOrder = (csrfToken, orderId) =>
  request(`/crm/sales-orders/${orderId}`, {
    method: "DELETE",
    csrfToken,
  });