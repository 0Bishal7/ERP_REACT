// import { NavLink, Outlet, useLocation, useNavigate } from "react-router";
// import { useAuth } from "../auth/AuthProvider.jsx";
// import { useState } from "react";

// const CRM_ROUTES = ["/leads", "/deals", "/contacts", "/customers", "/quotes"];

// export function AuthenticatedLayout() {
//   const { session, logout, hasPermission } = useAuth();
//   const [notice, setNotice] = useState("");
//   const location = useLocation();
//   const navigate = useNavigate();

//   // Match prefix so nested routes like /leads/:id still highlight "Leads".
//   const matches = (path) => location.pathname === path || location.pathname.startsWith(path + "/");

//   const view =
//     matches("/users") ? "users" :
//     matches("/departments") ? "departments" :
//     matches("/organizations") ? "organizations" :
//     matches("/roles") ? "roles" :
//     matches("/leads") ? "leads" :
//     matches("/deals") ? "deals" :
//     matches("/contacts") ? "contacts" :
//     matches("/customers") ? "customers" :
//     matches("/quotes") ? "quotes" :
//     "overview";

//   const user = session.user;

//   async function signOut() {
//     try { await logout(); navigate("/login", { replace: true }); }
//     catch (cause) { setNotice(cause.message); }
//   }

//   const navClass = ({ isActive }) => `nav-item ${isActive ? "selected" : ""}`;

//   return <div className="shell">
//     <aside className="sidebar">
//       <NavLink className="brand" to="/"><span className="brand-mark">E</span><span>ERP Platform</span></NavLink>
//       <p className="nav-label">WORKSPACE</p>
//       <NavLink end className={navClass} to="/">Overview</NavLink>
//       {hasPermission("core.user.view") && <NavLink className={navClass} to="/users">Users</NavLink>}
//       {hasPermission("core.department.view") && <NavLink className={navClass} to="/departments">Departments</NavLink>}
//       {hasPermission("core.organization.manage") && <NavLink className={navClass} to="/organizations">Organizations</NavLink>}
//       {hasPermission("core.role.view") && <NavLink className={navClass} to="/roles">Roles</NavLink>}

//       {/* CRM group — extend this list as you add Deals, Contacts, etc. */}
//       {(hasPermission("crm.lead.view") || hasPermission("crm.deal.view") || hasPermission("crm.contact.view") || hasPermission("crm.customer.view") || hasPermission("crm.quote.view")) && <>
//         <p className="nav-label">CRM</p>
//         {hasPermission("crm.lead.view") && <NavLink className={navClass} to="/leads">Leads</NavLink>}
//         {hasPermission("crm.deal.view") && <NavLink className={navClass} to="/deals">Deals</NavLink>}
//         {hasPermission("crm.contact.view") && <NavLink className={navClass} to="/contacts">Contacts</NavLink>}
//         {hasPermission("crm.customer.view") && <NavLink className={navClass} to="/customers">Customers</NavLink>}
//         {hasPermission("crm.quote.view") && <NavLink className={navClass} to="/quotes">Quotes</NavLink>}
//       </>}

//       <div className="sidebar-bottom"><span className="avatar">{user.full_name?.slice(0, 1).toUpperCase()}</span><div className="identity"><strong>{user.full_name}</strong><small>{user.email}</small></div><button className="icon-button" title="Sign out" onClick={signOut}>↗</button></div>
//     </aside>
//     <main className="content">
//       <header className="content-head">
//         <div>
//           <p className="eyebrow">ERP PLATFORM / {view.toUpperCase()}</p>
//           <h1>{view === "overview" ? "Overview" : view === "users" ? "Users" : view === "organizations" ? "Organizations" : view === "roles" ? "Roles" : view === "leads" ? "Leads" : view === "deals" ? "Deals" : view === "contacts" ? "Contacts" : view === "customers" ? "Customers" : view === "quotes" ? "Quotes" : "Departments"}</h1>
//         </div>
//         <span className="secure-badge"><i /> Session active</span>
//       </header>
//       {notice && <p className="notice" role="status">{notice}<button className="dismiss" onClick={() => setNotice("")}>Dismiss</button></p>}
//       <Outlet context={{ onNotice: setNotice }} />
//     </main>
//   </div>;
// }
import { NavLink, Outlet, useLocation, useNavigate } from "react-router";
import { useAuth } from "../auth/AuthProvider.jsx";
import { useState } from "react";

