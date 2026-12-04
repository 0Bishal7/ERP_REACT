// import { useState } from "react";
// import { useOutletContext } from "react-router";
// import { useAuth } from "../../shared/auth/AuthProvider.jsx";
// import { useResource } from "../../shared/hooks/useResource.js";
// import { createLead, deleteLead, listLeads, updateLead } from "./api.js";
// import { companyLevels, contactTypes, departmentTypes, emptyLead, industries, leadPayload, leadSources, leadStatuses, customerTypes, tenderSites, units } from "./options.js";

// const fields = [
//   ["company_name", "Company name", "text", true], ["contact_name", "Contact name", "text", true],
//   ["email", "Email", "email"], ["phone", "Phone", "tel"],
//   ["contact_type", "Contact type", contactTypes], ["department_type", "Department type", departmentTypes], ["industry", "Industry", industries],
//   ["company_level", "Company level", companyLevels], ["customer_type", "Customer type", customerTypes],
//   ["lead_source", "Lead source", leadSources], ["tender_site", "Tender site", tenderSites],
//   ["unit", "Unit", units], ["status", "Status", leadStatuses],
// ];

// export function LeadsPage() {
//   const { session, hasPermission } = useAuth();
//   const { onNotice } = useOutletContext();
//   const [query, setQuery] = useState("");
//   const [status, setStatus] = useState("");
//   const [page, setPage] = useState(1);
//   const [showForm, setShowForm] = useState(false);
//   const [editingId, setEditingId] = useState(null);
//   const [form, setForm] = useState(emptyLead);
//   const [busy, setBusy] = useState(false);
//   const { data: result = { items: [], total: 0, page: 1, page_size: 100 }, loading, error, refresh } = useResource(
//     () => listLeads({ page, pageSize: 25, q: query, status }), [session, page, query, status],
//   );
//   const leads = result.items || [];
//   const canCreate = hasPermission("crm.lead.create");
//   const canUpdate = hasPermission("crm.lead.update");
//   const canDelete = hasPermission("crm.lead.delete");
//   const pageCount = Math.max(1, Math.ceil((result.total || 0) / 25));

//   function startNew() {
//     setEditingId(null); setForm(emptyLead); setShowForm(true);
//   }
//   function startEdit(lead) {
//     const values = Object.fromEntries(Object.keys(emptyLead).map((key) => [key, lead[key] || ""]));
//     setEditingId(lead.id); setForm(values); setShowForm(true);
//   }
//   async function save(event) {
//     event.preventDefault(); setBusy(true);
//     try {
//       if (editingId) await updateLead(session.csrf_token, editingId, leadPayload(form));
//       else await createLead(session.csrf_token, leadPayload(form));
//       setShowForm(false); setEditingId(null); setForm(emptyLead); await refresh();
//       onNotice(editingId ? "Lead updated." : "Lead created.");
//     } catch (cause) { onNotice(cause.message); }
//     finally { setBusy(false); }
//   }
//   async function remove(lead) {
//     if (!window.confirm(`Delete the lead for ${lead.company_name}?`)) return;
//     try { await deleteLead(session.csrf_token, lead.id); await refresh(); onNotice("Lead deleted."); }
//     catch (cause) { onNotice(cause.message); }
//   }

