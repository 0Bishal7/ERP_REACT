
import { useState } from "react";
import { useOutletContext } from "react-router";
import { useAuth } from "../../shared/auth/AuthProvider.jsx";
import { useResource } from "../../shared/hooks/useResource.js";
import {
  createCustomer,
  createLeadRelations,
  deleteCustomer,
  listCustomers,
  updateCustomer,
} from "./api.js";
import {
  accountLevels,
  companyStatuses,
  countries,
  customerTypes,
  emptyCustomer,
  industries,
  ownerships,
  states,
} from "../customers/options.js";

// Main top-level fields
const fields = [
  ["customer_owner", "Customer Owner", "text"],
  ["customer_name", "Customer Name", "text", true],
  ["parent_customer", "Parent Customer", "text"],
  ["customer_number", "Customer Number", "text"],
  ["type", "Type", customerTypes],
  ["industry", "Industry", industries],
  ["company_status", "Company Status", companyStatuses],
  ["landline_phone", "Landline phone", "tel"],
  ["mobile", "Mobile", "tel"],
  ["website", "Website", "url"],
  ["ownership", "Ownership", ownerships],
  ["email", "Email address", "email"],
  ["vendor_code", "Vendor Code", "text"],
  ["group", "Group", "text"],
  ["gstin", "GSTIN", "text"],
  ["pan", "PAN", "text"],
  ["account_level", "Account Level", accountLevels],
  ["customer_type", "Customer Type", customerTypes],
];

const registeredFields = [
  ["registered_country_region", "Country / Region", countries],
  ["registered_flat_no", "Address line 1", "text"],
  ["registered_street_address", "Street address", "text"],
  ["registered_city", "City", "text"],
  ["registered_state_province", "State / province", states],
  ["registered_zip_postal_code", "Postal / ZIP code", "text"],
];

const corporateFields = [
  ["corporate_country_region", "Country / Region", countries],
  ["corporate_flat_no", "Address line 1", "text"],
  ["corporate_street_address", "Street address", "text"],
  ["corporate_city", "City", "text"],
  ["corporate_state_province", "State / province", states],
  ["corporate_zip_postal_code", "Postal / ZIP code", "text"],
];

