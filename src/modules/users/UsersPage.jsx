

// import { useEffect, useState } from "react";
// import { useOutletContext } from "react-router";
// import { createUser, listRoles, listUsers, resetUserPassword, updateUser } from "./api.js";
// import { listDepartments, listOrganizations } from "../../shared/organization/api.js";
// import { useAuth } from "../../shared/auth/AuthProvider.jsx";
// import { useResource } from "../../shared/hooks/useResource.js";

// export function UsersPage() {
//   const { session, hasPermission } = useAuth();
//   const { onNotice } = useOutletContext();
//   const { data: users = [], loading, error, refresh } = useResource(() => listUsers(), [session]);
//   const { data: departments = [] } = useResource(() => hasPermission("core.department.view") ? listDepartments() : Promise.resolve([]), [session]);
//   const [organizations, setOrganizations] = useState([]);
//   const [roles, setRoles] = useState([]);
//   const [showForm, setShowForm] = useState(false);
//   const [busy, setBusy] = useState(false);
//   const [query, setQuery] = useState("");
//   const [roleEditor, setRoleEditor] = useState(null);
//   const [roleBusy, setRoleBusy] = useState(false);
//   const [form, setForm] = useState({ full_name: "", email: "", password: "", department_id: "", role_id: "", organization_id: "", user_type: "staff" });
//   const canCreate = hasPermission("core.user.create");
//   const canReset = hasPermission("core.user.reset_password");
//   const canManageRoles = hasPermission("core.user.update") && hasPermission("core.user.manage_roles") && hasPermission("core.role.view");

//   useEffect(() => {
//     if (!canCreate && !canManageRoles) return;
//     listRoles().then(setRoles).catch((cause) => onNotice(cause.message));
//   }, [canCreate, canManageRoles, onNotice]);

//   useEffect(() => {
//     if (session.user.user_type === "admin") listOrganizations().then(setOrganizations).catch((cause) => onNotice(cause.message));
//   }, [session, onNotice]);

//   async function create(event) {
//     event.preventDefault();
//     setBusy(true);
//     try {
//       await createUser(session.csrf_token, {
//         full_name: form.full_name,
//         email: form.email,
//         password: form.password,
//         department_id: form.department_id || null,
//         organization_id: form.organization_id || null,
//         user_type: form.user_type,
//         role_ids: form.role_id ? [form.role_id] : [],
//         must_change_password: true,
//       });
//       setForm({ full_name: "", email: "", password: "", department_id: "", role_id: "", organization_id: "", user_type: "staff" });
//       setShowForm(false);
//       await refresh();
//     } catch (cause) {
//       onNotice(cause.message);
//     } finally {
//       setBusy(false);
//     }
//   }

//   async function resetPassword(user) {
//     const password = window.prompt(`Set a temporary password for ${user.full_name} (at least 10 characters):`);
//     if (!password) return;
//     try {
//       await resetUserPassword(session.csrf_token, user.id, password);
//       onNotice(`Temporary password set for ${user.email}.`);
//     } catch (cause) {
//       onNotice(cause.message);
//     }
//   }

//   async function saveRoles(user) {
//     if (!user) return;
//     setRoleBusy(true);
//     try {
//       await updateUser(session.csrf_token, user.id, { role_ids: roleEditor.role_ids });
//       setRoleEditor(null);
//       await refresh();
//       onNotice(`Roles updated for ${user.full_name}.`);
//     } catch (cause) {
//       onNotice(cause.message);
//     } finally {
//       setRoleBusy(false);
//     }
//   }

//   const filtered = users.filter((user) =>
//     `${user.full_name} ${user.email} ${user.department?.name || ""}`
//       .toLowerCase()
//       .includes(query.toLowerCase())
//   );

//   return (
//     <section className="panel">
//       <div className="panel-head">
//         <div>
//           <h2>People</h2>
//           <p>Manage user accounts and department access.</p>
//         </div>
//         <div className="head-actions">
//           <input
//             className="search"
//             aria-label="Search users"
//             placeholder="Search people…"
//             value={query}
//             onChange={(e) => setQuery(e.target.value)}
//           />
//           {canCreate && (
//             <button className="primary" onClick={() => setShowForm(!showForm)}>
//               {showForm ? "Close" : "Add user"}
//             </button>
//           )}
//         </div>
//       </div>

