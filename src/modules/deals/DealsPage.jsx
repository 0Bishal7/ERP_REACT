import { useState } from "react";
import { useOutletContext } from "react-router";
import { useAuth } from "../../shared/auth/AuthProvider.jsx";
import { useResource } from "../../shared/hooks/useResource.js";
import { createDeal, deleteDeal, listDeals, updateDeal } from "./api.js";
import { emptyDeal, dealPayload, dealStages, pipelines, paymentTermsList, groups, customerLevels } from "./options.js";

// --- Main Deal Information Fields ---
const mainFields = [
  ["deal_name", "Deal Name", "text", true],
  ["contact_name", "Contact Name", "text"],
  ["group", "Group", groups],
  ["customer_level", "Customer Level", customerLevels],
  ["gstin", "GSTIN", "text"],
  ["pan", "PAN", "text"],
  ["contact_number", "Contact Number", "tel"],
  ["stage", "Stage", dealStages],
  ["pipeline", "Pipeline", pipelines],
  ["payment_terms", "Payment Terms", paymentTermsList],
  ["order_won_date", "Order Won Date", "datetime-local"],
  ["amount", "Amount", "number"],
  ["quantity_tolerance", "Quantity Tolerance", "number"],
  ["leads_subject", "Leads Subject", "text"],
];

// --- Follow Up Fields ---
const followUpFields = [
  ["next_follow_up_date_time", "Next Follow Up Date/Time", "datetime-local"],
  ["lead_receive_date_time", "Lead Receive", "datetime-local"],
];

