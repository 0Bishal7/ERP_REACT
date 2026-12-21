import { request } from "../../shared/api/client.js";

export async function listUsers({ page = 1, pageSize = 100 } = {}) {
  const result = await request(`/users?page=${page}&page_size=${pageSize}`);
  return result.items || [];
}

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

export const resetUserPassword = (csrfToken, userId, newPassword) => request(`/users/${userId}/reset-password`, {
  method: "POST",
  csrfToken,
  body: JSON.stringify({ new_password: newPassword, must_change_password: true }),
});

// --- Deal-related user helpers ---

/** List only users that hold a specific deal permission (e.g. crm.deal.create). */
export async function listDealUsers({ page = 1, pageSize = 100, permission = "crm.deal.view" } = {}) {
  const params = new URLSearchParams({ page, page_size: pageSize, permission });
  const result = await request(`/users?${params}`);
  return result.items || [];
}

/** Fetch a single user with their deal permissions expanded. */
export const getUserDealPermissions = (userId) => request(`/users/${userId}/permissions?module=crm.deal`);

/** Grant or revoke a deal permission for a user (admin only). */
export const setUserDealPermission = (csrfToken, userId, code, granted) => request(`/users/${userId}/permissions`, {
  method: "PATCH",
  csrfToken,
  body: JSON.stringify({ code, granted }),
});

// --- Contact-related user helpers ---

/** List only users that hold a specific contact permission (e.g. crm.contact.create). */
export async function listContactUsers({ page = 1, pageSize = 100, permission = "crm.contact.view" } = {}) {
  const params = new URLSearchParams({ page, page_size: pageSize, permission });
  const result = await request(`/users?${params}`);
  return result.items || [];
}

/** Fetch a single user with their contact permissions expanded. */
export const getUserContactPermissions = (userId) => request(`/users/${userId}/permissions?module=crm.contact`);

/** Grant or revoke a contact permission for a user (admin only). */
export const setUserContactPermission = (csrfToken, userId, code, granted) => request(`/users/${userId}/permissions`, {
  method: "PATCH",
  csrfToken,
  body: JSON.stringify({ code, granted }),
});

// --- Customer-related user helpers ---

/** List only users that hold a specific customer permission (e.g. crm.customer.create). */
export async function listCustomerUsers({ page = 1, pageSize = 100, permission = "crm.customer.view" } = {}) {
  const params = new URLSearchParams({ page, page_size: pageSize, permission });
  const result = await request(`/users?${params}`);
  return result.items || [];
}

/** Fetch a single user with their customer permissions expanded. */
export const getUserCustomerPermissions = (userId) => request(`/users/${userId}/permissions?module=crm.customer`);

/** Grant or revoke a customer permission for a user (admin only). */
export const setUserCustomerPermission = (csrfToken, userId, code, granted) => request(`/users/${userId}/permissions`, {
  method: "PATCH",
  csrfToken,
  body: JSON.stringify({ code, granted }),
});

// --- Quote-related user helpers ---

/** List only users that hold a specific quote permission (e.g. crm.quote.create). */
export async function listQuoteUsers({ page = 1, pageSize = 100, permission = "crm.quote.view" } = {}) {
  const params = new URLSearchParams({ page, page_size: pageSize, permission });
  const result = await request(`/users?${params}`);
  return result.items || [];
}

/** Fetch a single user with their quote permissions expanded. */
export const getUserQuotePermissions = (userId) => request(`/users/${userId}/permissions?module=crm.quote`);

/** Grant or revoke a quote permission for a user (admin only). */
export const setUserQuotePermission = (csrfToken, userId, code, granted) => request(`/users/${userId}/permissions`, {
  method: "PATCH",
  csrfToken,
  body: JSON.stringify({ code, granted }),
});