//       {showForm && (
//         <form className="create-user" onSubmit={create}>
//           <label>
//             Full name
//             <input
//               required
//               minLength="2"
//               value={form.full_name}
//               onChange={(e) => setForm({ ...form, full_name: e.target.value })}
//             />
//           </label>
//           <label>
//             Email
//             <input
//               required
//               type="email"
//               value={form.email}
//               onChange={(e) => setForm({ ...form, email: e.target.value })}
//             />
//           </label>
//           <label>
//             Temporary password
//             <input
//               required
//               minLength="10"
//               type="password"
//               value={form.password}
//               onChange={(e) => setForm({ ...form, password: e.target.value })}
//             />
//           </label>
//           {session.user.user_type === "admin" && (
//             <>
//               <label>
//                 Organization
//                 <select
//                   value={form.organization_id}
//                   onChange={(e) => setForm({ ...form, organization_id: e.target.value })}
//                 >
//                   <option value="">Platform</option>
//                   {organizations.map((org) => (
//                     <option key={org.id} value={org.id}>
//                       {org.name}
//                     </option>
//                   ))}
//                 </select>
//               </label>
//               <label>
//                 Account type
//                 <select
//                   value={form.user_type}
//                   onChange={(e) => setForm({ ...form, user_type: e.target.value })}
//                 >
//                   <option value="staff">Staff</option>
//                   <option value="manager">Manager</option>
//                   <option value="org_admin">Organization admin</option>
//                   <option value="admin">Platform admin</option>
//                 </select>
//               </label>
//             </>
//           )}
//           <label>
//             Department
//             <select
//               value={form.department_id}
//               onChange={(e) => setForm({ ...form, department_id: e.target.value })}
//             >
//               <option value="">No department</option>
//               {departments.map((department) => (
//                 <option key={department.id} value={department.id}>
//                   {department.name}
//                 </option>
//               ))}
//             </select>
//           </label>
//           <label>
//             Role
//             <select
//               value={form.role_id}
//               onChange={(e) => setForm({ ...form, role_id: e.target.value })}
//             >
//               <option value="">No role</option>
//               {roles.map((role) => (
//                 <option key={role.id} value={role.id}>
//                   {role.name}
//                 </option>
//               ))}
//             </select>
//           </label>
//           <button className="primary" disabled={busy}>
//             {busy ? "Creating…" : "Create account"}
//           </button>
//         </form>
//       )}

//       {error && (
//         <p className="notice error" role="alert">
//           {error}
//         </p>
//       )}

//       {loading ? (
//         <p className="empty">Loading users…</p>
//       ) : (
//         <div className="table-wrap">
//           <table>
//             <thead>
//               <tr>
//                 <th>Name</th>
//                 <th>Email</th>
//                 <th>Department</th>
//                 <th>Role</th>
//                 <th>Status</th>
//                 {(canReset || canManageRoles) && <th />}
//               </tr>
//             </thead>
//             <tbody>
//               {filtered.map((user) => (
//                 <tr key={user.id}>
//                   <td>
//                     <div className="person-cell">
//                       <span className="avatar small">{user.full_name.slice(0, 1).toUpperCase()}</span>
//                       <strong>{user.full_name}</strong>
//                     </div>
//                   </td>
//                   <td>{user.email}</td>
//                   <td>{user.department?.name || "—"}</td>
//                   <td>{user.roles?.map((role) => role.name).join(", ") || user.user_type}</td>
//                   <td>
//                     <span className={`status-pill ${user.is_active ? "active" : "inactive"}`}>
//                       {user.is_active ? "Active" : "Inactive"}
//                     </span>
//                   </td>
//                   {(canReset || canManageRoles) && (
//                     <td className="user-actions">
//                       {canManageRoles && (
//                         <button
//                           className="text-button"
//                           onClick={() =>
//                             setRoleEditor({
//                               user_id: user.id,
//                               role_ids: user.roles?.map((role) => role.id) || [],
//                             })
//                           }
//                         >
//                           Manage roles
//                         </button>
//                       )}
//                       {canReset && (
//                         <button className="text-button" onClick={() => resetPassword(user)}>
//                           Reset password
//                         </button>
//                       )}
//                     </td>
//                   )}
//                 </tr>
//               ))}
//               {filtered.length === 0 && (
//                 <tr>
//                   <td colSpan={canReset || canManageRoles ? 6 : 5} className="empty">
//                     No matching users.
//                   </td>
//                 </tr>
//               )}
//             </tbody>
//           </table>
//         </div>
//       )}

