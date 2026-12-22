import { request } from "../../shared/api/client.js";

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

export const resetUserPassword = (csrfToken, userId, password) => request(`/users/${userId}/reset-password`, {
  method: "POST",
  csrfToken,
  body: JSON.stringify({ password }),
});