export function DealsPage() {
  const { session, hasPermission } = useAuth();
  const { onNotice } = useOutletContext();
  const [query, setQuery] = useState("");
  const [stage, setStage] = useState("");
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyDeal);
  const [busy, setBusy] = useState(false);

  const { data: result = { items: [], total: 0, page: 1, page_size: 100 }, loading, error, refresh } = useResource(
    () => listDeals({ page, pageSize: 25, q: query, stage }), [session, page, query, stage],
  );

  const deals = result.items || [];
  const canCreate = hasPermission("crm.deal.create");
  const canUpdate = hasPermission("crm.deal.update");
  const canDelete = hasPermission("crm.deal.delete");
  const pageCount = Math.max(1, Math.ceil((result.total || 0) / 25));

  function startNew() {
    setEditingId(null);
    setForm(emptyDeal);
    setShowForm(true);
  }

  function startEdit(deal) {
    const values = Object.fromEntries(Object.keys(emptyDeal).map((key) => [key, deal[key] != null ? deal[key] : ""]));
    setEditingId(deal.id);
    setForm(values);
    setShowForm(true);
  }

  async function save(event) {
    event.preventDefault();
    setBusy(true);
    try {
      if (editingId) await updateDeal(session.csrf_token, editingId, dealPayload(form));
      else await createDeal(session.csrf_token, dealPayload(form));
      setShowForm(false);
      setEditingId(null);
      setForm(emptyDeal);
      await refresh();
      onNotice(editingId ? "Deal updated." : "Deal created.");
    } catch (cause) {
      onNotice(cause.message);
    } finally {
      setBusy(false);
    }
  }

  async function remove(deal) {
    if (!window.confirm(`Delete the deal "${deal.deal_name}"?`)) return;
    try {
      await deleteDeal(session.csrf_token, deal.id);
      await refresh();
      onNotice("Deal deleted.");
    } catch (cause) {
      onNotice(cause.message);
    }
  }

  const renderInput = ([key, label, type, required]) => (
    <label key={key} className={required ? "required" : ""}>
      {label}
      {Array.isArray(type) ? (
        <select
          required={required}
          value={form[key] || ""}
          onChange={(e) => setForm({ ...form, [key]: e.target.value })}
        >
          <option value="">Select…</option>
          {type.map((item) => (
            <option key={item} value={item}>{item}</option>
          ))}
        </select>
      ) : (
        <input
          required={required}
          type={type}
          value={form[key] || ""}
          onChange={(e) => setForm({ ...form, [key]: e.target.value })}
        />
      )}
    </label>
  );

  return (
    <section className="panel">
      <div className="panel-head">
        <div>
          <h2>Deal pipeline</h2>
          <p>Track potential revenue opportunities, stages, and payment terms.</p>
        </div>
        <div className="head-actions">
          <input
            className="search"
            aria-label="Search deals"
            placeholder="Search deals…"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(1);
            }}
          />
          <select
            className="stage-filter"
            aria-label="Filter by stage"
            value={stage}
            onChange={(event) => {
              setStage(event.target.value);
              setPage(1);
            }}
          >
            <option value="">All stages</option>
            {dealStages.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
          {canCreate && (
            <button className="primary" onClick={showForm ? () => setShowForm(false) : startNew}>
              {showForm ? "Close" : "Add deal"}
            </button>
          )}
        </div>
      </div>

      {showForm && (
        <form className="deal-form" onSubmit={save}>
          <div className="deal-form-heading">
            <strong>{editingId ? "Edit deal" : "New deal"}</strong>
            <span>Deal ownership and create access follow your assigned permissions.</span>
          </div>

          {/* --- Deal Information --- */}
          <div className="deal-section">
            <h3 className="deal-section-title">Deal Information</h3>
            <div className="deal-fields">{mainFields.map(renderInput)}</div>
            <div className="checkbox-row">
              <input
                type="checkbox"
                id="gupshup_whatsapp_opt_in"
                checked={!!form.gupshup_whatsapp_opt_in}
                onChange={(e) => setForm({ ...form, gupshup_whatsapp_opt_in: e.target.checked })}
              />
              <label htmlFor="gupshup_whatsapp_opt_in" style={{ fontWeight: 650, fontSize: "11px" }}>
                Gupshup WhatsApp Opt In
              </label>
            </div>
          </div>

          {/* --- Follow Up --- */}
          <div className="deal-section">
            <h3 className="deal-section-title">Follow Up</h3>
            <div className="deal-fields">{followUpFields.map(renderInput)}</div>
            <label className="deal-notes">
              Next Follow Up Remark
              <textarea
                rows="2"
                maxLength="5000"
                value={form.next_follow_up_remark || ""}
                onChange={(e) => setForm({ ...form, next_follow_up_remark: e.target.value })}
                placeholder="What needs to happen next?"
              />
            </label>
          </div>

          {/* --- Payment Tracker --- */}
          <div className="deal-section">
            <h3 className="deal-section-title">Payment Tracker</h3>
            <div className="deal-fields">
              <label className="deal-total">
                Total Payments Received
                <input
                  type="number"
                  readOnly
                  value={form.total_payments_received || 0}
                />
              </label>
            </div>
          </div>

          <div className="form-actions">
            <button type="button" className="quiet" onClick={() => setShowForm(false)}>
              Cancel
            </button>
            <button className="primary" disabled={busy}>
              {busy ? "Saving…" : editingId ? "Save changes" : "Create deal"}
            </button>
          </div>
        </form>
      )}

      {error && <p className="notice error" role="alert">{error}</p>}

      {loading ? (
        <p className="empty">Loading deals…</p>
      ) : (
        <>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Deal / Contact</th>
                  <th>Amount</th>
                  <th>Stage</th>
                  <th>Pipeline</th>
                  <th>Payment Terms</th>
                  <th>Owner</th>
                  {(canUpdate || canDelete) && <th />}
                </tr>
              </thead>
              <tbody>
                {deals.map((deal) => (
                  <tr key={deal.id}>
                    <td>
                      <div className="deal-name">
                        <strong>{deal.deal_name}</strong>
                        <small>{deal.contact_name || "—"}</small>
                      </div>
                    </td>
                    <td className="deal-amount">
                      {deal.amount != null ? `₹${Number(deal.amount).toLocaleString()}` : "—"}
                    </td>
                    <td>
                      <span className={`status-pill stage-${(deal.stage || "").toLowerCase()}`}>
                        {deal.stage}
                      </span>
                    </td>
                    <td>{deal.pipeline || "—"}</td>
                    <td>{deal.payment_terms || "—"}</td>
                    <td>{deal.owner_name}</td>
                    {(canUpdate || canDelete) && (
                      <td className="deal-actions">
                        {canUpdate && (
                          <button className="text-button" onClick={() => startEdit(deal)}>
                            Edit
                          </button>
                        )}
                        {canDelete && (
                          <button className="text-button danger-text" onClick={() => remove(deal)}>
                            Delete
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
                {!deals.length && (
                  <tr>
                    <td colSpan={canUpdate || canDelete ? 7 : 6} className="empty">
                      {query || stage ? "No deals match these filters." : "No deals yet."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="lead-pagination">
            <span>{result.total || 0} deals</span>
            <div>
              <button className="quiet" disabled={page <= 1} onClick={() => setPage(page - 1)}>
                Previous
              </button>
              <span>Page {page} of {pageCount}</span>
              <button className="quiet" disabled={page >= pageCount} onClick={() => setPage(page + 1)}>
                Next
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}