//       {roleEditor && (
//         <div className="role-editor" role="dialog" aria-modal="true" aria-label="Manage user roles">
//           <div className="panel-head">
//             <div>
//               <h2>Manage roles</h2>
//               <p>Choose which permissions this user receives.</p>
//             </div>
//             <button className="quiet" onClick={() => setRoleEditor(null)}>
//               Close
//             </button>
//           </div>
//           <div className="role-editor-list">
//             {roles.map((role) => {
//               const canCreateLead = role.permissions?.some((permission) => permission.code === "crm.lead.create");
//               const canCreateContact = role.permissions?.some((permission) => permission.code === "crm.contact.create");
//               const canCreateCustomer = role.permissions?.some((permission) => permission.code === "crm.customer.create");
//               const canCreateQuote = role.permissions?.some((permission) => permission.code === "crm.quote.create");
//               const grants = [
//                 canCreateLead && "create leads",
//                 canCreateContact && "create contacts",
//                 canCreateCustomer && "create customers",
//                 canCreateQuote && "create quotes",
//               ].filter(Boolean);
//               return (
//                 <label key={role.id}>
//                   <input
//                     type="checkbox"
//                     checked={roleEditor.role_ids.includes(role.id)}
//                     onChange={(event) =>
//                       setRoleEditor({
//                         ...roleEditor,
//                         role_ids: event.target.checked
//                           ? [...roleEditor.role_ids, role.id]
//                           : roleEditor.role_ids.filter((id) => id !== role.id),
//                       })
//                     }
//                   />
//                   <span>
//                     <strong>{role.name}</strong>
//                     <small>
//                       {grants.length
//                         ? `Includes permission to ${grants.join(" and ")}`
//                         : `${role.permissions?.length || 0} permissions`}
//                     </small>
//                   </span>
//                 </label>
//               );
//             })}
//           </div>
//           <div className="form-actions">
//             <button className="quiet" onClick={() => setRoleEditor(null)}>
//               Cancel
//             </button>
//             <button
//               className="primary"
//               disabled={roleBusy}
//               onClick={() => saveRoles(users.find((user) => user.id === roleEditor.user_id))}
//             >
//               {roleBusy ? "Saving…" : "Save roles"}
//             </button>
//           </div>
//         </div>
//       )}
//     </section>
//   );
// }

import { useEffect, useState } from "react";
import { useOutletContext } from "react-router";
import { createUser, listRoles, listUsers, resetUserPassword, updateUser } from "./api.js";
import { listDepartments, listOrganizations } from "../../shared/organization/api.js";
import { useAuth } from "../../shared/auth/AuthProvider.jsx";
import { useResource } from "../../shared/hooks/useResource.js";