//   return <section className="panel">
//     <div className="panel-head">
//       <div><h2>Lead pipeline</h2><p>Capture prospects and carry their source details into the deal and order stages.</p></div>
//       <div className="head-actions"><input className="search" aria-label="Search leads" placeholder="Search leads…" value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} />
//         <select className="status-filter" aria-label="Filter by status" value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }}><option value="">All statuses</option>{leadStatuses.map((item) => <option key={item}>{item}</option>)}</select>
//         {canCreate && <button className="primary" onClick={showForm ? () => setShowForm(false) : startNew}>{showForm ? "Close" : "Add lead"}</button>}
//       </div>
//     </div>
//     {showForm && <form className="lead-form" onSubmit={save}>
//       <div className="lead-form-heading"><strong>{editingId ? "Edit lead" : "New lead"}</strong><span>Lead ownership and create access follow your assigned permissions.</span></div>
//       <div className="lead-fields">{fields.map(([key, label, type, required]) => <label key={key}>{label}
//         {Array.isArray(type) ? <select required={required} value={form[key]} onChange={(event) => setForm({ ...form, [key]: event.target.value })}><option value="">Select…</option>{type.map((item) => <option key={item}>{item}</option>)}</select> :
//           <input required={required} type={type} maxLength={key === "phone" ? 40 : undefined} value={form[key]} onChange={(event) => setForm({ ...form, [key]: event.target.value })} />}
//       </label>)}</div>
//       <label className="lead-notes">Notes<textarea rows="3" maxLength="5000" value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} placeholder="Context for the next sales step" /></label>
//       <div className="form-actions"><button type="button" className="quiet" onClick={() => setShowForm(false)}>Cancel</button><button className="primary" disabled={busy}>{busy ? "Saving…" : editingId ? "Save changes" : "Create lead"}</button></div>
//     </form>}
//     {error && <p className="notice error" role="alert">{error}</p>}
//     {loading ? <p className="empty">Loading leads…</p> : <>
//       <div className="table-wrap"><table><thead><tr><th>Company / contact</th><th>Contact info</th><th>Industry</th><th>Source</th><th>Tender site</th><th>Status</th><th>Owner</th>{(canUpdate || canDelete) && <th />}</tr></thead>
//         <tbody>{leads.map((lead) => <tr key={lead.id}><td><div className="lead-company"><strong>{lead.company_name}</strong><small>{lead.contact_name}</small></div></td><td>{lead.email || lead.phone || "—"}</td><td>{lead.industry || "—"}</td><td>{lead.lead_source || "—"}</td><td>{lead.tender_site || "—"}</td><td><span className={`status-pill ${lead.status === "Qualified" ? "active" : "inactive"}`}>{lead.status}</span></td><td>{lead.owner_name}</td>
//           {(canUpdate || canDelete) && <td className="lead-actions">{canUpdate && <button className="text-button" onClick={() => startEdit(lead)}>Edit</button>}{canDelete && <button className="text-button danger-text" onClick={() => remove(lead)}>Delete</button>}</td>}</tr>)}
//           {!leads.length && <tr><td colSpan={canUpdate || canDelete ? 8 : 7} className="empty">{query || status ? "No leads match these filters." : "No leads yet."}</td></tr>}
//         </tbody></table></div>
//       <div className="lead-pagination"><span>{result.total || 0} leads</span><div><button className="quiet" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button><span>Page {page} of {pageCount}</span><button className="quiet" disabled={page >= pageCount} onClick={() => setPage(page + 1)}>Next</button></div></div>
//     </>}
//   </section>;
// }



import { useState } from "react";
import { useOutletContext } from "react-router";
import { useAuth } from "../../shared/auth/AuthProvider.jsx";
import { useResource } from "../../shared/hooks/useResource.js";
import { createLead, deleteLead, listLeads, updateLead } from "./api.js";
import { companyLevels, contactTypes, departmentTypes, emptyLead, industries, leadPayload, leadSources, leadStatuses, customerTypes, tenderSites, units } from "./options.js";

// Main top-level fields
const fields = [
  ["company_name", "Company name", "text", true], ["contact_name", "Contact name", "text", true],
  ["email", "Email", "email"], ["phone", "Phone", "tel"],
  ["contact_type", "Contact type", contactTypes], ["department_type", "Department type", departmentTypes], ["industry", "Industry", industries],
  ["company_level", "Company level", companyLevels], ["customer_type", "Customer type", customerTypes],
  ["lead_source", "Lead source", leadSources], ["tender_site", "Tender site", tenderSites],
  ["unit", "Unit", units], ["status", "Status", leadStatuses],
];

const deliveryFields = [
  ["delivery_country", "Country / Region", "text"], ["delivery_flat_no", "Flat / House No / Building / Apartment Name", "text"],
  ["delivery_street_address", "Street Address", "text"], ["delivery_city", "City", "text"],
  ["delivery_state", "State / Province", "text"], ["delivery_zip_code", "Zip / Postal Code", "text"],
];

const departmentFields = [
  ["lead_generator_name", "Lead Generator Name", "text"], ["lead_generator_email", "Lead Generator Email", "email"],
  ["lead_generator_phone", "Lead Generator Phone", "tel"], ["tender_id", "Tender ID", "text"],
];

const financialFields = [
  ["bg_name", "BG Name", "text"], ["bg_amount", "BG Amount", "number"],
  ["bg_validity_date", "BG Validity Date", "date"], ["bg_address", "BG Address", "text"],
  ["emd_name", "EMD Name", "text"], ["emd_amount", "EMD Amount", "number"],
  ["emd_validity_date", "EMD Validity Date", "date"], ["emd_address", "EMD Address", "text"],
];

const descriptionFields = [
  ["description", "Description", "text"], ["fax", "Fax", "text"],
  ["annual_revenue", "Annual Revenue", "number"], ["no_of_employees", "No. of Employees", "number"],
  ["twitter", "Twitter", "text"], ["skype_id", "Skype ID", "text"],
];