export function CustomersPage() {
  const { session, hasPermission } = useAuth();
  const { onNotice } = useOutletContext();
  const [query, setQuery] = useState("");
  const [companyStatus, setCompanyStatus] = useState("");
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyCustomer);
  const [busy, setBusy] = useState(false);

  const {
    data: result = { items: [], total: 0, page: 1, page_size: 100 },
    loading,
    error,
    refresh,
  } = useResource(
    () => listCustomers({ page, pageSize: 25, q: query, company_status: companyStatus }),
    [session, page, query, companyStatus]
  );

  const customers = result.items || [];
  const canCreate = hasPermission("crm.customer.create");
  const canCreateContact = hasPermission("crm.contact.create");
  const canCreateDeal = hasPermission("crm.deal.create");
  const canUpdate = hasPermission("crm.customer.update");
  const canDelete = hasPermission("crm.customer.delete");
  const pageCount = Math.max(1, Math.ceil((result.total || 0) / 25));

  function startNew() {
    setEditingId(null);
    setForm(emptyCustomer);
    setShowForm(true);
  }

  function startEdit(customer) {
    const values = Object.fromEntries(
      Object.keys(emptyCustomer).map((key) => [
        key,
        customer[key] != null ? customer[key] : "",
      ])
    );
    setEditingId(customer.id);
    setForm(values);
    setShowForm(true);
  }

  async function save(event) {
    event.preventDefault();
    setBusy(true);
    try {
      const payload = { ...form };
        if (editingId) {
          await updateCustomer(session.csrf_token, editingId, payload);
        } else {
          await createCustomer(session.csrf_token, payload);

          if (canCreateContact || canCreateDeal) {
            await createLeadRelations(session.csrf_token, payload, {
              createContactRecord: canCreateContact,
              createDealRecord: canCreateDeal,
            });
          }
        }
      setShowForm(false);
      setEditingId(null);
      setForm(emptyCustomer);
      await refresh();
        if (editingId) {
          onNotice("Customer updated.");
        } else {
          const missing = [];
          if (!canCreateContact) missing.push("contact");
          if (!canCreateDeal) missing.push("deal");
          onNotice(
            missing.length
              ? `Customer created. Missing permission to create ${missing.join(" and ")}.`
              : "Customer, contact, and deal created."
          );
        }
    } catch (cause) {
      onNotice(cause.message);
    } finally {
      setBusy(false);
    }
  }

  async function remove(customer) {
    if (!window.confirm(`Delete the customer ${customer.customer_name}?`)) return;
    try {
      await deleteCustomer(session.csrf_token, customer.id);
      await refresh();
      onNotice("Customer deleted.");
    } catch (cause) {
      onNotice(cause.message);
    }
  }

  function copyRegisteredToCorporate() {
    setForm((prev) => ({
      ...prev,
      corporate_country_region: prev.registered_country_region,
      corporate_flat_no: prev.registered_flat_no,
      corporate_street_address: prev.registered_street_address,
      corporate_city: prev.registered_city,
      corporate_state_province: prev.registered_state_province,
      corporate_zip_postal_code: prev.registered_zip_postal_code,
      corporate_latitude: prev.registered_latitude,
      corporate_longitude: prev.registered_longitude,
    }));
  }

  // Helper to render a field input/select
  const renderInput = ([key, label, type, required]) => (
    <label key={key} className={required ? "required" : ""}>
      {label}
      {Array.isArray(type) ? (
        <select
          required={required}
          value={form[key] || ""}
          onChange={(e) => setForm({ ...form, [key]: e.target.value })}
        >
          <option value="">-None-</option>
          {type.map((item) => (
            <option key={item}>{item}</option>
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
    <section className="panel leads-panel">
      <div className="panel-head">
        <div>
          <h2>Customers</h2>
          <p>
            Manage customer accounts, contact details, tax registration, and office
            addresses across your organization.
          </p>
        </div>
        <div className="head-actions">
          <input
            className="search"
            aria-label="Search customers"
            placeholder="Search customers…"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(1);
            }}
          />
          <select
            className="customer-status-filter"
            aria-label="Filter by status"
            value={companyStatus}
            onChange={(event) => {
              setCompanyStatus(event.target.value);
              setPage(1);
            }}
          >
            <option value="">All statuses</option>
            {companyStatuses.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
          {canCreate && (
            <button
              className="primary"
              onClick={showForm ? () => setShowForm(false) : startNew}
            >
              {showForm ? "Close" : "Add customer"}
            </button>
          )}
        </div>
      </div>

      {showForm && (
        <form className="customer-form" onSubmit={save}>
          <div className="customer-form-heading">
            <strong>{editingId ? "Edit customer" : "New customer"}</strong>
            <span>
              Customer ownership and create access follow your assigned permissions.
            </span>
          </div>

          {/* Main Fields */}
          <div className="customer-section">
            <h3 className="customer-section-title">Customer Information</h3>
            <div className="customer-fields">{fields.map(renderInput)}</div>
            <div className="customer-tax-row">
              {renderInput(["attachment", "Attachment (optional)", "file"])}
              {renderInput(["vendor_registration_form", "Vendor registration form", "file"])}
            </div>
            <div className="customer-whatsapp-row">
              <input
                type="checkbox"
                id="gupshup_whatsapp_opt_in"
                checked={!!form.gupshup_whatsapp_opt_in}
                onChange={(e) =>
                  setForm({ ...form, gupshup_whatsapp_opt_in: e.target.checked })
                }
              />
              <label htmlFor="gupshup_whatsapp_opt_in">
                WhatsApp messaging opt-in
              </label>
            </div>
          </div>

          {/* Address Information */}
          <div className="customer-section">
            <div className="customer-copy-row">
              <button
                type="button"
                className="text-button"
                onClick={copyRegisteredToCorporate}
              >
                Copy Address
              </button>
            </div>
            <h3 className="customer-section-title">Address Information</h3>
            <div className="customer-address-grid">
              <div className="customer-address-card">
                <h4>Registered Office</h4>
                <div className="customer-fields">
                  {registeredFields.map(renderInput)}
                </div>
                <div className="coord-fields">
                  <label>
                    Latitude
                    <input
                      type="text"
                      value={form.registered_latitude || ""}
                      onChange={(e) =>
                        setForm({ ...form, registered_latitude: e.target.value })
                      }
                    />
                  </label>
                  <label>
                    Longitude
                    <input
                      type="text"
                      value={form.registered_longitude || ""}
                      onChange={(e) =>
                        setForm({ ...form, registered_longitude: e.target.value })
                      }
                    />
                  </label>
                </div>
              </div>

              <div className="customer-address-card">
                <h4>Corporate Office</h4>
                <div className="customer-fields">
                  {corporateFields.map(renderInput)}
                </div>
                <div className="coord-fields">
                  <label>
                    Latitude
                    <input
                      type="text"
                      value={form.corporate_latitude || ""}
                      onChange={(e) =>
                        setForm({ ...form, corporate_latitude: e.target.value })
                      }
                    />
                  </label>
                  <label>
                    Longitude
                    <input
                      type="text"
                      value={form.corporate_longitude || ""}
                      onChange={(e) =>
                        setForm({ ...form, corporate_longitude: e.target.value })
                      }
                    />
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Description Information */}
          <div className="customer-section customer-description-section">
            <h3 className="customer-section-title">Description Information</h3>
            <div className="customer-fields">
              <label className="customer-notes">
                Description
                <textarea
                  rows="3"
                  maxLength="5000"
                  value={form.description || ""}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                />
              </label>
            </div>
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="quiet"
              onClick={() => setShowForm(false)}
            >
              Cancel
            </button>
            <button className="primary" disabled={busy}>
              {busy
                ? "Saving…"
                : editingId
                ? "Save changes"
                : "Create customer"}
            </button>
          </div>
        </form>
      )}

      {error && (
        <p className="notice error" role="alert">
          {error}
        </p>
      )}

      {loading ? (
        <p className="empty">Loading customers…</p>
      ) : (
        <>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Customer / Industry</th>
                  <th>Contact info</th>
                  <th>Type</th>
                  <th>GSTIN</th>
                  <th>Status</th>
                  <th>Owner</th>
                  {(canUpdate || canDelete) && <th />}
                </tr>
              </thead>
              <tbody>
                {customers.map((customer) => (
                  <tr key={customer.id}>
                    <td>
                      <div className="customer-list-name">
                        <strong>{customer.customer_name}</strong>
                        <small>{customer.industry || ""}</small>
                      </div>
                    </td>
                    <td>{customer.mobile || customer.email || "—"}</td>
                    <td>{customer.type || "—"}</td>
                    <td>{customer.gstin || "—"}</td>
                    <td>
                      <span
                        className={`status-pill ${
                          customer.company_status === "Active" ? "active" : "inactive"
                        }`}
                      >
                        {customer.company_status}
                      </span>
                    </td>
                    <td>{customer.owner_name || customer.customer_owner || "—"}</td>
                    {(canUpdate || canDelete) && (
                      <td className="lead-actions">
                        {canUpdate && (
                          <button
                            className="text-button"
                            onClick={() => startEdit(customer)}
                          >
                            Edit
                          </button>
                        )}
                        {canDelete && (
                          <button
                            className="text-button danger-text"
                            onClick={() => remove(customer)}
                          >
                            Delete
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
                {!customers.length && (
                  <tr>
                    <td
                      colSpan={canUpdate || canDelete ? 7 : 6}
                      className="empty"
                    >
                      {query || companyStatus
                        ? "No customers match these filters."
                        : "No customers yet."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="lead-pagination">
            <span>{result.total || 0} customers</span>
            <div>
              <button
                className="quiet"
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
              >
                Previous
              </button>
              <span>
                Page {page} of {pageCount}
              </span>
              <button
                className="quiet"
                disabled={page >= pageCount}
                onClick={() => setPage(page + 1)}
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}

export const LeadsPage = CustomersPage;
