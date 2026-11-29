import { request } from "../../shared/api/client.js";

export async function listLeads({ page = 1, pageSize = 100, q = "", status = "" } = {}) {
  const params = new URLSearchParams({ page, page_size: pageSize });
  if (q) params.set("q", q);
  if (status) params.set("status", status);
  return request(`/crm/leads?${params}`);
}

export const createLead = (csrfToken, lead) => request("/crm/leads", {
  method: "POST", csrfToken, body: JSON.stringify(lead),
});

export const updateLead = (csrfToken, leadId, changes) => request(`/crm/leads/${leadId}`, {
  method: "PATCH", csrfToken, body: JSON.stringify(changes),
});

export const deleteLead = (csrfToken, leadId) => request(`/crm/leads/${leadId}`, {
  method: "DELETE", csrfToken,
});