export function UsersPage() {
  const { session, hasPermission } = useAuth();
  const { onNotice } = useOutletContext();
  const { data: users = [], loading, error, refresh } = useResource(() => listUsers(), [session]);
  const { data: departments = [] } = useResource(() => hasPermission("core.department.view") ? listDepartments() : Promise.resolve([]), [session]);
  const [organizations, setOrganizations] = useState([]);
  const [roles, setRoles] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [query, setQuery] = useState("");
  const [roleEditor, setRoleEditor] = useState(null);
  const [roleBusy, setRoleBusy] = useState(false);
  const [form, setForm] = useState({ full_name: "", email: "", password: "", department_id: "", role_id: "", organization_id: "", user_type: "staff" });
  const canCreate = hasPermission("core.user.create");
  const canReset = hasPermission("core.user.reset_password");
  const canManageRoles = hasPermission("core.user.update") && hasPermission("core.user.manage_roles") && hasPermission("core.role.view");

  useEffect(() => {
    if (!canCreate && !canManageRoles) return;
    listRoles().then(setRoles).catch((cause) => onNotice(cause.message));
  }, [canCreate, canManageRoles, onNotice]);

  useEffect(() => {
    if (session.user.user_type === "admin") listOrganizations().then(setOrganizations).catch((cause) => onNotice(cause.message));
  }, [session, onNotice]);

  async function create(event) {
    event.preventDefault();
    setBusy(true);
    try {
      await createUser(session.csrf_token, {
        full_name: form.full_name,
        email: form.email,
        password: form.password,
        department_id: form.department_id || null,
        organization_id: form.organization_id || null,
        user_type: form.user_type,
        role_ids: form.role_id ? [form.role_id] : [],
        must_change_password: true,
      });
      setForm({ full_name: "", email: "", password: "", department_id: "", role_id: "", organization_id: "", user_type: "staff" });
      setShowForm(false);
      await refresh();
    } catch (cause) {
      onNotice(cause.message);
    } finally {
      setBusy(false);
    }
  }

  async function resetPassword(user) {
    const password = window.prompt(`Set a temporary password for ${user.full_name} (at least 10 characters):`);
    if (!password) return;
    try {
      await resetUserPassword(session.csrf_token, user.id, password);
      onNotice(`Temporary password set for ${user.email}.`);
    } catch (cause) {
      onNotice(cause.message);
    }
  }

  async function saveRoles(user) {
    if (!user) return;
    setRoleBusy(true);
    try {
      await updateUser(session.csrf_token, user.id, { role_ids: roleEditor.role_ids });
      setRoleEditor(null);
      await refresh();
      onNotice(`Roles updated for ${user.full_name}.`);
    } catch (cause) {
      onNotice(cause.message);
    } finally {
      setRoleBusy(false);
    }
  }

  const filtered = users.filter((user) =>
    `${user.full_name} ${user.email} ${user.department?.name || ""}`
      .toLowerCase()
      .includes(query.toLowerCase())
  );

  return (
    <section className="panel">
      <div className="panel-head">
        <div>
          <h2>People</h2>
          <p>Manage user accounts and department access.</p>
        </div>
        <div className="head-actions">
          <input
            className="search"
            aria-label="Search users"
            placeholder="Search people…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {canCreate && (
            <button className="primary" onClick={() => setShowForm(!showForm)}>
              {showForm ? "Close" : "Add user"}
            </button>
          )}
        </div>
      </div>

      {showForm && (
        <form className="create-user" onSubmit={create}>
          <label>
            Full name
            <input
              required
              minLength="2"
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
            />
          </label>
          <label>
            Email
            <input
              required
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </label>
          <label>
            Temporary password
            <input
              required
              minLength="10"
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
          </label>
          {session.user.user_type === "admin" && (
            <>
              <label>
                Organization
                <select
                  value={form.organization_id}
                  onChange={(e) => setForm({ ...form, organization_id: e.target.value })}
                >
                  <option value="">Platform</option>
                  {organizations.map((org) => (
                    <option key={org.id} value={org.id}>
                      {org.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Account type
                <select
                  value={form.user_type}
                  onChange={(e) => setForm({ ...form, user_type: e.target.value })}
                >
                  <option value="staff">Staff</option>
                  <option value="manager">Manager</option>
                  <option value="org_admin">Organization admin</option>
                  <option value="admin">Platform admin</option>
                </select>
              </label>
            </>
          )}
          <label>
            Department
            <select
              value={form.department_id}
              onChange={(e) => setForm({ ...form, department_id: e.target.value })}
            >
              <option value="">No department</option>
              {departments.map((department) => (
                <option key={department.id} value={department.id}>
                  {department.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Role
            <select
              value={form.role_id}
              onChange={(e) => setForm({ ...form, role_id: e.target.value })}
            >
              <option value="">No role</option>
              {roles.map((role) => (
                <option key={role.id} value={role.id}>
                  {role.name}
                </option>
              ))}
            </select>
          </label>
          <button className="primary" disabled={busy}>
            {busy ? "Creating…" : "Create account"}
          </button>
        </form>
      )}

      {error && (
        <p className="notice error" role="alert">
          {error}
        </p>
      )}

      {loading ? (
        <p className="empty">Loading users…</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Department</th>
                <th>Role</th>
                <th>Status</th>
                {(canReset || canManageRoles) && <th />}
              </tr>
            </thead>
            <tbody>
              {filtered.map((user) => (
                <tr key={user.id}>
                  <td>
                    <div className="person-cell">
                      <span className="avatar small">{user.full_name.slice(0, 1).toUpperCase()}</span>
                      <strong>{user.full_name}</strong>
                    </div>
                  </td>
                  <td>{user.email}</td>
                  <td>{user.department?.name || "—"}</td>
                  <td>{user.roles?.map((role) => role.name).join(", ") || user.user_type}</td>
                  <td>
                    <span className={`status-pill ${user.is_active ? "active" : "inactive"}`}>
                      {user.is_active ? "Active" : "Inactive"}
                    </span>
                  </td>
                  {(canReset || canManageRoles) && (
                    <td className="user-actions">
                      {canManageRoles && (
                        <button
                          className="text-button"
                          onClick={() =>
                            setRoleEditor({
                              user_id: user.id,
                              role_ids: user.roles?.map((role) => role.id) || [],
                            })
                          }
                        >
                          Manage roles
                        </button>
                      )}
                      {canReset && (
                        <button className="text-button" onClick={() => resetPassword(user)}>
                          Reset password
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={canReset || canManageRoles ? 6 : 5} className="empty">
                    No matching users.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {roleEditor && (
        <div className="role-editor" role="dialog" aria-modal="true" aria-label="Manage user roles">
          <div className="panel-head">
            <div>
              <h2>Manage roles</h2>
              <p>Choose which permissions this user receives.</p>
            </div>
            <button className="quiet" onClick={() => setRoleEditor(null)}>
              Close
            </button>
          </div>
          <div className="role-editor-list">
            {roles.map((role) => {
              const canCreateLead = role.permissions?.some((permission) => permission.code === "crm.lead.create");
              const canCreateContact = role.permissions?.some((permission) => permission.code === "crm.contact.create");
              const canCreateCustomer = role.permissions?.some((permission) => permission.code === "crm.customer.create");
              const canCreateQuote = role.permissions?.some((permission) => permission.code === "crm.quote.create");
              const canCreateSalesOrder = role.permissions?.some((permission) => permission.code === "crm.sales_order.create");
              const grants = [
                canCreateLead && "create leads",
                canCreateContact && "create contacts",
                canCreateCustomer && "create customers",
                canCreateQuote && "create quotes",
                canCreateSalesOrder && "create sales orders",
              ].filter(Boolean);
              return (
                <label key={role.id}>
                  <input
                    type="checkbox"
                    checked={roleEditor.role_ids.includes(role.id)}
                    onChange={(event) =>
                      setRoleEditor({
                        ...roleEditor,
                        role_ids: event.target.checked
                          ? [...roleEditor.role_ids, role.id]
                          : roleEditor.role_ids.filter((id) => id !== role.id),
                      })
                    }
                  />
                  <span>
                    <strong>{role.name}</strong>
                    <small>
                      {grants.length
                        ? `Includes permission to ${grants.join(" and ")}`
                        : `${role.permissions?.length || 0} permissions`}
                    </small>
                  </span>
                </label>
              );
            })}
          </div>
          <div className="form-actions">
            <button className="quiet" onClick={() => setRoleEditor(null)}>
              Cancel
            </button>
            <button
              className="primary"
              disabled={roleBusy}
              onClick={() => saveRoles(users.find((user) => user.id === roleEditor.user_id))}
            >
              {roleBusy ? "Saving…" : "Save roles"}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}