const CRM_ROUTES = ["/leads", "/deals", "/contacts", "/customers", "/quotes", "/sales-orders"];

export function AuthenticatedLayout() {
  const { session, logout, hasPermission } = useAuth();
  const [notice, setNotice] = useState("");
  const location = useLocation();
  const navigate = useNavigate();

  // Match prefix so nested routes like /leads/:id still highlight "Leads".
  const matches = (path) => location.pathname === path || location.pathname.startsWith(path + "/");

  const view =
    matches("/users") ? "users" :
    matches("/departments") ? "departments" :
    matches("/organizations") ? "organizations" :
    matches("/roles") ? "roles" :
    matches("/leads") ? "leads" :
    matches("/deals") ? "deals" :
    matches("/contacts") ? "contacts" :
    matches("/customers") ? "customers" :
    matches("/quotes") ? "quotes" :
    matches("/sales-orders") ? "sales-orders" :
    "overview";

  const user = session.user;
  const canViewSalesOrders = session.user.user_type === "admin" || hasPermission("crm.sales_order.view");

  async function signOut() {
    try { await logout(); navigate("/login", { replace: true }); }
    catch (cause) { setNotice(cause.message); }
  }

  const navClass = ({ isActive }) => `nav-item ${isActive ? "selected" : ""}`;

  return <div className="shell">
    <aside className="sidebar">
      <NavLink className="brand" to="/"><span className="brand-mark">E</span><span>ERP Platform</span></NavLink>
      <p className="nav-label">WORKSPACE</p>
      <NavLink end className={navClass} to="/">Overview</NavLink>
      {hasPermission("core.user.view") && <NavLink className={navClass} to="/users">Users</NavLink>}
      {hasPermission("core.department.view") && <NavLink className={navClass} to="/departments">Departments</NavLink>}
      {hasPermission("core.organization.manage") && <NavLink className={navClass} to="/organizations">Organizations</NavLink>}
      {hasPermission("core.role.view") && <NavLink className={navClass} to="/roles">Roles</NavLink>}

      {/* CRM group — extend this list as you add Deals, Contacts, etc. */}
      {(hasPermission("crm.lead.view") || hasPermission("crm.deal.view") || hasPermission("crm.contact.view") || hasPermission("crm.customer.view") || hasPermission("crm.quote.view") || canViewSalesOrders) && <>
        <p className="nav-label">CRM</p>
        {hasPermission("crm.lead.view") && <NavLink className={navClass} to="/leads">Leads</NavLink>}
        {hasPermission("crm.deal.view") && <NavLink className={navClass} to="/deals">Deals</NavLink>}
        {hasPermission("crm.contact.view") && <NavLink className={navClass} to="/contacts">Contacts</NavLink>}
        {hasPermission("crm.customer.view") && <NavLink className={navClass} to="/customers">Customers</NavLink>}
        {hasPermission("crm.quote.view") && <NavLink className={navClass} to="/quotes">Quotes</NavLink>}
        {canViewSalesOrders && <NavLink className={navClass} to="/sales-orders">Sales Orders</NavLink>}
      </>}

      <div className="sidebar-bottom"><span className="avatar">{user.full_name?.slice(0, 1).toUpperCase()}</span><div className="identity"><strong>{user.full_name}</strong><small>{user.email}</small></div><button className="icon-button" title="Sign out" onClick={signOut}>↗</button></div>
    </aside>
    <main className="content">
      <header className="content-head">
        <div>
          <p className="eyebrow">ERP PLATFORM / {view.toUpperCase()}</p>
          <h1>{view === "overview" ? "Overview" : view === "users" ? "Users" : view === "organizations" ? "Organizations" : view === "roles" ? "Roles" : view === "leads" ? "Leads" : view === "deals" ? "Deals" : view === "contacts" ? "Contacts" : view === "customers" ? "Customers" : view === "quotes" ? "Quotes" : view === "sales-orders" ? "Sales Orders" : "Departments"}</h1>
        </div>
        <span className="secure-badge"><i /> Session active</span>
      </header>
      {notice && <p className="notice" role="status">{notice}<button className="dismiss" onClick={() => setNotice("")}>Dismiss</button></p>}
      <Outlet context={{ onNotice: setNotice }} />
    </main>
  </div>;
}