export function LeadsPage() {
  const { session, hasPermission } = useAuth();
  const { onNotice } = useOutletContext();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyLead);
  const [busy, setBusy] = useState(false);
  const { data: result = { items: [], total: 0, page: 1, page_size: 100 }, loading, error, refresh } = useResource(
    () => listLeads({ page, pageSize: 25, q: query, status }), [session, page, query, status],
  );
  const leads = result.items || [];
  const canCreate = hasPermission("crm.lead.create");
  const canUpdate = hasPermission("crm.lead.update");
  const canDelete = hasPermission("crm.lead.delete");
  const pageCount = Math.max(1, Math.ceil((result.total || 0) / 25));

  function startNew() {
    setEditingId(null); setForm(emptyLead); setShowForm(true);
  }
  function startEdit(lead) {
    const values = Object.fromEntries(Object.keys(emptyLead).map((key) => [key, lead[key] != null ? lead[key] : ""]));
    setEditingId(lead.id); setForm(values); setShowForm(true);
  }
  async function save(event) {
    event.preventDefault(); setBusy(true);
    try {
      if (editingId) await updateLead(session.csrf_token, editingId, leadPayload(form));
      else await createLead(session.csrf_token, leadPayload(form));
      setShowForm(false); setEditingId(null); setForm(emptyLead); await refresh();
      onNotice(editingId ? "Lead updated." : "Lead created.");
    } catch (cause) { onNotice(cause.message); }
    finally { setBusy(false); }
  }
  async function remove(lead) {
    if (!window.confirm(`Delete the lead for ${lead.company_name}?`)) return;
    try { await deleteLead(session.csrf_token, lead.id); await refresh(); onNotice("Lead deleted."); }
    catch (cause) { onNotice(cause.message); }
  }

  // Helper to render a field input/select
  const renderInput = ([key, label, type, required]) => (
    <label key={key} className={required ? "required" : ""}>{label}
      {Array.isArray(type) ? (
        <select required={required} value={form[key] || ""} onChange={(e) => setForm({ ...form, [key]: e.target.value })}>
          <option value="">Select…</option>{type.map((item) => <option key={item}>{item}</option>)}
        </select>
      ) : (
        <input required={required} type={type} value={form[key] || ""} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
      )}
    </label>
  );

  return <section className="panel">
    <div className="panel-head">
      <div><h2>Lead pipeline</h2><p>Capture prospects and carry their source details into the deal and order stages.</p></div>
      <div className="head-actions"><input className="search" aria-label="Search leads" placeholder="Search leads…" value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} />
        <select className="status-filter" aria-label="Filter by status" value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }}><option value="">All statuses</option>{leadStatuses.map((item) => <option key={item}>{item}</option>)}</select>
        {canCreate && <button className="primary" onClick={showForm ? () => setShowForm(false) : startNew}>{showForm ? "Close" : "Add lead"}</button>}
      </div>
    </div>

    {showForm && <form className="lead-form" onSubmit={save}>
      <div className="lead-form-heading"><strong>{editingId ? "Edit lead" : "New lead"}</strong><span>Lead ownership and create access follow your assigned permissions.</span></div>

      {/* Main Fields */}
      <div className="lead-fields">{fields.map(renderInput)}</div>

      {/* Delivery Information */}
      <div className="lead-section">
        <h3 className="lead-section-title">Delivery Information <span className="lead-section-subtitle">Delivery Address</span></h3>
        <div className="lead-fields">{deliveryFields.map(renderInput)}
          <div className="coord-fields" style={{ gridColumn: "1 / -1" }}>
            <label>Latitude<input type="text" value={form.delivery_latitude || ""} onChange={(e) => setForm({ ...form, delivery_latitude: e.target.value })} /></label>
            <label>Longitude<input type="text" value={form.delivery_longitude || ""} onChange={(e) => setForm({ ...form, delivery_longitude: e.target.value })} /></label>
          </div>
        </div>
      </div>

      {/* Department Information */}
      <div className="lead-section">
        <h3 className="lead-section-title">Department Information</h3>
        <div className="lead-fields">{departmentFields.map(renderInput)}</div>
      </div>

      {/* Financial Guarantees */}
      <div className="lead-section">
        <h3 className="lead-section-title">Financial Guarantees</h3>
        <div className="lead-fields">{financialFields.map(renderInput)}</div>
      </div>

      {/* Description Information */}
      <div className="lead-section">
        <h3 className="lead-section-title">Description Information</h3>
        <div className="lead-fields">{descriptionFields.map(renderInput)}</div>
        <div className="checkbox-row">
          <input type="checkbox" id="email_opt_out" checked={!!form.email_opt_out} onChange={(e) => setForm({ ...form, email_opt_out: e.target.checked })} />
          <label htmlFor="email_opt_out" style={{ fontWeight: 650, fontSize: "11px" }}>Email Opt Out</label>
        </div>
        <label className="lead-notes">Email Body<textarea rows="3" maxLength="5000" value={form.email_body || ""} onChange={(e) => setForm({ ...form, email_body: e.target.value })} /></label>
      </div>

      {/* Enquiry */}
      <div className="lead-section">
        <h3 className="lead-section-title">Enquiry</h3>
        <div className="enquiry-table">
          <table>
            <thead><tr><th>Item</th><th>Description</th><th>Make</th><th>Size</th><th>Grade</th><th>Quantity</th><th>Units</th></tr></thead>
            <tbody><tr>
              <td><input value={form.enquiry_item || ""} onChange={(e) => setForm({ ...form, enquiry_item: e.target.value })} /></td>
              <td><input value={form.enquiry_description || ""} onChange={(e) => setForm({ ...form, enquiry_description: e.target.value })} /></td>
              <td><input value={form.enquiry_make || ""} onChange={(e) => setForm({ ...form, enquiry_make: e.target.value })} /></td>
              <td><input value={form.enquiry_size || ""} onChange={(e) => setForm({ ...form, enquiry_size: e.target.value })} /></td>
              <td><input value={form.enquiry_grade || ""} onChange={(e) => setForm({ ...form, enquiry_grade: e.target.value })} /></td>
              <td><input type="number" value={form.enquiry_quantity || ""} onChange={(e) => setForm({ ...form, enquiry_quantity: e.target.value })} /></td>
              <td>
                <select value={form.enquiry_units || "MT"} onChange={(e) => setForm({ ...form, enquiry_units: e.target.value })}>
                  <option value="MT">MT</option><option value="KG">KG</option><option value="PCS">PCS</option><option value="TON">TON</option>
                </select>
              </td>
            </tr></tbody>
          </table>
        </div>
        <div className="enquiry-totals">
          <label>Total Enquiry Qty<input type="number" readOnly value={form.total_enquiry_qty || 0} /></label>
          <label>Tolerance Qty<input type="number" value={form.tolerance_qty || ""} onChange={(e) => setForm({ ...form, tolerance_qty: e.target.value })} /></label>
        </div>
      </div>

      <label className="lead-notes">Notes<textarea rows="3" maxLength="5000" value={form.notes || ""} onChange={(event) => setForm({ ...form, notes: event.target.value })} placeholder="Context for the next sales step" /></label>
      <div className="form-actions"><button type="button" className="quiet" onClick={() => setShowForm(false)}>Cancel</button><button className="primary" disabled={busy}>{busy ? "Saving…" : editingId ? "Save changes" : "Create lead"}</button></div>
    </form>}

    {error && <p className="notice error" role="alert">{error}</p>}
    {loading ? <p className="empty">Loading leads…</p> : <>
      <div className="table-wrap"><table><thead><tr><th>Company / contact</th><th>Contact info</th><th>Tender ID</th><th>BG Amount</th><th>Status</th><th>Owner</th>{(canUpdate || canDelete) && <th />}</tr></thead>
        <tbody>{leads.map((lead) => <tr key={lead.id}><td><div className="lead-company"><strong>{lead.company_name}</strong><small>{lead.contact_name}</small></div></td><td>{lead.email || lead.phone || "—"}</td><td>{lead.tender_id || "—"}</td><td>{lead.bg_amount != null ? `₹${lead.bg_amount}` : "—"}</td><td><span className={`status-pill ${lead.status === "Qualified" ? "active" : "inactive"}`}>{lead.status}</span></td><td>{lead.owner_name}</td>
          {(canUpdate || canDelete) && <td className="lead-actions">{canUpdate && <button className="text-button" onClick={() => startEdit(lead)}>Edit</button>}{canDelete && <button className="text-button danger-text" onClick={() => remove(lead)}>Delete</button>}</td>}</tr>)}
          {!leads.length && <tr><td colSpan={canUpdate || canDelete ? 7 : 6} className="empty">{query || status ? "No leads match these filters." : "No leads yet."}</td></tr>}
        </tbody></table></div>
      <div className="lead-pagination"><span>{result.total || 0} leads</span><div><button className="quiet" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button><span>Page {page} of {pageCount}</span><button className="quiet" disabled={page >= pageCount} onClick={() => setPage(page + 1)}>Next</button></div></div>
    </>}
  </section>;
}
